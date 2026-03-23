/**
 * Chrome Storage API wrapper for persistent cart storage
 */

import { Cart, CartItem } from './types';

const STORAGE_KEY = 'mergcart_cart';

export const storageService = {
  /**
   * Get the entire cart from storage
   */
  async getCart(): Promise<Cart> {
    return new Promise((resolve) => {
      chrome.storage.local.get([STORAGE_KEY], (result: any) => {
        const cart = result[STORAGE_KEY] || { items: [], lastUpdated: Date.now() };
        resolve(cart as Cart);
      });
    });
  },

  /**
   * Save the entire cart to storage
   */
  async saveCart(cart: Cart): Promise<void> {
    return new Promise((resolve) => {
      chrome.storage.local.set(
        { [STORAGE_KEY]: { ...cart, lastUpdated: Date.now() } },
        () => resolve()
      );
    });
  },

  /**
   * Add or update an item in the cart
   */
  async addOrUpdateItem(item: CartItem): Promise<Cart> {
    const cart = await this.getCart();
    const existingIndex = cart.items.findIndex(
      (cartItem) => cartItem.productUrl === item.productUrl
    );

    if (existingIndex >= 0) {
      // Update quantity if item exists
      cart.items[existingIndex].quantity += item.quantity;
    } else {
      // Add new item
      cart.items.push(item);
    }

    await this.saveCart(cart);
    return cart;
  },

  /**
   * Remove an item from the cart by ID
   */
  async removeItem(itemId: string): Promise<Cart> {
    const cart = await this.getCart();
    cart.items = cart.items.filter((item) => item.id !== itemId);
    await this.saveCart(cart);
    return cart;
  },

  /**
   * Update quantity of an item
   */
  async updateItemQuantity(itemId: string, quantity: number): Promise<Cart> {
    const cart = await this.getCart();
    const item = cart.items.find((i) => i.id === itemId);
    if (item) {
      item.quantity = Math.max(1, quantity);
    }
    await this.saveCart(cart);
    return cart;
  },

  /**
   * Clear all items from the cart
   */
  async clearCart(): Promise<void> {
    return new Promise((resolve) => {
      chrome.storage.local.set({ [STORAGE_KEY]: { items: [], lastUpdated: Date.now() } }, () =>
        resolve()
      );
    });
  },

  /**
   * Get total item count in cart
   */
  async getCartCount(): Promise<number> {
    const cart = await this.getCart();
    return cart.items.reduce((sum, item) => sum + item.quantity, 0);
  },
};
