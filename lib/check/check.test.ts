import { describe, expect, test } from "vitest";
import { checkInput } from "./index";
import { analyzeUrl } from "./url";
import { analyzeText, extractUrls } from "./text";
import { normalizeUz } from "./normalize";
import { messages } from "../i18n";
import type { CheckDeps, Level } from "./types";

const noAge: CheckDeps = { getDomainAgeDays: async () => null };
const ageOf = (days: number): CheckDeps => ({ getDomainAgeDays: async () => days });

async function levelOf(input: string, deps: CheckDeps = noAge): Promise<Level> {
  return (await checkInput(input, deps)).level;
}

describe("official domains are never red", () => {
  const legit = [
    "https://my.gov.uz/uz",
    "my.gov.uz",
    "https://click.uz/ru",
    "https://payme.uz",
    "https://uzum.uz/ru/product/123",
    "https://uzumbank.uz",
    "https://humocard.uz/uz/",
    "https://uzcard.uz",
    "https://kapitalbank.uz",
    "https://sqb.uz/uz/individuals/",
    "https://www.agrobank.uz/uz/person/",
    "https://anorbank.uz",
    "https://tbcbank.uz",
    "https://kun.uz/news/2026/11/17",
    "https://www.olx.uz/d/obyavlenie/",
    "https://govbot-web.vercel.app",
  ];
  test.each(legit)("%s", async (url) => {
    expect(await levelOf(url)).not.toBe("red");
  });

  test("allowlisted domains stay green even if age lookup says young", async () => {
    expect(await levelOf("https://my.gov.uz", ageOf(3))).toBe("green");
  });
});

describe("known phishing patterns are red", () => {
  const phishing = [
    "http://my.gov.uz.kompensatsiya-login.com/form",
    "https://click-uz.top/pay",
    "https://payme-uz.xyz/card",
    "https://kapitalbank-online.com/login",
    "https://uzcard.uz.verify-card.info",
    "https://free-prize.com/Click_Yangi.apk",
    "http://185.104.210.5/login",
    "https://paypal.com@evil.example/login",
    "https://xn--pyme-qqa.uz/",
  ];
  test.each(phishing)("%s", async (url) => {
    expect(await levelOf(url)).toBe("red");
  });

  test("brand-free but freshly registered domain on a cheap TLD is red", async () => {
    expect(await levelOf("https://bonus-tolov.top/olish", ageOf(5))).toBe("red");
  });
});

describe("free hosting (private public suffixes)", () => {
  test("site on vercel.app is reported as the site itself", async () => {
    const result = await checkInput("https://govbot-web.vercel.app", noAge);
    expect(result.domains).toEqual(["govbot-web.vercel.app"]);
  });

  test("brand clone on free hosting is still red", async () => {
    expect(await levelOf("https://payme-uz.vercel.app/login")).toBe("red");
  });

  test("free-hosting sites are not sent to the age lookup", async () => {
    const asked: string[] = [];
    await checkInput("https://some-site.github.io", {
      getDomainAgeDays: async (d) => {
        asked.push(d);
        return null;
      },
    });
    expect(asked).toEqual([]);
  });
});

describe("uncertain links are yellow, not green", () => {
  test("URL shortener", async () => {
    expect(await levelOf("https://bit.ly/3abcXYZ")).toBe("yellow");
  });
  test("young unknown domain", async () => {
    expect(await levelOf("https://some-shop-uz.com", ageOf(40))).toBe("yellow");
  });
});

describe("text messages", () => {
  test("asks for SMS code (uz latin)", async () => {
    const msg =
      "Assalomu alaykum, bank xavfsizlik xizmatidan. Kartangiz bloklanadi, telefoningizga kelgan SMS kodni ayting.";
    expect(await levelOf(msg)).toBe("red");
  });

  test("asks for SMS code (ru)", async () => {
    expect(
      await levelOf("Здравствуйте, служба безопасности банка. Назовите код из смс, иначе карта будет заблокирована."),
    ).toBe("red");
  });

  test("compensation with card number request (uz cyrillic)", async () => {
    expect(
      await levelOf("Сизга давлат компенсацияси ажратилди! Олиш учун карта рақамингизни юборинг"),
    ).not.toBe("green");
  });

  test("APK install request (curly apostrophe)", async () => {
    expect(await levelOf("Yangi ilovani o‘rnating: Soliq_qaytarish.apk")).toBe("red");
  });

  test("ordinary message is green", async () => {
    expect(await levelOf("Ertaga soat 10 da uchrashamiz, kechikmang")).toBe("green");
  });

  test("dangerous link inside an otherwise calm text is red", async () => {
    expect(await levelOf("Mana hujjat: click-uz.top/pay ko‘ring")).toBe("red");
  });
});

describe("telegram account takeover", () => {
  test("telegram.org itself is official", async () => {
    expect(await levelOf("https://telegram.org/faq")).toBe("green");
  });

  test("fake Telegram Premium page is red", async () => {
    expect(await levelOf("https://telegram-premium-gift.top/login")).toBe("red");
  });

  test("brand 'telegram' with login on another domain is red", async () => {
    expect(await levelOf("https://web-telegram.login-verify.com")).toBe("red");
  });

  test("unknown t.me channel or bot is yellow — anyone can create one", async () => {
    expect(await levelOf("https://t.me/uzbek_bonus_bot")).toBe("yellow");
  });

  test("'free Premium' message asks for caution", async () => {
    expect(await levelOf("Tabriklaymiz! Sizga Telegram Premium bepul sovgʻa qilindi, olish uchun kiring")).not.toBe(
      "green",
    );
  });
});

describe("marketplace and transfer scams", () => {
  test("OLX delivery clone is red", async () => {
    expect(await levelOf("https://olx-dostavka.site/order/8812")).toBe("red");
  });

  test("OLX 'buyer paid, receive money via link' text is red", async () => {
    expect(
      await levelOf("Salom, OLX orqali toʻlov qildim, yetkazib berish uchun pulni olish havolasi: olx-uz.delivery-pay.top"),
    ).toBe("red");
  });

  test("request to transfer money to a card (ru) is not green", async () => {
    expect(await levelOf("Срочно переведите на эту карту 500 000 сум, потом всё объясню")).not.toBe("green");
  });

  test("request to transfer money to a card (uz) is not green", async () => {
    expect(await levelOf("Iltimos, shu kartaga pul oʻtkazib yuboring, keyin qaytaraman")).not.toBe("green");
  });
});

describe("helpers", () => {
  test("normalizeUz unifies apostrophes and case", () => {
    expect(normalizeUz("O‘zbekiston Gʻalaba o`rnating O’RNATING")).toBe(
      "o'zbekiston g'alaba o'rnating o'rnating",
    );
  });

  test("extractUrls finds links with and without scheme", () => {
    expect(extractUrls("bor: https://a.uz/x va click-uz.top/pay, tamom.")).toEqual([
      "https://a.uz/x",
      "click-uz.top/pay",
    ]);
  });

  test("analyzeUrl returns no signals for garbage input", () => {
    expect(analyzeUrl("not a url at all").signals).toEqual([]);
  });

  test("analyzeText ignores empty input", () => {
    expect(analyzeText("   ")).toEqual([]);
  });
});

describe("wording never promises safety", () => {
  const banned = /(\bsafe\b|xavfsiz\b|xavfsizdir|безопасн|100\s?%|гарант|kafolat)/i;
  for (const lang of ["uz", "ru"] as const) {
    test(`${lang} messages`, () => {
      expect(JSON.stringify(messages[lang]).match(banned)).toBeNull();
    });
  }
});
