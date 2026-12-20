import type { Locale } from '../config';
import en, { type Dict } from './en';
import si from './si';
import ta from './ta';

const dictionaries: Record<Locale, Dict> = { en, si, ta };

/** Server-side only: client components read the active dictionary from <I18nProvider>. */
export const getDict = (locale: Locale): Dict => dictionaries[locale];
export type { Dict };
