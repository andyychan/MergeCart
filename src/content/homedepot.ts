/**
 * Home Depot product parser
 */

import type { Parser } from '../lib/parser';
import type { ParsedProduct } from '../lib/types';
import { parsePrice } from '../lib/pricing';

export const homedepotParser: Parser = {
  canParse(url: string): boolean {
    return /homedepot\.com\/p\/\d+/.test(url);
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
        merchant: 'Home Depot',
      };
    } catch (error) {
      console.error('Home Depot parsing error:', error);
      return null;
    }
  },

  extractTitle(): string | null {
    const selectors = [
      'h1.hdGrey',
      'h1[class*="title"]',
      '.product-title',
    ];

    for (const selector of selectors) {
      const element = document.querySelector(selector);
      if (element?.textContent) {
        return element.textContent.trim();
      }
    }
    return null;
  },

  extractPrice(): number | null {
    const selectors = [
      '[data-testid="product_price"]',
      '.price',
      '[class*="Price"]',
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
      '.product-image img',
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
