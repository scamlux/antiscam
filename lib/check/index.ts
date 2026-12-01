import { parse } from "tldts";
import { analyzeText, extractUrls } from "./text";
import { analyzeUrl } from "./url";
import type { CheckDeps, CheckResult, Level, Signal, UrlAnalysis } from "./types";

export const MAX_INPUT_LENGTH = 4000;
const MAX_LINKS = 5;
const MAX_AGE_LOOKUPS = 3;
const NEW_DOMAIN_DAYS = 30;
const YOUNG_DOMAIN_DAYS = 180;

export async function checkInput(rawInput: string, deps: CheckDeps): Promise<CheckResult> {
  const input = rawInput.trim().slice(0, MAX_INPUT_LENGTH);
  const single = !/\s/.test(input) ? analyzeUrl(input) : null;
  const kind: CheckResult["kind"] = single?.domain ? "link" : "text";

  const urls = kind === "link" ? [input] : extractUrls(input).slice(0, MAX_LINKS);
  const analyses = kind === "link" && single ? [single] : urls.map(analyzeUrl).filter((a) => a.domain);

  const [ageSignals, threatSignals] = await Promise.all([
    domainAgeSignals(analyses, deps),
    knownThreatSignals(urls, deps),
  ]);

  const signals = dedupe([
    ...analyses.flatMap((a) => a.signals),
    ...ageSignals,
    ...threatSignals,
    ...(kind === "text" ? analyzeText(input) : []),
  ]);

  return {
    level: levelFor(signals),
    kind,
    domains: [...new Set(analyses.map((a) => a.domain))],
    signals,
  };
}

/** Any high signal → red; two medium → red; one medium or two low → yellow. */
export function levelFor(signals: readonly Signal[]): Level {
  const count = (s: Signal["severity"]) => signals.filter((x) => x.severity === s).length;
  if (count("high") > 0 || count("medium") >= 2) return "red";
  if (count("medium") === 1 || count("low") >= 2) return "yellow";
  return "green";
}

async function domainAgeSignals(analyses: UrlAnalysis[], deps: CheckDeps): Promise<Signal[]> {
  const candidates = [
    ...new Set(
      analyses
        .filter((a) => !a.isOfficial && !a.isIp && parse(a.domain, { allowPrivateDomains: true }).isIcann)
        .map((a) => a.domain),
    ),
  ].slice(0, MAX_AGE_LOOKUPS);

  const ages = await Promise.all(
    candidates.map(async (domain) => ({ domain, days: await deps.getDomainAgeDays(domain).catch(() => null) })),
  );

  return ages.flatMap(({ domain, days }): Signal[] => {
    if (days === null) return [];
    if (days < NEW_DOMAIN_DAYS) return [{ code: "new_domain", severity: "high", subject: domain, detail: String(days) }];
    if (days < YOUNG_DOMAIN_DAYS) return [{ code: "young_domain", severity: "medium", subject: domain, detail: String(days) }];
    return [];
  });
}

async function knownThreatSignals(urls: string[], deps: CheckDeps): Promise<Signal[]> {
  if (!deps.findKnownThreats || urls.length === 0) return [];
  const flagged = await deps.findKnownThreats(urls).catch(() => new Set<string>());
  return [...flagged].map((url): Signal => ({ code: "known_threat", severity: "high", subject: analyzeUrl(url).domain || url }));
}

function dedupe(signals: Signal[]): Signal[] {
  const seen = new Set<string>();
  return signals.filter((s) => {
    const key = `${s.code}|${s.subject ?? ""}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
