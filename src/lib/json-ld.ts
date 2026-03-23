/**
 * Structured data extraction from JSON-LD, OpenGraph, and Microdata
 * These are fallback strategies when DOM selectors fail
 */

import type { ParsedProduct } from './types';
import { getJsonLdScripts, findInJsonLd, safeJsonParse } from './extraction';

/**
 * Extract product data from JSON-LD structured data
 * Most modern e-commerce sites include this in <script type="application/ld+json">
 */
export function extractProductFromJsonLD(
  document: Document
): Partial<ParsedProduct> | null {
  const scripts = getJsonLdScripts(document);
  if (scripts.length === 0) return null;

  for (const script of scripts) {
    // Handle both single object and array of objects
    const products = Array.isArray(script) ? script : [script];

    for (const item of products) {
      const product = findInJsonLd(item, 'Product');
      if (product) {
        return parseJsonLdProduct(product);
      }
    }
  }

  return null;
}

/**
 * Parse a JSON-LD Product schema into ParsedProduct format
 */
function parseJsonLdProduct(data: any): Partial<ParsedProduct> | null {
  if (!data.name) return null;

  const title = normalizeJsonLdField(data.name);
  if (!title) return null;

  const result: Partial<ParsedProduct> = {
    title,
  };

  // Try to extract price and currency
  if (data.offers) {
    const offers = Array.isArray(data.offers) ? data.offers[0] : data.offers;
    if (offers.price) {
      result.price = parseFloat(offers.price);
      result.currency = offers.priceCurrency || 'USD';
    }
  }

  // Try to extract image
  if (data.image) {
    const images = Array.isArray(data.image) ? data.image : [data.image];
    for (const img of images) {
      if (typeof img === 'string') {
        result.imageUrl = img;
        break;
      } else if (img.url) {
        result.imageUrl = img.url;
        break;
      }
    }
  }

  // Extract URL if available
  if (data.url) {
    result.productUrl = data.url;
  }

  return result;
}

/**
 * Extract product data from OpenGraph meta tags
 * Fallback for sites that don't have JSON-LD
 */
export function extractProductFromOpenGraph(
  document: Document
): Partial<ParsedProduct> | null {
  const result: Partial<ParsedProduct> = {};

  // og:title
  const title = document
    .querySelector('meta[property="og:title"]')
    ?.getAttribute('content');
  if (title) {
    result.title = title;
  }

  // og:image
  const image = document
    .querySelector('meta[property="og:image"]')
    ?.getAttribute('content');
  if (image) {
    result.imageUrl = image;
  }

  // og:url
  const url = document
    .querySelector('meta[property="og:url"]')
    ?.getAttribute('content');
  if (url) {
    result.productUrl = url;
  }

  // og:price:amount and og:price:currency (Etsy and others use this)
  const priceAmount = document
    .querySelector('meta[property="og:price:amount"]')
    ?.getAttribute('content');
  const priceCurrency = document
    .querySelector('meta[property="og:price:currency"]')
    ?.getAttribute('content');

  if (priceAmount) {
    result.price = parseFloat(priceAmount);
    result.currency = priceCurrency || 'USD';
  }

  return Object.keys(result).length > 0 ? result : null;
}

/**
 * Extract product data from Schema.org Microdata
 * Used by some sites, less common but good fallback
 */
export function extractProductFromMicrodata(
  document: Document
): Partial<ParsedProduct> | null {
  // Find element with itemtype="https://schema.org/Product"
  const productElement = document.querySelector('[itemtype*="schema.org/Product"]');
  if (!productElement) return null;

  const result: Partial<ParsedProduct> = {};

  // Extract name
  const nameElement = productElement.querySelector('[itemprop="name"]');
  if (nameElement) {
    const title = normalizeJsonLdField(nameElement.textContent);
    if (title) {
      result.title = title;
    }
  }

  // Extract image
  const imageElement = productElement.querySelector(
    '[itemprop="image"]'
  ) as HTMLImageElement;
  if (imageElement?.src) {
    result.imageUrl = imageElement.src;
  }

  // Extract price
  const priceElement = productElement.querySelector('[itemprop="price"]');
  if (priceElement) {
    result.price = parseFloat(priceElement.textContent || '0');
  }

  const currencyElement = productElement.querySelector(
    '[itemprop="priceCurrency"]'
  );
  if (currencyElement) {
    result.currency = currencyElement.getAttribute('content') || 'USD';
  }

  // Extract URL
  const urlElement = productElement.querySelector('[itemprop="url"]');
  if (urlElement) {
    result.productUrl = urlElement.getAttribute('content') || '';
  }

  return Object.keys(result).length > 0 ? result : null;
}

/**
 * Normalize field from JSON-LD (handle arrays, nested objects, etc.)
 */
function normalizeJsonLdField(value: any): string | null {
  if (typeof value === 'string') {
    return value.trim();
  }
  if (Array.isArray(value) && value.length > 0) {
    return normalizeJsonLdField(value[0]);
  }
  if (typeof value === 'object' && value?.['@value']) {
    return value['@value'];
  }
  return null;
}

/**
 * Try all structured data extraction strategies in order
 * Returns the most complete result
 */
export function extractProductFromStructuredData(
  document: Document
): Partial<ParsedProduct> | null {
  // Strategy 1: JSON-LD (most reliable)
  const jsonLd = extractProductFromJsonLD(document);
  if (jsonLd?.title && jsonLd?.price !== undefined) {
    return jsonLd;
  }

  // Strategy 2: OpenGraph (good fallback)
  const og = extractProductFromOpenGraph(document);
  if (og?.title) {
    return { ...jsonLd, ...og };
  }

  // Strategy 3: Microdata
  const microdata = extractProductFromMicrodata(document);
  if (microdata?.title) {
    return { ...jsonLd, ...og, ...microdata };
  }

  // Merge all available data, preferring completeness
  return jsonLd || og || microdata;
}
