import en from '../locales/en.js';
import pt from '../locales/pt.js';
import fr from '../locales/fr.js';
import es from '../locales/es.js';

export const translations = {
  en,
  pt,
  fr,
  es,
} as const;

export type Locale = keyof typeof translations;
export type TranslationKey = keyof typeof translations.en;

/**
 * Translates a key based on the APP_LOCALE environment variable.
 * Replaces placeholders with parameters if provided.
 */
export function t(key: TranslationKey, params?: Record<string, string | number>): string {
  const envLocale = process.env.APP_LOCALE;
  const locale: Locale = (envLocale && envLocale in translations ? envLocale : 'en') as Locale;

  const dictionary = translations[locale] || translations.en;
  let text: string = dictionary[key] || translations.en[key] || key;

  if (params) {
    for (const [paramKey, paramValue] of Object.entries(params)) {
      text = text.replace(new RegExp(`{${paramKey}}`, 'g'), String(paramValue));
    }
  }

  return text;
}
