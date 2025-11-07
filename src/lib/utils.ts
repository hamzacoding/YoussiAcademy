import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Utility function to merge Tailwind CSS classes
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format price based on currency
 */
export function formatPrice(amount: number, currency: string = 'EUR'): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: currency,
  }).format(amount);
}

/**
 * Convert price from base currency (EUR) to target currency
 */
export async function convertCurrency(
  amount: number,
  fromCurrency: string,
  toCurrency: string
): Promise<number> {
  // TODO: Implement actual currency conversion API
  // For now, return static conversion rates
  const rates: Record<string, number> = {
    EUR: 1,
    USD: 1.1,
    DZD: 145.5,
    RUB: 95.0,
  };

  const baseAmount = amount / (rates[fromCurrency] || 1);
  return baseAmount * (rates[toCurrency] || 1);
}

/**
 * Detect user's country from IP (placeholder)
 */
export async function detectUserCountry(ip?: string): Promise<string> {
  // TODO: Implement with real GeoIP API (MaxMind, ip-api.com)
  // For now, return default
  return 'FR';
}

/**
 * Get payment methods available for a country
 */
export function getPaymentMethods(countryCode: string): string[] {
  const paymentMethodMap: Record<string, string[]> = {
    DZ: ['chargp', 'manual_ccp', 'manual_bank'],
    RU: ['tinkoff', 'sberbank'],
    FR: ['stripe'],
    default: ['stripe'],
  };

  return paymentMethodMap[countryCode] || paymentMethodMap.default;
}

/**
 * Get currency for a country
 */
export function getCurrencyForCountry(countryCode: string): string {
  const currencyMap: Record<string, string> = {
    DZ: 'DZD',
    RU: 'RUB',
    FR: 'EUR',
    US: 'USD',
  };

  // Euro zone countries
  const euroZone = ['FR', 'DE', 'IT', 'ES', 'BE', 'NL', 'PT', 'AT', 'IE', 'FI', 'GR'];
  if (euroZone.includes(countryCode)) {
    return 'EUR';
  }

  return currencyMap[countryCode] || 'USD';
}
