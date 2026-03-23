import React from 'react';
import { CartItem } from '../../lib/types';
import CartItemCard from './CartItemCard';

interface MerchantGroupProps {
  merchant: string;
  items: CartItem[];
  onRemoveItem: (id: string) => void;
  onUpdateQuantity: (id: string, quantity: number) => void;
}

export default function MerchantGroup({
  merchant,
  items,
  onRemoveItem,
  onUpdateQuantity,
}: MerchantGroupProps) {
  return (
    <div className="merchant-group">
      <h4 className="merchant-name">{merchant}</h4>
      <div className="merchant-items">
        {items.map((item) => (
          <CartItemCard
            key={item.id}
            item={item}
            onRemove={onRemoveItem}
            onUpdateQuantity={onUpdateQuantity}
          />
        ))}
      </div>
    </div>
  );
}
