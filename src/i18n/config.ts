export const locales = ['en', 'si', 'ta'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'en';

export const localeMeta: Record<Locale, { native: string; short: string; og: string; intl: string }> = {
  en: { native: 'English', short: 'EN', og: 'en_LK', intl: 'en-GB' },
  si: { native: 'සිංහල', short: 'සිං', og: 'si_LK', intl: 'si-LK' },
  ta: { native: 'தமிழ்', short: 'தமிழ்', og: 'ta_LK', intl: 'ta-LK' },
};

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

/** Text that exists in all three languages. */
export type L = Record<Locale, string>;

export function tx(value: L | string | undefined, locale: Locale): string {
  if (!value) return '';
  if (typeof value === 'string') return value;
  return value[locale] || value.en;
}

export const same = (text: string): L => ({ en: text, si: text, ta: text });

/** Replace {placeholders} in a dictionary string. */
export function fmt(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => (key in values ? String(values[key]) : `{${key}}`));
}
