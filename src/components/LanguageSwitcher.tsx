"use client";

import { usePathname, useRouter } from 'next/navigation';
import { locales, type Locale } from '@/i18n';

const languageNames: Record<Locale, string> = {
  fr: 'Français',
  en: 'English',
  ar: 'العربية',
  ru: 'Русский',
};

export default function LanguageSwitcher() {
  const pathname = usePathname();
  const router = useRouter();

  const changeLanguage = (newLocale: Locale) => {
    // Extract the current locale from the pathname
    const segments = pathname.split('/');
    const currentLocale = locales.includes(segments[1] as Locale) ? segments[1] : null;

    let newPath: string;
    if (currentLocale) {
      // Replace current locale with new locale
      segments[1] = newLocale;
      newPath = segments.join('/');
    } else {
      // Add new locale prefix
      newPath = `/${newLocale}${pathname}`;
    }

    router.push(newPath);
  };

  // Get current locale from pathname
  const segments = pathname.split('/');
  const currentLocale = (locales.includes(segments[1] as Locale) ? segments[1] : 'fr') as Locale;

  return (
    <div className="relative inline-block">
      <select
        value={currentLocale}
        onChange={(e) => changeLanguage(e.target.value as Locale)}
        className="appearance-none bg-white border border-champagne-300 rounded-lg px-4 py-2 pr-8 text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent cursor-pointer"
        aria-label="Change language"
      >
        {locales.map((locale) => (
          <option key={locale} value={locale}>
            {languageNames[locale]}
          </option>
        ))}
      </select>
      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-pearl-700">
        <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
          <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
        </svg>
      </div>
    </div>
  );
}
