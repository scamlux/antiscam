import { domainToUnicode } from "node:url";
import { parse } from "tldts";
import {
  BAIT_WORDS,
  BRAND_CONTEXT_TOKENS,
  CHEAP_TLDS,
  OFFICIAL_DOMAINS,
  SHORTENERS,
  STRONG_BRAND_TOKENS,
  TELEGRAM_LINK_DOMAINS,
  WEAK_BRAND_TOKENS,
} from "./lists";
import { levenshtein, stripDiacritics, unleet } from "./normalize";
import type { Signal, UrlAnalysis } from "./types";

const MAX_URL_LENGTH = 2048;
const LOOKALIKE_MIN_LENGTH = 8;
const DEEP_SUBDOMAIN_LEVELS = 3;
const ALL_BRAND_TOKENS = [...STRONG_BRAND_TOKENS, ...WEAK_BRAND_TOKENS];
const EMPTY: UrlAnalysis = { domain: "", isOfficial: false, isIp: false, signals: [] };

type MakeSignal = (code: Signal["code"], severity: Signal["severity"], detail?: string) => Signal;

/** Inspects a link without ever requesting it: parsing and string rules only. */
export function analyzeUrl(raw: string): UrlAnalysis {
  const input = raw.trim();
  if (!input || input.length > MAX_URL_LENGTH || /\s/.test(input)) return EMPTY;

  const hasScheme = /^[a-z][a-z\d+.-]*:\/\//i.test(input);
  let url: URL;
  try {
    url = new URL(hasScheme ? input : `http://${input}`);
  } catch {
    return EMPTY;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return EMPTY;

  const hostname = url.hostname.toLowerCase().replace(/\.$/, "");
  // Private suffixes (vercel.app, github.io…) count as registries: the site is "x.vercel.app", not "vercel.app".
  const parsed = parse(hostname, { allowPrivateDomains: true });
  const isIp = Boolean(parsed.isIp) || hostname.startsWith("[");
  if (!isIp && !hostname.includes(".")) return EMPTY;

  const domain = isIp ? hostname : (parsed.domain ?? hostname);
  const official = findOfficial(hostname);
  if (official) {
    return {
      domain,
      isOfficial: true,
      isIp: false,
      signals: [{ code: "official_domain", severity: "info", subject: domain, detail: official }],
    };
  }

  const hostTokens = hostname.split(/[.-]+/).filter(Boolean);
  const pathTokens = url.pathname.toLowerCase().split(/[/._\-?=&]+/).filter(Boolean);
  const signal: MakeSignal = (code, severity, detail) => ({
    code,
    severity,
    subject: domain,
    ...(detail ? { detail } : {}),
  });
  const subdomainLevels = (parsed.subdomain ?? "").split(".").filter(Boolean).length;

  const signals: Signal[] = [
    ...(url.username || url.password ? [signal("userinfo_trick", "high", url.username)] : []),
    ...(isIp ? [signal("ip_host", "high")] : []),
    ...(url.pathname.toLowerCase().endsWith(".apk") ? [signal("apk_link", "high")] : []),
    ...(SHORTENERS.has(domain) ? [signal("shortener", "medium")] : []),
    ...(TELEGRAM_LINK_DOMAINS.has(domain) ? [signal("telegram_link", "medium")] : []),
    ...punycodeSignals(hostname, signal),
    ...brandSignals(hostTokens, signal),
    ...(parsed.publicSuffix && CHEAP_TLDS.has(parsed.publicSuffix)
      ? [signal("cheap_tld", "medium", `.${parsed.publicSuffix}`)]
      : []),
    ...baitSignals([...hostTokens, ...pathTokens], signal),
    ...(hasScheme && url.protocol === "http:" ? [signal("no_https", "low")] : []),
    ...(subdomainLevels >= DEEP_SUBDOMAIN_LEVELS ? [signal("deep_subdomains", "low")] : []),
  ];

  return { domain, isOfficial: false, isIp, signals };
}

export function findOfficial(hostname: string): string | null {
  const host = hostname.toLowerCase().replace(/^www\./, "");
  const match = Object.keys(OFFICIAL_DOMAINS).find((d) => host === d || host.endsWith(`.${d}`));
  return match ? OFFICIAL_DOMAINS[match] : null;
}

function brandSignals(tokens: string[], signal: MakeSignal): Signal[] {
  const strong = tokens.find((t) => STRONG_BRAND_TOKENS.has(t));
  if (strong) return [signal("brand_on_foreign_domain", "high", strong)];

  const weak = tokens.find((t) => WEAK_BRAND_TOKENS.has(t));
  if (weak) {
    // "gov" is everywhere (nasa.gov) — only an Uzbek government lookalike matters.
    const context = weak === "gov" ? new Set(["uz"]) : BRAND_CONTEXT_TOKENS;
    if (tokens.some((t) => t !== weak && context.has(t))) return [signal("brand_on_foreign_domain", "high", weak)];
    return weak === "gov" ? [] : [signal("brand_mention", "medium", weak)];
  }

  const lookalike = tokens.find(isLookalike);
  return lookalike ? [signal("lookalike_domain", "high", lookalike)] : [];
}

function isLookalike(token: string): boolean {
  const restored = unleet(token);
  if (restored !== token && ALL_BRAND_TOKENS.includes(restored)) return true;
  if (token.length < LOOKALIKE_MIN_LENGTH) return false;
  return [...STRONG_BRAND_TOKENS].some((b) => b.length >= LOOKALIKE_MIN_LENGTH && levenshtein(token, b) === 1);
}

function punycodeSignals(hostname: string, signal: MakeSignal): Signal[] {
  if (!hostname.split(".").some((label) => label.startsWith("xn--"))) return [];
  const unicode = domainToUnicode(hostname);
  const labels = unicode.split(".").filter((label) => /[^\x00-\x7f]/.test(label));
  for (const label of labels) {
    const mixedScript = /\p{Script=Latin}/u.test(label) && /\p{Script=Cyrillic}/u.test(label);
    const ascii = stripDiacritics(label).toLowerCase().replace(/-/g, "");
    const nearBrand = /^[a-z\d]+$/.test(ascii) && ALL_BRAND_TOKENS.some((b) => b.length >= 4 && levenshtein(ascii, b) <= 1);
    if (mixedScript || nearBrand) return [signal("lookalike_domain", "high", unicode)];
  }
  return [signal("punycode_domain", "medium", unicode)];
}

function baitSignals(tokens: string[], signal: MakeSignal): Signal[] {
  const found = [...new Set(tokens.filter((t) => BAIT_WORDS.has(t)))];
  if (found.length === 0) return [];
  return [signal("bait_words", found.length >= 2 ? "medium" : "low", found.slice(0, 3).join(", "))];
}
