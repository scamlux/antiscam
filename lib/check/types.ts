export type Level = "green" | "yellow" | "red";

export type Severity = "high" | "medium" | "low" | "info";

export type SignalCode =
  // links
  | "official_domain"
  | "brand_on_foreign_domain"
  | "brand_mention"
  | "lookalike_domain"
  | "punycode_domain"
  | "ip_host"
  | "userinfo_trick"
  | "apk_link"
  | "shortener"
  | "telegram_link"
  | "cheap_tld"
  | "bait_words"
  | "no_https"
  | "deep_subdomains"
  | "new_domain"
  | "young_domain"
  | "known_threat"
  // text
  | "sms_code"
  | "card_request"
  | "personal_data"
  | "prize_compensation"
  | "bank_impersonation"
  | "apk_install"
  | "install_app"
  | "prepayment"
  | "investment"
  | "easy_job"
  | "voting"
  | "urgency";

export interface Signal {
  code: SignalCode;
  severity: Severity;
  /** Which link the signal belongs to (registrable domain), if any. */
  subject?: string;
  /** Extra data for the message template, e.g. the brand or the age in days. */
  detail?: string;
}

export interface UrlAnalysis {
  /** Registrable domain or IP, used for display and the age lookup. Empty when input is not a link. */
  domain: string;
  isOfficial: boolean;
  isIp: boolean;
  signals: Signal[];
}

export interface CheckResult {
  level: Level;
  kind: "link" | "text";
  domains: string[];
  signals: Signal[];
}

export interface CheckDeps {
  /** Days since registration, or null when unknown (lookup failed, no RDAP). */
  getDomainAgeDays: (domain: string) => Promise<number | null>;
  /** Links that a threat-intelligence feed flags as malicious. Optional. */
  findKnownThreats?: (urls: string[]) => Promise<Set<string>>;
}
