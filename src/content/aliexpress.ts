/**
 * AliExpress product parser
 */

import type { Parser } from '../lib/parser';
import type { ParsedProduct } from '../lib/types';
import { parsePrice, extractCurrency } from '../lib/pricing';

export const aliexpressParser: Parser = {
  canParse(url: string): boolean {
    return /aliexpress\.com\/.+?\/\d+\.html/.test(url);
  },

  parseProduct(): ParsedProduct | null {
    try {
      const title = (aliexpressParser as any).extractTitle();
      const price = (aliexpressParser as any).extractPrice();
      const imageUrl = (aliexpressParser as any).extractImage();

      if (!title || price === null) {
        return null;
      }

      return {
        title,
        price,
        currency: (aliexpressParser as any).extractCurrency(),
        imageUrl: imageUrl || '',
        productUrl: window.location.href,
        merchant: 'AliExpress',
      };
    } catch (error) {
      console.error('AliExpress parsing error:', error);
      return null;
    }
  },

  extractTitle(): string | null {
    const selectors = [
      'h1.product-title',
      'h1[class*="title"]',
      '.product-name',
      '.product-title-text',
      'span.p-title-text',
    ];

    for (const selector of selectors) {
      const element = document.querySelector(selector);
      if (element && element.textContent) {
        return element.textContent.trim();
      }
    }

    return null;
  },

  extractPrice(): number | null {
    // AliExpress usually has a price in the format "US $12.99" or similar
    const selectors = [
      '.product-price-value',
      'span.search-card-e-price-main',
      '.sale-price',
      '[class*="price"]',
    ];

    for (const selector of selectors) {
      const elements = document.querySelectorAll(selector);
      for (const element of elements) {
        if (element && element.textContent) {
          const text = element.textContent.trim();
          // Look for price pattern ($ or currency symbol followed by numbers)
          if (/[\$£€¥₹]|USD|EUR|GBP/.test(text)) {
            return parsePrice(text);
          }
        }
      }
    }

    return null;
  },

  extractImage(): string | null {
    const imageSelectors = [
      '.gallery-preview-inner img',
      'img.product-img',
      '[class*="gallery"] img',
      '.product-image img',
    ];

    for (const selector of imageSelectors) {
      const img = document.querySelector(selector) as HTMLImageElement;
      if (img && img.src) {
        // AliExpress uses srcset and lazy loading, try to get full URL
        let src = img.src || img.dataset.src;
        if (src && !src.startsWith('data:')) {
          return src;
        }
      }
    }

    return null;
  },

  extractCurrency(): string {
    const pageText = document.body.innerText;
    if (pageText.includes('US $')) return 'USD';
    if (pageText.includes('€')) return 'EUR';
    if (pageText.includes('£')) return 'GBP';
    return 'USD';
  },
} as any;
