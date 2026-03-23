import React from 'react';
import { CartItem } from '../../lib/types';

interface CartSummaryProps {
  items: CartItem[];
  onClearCart: () => void;
}

export default function CartSummary({ items }: CartSummaryProps) {
  const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const uniqueMerchants = new Set(items.map((item) => item.merchant)).size;

  return (
    <div className="cart-summary">
      <div className="summary-row">
        <span>Total Items:</span>
        <span className="summary-value">{totalItems}</span>
      </div>
      <div className="summary-row">
        <span>Merchants:</span>
        <span className="summary-value">{uniqueMerchants}</span>
      </div>
      <div className="summary-row summary-total">
        <span>Subtotal:</span>
        <span className="summary-value">${totalPrice.toFixed(2)}</span>
      </div>
      <p className="summary-note">*Does not include shipping or taxes</p>
    </div>
  );
}
