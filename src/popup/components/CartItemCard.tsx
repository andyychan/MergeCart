import React from 'react';
import { CartItem } from '../../lib/types';

interface CartItemCardProps {
  item: CartItem;
  onRemove: (id: string) => void;
  onUpdateQuantity: (id: string, quantity: number) => void;
}

export default function CartItemCard({
  item,
  onRemove,
  onUpdateQuantity,
}: CartItemCardProps) {
  return (
    <div className="cart-item-card">
      <img src={item.imageUrl} alt={item.title} className="item-image" />
      <div className="item-content">
        <p className="item-title">{item.title}</p>
        <p className="item-merchant">{item.merchant}</p>
        <p className="item-price">${item.price.toFixed(2)}</p>
      </div>
      <div className="item-actions">
        <div className="quantity-control">
          <button
            className="qty-btn"
            onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
            disabled={item.quantity <= 1}
          >
            −
          </button>
          <span className="qty-display">{item.quantity}</span>
          <button
            className="qty-btn"
            onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
          >
            +
          </button>
        </div>
        <a
          href={item.productUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-link"
        >
          Open
        </a>
        <button
          className="btn btn-icon btn-remove"
          onClick={() => onRemove(item.id)}
          title="Remove from cart"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
