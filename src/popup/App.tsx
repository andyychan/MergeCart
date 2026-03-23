import React, { useEffect, useState } from 'react';
import { Cart, CartItem, ParsedProduct } from '../lib/types';
import { getProductDataFromContent, sendToBackground } from '../lib/messaging';
import CartItemCard from './components/CartItemCard';
import CartSummary from './components/CartSummary';
import MerchantGroup from './components/MerchantGroup';

export function App() {
  const [cart, setCart] = useState<Cart | null>(null);
  const [currentProduct, setCurrentProduct] = useState<ParsedProduct | null>(null);
  const [pageSupported, setPageSupported] = useState<boolean>(false);
  const [message, setMessage] = useState<string>('');
  const [loading, setLoading] = useState(true);

  // Load cart on mount
  useEffect(() => {
    loadCart();
    checkCurrentPage();
  }, []);

  async function loadCart() {
    const response = await sendToBackground({ type: 'GET_CART' });
    if (response) {
      setCart(response);
    }
    setLoading(false);
  }

  async function checkCurrentPage() {
    const result = await getProductDataFromContent();
    if (result.supported && result.product) {
      setCurrentProduct(result.product);
      setPageSupported(true);
      setMessage('');
    } else {
      setCurrentProduct(null);
      setPageSupported(false);
      setMessage(result.message || 'Unsupported page');
    }
  }

  async function handleAddToCart() {
    if (!currentProduct) return;

    const response = await sendToBackground({
      type: 'ADD_TO_CART',
      product: currentProduct,
    });

    if (response) {
      setCart(response);
      setMessage('Added to cart!');
      setTimeout(() => setMessage(''), 2000);
    }
  }

  async function handleRemoveItem(itemId: string) {
    const response = await sendToBackground({
      type: 'REMOVE_FROM_CART',
      itemId,
    });

    if (response) {
      setCart(response);
    }
  }

  async function handleClearCart() {
    if (confirm('Are you sure you want to clear the entire cart?')) {
      const response = await sendToBackground({ type: 'CLEAR_CART' });
      if (response) {
        setCart(response);
      }
    }
  }

  async function handleUpdateQuantity(itemId: string, quantity: number) {
    const response = await sendToBackground({
      type: 'UPDATE_QUANTITY',
      itemId,
      quantity,
    });

    if (response) {
      setCart(response);
    }
  }

  if (loading) {
    return <div className="popup-container"><p>Loading...</p></div>;
  }

  // Group items by merchant
  const groupedItems = cart?.items.reduce((acc, item) => {
    if (!acc[item.merchant]) {
      acc[item.merchant] = [];
    }
    acc[item.merchant].push(item);
    return acc;
  }, {} as Record<string, CartItem[]>) || {};

  return (
    <div className="popup-container">
      {/* Current Page Section */}
      {pageSupported ? (
        <div className="current-page-section">
          <h3>Current Item</h3>
          {currentProduct && (
            <div className="current-product">
              <img
                src={currentProduct.imageUrl}
                alt={currentProduct.title}
                className="product-image"
              />
              <div className="product-info">
                <p className="product-title">{currentProduct.title}</p>
                <p className="product-merchant">{currentProduct.merchant}</p>
                <p className="product-price">
                  {currentProduct.currency === 'USD' ? '$' : '€'}
                  {currentProduct.price.toFixed(2)}
                </p>
              </div>
              <button className="btn btn-primary" onClick={handleAddToCart}>
                Add to Cart
              </button>
            </div>
          )}
          {message && <p className="message">{message}</p>}
          <div className="divider" />
        </div>
      ) : (
        <div className="unsupported-section">
          <p className="unsupported-message">📌 {message}</p>
          <div className="divider" />
        </div>
      )}

      {/* Cart Section */}
      <div className="cart-section">
        <div className="cart-header">
          <h3>Your Cart</h3>
          {cart && cart.items.length > 0 && (
            <button className="btn btn-danger btn-small" onClick={handleClearCart}>
              Clear
            </button>
          )}
        </div>

        {cart && cart.items.length === 0 ? (
          <p className="empty-state">Your cart is empty</p>
        ) : (
          <>
            {Object.entries(groupedItems).map(([merchant, items]) => (
              <MerchantGroup
                key={merchant}
                merchant={merchant}
                items={items}
                onRemoveItem={handleRemoveItem}
                onUpdateQuantity={handleUpdateQuantity}
              />
            ))}
          </>
        )}
      </div>

      {/* Summary Section */}
      {cart && cart.items.length > 0 && (
        <CartSummary
          items={cart.items}
          onClearCart={handleClearCart}
        />
      )}
    </div>
  );
}
