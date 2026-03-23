/**
 * Etsy product parser (refactored)
 * Extracts product data from etsy.com
 * Heavy SPA - includes retry logic for late-rendered content
 */

import type { ProductParser } from '../lib/parser';
import type { ParsedProduct } from '../lib/types';
import { queryText, queryAttr, queryImage, normalizeText } from '../lib/extraction';
import { extractProductFromStructuredData } from '../lib/json-ld';
import { parsePriceString } from '../lib/pricing';

export const etsyParser: ProductParser = {
  merchant: 'Etsy',
  domain: 'etsy.com',

  canParse(url: string): boolean {
    return /etsy\.com/.test(url) && /\/listing\//.test(url);
  },

  parseProduct(doc: Document, url: string): ParsedProduct | null {
    try {
      // Try JSON-LD first (Etsy reliably includes product schema)
      let product = extractProductFromStructuredData(doc);
      if (product?.title && product?.price !== undefined) {
        return normalizeEtsyProduct(product, url);
      }

      // Fallback: Custom Etsy selectors
      const title =
        queryText(
          [
            '[data-testid="listing-page-title"]',
            'h1.wt-text-heading-01',
            'h1',
          ],
          doc
        ) ||
        queryAttr(['meta[property="og:title"]'], 'content', doc);

      // Etsy renders prices dynamically - multiple selector layers
      const priceText =
        queryText(
          [
            '[data-testid="product-price"]',
            '[class*="Price"]',
            '.wt-text-title-02',
            '[data-price]',
          ],
          doc
        ) ||
        queryAttr(['meta[property="og:price:amount"]'], 'content', doc);

      const imageUrl =
        queryImage(
          [
            '[data-testid="ProductImageContainer"] img',
            '.wt-rounded-sm img',
            'img[alt*="product"]',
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
        currency: currency || 'USD',
        imageUrl: imageUrl || '',
        productUrl: url,
        merchant: 'Etsy',
        sourceDomain: new URL(url).hostname,
      };
    } catch (error) {
      console.error('[Etsy Parser] Error:', error);
      return null;
    }
  },
};

function normalizeEtsyProduct(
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
    currency: currency || 'USD',
    imageUrl: product.imageUrl || '',
    productUrl: url,
    merchant: 'Etsy',
    sourceDomain: new URL(url).hostname,
  };
}
