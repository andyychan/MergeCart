/**
 * eBay product parser
 */

import type { Parser } from '../lib/parser';
import type { ParsedProduct } from '../lib/types';
import { parsePrice } from '../lib/pricing';

export const ebayParser: Parser = {
  canParse(url: string): boolean {
    return /ebay\.com\/itm\/\d+/.test(url);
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
        merchant: 'eBay',
      };
    } catch (error) {
      console.error('eBay parsing error:', error);
      return null;
    }
  },

  extractTitle(): string | null {
    const selectors = [
      'h1.it-title',
      '.it-title',
      'h1[class*="title"]',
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
      '.vi-VR-cvipPrice',
      '.vi-acc-del-range',
      '[itemprop="price"]',
      '.notranslate.vi-VR-cvipPrice',
    ];

    for (const selector of selectors) {
      const element = document.querySelector(selector);
      if (element?.textContent) {
        const text = element.textContent.trim();
        if (/[\$£€]|to|USD/.test(text)) {
          return parsePrice(text);
        }
      }
    }
    return null;
  },

  extractImage(): string | null {
    const imageSelectors = [
      '#icImg',
      'img.vi_image',
      '.vi-content img',
      '[role="presentation"] img',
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
