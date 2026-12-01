import type { Level, SignalCode } from "./check/types";

export type Lang = "uz" | "ru";

export interface Example {
  label: string;
  value: string;
}

export interface Messages {
  metaTitle: string;
  metaDescription: string;
  beta: string;
  switchLang: string;
  heroTitle: string;
  heroLead: string;
  placeholder: string;
  submit: string;
  checking: string;
  examplesLabel: string;
  examples: Example[];
  maskedNotice: string;
  levels: Record<Level, { title: string; lead: string }>;
  reasonsTitle: string;
  signals: Record<SignalCode, string>;
  actionsTitle: string;
  actions: Record<Level, string[]>;
  shareButton: string;
  shareCopied: string;
  shareText: Record<Level, string>;
  checkAnother: string;
  errors: { empty: string; tooLong: string; rateLimited: string; generic: string };
  howTitle: string;
  how: string[];
  privacy: string;
  disclaimer: string;
}

const uz: Messages = {
  metaTitle: "AntiScam — bu firibgarlarmi?",
  metaDescription: "Shubhali havola yoki xabarni tekshiring: firibgarlik belgilari bir necha soniyada.",
  beta: "beta",
  switchLang: "Русский",
  heroTitle: "Bu firibgarlarmi?",
  heroLead: "Shubhali havola yoki SMS/Telegram xabarni joylang — bir necha soniyada firibgarlik belgilarini koʻrsatamiz.",
  placeholder: "Havolani yoki xabar matnini shu yerga joylang…",
  submit: "Tekshirish",
  checking: "Tekshirilmoqda…",
  examplesLabel: "Sinab koʻring:",
  examples: [
    { label: "Soxta toʻlov sahifasi", value: "https://click-uz.top/pay" },
    {
      label: "«Bank xodimi» xabari",
      value: "Assalomu alaykum, bank xodimiman. Kartangiz bloklanadi, telefoningizga kelgan SMS kodni ayting.",
    },
    { label: "Rasmiy sayt", value: "https://my.gov.uz" },
  ],
  maskedNotice: "Karta raqami yashirildi va serverga yuborilmadi.",
  levels: {
    red: {
      title: "Firibgarlik belgilari bor",
      lead: "Bu firibgarlar usuliga juda oʻxshaydi. Hech narsani bosmang va hech qanday maʼlumot bermang.",
    },
    yellow: {
      title: "Ehtiyot boʻling",
      lead: "Aniq xulosa qilib boʻlmaydi, lekin shubhali belgilar bor.",
    },
    green: {
      title: "Firibgarlik belgilari topilmadi",
      lead: "Bu toʻliq tekshiruv emas: yangi firibgarlik usullari har kuni paydo boʻladi.",
    },
  },
  reasonsTitle: "Nima topildi",
  signals: {
    official_domain: "Rasmiy domen: {detail}.",
    brand_on_foreign_domain: "Manzilda «{detail}» nomi bor, lekin sayt unga tegishli emas — soxta nusxa usuli.",
    brand_mention: "Manzilda «{detail}» soʻzi bor, lekin bu rasmiy domen emas.",
    lookalike_domain: "Domen taniqli nomga oʻxshatib yozilgan: {detail}.",
    punycode_domain: "Domen maxsus belgilar bilan yozilgan: {detail}.",
    ip_host: "Sayt nomi oʻrniga IP-manzil ishlatilgan — banklar bunday qilmaydi.",
    userinfo_trick: "Havolada «@» hiylasi bor: koʻringan nom emas, boshqa saytga olib boradi.",
    apk_link: "Havola APK-faylni yuklaydi — telefonni buzib, kartadan pul oʻgʻirlashning eng koʻp usuli.",
    shortener: "Qisqartirilgan havola — qayerga olib borishi koʻrinmaydi.",
    telegram_link: "Bu Telegram kanal yoki bot havolasi — uni istalgan odam ochishi mumkin. Rasmiy ekanini kanal nomi va obunachilaridan tekshiring.",
    cheap_tld: "Domen zonasi {detail} — firibgarlar arzonligi uchun koʻp ishlatadi.",
    bait_words: "Manzilda jalb qiluvchi soʻzlar: {detail}.",
    no_https: "Sayt shifrlanmagan (http).",
    deep_subdomains: "Manzil juda koʻp qismdan iborat — haqiqiy nomni yashirish usuli.",
    new_domain: "Domen atigi {detail} kun oldin roʻyxatdan oʻtgan.",
    young_domain: "Domen yaqinda roʻyxatdan oʻtgan ({detail} kun oldin).",
    known_threat: "Havola xalqaro firibgarlik bazasida bor.",
    sms_code: "SMS-kod yoki parol soʻralmoqda. Bank xodimlari hech qachon kod soʻramaydi.",
    card_request: "Karta raqami yoki karta maʼlumotlari soʻralmoqda.",
    personal_data: "Pasport, PIN-kod yoki parol soʻralmoqda.",
    prize_compensation: "Yutuq, kompensatsiya yoki bonus vaʼda qilinmoqda — eng keng tarqalgan qopqon.",
    bank_impersonation: "Yozuvchi oʻzini bank xodimi deb tanishtirmoqda.",
    apk_install: "APK-faylni oʻrnatish taklif qilinmoqda.",
    install_app: "Notanish ilovani oʻrnatish soʻralmoqda.",
    prepayment: "Oldindan toʻlov yoki kartaga pul oʻtkazish soʻralmoqda.",
    investment: "Tez va oson daromad yoki investitsiya vaʼda qilinmoqda.",
    easy_job: "Uydan oson ish yoki «layk uchun pul» taklifi.",
    voting: "Ovoz berish yoki «bepul Premium» taklifi — Telegram akkauntini oʻgʻirlash usuli.",
    urgency: "Shoshiltirish yoki bloklash bilan qoʻrqitish.",
  },
  actionsTitle: "Nima qilish kerak",
  actions: {
    red: [
      "Havolani ochmang va hech qanday faylni oʻrnatmang.",
      "Hech kimga SMS-kod, parol, PIN yoki karta maʼlumotlarini aytmang.",
      "Maʼlumot berib qoʻygan boʻlsangiz — bank ilovasida kartani darhol bloklang va karta orqasidagi raqamga qoʻngʻiroq qiling.",
      "Ichki ishlar vazirligi ishonch telefoni: 1102.",
    ],
    yellow: [
      "Shoshilmang — firibgarlar aynan shoshiltirishadi.",
      "Bank yoki doʻkon saytini havoladan emas, ilova yoki rasmiy manzil orqali oʻzingiz oching.",
      "Sizga qoʻngʻiroq qilganlarga emas, karta orqasidagi rasmiy raqamga qoʻngʻiroq qiling.",
    ],
    green: [
      "Baribir: SMS-kod va parolni hech kimga aytmang.",
      "Shubha qolsa — yaqinlaringiz bilan maslahatlashing.",
    ],
  },
  shareButton: "Yaqinlarni ogohlantirish",
  shareCopied: "Matn nusxalandi",
  shareText: {
    red: "⚠️ Ehtiyot boʻling: bu havola/xabar firibgarlarnikiga oʻxshaydi. Shubhali havolalarni bu yerda tekshiring:",
    yellow: "Shubhali havola yoki xabar kelsa, avval bu yerda tekshiring:",
    green: "Shubhali havola yoki xabar kelsa, avval bu yerda tekshiring:",
  },
  checkAnother: "Boshqasini tekshirish",
  errors: {
    empty: "Havola yoki xabar matnini kiriting.",
    tooLong: "Matn juda uzun — eng muhim qismini qoldiring.",
    rateLimited: "Soʻrovlar juda koʻp. Bir daqiqadan keyin urinib koʻring.",
    generic: "Tekshirib boʻlmadi. Internetni tekshirib, qayta urinib koʻring.",
  },
  howTitle: "Qanday tekshiramiz",
  how: [
    "Domenni banklar, toʻlov tizimlari va davlat saytlarining rasmiy roʻyxati bilan solishtiramiz.",
    "Soxta nusxalarni qidiramiz: oʻxshatib yozilgan nomlar, arzon zonalar, IP-manzillar, APK-fayllar.",
    "Domen qachon roʻyxatdan oʻtganini tekshiramiz.",
    "Xabar matnida firibgarlar iboralarini topamiz: SMS-kod, kompensatsiya, «bank xodimi».",
  ],
  privacy: "Havolani ochmaymiz va matnni saqlamaymiz. Karta raqamlari yuborishdan oldin yashiriladi.",
  disclaimer: "Beta-versiya. Natija — maslahat, rasmiy xulosa emas.",
};

