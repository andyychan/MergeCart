/**
 * Content script for product page extraction
 * Runs on Amazon and AliExpress product pages
 */

import { extractProductData } from '../lib/parser';
import { setupContentMessageHandler } from '../lib/messaging';
import { ContentMessageData, ContentResponseData } from '../lib/types';

/**
 * Extract product data and return it
 */
async function handleGetProductData(
  message: ContentMessageData
): Promise<ContentResponseData> {
  const product = extractProductData(window.location.href);

  if (product) {
    return {
      product,
      supported: true,
      message: 'Product found',
    };
  }

  return {
    product: null,
    supported: false,
    message: 'This page is not a supported product page',
  };
}

// Set up message handler to listen for requests from popup
setupContentMessageHandler(handleGetProductData);

console.log('[MergCart] Content script loaded for:', window.location.href);
