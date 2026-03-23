/**
 * IKEA product parser
 * Extracts product data from IKEA regional sites (ikea.com, ikea.se, ikea.de, etc.)
 * Note: IKEA is a heavy SPA - uses retry logic for late-rendered content
 */

import type { ProductParser } from '../lib/parser';
import type { ParsedProduct } from '../lib/types';
import { queryText, queryAttr, queryImage, normalizeText } from '../lib/extraction';
import { extractProductFromStructuredData } from '../lib/json-ld';
import { parsePriceString } from '../lib/pricing';

export const ikeaParser: ProductParser = {
  merchant: 'IKEA',
  domain: 'ikea.com',

  canParse(url: string): boolean {
    // Match IKEA regional domains
    return /ikea\.[a-z]{2,3}/.test(url) && /\/products\//.test(url);
  },

  parseProduct(doc: Document, url: string): ParsedProduct | null {
    try {
      // Try JSON-LD first (IKEA includes product schema)
      let product = extractProductFromStructuredData(doc);
      if (product?.title && product?.price !== undefined) {
        return normalizeIkeaProduct(product, url);
      }

      // Fallback: Custom IKEA selectors
      const title =
        queryText(
          [
            'h1.notranslate',
            '[data-testid="product-title"]',
            'h1',
          ],
          doc
        ) ||
        queryAttr(['meta[property="og:title"]'], 'content', doc);

      // IKEA renders prices via JavaScript - multiple selectors
      const priceText =
        queryText(
          [
            '[data-testid="product-price"]',
            '.notranslate.mHEZU',
            '.notranslate.EhgOC',
            '[data-price]',
            '.priceText',
          ],
          doc
        ) ||
        queryAttr(['meta[property="og:price:amount"]'], 'content', doc);

      const imageUrl =
        queryImage(
          [
            '[data-testid="product-image"] img',
            'img[alt*="product"]',
            'img.productImageContainer',
          ],
          doc
        ) ||
        queryAttr(['meta[property="og:image"]'], 'content', doc);

      if (!title || !priceText) {
        return null;
      }

      const { price, currency } = parsePriceString(priceText);
      if (price === null) {
        return null;
      }

      return {
        title: normalizeText(title) || '',
        price,
        currency: currency || 'EUR', // IKEA default EUR for EU
        imageUrl: imageUrl || '',
        productUrl: url,
        merchant: 'IKEA',
        sourceDomain: new URL(url).hostname,
      };
    } catch (error) {
      console.error('[IKEA Parser] Error:', error);
      return null;
    }
  },
};

function normalizeIkeaProduct(
  product: Partial<ParsedProduct>,
  url: string
): ParsedProduct | null {
  if (!product.title) return null;

  const { price, currency } = parsePriceString(
    product.price?.toString() || ''
  );
  if (price === null) return null;

  return {
    title: normalizeText(product.title) || '',
    price,
    // IKEA in different regions uses different currencies
    currency: currency || 'EUR',
    imageUrl: product.imageUrl || '',
    productUrl: url,
    merchant: 'IKEA',
    sourceDomain: new URL(url).hostname,
  };
}
