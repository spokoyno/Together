import type { Locale } from "@/lib/i18n/constants";
import { enCatalog } from "@/lib/i18n/en-catalog";

export type MessageKey = keyof typeof enCatalog;
export type CatalogOverride = Partial<Record<MessageKey, string>>;

// Each locale is its own chunk, so the browser only downloads the language in use.
const overrideLoaders: Record<Exclude<Locale, "en">, () => Promise<{ default: CatalogOverride }>> = {
  uk: () => import("@/lib/i18n/locales/uk"),
  es: () => import("@/lib/i18n/locales/es"),
  de: () => import("@/lib/i18n/locales/de"),
  it: () => import("@/lib/i18n/locales/it"),
  zh: () => import("@/lib/i18n/locales/zh"),
  hi: () => import("@/lib/i18n/locales/hi"),
  pt: () => import("@/lib/i18n/locales/pt"),
  ja: () => import("@/lib/i18n/locales/ja"),
  tr: () => import("@/lib/i18n/locales/tr"),
  fr: () => import("@/lib/i18n/locales/fr"),
  ko: () => import("@/lib/i18n/locales/ko"),
};

export async function loadLocaleOverrides(locale: Locale): Promise<CatalogOverride> {
  if (locale === "en") {
    return {};
  }
  const loader = overrideLoaders[locale];
  return loader ? (await loader()).default : {};
}

export function translate(
  overrides: CatalogOverride,
  key: MessageKey,
  params?: Record<string, string | number>,
): string {
  const template = overrides[key] ?? enCatalog[key] ?? String(key);
  if (!params) {
    return template;
  }
  return Object.entries(params).reduce<string>(
    (text, [name, value]) => text.replaceAll(`{${name}}`, String(value)),
    template,
  );
}

export { enCatalog };
