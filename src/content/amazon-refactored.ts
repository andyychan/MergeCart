/**
 * Amazon product parser
 * Extracts product data from amazon.com and amazon.ca
 */

import type { ProductParser } from '../lib/parser';
import type { ParsedProduct } from '../lib/types';
import { queryText, queryAttr, queryImage, makeAbsoluteUrl } from '../lib/extraction';
import { extractProductFromStructuredData } from '../lib/json-ld';
import { parsePriceString } from '../lib/pricing';

export const amazonParser: ProductParser = {
  merchant: 'Amazon',
  domain: 'amazon.com',

  canParse(url: string): boolean {
    return /amazon\.(com|ca)/.test(url) && /\/dp\/[A-Z0-9]{10}/.test(url);
  },

  parseProduct(doc: Document, url: string): ParsedProduct | null {
    try {
      // Try structured data first (most reliable)
      let product = extractProductFromStructuredData(doc);
      if (product?.title && product?.price !== undefined) {
        return normalizeAmazonProduct(product, url);
      }

      // Fallback: Custom selectors
      const title =
        queryText(
          [
            'h1 span#productTitle',
            'span#productTitle',
            'h1.product-title',
            '[data-feature-name="title"]',
          ],
          doc
        ) ||
        queryAttr(['meta[name="title"]'], 'content', doc);

      const priceText =
        queryText(
          [
            '.a-price-whole',
            '#priceblock_dealprice',
            '#priceblock_ourprice',
            '.a-price.a-text-price.a-size-medium.a-color-price',
            '[data-a-color="price"]',
            '.a-price',
          ],
          doc
        ) ||
        queryAttr(['meta[property="og:price:amount"]'], 'content', doc);

      const imageUrl =
        queryImage(['img#landingImage', 'img.a-dynamic-image'], doc) ||
        queryAttr(['meta[property="og:image"]'], 'content', doc);

      if (!title || !priceText) {
        return null;
      }

      const { price, currency } = parsePriceString(priceText);
      if (price === null) {
        return null;
      }

      return {
        title: title.substring(0, 200),
        price,
        currency: currency || 'USD',
        imageUrl: imageUrl || '',
        productUrl: url,
        merchant: 'Amazon',
        sourceDomain: new URL(url).hostname,
      };
    } catch (error) {
      console.error('[Amazon Parser] Error:', error);
      return null;
    }
  },
};

function normalizeAmazonProduct(
  product: Partial<ParsedProduct>,
  url: string
): ParsedProduct | null {
  if (!product.title) return null;

  const { price, currency } = parsePriceString(
    product.price?.toString() || ''
  );
  if (price === null) return null;

  return {
    title: product.title.substring(0, 200),
    price,
    currency: currency || product.currency || 'USD',
    imageUrl: product.imageUrl || '',
    productUrl: url,
    merchant: 'Amazon',
    sourceDomain: new URL(url).hostname,
  };
}
