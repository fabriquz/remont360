import tr from "./messages/tr.json";
import uz from "./messages/uz.json";
import ru from "./messages/ru.json";
import en from "./messages/en.json";

export const LOCALES = ["uz", "ru", "en", "tr"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "uz";
export const LOCALE_NAMES: Record<Locale, string> = { uz: "O'zbekcha", ru: "Русский", en: "English", tr: "Türkçe" };

export type Messages = typeof tr;
export const messages: Record<Locale, Messages> = { tr, uz, ru, en };

export function isLocale(v: unknown): v is Locale {
  return typeof v === "string" && (LOCALES as readonly string[]).includes(v);
}

/** Para birimi tam sayı (tiyin değil, so'm) saklanır; gösterim için biçimlendirilir. */
export function formatUZS(amount: number, locale: Locale): string {
  const n = new Intl.NumberFormat("ru-RU").format(amount).replace(/ /g, ".").replace(/\s/g, ".");
  const unit = locale === "ru" ? "сум" : "so'm";
  return `${n} ${unit}`;
}
