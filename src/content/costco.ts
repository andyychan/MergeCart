/**
 * Costco product parser
 * Extracts product data from costco.com
 * Handles "Call for price" gracefully and unit pricing
 */

import type { ProductParser } from '../lib/parser';
import type { ParsedProduct } from '../lib/types';
import { queryText, queryAttr, queryImage, normalizeText } from '../lib/extraction';
import { extractProductFromStructuredData } from '../lib/json-ld';
import { parsePriceString } from '../lib/pricing';

export const costcoParser: ProductParser = {
  merchant: 'Costco',
  domain: 'costco.com',

  canParse(url: string): boolean {
    return /costco\.com/.test(url) && /\/product\//.test(url);
  },

  parseProduct(doc: Document, url: string): ParsedProduct | null {
    try {
      // Try JSON-LD first
      let product = extractProductFromStructuredData(doc);
      if (product?.title && product?.price !== undefined && product.price > 0) {
        return normalizeCostcoProduct(product, url);
      }

      // Fallback: Custom Costco selectors
      const title =
        queryText(
          [
            '[data-testid="product-title"]',
            'h1.product-title',
            'h1',
          ],
          doc
        ) ||
        queryAttr(['meta[property="og:title"]'], 'content', doc);

      // Costco can have "Call for Price" - check multiple selectors
      let priceText = queryText(
        [
          '[data-testid="product-price"]',
          '.product-price',
          '[class*="Price"]',
          '.price',
        ],
        doc
      );

      // Skip if it says "Call for Price"
      if (priceText && /call for price/i.test(priceText)) {
        return null;
      }

      priceText =
        priceText ||
        queryAttr(['meta[property="og:price:amount"]'], 'content', doc);

      const imageUrl =
        queryImage(
          [
            '[data-testid="product-image"] img',
            'img.product-image',
            'img[alt*="product"]',
          ],
          doc
        ) ||
        queryAttr(['meta[property="og:image"]'], 'content', doc);

      if (!title || !priceText) {
        return null;
      }

      const { price, currency } = parsePriceString(priceText);
      if (price === null || price === 0) {
        return null;
      }

      return {
        title: normalizeText(title) || '',
        price,
        currency: currency || 'USD',
        imageUrl: imageUrl || '',
        productUrl: url,
        merchant: 'Costco',
        sourceDomain: new URL(url).hostname,
      };
    } catch (error) {
      console.error('[Costco Parser] Error:', error);
      return null;
    }
  },
};

function normalizeCostcoProduct(
  product: Partial<ParsedProduct>,
  url: string
): ParsedProduct | null {
  if (!product.title) return null;

  const { price, currency } = parsePriceString(
    product.price?.toString() || ''
  );
  if (price === null || price === 0) return null;

  return {
    title: normalizeText(product.title) || '',
    price,
    currency: currency || 'USD',
    imageUrl: product.imageUrl || '',
    productUrl: url,
    merchant: 'Costco',
    sourceDomain: new URL(url).hostname,
  };
}
