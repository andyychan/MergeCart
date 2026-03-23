/**
 * Core type definitions for MergCart extension
 */

export interface CartItem {
  id: string;
  title: string;
  price: number;
  currency: string;
  imageUrl: string;
  productUrl: string;
  merchant: string;
  sourceDomain: string;
  quantity: number;
  addedAt: number;
}

export interface MerchantCart {
  merchant: string;
  items: CartItem[];
}

export interface Cart {
  items: CartItem[];
  lastUpdated: number;
}

export interface ParsedProduct {
  title: string;
  price: number;
  currency: string;
  imageUrl: string;
  productUrl: string;
  merchant: string;
  sourceDomain?: string;
}

export interface ContentMessageData {
  type: 'GET_PRODUCT_DATA';
}

export interface ContentResponseData {
  product: ParsedProduct | null;
  supported: boolean;
  message: string;
  diagnostics?: {
    detectedMerchant: string | null;
    extractionAttempts: string[];
  };
}

export interface PopupMessageData {
  type: 'ADD_TO_CART' | 'REMOVE_FROM_CART' | 'GET_CART' | 'CLEAR_CART' | 'UPDATE_QUANTITY';
  product?: ParsedProduct;
  itemId?: string;
  quantity?: number;
}
