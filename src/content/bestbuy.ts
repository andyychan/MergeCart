/**
 * Best Buy product parser
 */

import type { Parser } from '../lib/parser';
import type { ParsedProduct } from '../lib/types';
import { parsePrice } from '../lib/pricing';

export const bestbuyParser: Parser = {
  canParse(url: string): boolean {
    return /bestbuy\.com\/site\/.*\/\d+\.p/.test(url);
  },

  parseProduct(): ParsedProduct | null {
    try {
      const title = this.extractTitle();
      const price = this.extractPrice();
      const imageUrl = this.extractImage();

      if (!title || price === null) {
        return null;
      }

      return {
        title,
        price,
        currency: 'USD',
        imageUrl: imageUrl || '',
        productUrl: window.location.href,
        merchant: 'Best Buy',
      };
    } catch (error) {
      console.error('Best Buy parsing error:', error);
      return null;
    }
  },

  extractTitle(): string | null {
    const selectors = [
      'h1.heading-5',
      '.productTitle',
      'h1',
    ];

    for (const selector of selectors) {
      const element = document.querySelector(selector);
      if (element?.textContent) {
        const text = element.textContent.trim();
        if (text.length > 0) {
          return text;
        }
      }
    }
    return null;
  },

  extractPrice(): number | null {
    const selectors = [
      '.priceView-hero-price',
      '.priceView',
      '[class*="price"]',
    ];

    for (const selector of selectors) {
      const element = document.querySelector(selector);
      if (element?.textContent) {
        const text = element.textContent.trim();
        if (/\$/.test(text)) {
          return parsePrice(text);
        }
      }
    }
    return null;
  },

  extractImage(): string | null {
    const imageSelectors = [
      '.productImageContainer img',
      '[class*="ProductImage"] img',
      'img[alt*="product"]',
    ];

    for (const selector of imageSelectors) {
      const img = document.querySelector(selector) as HTMLImageElement;
      if (img?.src && !img.src.includes('data:')) {
        return img.src;
      }
    }
    return null;
  },
} as any;
