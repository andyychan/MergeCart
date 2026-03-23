/**
 * Price parsing utilities - handles multiple formats and currencies
 */

/**
 * Parse a price string to extract price and currency
 * Handles:
 * - "$19.99" → { price: 19.99, currency: "USD" }
 * - "kr 399" or "399 kr" → { price: 399, currency: "SEK" }
 * - "€19,99" or "19.99 EUR" → { price: 19.99, currency: "EUR" }
 * - "$15.99 - $19.99" → { price: 15.99, currency: "USD" } (uses minimum)
 * - "$99.99/month" → { price: 99.99, currency: "USD" }
 * - "₹1,500" → { price: 1500, currency: "INR" }
 */
export function parsePriceString(
  raw: string | null | undefined
): { price: number | null; currency: string } {
  if (!raw || raw.trim().length === 0) {
    return { price: null, currency: 'USD' };
  }

  // Extract currency first
  const currency = extractCurrency(raw);

  // Remove currency symbols and common noise
  let cleaned = raw
    .replace(/[$€£¥₹₽¢]/g, '')
    .replace(/USD|EUR|GBP|JPY|SEK|INR|CAD|AUD|NZD|CHF/gi, '')
    .trim();

  // Handle price ranges - use minimum price
  if (cleaned.includes('-')) {
    const parts = cleaned.split('-').map((p) => p.trim());
    cleaned = parts[0]; // Use first (minimum) price
  }

  // Remove common suffixes
  cleaned = cleaned
    .replace(/\/month|\/per month|\/mo|\/yr|\/year|\/unit|\/each/gi, '')
    .trim();

  // Extract all numbers (could be comma or period separated)
  const numberMatch = cleaned.match(/[\d,\.]+/);
  if (!numberMatch) {
    return { price: null, currency };
  }

  const numberStr = numberMatch[0];

  // Determine decimal separator
  // If we have both comma and period, the last one is decimal
  const lastCommaIdx = numberStr.lastIndexOf(',');
  const lastPeriodIdx = numberStr.lastIndexOf('.');

  let price = 0;
  if (lastCommaIdx > lastPeriodIdx) {
    // Comma is decimal: 1.234,56 → 1234.56
    price = parseFloat(numberStr.replace(/\./g, '').replace(',', '.'));
  } else if (lastPeriodIdx > lastCommaIdx) {
    // Period is decimal: 1,234.56 → 1234.56
    price = parseFloat(numberStr.replace(/,/g, ''));
  } else if (lastCommaIdx >= 0) {
    // Only comma, probably decimal: 19,99 → 19.99
    price = parseFloat(numberStr.replace(',', '.'));
  } else {
    // Only numbers
    price = parseFloat(numberStr);
  }

  // Validate price
  if (isNaN(price) || price < 0) {
    return { price: null, currency };
  }

  return { price, currency };
}

/**
 * Extract currency from a price string
 */
export function extractCurrency(priceString: string): string {
  if (!priceString) return 'USD';

  // Symbol-based detection
  if (priceString.includes('$')) return 'USD';
  if (priceString.includes('€')) return 'EUR';
  if (priceString.includes('£')) return 'GBP';
  if (priceString.includes('¥')) return 'JPY';
  if (priceString.includes('₹')) return 'INR';
  if (priceString.includes('₽')) return 'RUB';

  // Code-based detection
  if (/USD|usd/.test(priceString)) return 'USD';
  if (/EUR|eur/.test(priceString)) return 'EUR';
  if (/GBP|gbp/.test(priceString)) return 'GBP';
  if (/JPY|jpy/.test(priceString)) return 'JPY';
  if (/INR|inr/.test(priceString)) return 'INR';
  if (/CAD|cad/.test(priceString)) return 'CAD';
  if (/AUD|aud/.test(priceString)) return 'AUD';
  if (/SEK|sek|kr/.test(priceString)) return 'SEK';
  if (/DKK|dkk/.test(priceString)) return 'DKK';
  if (/NOK|nok/.test(priceString)) return 'NOK';
  if (/CHF|chf/.test(priceString)) return 'CHF';

  return 'USD'; // Default fallback
}

/**
 * Validate if a price is reasonable
 */
export function isValidPrice(price: number | null): boolean {
  if (price === null || price === undefined) return false;
  if (isNaN(price)) return false;
  if (price < 0) return false;
  if (price > 1000000) return false; // Unreasonably high
  return true;
}

/**
 * Format price for display
 */
export function formatPrice(price: number, currency: string = 'USD'): string {
  try {
    const formatter = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return formatter.format(price);
  } catch (e) {
    // Unsupported currency, use symbol fallback
    const symbols: Record<string, string> = {
      USD: '$',
      EUR: '€',
      GBP: '£',
      JPY: '¥',
      INR: '₹',
      SEK: 'kr',
    };
    const symbol = symbols[currency] || currency;
    return `${symbol}${price.toFixed(2)}`;
  }
}

/**
 * Parse price from DOM (old simple function, kept for backwards compatibility)
 */
export function parsePrice(priceString: string): number {
  const { price } = parsePriceString(priceString);
  return price ?? 0;
}
