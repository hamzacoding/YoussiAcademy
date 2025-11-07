import { getRequestConfig } from 'next-intl/server';
import { notFound } from 'next/navigation';

// Locales supportés
export const locales = ['fr', 'en', 'ar', 'ru'] as const;
export type Locale = (typeof locales)[number];

// Locale par défaut
export const defaultLocale: Locale = 'fr';

// RTL locales
export const rtlLocales: Locale[] = ['ar'];

export default getRequestConfig(async ({ locale }) => {
  // Validate that the incoming `locale` parameter is valid
  if (!locales.includes(locale as Locale)) notFound();

  return {
    messages: (await import(`../messages/${locale}.json`)).default
  };
});
