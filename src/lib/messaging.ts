/**
 * Message passing utilities for communication between background, content, and popup scripts
 */

import { ContentMessageData, ContentResponseData, PopupMessageData, Cart, CartItem } from './types';

/**
 * Send a message from popup to content script requesting product data
 */
export async function getProductDataFromContent(): Promise<ContentResponseData> {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab.id) {
      throw new Error('No active tab');
    }

    const response = await chrome.tabs.sendMessage(tab.id, {
      type: 'GET_PRODUCT_DATA',
    } as ContentMessageData);

    return response as ContentResponseData;
  } catch (error) {
    return {
      product: null,
      supported: false,
      message: 'Could not communicate with content script',
    };
  }
}

/**
 * Send a message from popup to background script
 */
export async function sendToBackground(
  message: PopupMessageData & { type: string }
): Promise<Cart | null> {
  try {
    const response = await chrome.runtime.sendMessage(message);
    return response as Cart | null;
  } catch (error) {
    console.error('Error sending message to background:', error);
    return null;
  }
}

/**
 * Content script message handler
 */
export function setupContentMessageHandler(
  handler: (message: ContentMessageData) => Promise<ContentResponseData>
) {
  chrome.runtime.onMessage.addListener((request: any, sender: any, sendResponse: any) => {
    if (request.type === 'GET_PRODUCT_DATA') {
      handler(request as ContentMessageData)
        .then((response) => sendResponse(response))
        .catch((error) => {
          sendResponse({
            product: null,
            supported: false,
            message: error.message,
          });
        });
      return true; // Keep the message channel open for async response
    }
  });
}

/**
 * Background script message handler
 */
export function setupBackgroundMessageHandler(
  handler: (message: PopupMessageData) => Promise<Cart | null>
) {
  chrome.runtime.onMessage.addListener((request: any, sender: any, sendResponse: any) => {
    if (
      request.type === 'ADD_TO_CART' ||
      request.type === 'REMOVE_FROM_CART' ||
      request.type === 'GET_CART' ||
      request.type === 'CLEAR_CART' ||
      request.type === 'UPDATE_QUANTITY'
    ) {
      handler(request as PopupMessageData)
        .then((response) => sendResponse(response))
        .catch((error) => {
          sendResponse(null);
        });
      return true;
    }
  });
}
