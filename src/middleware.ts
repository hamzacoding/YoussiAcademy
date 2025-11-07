import createMiddleware from 'next-intl/middleware';
import { locales, defaultLocale } from './i18n';

export default createMiddleware({
  // A list of all locales that are supported
  locales,

  // Used when no locale matches
  defaultLocale,

  // Automatically detect the user's locale based on Accept-Language header
  localeDetection: true,

  // Prefix the default locale in the URL (optional)
  localePrefix: 'as-needed',
});

export const config = {
  // Match only internationalized pathnames
  matcher: ['/', '/(ar|en|fr|ru)/:path*', '/((?!api|_next|_vercel|.*\\..*).*)']
};
