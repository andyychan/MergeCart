/**
 * Walmart product parser (refactored)
 * Extracts product data from walmart.com and regional sites
 * Handles price ranges, unit pricing, and variable layouts
 */

import type { ProductParser } from '../lib/parser';
import type { ParsedProduct } from '../lib/types';
import { queryText, queryAttr, queryImage, normalizeText } from '../lib/extraction';
import { extractProductFromStructuredData } from '../lib/json-ld';
import { parsePriceString } from '../lib/pricing';

export const walmartParser: ProductParser = {
  merchant: 'Walmart',
  domain: 'walmart.com',

  canParse(url: string): boolean {
    return /walmart\.com/.test(url) && (/\/ip\//.test(url) || /\/product\//.test(url));
  },

  parseProduct(doc: Document, url: string): ParsedProduct | null {
    try {
      // Try structured data (Walmart includes JSON-LD)
      let product = extractProductFromStructuredData(doc);
      if (product?.title && product?.price !== undefined) {
        return normalizeWalmartProduct(product, url);
      }

      // Fallback: Custom Walmart selectors
      const title =
        queryText(
          [
            '[data-testid="product-title"]',
            'h1',
            '[class*="ProductTitle"]',
          ],
          doc
        ) ||
        queryAttr(['meta[property="og:title"]'], 'content', doc);

      // Walmart has complex price structure with possible ranges
      const priceText =
        queryText(
          [
            '[data-testid="product-price"]',
            '[class*="Price"]',
            '.price',
            '[data-price]',
          ],
          doc
        ) ||
        queryAttr(['meta[property="og:price:amount"]'], 'content', doc);

      const imageUrl =
        queryImage(
          [
            '[data-testid="ProductImageContainer"] img',
            'img[alt*="product"]',
            'img.product-image',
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
        merchant: 'Walmart',
        sourceDomain: new URL(url).hostname,
      };
    } catch (error) {
      console.error('[Walmart Parser] Error:', error);
      return null;
    }
  },
};

function normalizeWalmartProduct(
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
    merchant: 'Walmart',
    sourceDomain: new URL(url).hostname,
  };
}
