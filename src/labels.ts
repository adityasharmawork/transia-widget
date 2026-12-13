/**
 * The switcher's own UI text — read by screen readers — in the ACTIVE
 * language. It was English everywhere ("Switch language" announced to Arabic
 * and Japanese users; audit cycle 4). Pure (no React/DOM); unknown languages
 * fall back to English, and an app can override any label via `labels`.
 */
export interface WidgetLabels {
  /** The trigger button's label, e.g. "Switch language". */
  switchLanguage: string;
  /** The word for the current language in "(current: Español)". */
  current: string;
  /** The language list's label, e.g. "Select language". */
  selectLanguage: string;
}

const L = (switchLanguage: string, current: string, selectLanguage: string): WidgetLabels => ({
  switchLanguage,
  current,
  selectLanguage,
});

const LABELS: Record<string, WidgetLabels> = {
  en: L("Switch language", "current", "Select language"),
  es: L("Cambiar idioma", "actual", "Seleccionar idioma"),
  fr: L("Changer de langue", "actuelle", "Choisir la langue"),
  de: L("Sprache wechseln", "aktuell", "Sprache auswählen"),
  it: L("Cambia lingua", "attuale", "Seleziona la lingua"),
  pt: L("Mudar idioma", "atual", "Selecionar idioma"),
  nl: L("Taal wijzigen", "huidige", "Taal kiezen"),
  sv: L("Byt språk", "nuvarande", "Välj språk"),
  da: L("Skift sprog", "nuværende", "Vælg sprog"),
  nb: L("Bytt språk", "nåværende", "Velg språk"),
  nn: L("Byt språk", "noverande", "Vel språk"),
  fi: L("Vaihda kieltä", "nykyinen", "Valitse kieli"),
  pl: L("Zmień język", "obecny", "Wybierz język"),
  cs: L("Změnit jazyk", "aktuální", "Vybrat jazyk"),
  ru: L("Сменить язык", "текущий", "Выбрать язык"),
  uk: L("Змінити мову", "поточна", "Вибрати мову"),
  tr: L("Dili değiştirin", "mevcut", "Dil seçin"),
  ar: L("تغيير اللغة", "الحالية", "اختيار اللغة"),
  he: L("החלפת שפה", "נוכחית", "בחירת שפה"),
  fa: L("تغییر زبان", "فعلی", "انتخاب زبان"),
  hi: L("भाषा बदलें", "वर्तमान", "भाषा चुनें"),
  ja: L("言語の切り替え", "現在", "言語を選択"),
  zh: L("切换语言", "当前", "选择语言"),
  "zh-Hant": L("切換語言", "目前", "選擇語言"),
  ko: L("언어 변경", "현재", "언어 선택"),
  id: L("Ganti bahasa", "saat ini", "Pilih bahasa"),
  vi: L("Đổi ngôn ngữ", "hiện tại", "Chọn ngôn ngữ"),
  th: L("เปลี่ยนภาษา", "ปัจจุบัน", "เลือกภาษา"),
  el: L("Αλλαγή γλώσσας", "τρέχουσα", "Επιλογή γλώσσας"),
  ro: L("Schimbă limba", "actuală", "Alege limba"),
  hu: L("Nyelv váltása", "jelenlegi", "Nyelv kiválasztása"),
};

/** The resolved labels plus the language they are written in ("en" when falling back). */
export type ResolvedLabels = WidgetLabels & { lang: string };

/** Base language + whether it's Traditional Chinese, without Intl.Locale (older Safari). */
function parseTag(tag: string): { lang: string; traditional: boolean } {
  const parts = tag.toLowerCase().split(/[-_]/);
  const lang = parts[0] ?? "en";
  const traditional = lang === "zh" && parts.slice(1).some((p) => ["hant", "tw", "hk", "mo"].includes(p));
  return { lang, traditional };
}

/** Labels for a BCP-47 tag: zh-Hant/zh-TW/zh-HK/zh-MO → Traditional, no → nb, else the base language. */
export function widgetLabels(locale: string | undefined, overrides: Partial<WidgetLabels> = {}): ResolvedLabels {
  let lang = "en";
  let traditional = false;
  try {
    const canonical = Intl.getCanonicalLocales(locale ?? "en")[0];
    if (typeof Intl.Locale === "function") {
      const loc = new Intl.Locale(canonical).maximize();
      lang = loc.language;
      traditional = lang === "zh" && loc.script === "Hant";
    } else {
      ({ lang, traditional } = parseTag(canonical));
    }
  } catch {
    lang = "en";
  }
  if (lang === "no") lang = "nb";
  const key = traditional ? "zh-Hant" : lang;
  const base = LABELS[key];
  const resolved = base ? { ...base, lang: key } : { ...LABELS.en, lang: "en" };
  return { ...resolved, ...Object.fromEntries(Object.entries(overrides).filter(([, v]) => typeof v === "string" && v !== "")) };
}
