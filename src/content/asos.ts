/**
 * ASOS product parser
 */

import type { Parser } from '../lib/parser';
import type { ParsedProduct } from '../lib/types';
import { parsePrice } from '../lib/pricing';

export const asosParser: Parser = {
  canParse(url: string): boolean {
    return /asos\.com\/.+\/prd\/\d+/.test(url);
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
        merchant: 'ASOS',
      };
    } catch (error) {
      console.error('ASOS parsing error:', error);
      return null;
    }
  },

  extractTitle(): string | null {
    const selectors = [
      'h1[class*="ProductTitle"]',
      'h1',
      '[class*="title"]',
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
      '[class*="ProductPrice"]',
      '[class*="price"]',
      '.price',
    ];

    for (const selector of selectors) {
      const element = document.querySelector(selector);
      if (element?.textContent) {
        const text = element.textContent.trim();
        if (/[\$£€]/.test(text)) {
          return parsePrice(text);
        }
      }
    }
    return null;
  },

  extractImage(): string | null {
    const imageSelectors = [
      '[class*="ProductImage"] img',
      '.product-image img',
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
