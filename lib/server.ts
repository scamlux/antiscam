import type { CheckDeps } from "./check/types";

// Server-side adapters for the check engine. None of them ever requests the link being checked.

const RDAP_TIMEOUT_MS = 2500;
const SAFE_BROWSING_TIMEOUT_MS = 2500;
const AGE_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const AGE_CACHE_MAX = 2000;
const DAY_MS = 24 * 60 * 60 * 1000;
// rdap.org rejects the default Node fetch agent with 403 — identify ourselves honestly.
const USER_AGENT = "antiscam-uz/0.1 (+https://github.com/scamlux/antiscam)";

const ageCache = new Map<string, { days: number | null; expires: number }>();

/** Days since the domain was registered, via the public RDAP bootstrap (rdap.org). null when unknown. */
export async function getDomainAgeDays(domain: string): Promise<number | null> {
  const cached = ageCache.get(domain);
  if (cached && cached.expires > Date.now()) return cached.days;

  const days = await fetchRegistrationAge(domain);
  if (ageCache.size >= AGE_CACHE_MAX) ageCache.clear();
  ageCache.set(domain, { days, expires: Date.now() + AGE_CACHE_TTL_MS });
  return days;
}

async function fetchRegistrationAge(domain: string): Promise<number | null> {
  try {
    const res = await fetch(`https://rdap.org/domain/${encodeURIComponent(domain)}`, {
      headers: { accept: "application/rdap+json, application/json", "user-agent": USER_AGENT },
      signal: AbortSignal.timeout(RDAP_TIMEOUT_MS),
    });
    if (!res.ok) return null;
    const body = (await res.json()) as { events?: { eventAction?: string; eventDate?: string }[] };
    const registered = (body.events ?? []).find((e) => e.eventAction === "registration")?.eventDate;
    const time = registered ? Date.parse(registered) : NaN;
    return Number.isNaN(time) ? null : Math.max(0, Math.floor((Date.now() - time) / DAY_MS));
  } catch {
    return null;
  }
}

/**
 * Google Safe Browsing Lookup API v4. Enabled only when GOOGLE_SAFE_BROWSING_KEY is set.
 * The free Lookup API is for non-commercial use — switch to Web Risk before charging anyone.
 */
async function findKnownThreats(urls: string[]): Promise<Set<string>> {
  const key = process.env.GOOGLE_SAFE_BROWSING_KEY;
  if (!key || urls.length === 0) return new Set();

  const withScheme = new Map(urls.map((u) => [/^https?:\/\//i.test(u) ? u : `http://${u}`, u]));
  try {
    const res = await fetch(`https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${key}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      signal: AbortSignal.timeout(SAFE_BROWSING_TIMEOUT_MS),
      body: JSON.stringify({
        client: { clientId: "antiscam-uz", clientVersion: "0.1.0" },
        threatInfo: {
          threatTypes: ["MALWARE", "SOCIAL_ENGINEERING", "UNWANTED_SOFTWARE", "POTENTIALLY_HARMFUL_APPLICATION"],
          platformTypes: ["ANY_PLATFORM"],
          threatEntryTypes: ["URL"],
          threatEntries: [...withScheme.keys()].map((url) => ({ url })),
        },
      }),
    });
    if (!res.ok) return new Set();
    const body = (await res.json()) as { matches?: { threat?: { url?: string } }[] };
    const flagged = (body.matches ?? [])
      .map((m) => withScheme.get(m.threat?.url ?? ""))
      .filter((u): u is string => Boolean(u));
    return new Set(flagged);
  } catch {
    return new Set();
  }
}

export const serverDeps: CheckDeps = { getDomainAgeDays, findKnownThreats };

// Best-effort, per-instance limiter: stops one client from hammering RDAP through us.
const RATE_WINDOW_MS = 60_000;
const RATE_LIMIT = 20;
const RATE_TABLE_MAX = 10_000;
const hits = new Map<string, number[]>();

export function isRateLimited(clientId: string, now = Date.now()): boolean {
  const recent = (hits.get(clientId) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (recent.length >= RATE_LIMIT) {
    hits.set(clientId, recent);
    return true;
  }
  if (hits.size >= RATE_TABLE_MAX) hits.clear();
  hits.set(clientId, [...recent, now]);
  return false;
}
