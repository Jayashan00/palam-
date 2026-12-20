import { localeMeta, type Locale } from '@/i18n/config';

const digits = new Intl.NumberFormat('en-LK');
const compactFmt = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });

const currencyLabel: Record<Locale, string> = { en: 'LKR', si: 'රු.', ta: 'ரூ.' };

export const num = (n: number) => digits.format(n);
export const compact = (n: number) => compactFmt.format(n);

export function money(amount: number, locale: Locale): string {
  return `${currencyLabel[locale]} ${digits.format(amount)}`;
}

export function moneyShort(amount: number, locale: Locale): string {
  return `${currencyLabel[locale]} ${compactFmt.format(amount)}`;
}

export function salaryRange(min: number, max: number, locale: Locale): string {
  if (min === max) return money(min, locale);
  return `${currencyLabel[locale]} ${digits.format(min)} – ${digits.format(max)}`;
}

export function dateText(iso: string, locale: Locale, withYear = true): string {
  try {
    return new Intl.DateTimeFormat(localeMeta[locale].intl, {
      day: 'numeric',
      month: 'short',
      ...(withYear ? { year: 'numeric' } : {}),
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

export function monthText(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(localeMeta[locale].intl, { month: 'short' }).format(new Date(iso));
}

const DAY = 86_400_000;

export function daysSince(iso: string, now = Date.now()): number {
  return Math.max(0, Math.floor((now - new Date(iso).getTime()) / DAY));
}

export function timeAgo(iso: string, locale: Locale, now = Date.now()): string {
  const rtf = new Intl.RelativeTimeFormat(localeMeta[locale].intl.slice(0, 2), { numeric: 'auto' });
  const diff = new Date(iso).getTime() - now;
  const abs = Math.abs(diff);
  if (abs < 3_600_000) return rtf.format(Math.round(diff / 60_000), 'minute');
  if (abs < DAY) return rtf.format(Math.round(diff / 3_600_000), 'hour');
  if (abs < 30 * DAY) return rtf.format(Math.round(diff / DAY), 'day');
  if (abs < 365 * DAY) return rtf.format(Math.round(diff / (30 * DAY)), 'month');
  return rtf.format(Math.round(diff / (365 * DAY)), 'year');
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}

export function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'job'
  );
}

export const uid = (prefix: string) => `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
