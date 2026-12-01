// Every official domain below was checked live on 2026-12-01 (HTTP response or DNS from the brand's own site).
// A wrong entry here whitelists a scam — add new ones only after the same check.
export const OFFICIAL_DOMAINS: Readonly<Record<string, string>> = {
  "gov.uz": "Gov.uz / my.gov.uz",
  "soliq.uz": "Soliq qoʻmitasi",
  "cbu.uz": "Markaziy bank",
  "click.uz": "Click",
  "payme.uz": "Payme",
  "uzum.uz": "Uzum",
  "uzumbank.uz": "Uzum Bank",
  "uzcard.uz": "Uzcard",
  "humocard.uz": "Humo",
  "nbu.uz": "Milliy bank",
  "kapitalbank.uz": "Kapitalbank",
  "sqb.uz": "SQB",
  "ipakyulibank.uz": "Ipak Yoʻli Bank",
  "hamkorbank.uz": "Hamkorbank",
  "agrobank.uz": "Agrobank",
  "anorbank.uz": "Anorbank",
  "tbcbank.uz": "TBC Bank",
  "aloqabank.uz": "Aloqabank",
  "asakabank.uz": "Asakabank",
  "xb.uz": "Xalq banki",
  "ofb.uz": "Orient Finans Bank",
  "brb.uz": "BRB",
  "infinbank.com": "InFinBank",
  "trastbank.uz": "Trastbank",
  "mikrokreditbank.uz": "Mikrokreditbank",
  "turonbank.uz": "Turonbank",
  "davrbank.uz": "Davr Bank",
  "abbdavr-bank.uz": "Davr Bank",
  "olx.uz": "OLX",
  "telegram.org": "Telegram",
};

// Telegram's own link domains — but anyone can create the channel or bot behind them.
export const TELEGRAM_LINK_DOMAINS: ReadonlySet<string> = new Set(["t.me", "telegram.me"]);

// Words that only make sense in a domain if it belongs to that brand.
// Seen inside someone else's domain → almost certainly a clone.
export const STRONG_BRAND_TOKENS: ReadonlySet<string> = new Set([
  "mygov", "soliq", "payme", "paymeuz", "uzcard", "humocard", "humouz", "clickuz", "olxuz",
  "uzumbank", "uzumpay", "kapitalbank", "ipakyuli", "ipakyulibank", "hamkorbank", "agrobank",
  "anorbank", "tbcbank", "aloqabank", "asakabank", "xalqbank", "infinbank", "trastbank",
  "mikrokreditbank", "turonbank", "davrbank", "nbu", "sqb", "cbu",
]);

// Ordinary words that are also brand names. Red only next to a payment/UZ context word.
export const WEAK_BRAND_TOKENS: ReadonlySet<string> = new Set(["click", "uzum", "humo", "olx", "gov", "telegram"]);

export const BRAND_CONTEXT_TOKENS: ReadonlySet<string> = new Set([
  "uz", "pay", "payment", "tolov", "oplata", "card", "karta", "login", "bank", "delivery",
  "dostavka", "yetkazish", "nasiya", "verify", "secure", "kabinet", "cabinet", "premium", "gift",
  "auth", "free", "bepul", "sovga",
]);

export const SHORTENERS: ReadonlySet<string> = new Set([
  "bit.ly", "tinyurl.com", "cutt.ly", "t.ly", "is.gd", "clck.ru", "goo.su", "rb.gy", "shorturl.at",
  "tiny.cc", "ow.ly", "s.id", "v.gd", "u.to", "qps.ru", "lnkd.in", "t.co", "surl.li",
]);

export const CHEAP_TLDS: ReadonlySet<string> = new Set([
  "top", "xyz", "icu", "cfd", "sbs", "buzz", "rest", "lol", "click", "shop", "online", "site", "live",
  "fun", "monster", "quest", "cyou", "bond", "win", "vip", "store", "pw", "tk", "ml", "ga", "cf", "gq",
]);

// Bait words found in fake payment/compensation pages (host and path tokens).
export const BAIT_WORDS: ReadonlySet<string> = new Set([
  "login", "signin", "verify", "verification", "secure", "account", "update", "confirm", "kompensatsiya",
  "kompensaciya", "compensation", "bonus", "yutuq", "sovga", "prize", "gift", "tolov", "oplata",
  "payment", "karta", "card", "olish", "cashback", "nasiya", "kredit", "pul", "dostavka", "delivery",
  "premium", "bepul", "free", "konkurs", "ovoz", "vote",
]);