const ru: Messages = {
  metaTitle: "AntiScam — это мошенники?",
  metaDescription: "Проверьте подозрительную ссылку или сообщение: признаки мошенничества за несколько секунд.",
  beta: "бета",
  switchLang: "Oʻzbekcha",
  heroTitle: "Это мошенники?",
  heroLead: "Вставьте подозрительную ссылку или сообщение из SMS/Telegram — за несколько секунд покажем признаки мошенничества.",
  placeholder: "Вставьте ссылку или текст сообщения…",
  submit: "Проверить",
  checking: "Проверяем…",
  examplesLabel: "Попробуйте:",
  examples: [
    { label: "Поддельная оплата", value: "https://click-uz.top/pay" },
    {
      label: "«Сотрудник банка»",
      value: "Здравствуйте, я сотрудник банка. Ваша карта будет заблокирована, назовите код из СМС.",
    },
    { label: "Официальный сайт", value: "https://my.gov.uz" },
  ],
  maskedNotice: "Номер карты скрыт и не отправлен на сервер.",
  levels: {
    red: {
      title: "Есть признаки мошенничества",
      lead: "Это очень похоже на схему мошенников. Ничего не нажимайте и не сообщайте никаких данных.",
    },
    yellow: {
      title: "Будьте осторожны",
      lead: "Однозначного вывода нет, но есть подозрительные признаки.",
    },
    green: {
      title: "Признаков мошенничества не найдено",
      lead: "Проверка не исчерпывающая: новые схемы появляются каждый день.",
    },
  },
  reasonsTitle: "Что нашли",
  signals: {
    official_domain: "Официальный домен: {detail}.",
    brand_on_foreign_domain: "В адресе есть «{detail}», но сайт не принадлежит этому бренду — так делают копии.",
    brand_mention: "В адресе есть слово «{detail}», но это не официальный домен.",
    lookalike_domain: "Домен написан похоже на известное название: {detail}.",
    punycode_domain: "Домен записан особыми символами: {detail}.",
    ip_host: "Вместо названия сайта — IP-адрес. Банки так не делают.",
    userinfo_trick: "В ссылке трюк с «@»: она ведёт не туда, куда кажется.",
    apk_link: "Ссылка скачивает APK-файл — самый частый способ взломать телефон и украсть деньги с карты.",
    shortener: "Сокращённая ссылка — не видно, куда она ведёт.",
    telegram_link: "Это ссылка на Telegram-канал или бота — создать такой может кто угодно. Проверьте название и подписчиков.",
    cheap_tld: "Доменная зона {detail} — мошенники любят её за дешевизну.",
    bait_words: "В адресе слова-приманки: {detail}.",
    no_https: "Сайт без шифрования (http).",
    deep_subdomains: "Адрес из множества частей — так прячут настоящее имя сайта.",
    new_domain: "Домен зарегистрирован всего {detail} дн. назад.",
    young_domain: "Домен зарегистрирован недавно ({detail} дн. назад).",
    known_threat: "Ссылка есть в международной базе мошеннических сайтов.",
    sms_code: "Просят код из SMS или пароль. Сотрудники банка никогда не спрашивают коды.",
    card_request: "Просят номер или данные карты.",
    personal_data: "Просят паспортные данные, PIN-код или пароль.",
    prize_compensation: "Обещают выигрыш, компенсацию или бонус — самая частая приманка.",
    bank_impersonation: "Собеседник представляется сотрудником банка.",
    apk_install: "Предлагают установить APK-файл.",
    install_app: "Просят установить незнакомое приложение.",
    prepayment: "Просят предоплату или перевод на карту.",
    investment: "Обещают быстрый лёгкий доход или «инвестиции».",
    easy_job: "Предлагают лёгкую работу на дому или «деньги за лайки».",
    voting: "Просят проголосовать или дарят «бесплатный Premium» — так угоняют Telegram-аккаунты.",
    urgency: "Торопят или пугают блокировкой.",
  },
  actionsTitle: "Что делать",
  actions: {
    red: [
      "Не открывайте ссылку и не устанавливайте никаких файлов.",
      "Никому не сообщайте коды из SMS, пароли, PIN и данные карты.",
      "Если уже сообщили — сразу заблокируйте карту в приложении банка и позвоните по номеру на обороте карты.",
      "Телефон доверия МВД: 1102.",
    ],
    yellow: [
      "Не торопитесь — мошенники торопят специально.",
      "Открывайте сайт банка или магазина не по ссылке, а сами — через приложение или официальный адрес.",
      "Звоните не тем, кто звонил вам, а по официальному номеру на обороте карты.",
    ],
    green: [
      "И всё же: никому не сообщайте коды из SMS и пароли.",
      "Если сомнения остались — посоветуйтесь с близкими.",
    ],
  },
  shareButton: "Предупредить близких",
  shareCopied: "Текст скопирован",
  shareText: {
    red: "⚠️ Осторожно: эта ссылка/сообщение похожи на мошенничество. Подозрительные ссылки проверяйте здесь:",
    yellow: "Пришла подозрительная ссылка или сообщение? Сначала проверьте здесь:",
    green: "Пришла подозрительная ссылка или сообщение? Сначала проверьте здесь:",
  },
  checkAnother: "Проверить другое",
  errors: {
    empty: "Вставьте ссылку или текст сообщения.",
    tooLong: "Слишком длинный текст — оставьте главное.",
    rateLimited: "Слишком много запросов. Попробуйте через минуту.",
    generic: "Не удалось проверить. Проверьте интернет и попробуйте ещё раз.",
  },
  howTitle: "Как мы проверяем",
  how: [
    "Сравниваем домен с официальным списком банков, платёжных систем и госсайтов.",
    "Ищем подделки: похожие названия, дешёвые зоны, IP-адреса, APK-файлы.",
    "Проверяем, когда зарегистрирован домен.",
    "Находим в тексте фразы мошенников: код из SMS, компенсация, «сотрудник банка».",
  ],
  privacy: "Мы не открываем ссылку и не сохраняем текст. Номера карт скрываются до отправки.",
  disclaimer: "Бета-версия. Результат — подсказка, а не официальное заключение.",
};

export const messages: Readonly<Record<Lang, Messages>> = { uz, ru };

export function formatSignal(template: string, detail?: string): string {
  return template.replace("{detail}", detail ?? "");
}
