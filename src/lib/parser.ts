/**
 * Parser abstraction and registry for multiple e-commerce merchants
 * Each merchant has its own parser that implements the ProductParser interface
 */

import type { ParsedProduct } from './types';

/**
 * Interface that all merchant parsers must implement
 */
export interface ProductParser {
  /** Merchant name (e.g., "Amazon", "IKEA") */
  merchant: string;

  /** Primary domain (e.g., "amazon.com") */
  domain: string;

  /** Check if this parser can handle the given URL */
  canParse(url: string): boolean;

  /** Extract product data from the document and URL */
  parseProduct(doc: Document, url: string): ParsedProduct | null;
}

/**
 * Keep old interface name for backward compatibility
 */
export type Parser = ProductParser;

/**
 * Get the parser for a given URL
 * Returns the first parser that can handle the URL
 */
export function getParser(url: string): ProductParser | null {
  for (const parser of parserRegistry) {
    if (parser.canParse(url)) {
      return parser;
    }
  }
  return null;
}

/**
 * Parse a product from the current document
 */
export function parseProduct(
  doc: Document,
  url: string
): ParsedProduct | null {
  const parser = getParser(url);
  if (!parser) {
    return null;
  }
  return parser.parseProduct(doc, url);
}

/**
 * Extract product data from the current page
 * Backward compatibility wrapper
 */
export function extractProductData(url: string): ParsedProduct | null {
  // Use the document from the current page
  return parseProduct(document, url);
}

/**
 * Get all registered parsers
 */
export function getAllParsers(): ProductParser[] {
  return [...parserRegistry];
}

/**
 * Check if a URL is from a supported merchant
 */
export function isSupportedMerchant(url: string): boolean {
  return getParser(url) !== null;
}

/**
 * Get list of all supported merchants
 */
export function getSupportedMerchants(): string[] {
  return parserRegistry.map((p) => p.merchant);
}

/**
 * Registry of all available parsers
 * Import parsers from merchant-specific modules
 */
import { amazonParser } from '../content/amazon';
import { ikeaParser } from '../content/ikea';
import { walmartParser } from '../content/walmart';
import { costcoParser } from '../content/costco';
import { etsyParser } from '../content/etsy';

const parserRegistry: ProductParser[] = [
  amazonParser,
  ikeaParser,
  walmartParser,
  costcoParser,
  etsyParser,
];
