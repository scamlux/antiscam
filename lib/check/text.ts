import { parse } from "tldts";
import { normalizeUz } from "./normalize";
import type { Severity, Signal, SignalCode } from "./types";

const MAX_URLS = 10;

interface TextRule {
  code: SignalCode;
  severity: Severity;
  pattern: RegExp;
}

// Patterns run on normalizeUz() output: lower case, ASCII apostrophe. Latin Uzbek, Cyrillic Uzbek, Russian.
const TEXT_RULES: readonly TextRule[] = [
  {
    code: "sms_code",
    severity: "high",
    pattern:
      /(sms|смс)[\s-]*(kod|код)|tasdiqlash kod|kodni (ayt|yubor|ber)|код (из|с) смс|код подтвержден|назовите код|продиктуйте код|кодни (айт|юбор|бер)|parolni (ayt|yubor)/,
  },
  {
    code: "card_request",
    severity: "medium",
    pattern:
      /karta ?raqam|karta ma'lumot|номер (вашей )?карт|данные (вашей )?карт|карта рақам|карта маълумот|\bcvv\b|\bcvc\b|amal qilish muddat|срок действия карт/,
  },
  {
    code: "personal_data",
    severity: "medium",
    pattern: /pasport ma'lumot|паспорт\S* данн|паспорт маълумот|pin[ -]?kod|пин[ -]?код|login va parol|логин и пароль/,
  },
  {
    code: "prize_compensation",
    severity: "medium",
    pattern:
      /kompensats|kompensaciy|компенсац|yutuq|yutib oldingiz|ютуқ|ютиб олдингиз|выиграл|приз(?![а-я])|sovg'a|совға|подарок|pul mukofot|bonus|бонус|cashback|кэшбэк/,
  },
  {
    code: "bank_impersonation",
    severity: "medium",
    pattern:
      /bank xavfsizlik|xavfsizlik xizmat|служб\S* безопасност|сотрудник\S* банк|bank xodimi|банк ходими|хавфсизлик хизмат|markaziy bank(dan)? (qo'ng'iroq|xodim)|центробанк/,
  },
  { code: "apk_install", severity: "high", pattern: /\.apk\b|apk[ -]?(fayl|файл|file)/ },
  {
    code: "install_app",
    severity: "medium",
    pattern: /(ilova|dastur)ni (o'rnat|yukla)|установите приложени|скачайте приложени|(илова|дастур)ни (ўрнат|юкла)/,
  },
  {
    code: "prepayment",
    severity: "medium",
    pattern:
      /oldindan to'lov|олдиндан тўлов|предоплат|задаток|avans (to'la|yubor)|(shu|ushbu|bu) kartaga|kartaga pul|pul o'tkaz|переведите (на|деньги)|скиньте на карт|на эту карту|шу картага|картага пул/,
  },
  {
    code: "investment",
    severity: "medium",
    pattern:
      /kuniga \d|в день от \d|доход от \d|инвестиц|investitsiya|kripto|крипто|trading|трейдинг|гарантированн\S* доход|kafolatlangan daromad|кафолатланган даромад|пассивн\S* доход/,
  },
  {
    code: "easy_job",
    severity: "medium",
    pattern: /uydan (turib )?ishla|уйдан (туриб )?ишла|работа на дому|лайк\S* за деньг|oson daromad|осон даромад|л[её]гк\S* заработ/,
  },
  {
    code: "voting",
    severity: "medium",
    pattern:
      /ovoz bering|овоз беринг|проголосуй|голосуйте за|konkursda ovoz|telegram premium (bepul|tekin|sovg'a)|(bepul|tekin) telegram premium|бесплатн\S* telegram premium|telegram premium бесплатн/,
  },
  {
    code: "urgency",
    severity: "low",
    pattern: /bloklan|блоклан|блокир|zudlik bilan|зудлик билан|срочно|tezda|тезда|24 (soat|соат|час)|faqat bugun|фақат бугун|только сегодня/,
  },
];

export function analyzeText(text: string): Signal[] {
  const normalized = normalizeUz(text);
  if (!normalized) return [];
  return TEXT_RULES.filter((rule) => rule.pattern.test(normalized)).map(({ code, severity }) => ({ code, severity }));
}

const SCHEME_URL = /\bhttps?:\/\/[^\s<>"'«»]+/gi;
// Bare domains like "click-uz.top/pay": not preceded by "@" (e-mail) or another word character.
const BARE_URL = /(?<![@\w.-])(?:[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?\.)+[a-z]{2,24}(?::\d{2,5})?(?:\/[^\s<>"'«»]*)?/gi;
const TRAILING_PUNCTUATION = /[.,;:!?)\]}'"»]+$/;

/** Finds links in free text, with or without "http(s)://", in order of appearance. */
export function extractUrls(text: string): string[] {
  const found: { index: number; value: string }[] = [];
  for (const m of text.matchAll(SCHEME_URL)) found.push({ index: m.index ?? 0, value: m[0] });

  const withoutSchemeUrls = text.replace(SCHEME_URL, (m) => " ".repeat(m.length));
  for (const m of withoutSchemeUrls.matchAll(BARE_URL)) {
    const host = m[0].split(/[/:]/)[0];
    if (parse(host).isIcann) found.push({ index: m.index ?? 0, value: m[0] });
  }

  const cleaned = found
    .sort((a, b) => a.index - b.index)
    .map((f) => f.value.replace(TRAILING_PUNCTUATION, ""))
    .filter(Boolean);
  return [...new Set(cleaned)].slice(0, MAX_URLS);
}
