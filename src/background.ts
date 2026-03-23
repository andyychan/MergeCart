/**
 * Background/Service Worker script
 * Handles cart operations and message passing
 */

import { storageService } from './lib/storage';
import { setupBackgroundMessageHandler } from './lib/messaging';
import { PopupMessageData, Cart, CartItem } from './lib/types';

/**
 * Generate unique ID for cart items
 */
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Message handler for popup requests
 */
async function handleMessage(message: PopupMessageData): Promise<Cart | null> {
  try {
    switch (message.type) {
      case 'ADD_TO_CART':
        if (!message.product) return null;

        const newItem: CartItem = {
          id: generateId(),
          title: message.product.title,
          price: message.product.price,
          currency: message.product.currency,
          imageUrl: message.product.imageUrl,
          productUrl: message.product.productUrl,
          merchant: message.product.merchant,
          sourceDomain: new URL(message.product.productUrl).hostname,
          quantity: 1,
          addedAt: Date.now(),
        };

        return await storageService.addOrUpdateItem(newItem);

      case 'REMOVE_FROM_CART':
        if (!message.itemId) return null;
        return await storageService.removeItem(message.itemId);

      case 'GET_CART':
        return await storageService.getCart();

      case 'CLEAR_CART':
        await storageService.clearCart();
        return { items: [], lastUpdated: Date.now() };

      case 'UPDATE_QUANTITY':
        if (!message.itemId || message.quantity === undefined) return null;
        return await storageService.updateItemQuantity(message.itemId, message.quantity);

      default:
        return null;
    }
  } catch (error) {
    console.error('Background message handler error:', error);
    return null;
  }
}

// Set up message listener
setupBackgroundMessageHandler(handleMessage);

// Update badge count whenever cart changes
storageService.getCart().then((cart) => {
  updateBadgeCount(cart.items.length);
});

/**
 * Update the extension badge to show cart item count
 */
function updateBadgeCount(count: number) {
  if (count > 0) {
    chrome.action.setBadgeText({ text: count.toString() });
    chrome.action.setBadgeBackgroundColor({ color: '#FF9500' });
  } else {
    chrome.action.setBadgeText({ text: '' });
  }
}

console.log('[MergCart] Background service worker loaded');
