
import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';

import {
  removeFromCart,
  updateCartQuantity
} from '../redux/cartSlice';

import '../styles/cart.css';

// Format price in Indian Rupees
const formatPrice = (price) =>
  `₹${Number(price || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const Cart = () => {
  const cartItems = useSelector(
    (state) => state.cart.cartItems || []
  );

  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Remove product from cart
  const handleRemove = (productId) => {
    dispatch(removeFromCart(productId));
  };

  // Update product quantity with stock validation
  const handleUpdateQty = (item, quantity) => {
    const stock = Number(item.stock ?? item.countInStock ?? 0);

    if (quantity < 1 || quantity > stock) {
      return;
    }

    dispatch(
      updateCartQuantity({
        productId: item.productId,
        qty: quantity,
      })
    );
  };

  // Calculate subtotal
  const subtotal = cartItems.reduce(
    (total, item) =>
      total +
      Number(item.price || 0) *
      Number(item.qty || 0),
    0
  );

  // Calculate total quantity
  const totalItems = cartItems.reduce(
    (total, item) =>
      total + Number(item.qty || 0),
    0
  );

  // Navigate to checkout
  const handleCheckout = () => {
    if (cartItems.length > 0) {
      navigate('/checkout');
    }
  };

  // Empty cart
  if (cartItems.length === 0) {
    return (
      <main className="cart-page">
        <div className="cart-empty">

          <div className="empty-cart-icon">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
          </div>

          <span className="empty-eyebrow">
            YOUR SHOPPING BAG
          </span>

          <h1>Your Cart is Empty</h1>

          <p>
            Looks like you haven't added anything to your cart yet.
            Explore our collection and find something you love.
          </p>

          <Link
            to="/shop"
            className="cart-primary-btn"
          >
            Explore Products <span>→</span>
          </Link>

        </div>
      </main>
    );
  }

  return (
    <main className="cart-page">

      {/* Cart Header */}
      <div className="cart-header">

        <div>
          <span className="cart-eyebrow">
            YOUR SHOPPING BAG
          </span>

          <h1>Shopping Cart</h1>

          <p>
            Review your items and proceed when you're ready.
          </p>
        </div>

        <div className="cart-item-count">
          {totalItems} {totalItems === 1 ? 'ITEM' : 'ITEMS'}
        </div>

      </div>

      <div className="cart-layout">

        {/* Cart Products */}
        <section className="cart-items-section">

          <div className="cart-section-heading">
            <h2>Cart Items</h2>
            <span>{cartItems.length} Products</span>
          </div>

          <div className="cart-items-list">

            {cartItems.map((item) => {
              const stock = Number(
                item.stock ?? item.countInStock ?? 0
              );

              const quantity = Number(item.qty || 0);

              const isMaxStockReached =
                quantity >= stock;

              return (
                <article
                  className="cart-item"
                  key={item.productId}
                >

                  {/* Product Image */}
                  <div className="cart-product-image">

                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        onError={(event) => {
                          event.currentTarget.style.display = 'none';
                        }}
                      />
                    ) : (
                      <span className="cart-image-placeholder">
                        N
                      </span>
                    )}

                  </div>

                  {/* Product Information */}
                  <div className="cart-item-info">

                    <div className="cart-item-top">

                      <div>
                        <h3>{item.name}</h3>

                        <p className="cart-product-price">
                          {formatPrice(item.price)}
                        </p>

                        <p className="cart-stock-info">
                          {stock > 0
                            ? `${stock} available in stock`
                            : 'Out of stock'}
                        </p>
                      </div>

                      {/* Remove Button */}
                      <button
                        type="button"
                        className="cart-remove-btn"
                        onClick={() =>
                          handleRemove(item.productId)
                        }
                        aria-label={`Remove ${item.name} from cart`}
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.7"
                        >
                          <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6" />
                        </svg>

                        Remove
                      </button>

                    </div>

                    {/* Quantity and Total */}
                    <div className="cart-item-bottom">

                      <div className="cart-quantity">

                        {/* Decrease */}
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateQty(item, quantity - 1)
                          }
                          disabled={quantity <= 1}
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>

                        <span>{quantity}</span>

                        {/* Increase */}
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateQty(item, quantity + 1)
                          }
                          disabled={
                            stock <= 0 ||
                            isMaxStockReached
                          }
                          aria-label="Increase quantity"
                          title={
                            isMaxStockReached
                              ? 'Maximum available stock reached'
                              : 'Increase quantity'
                          }
                        >
                          +
                        </button>

                      </div>

                      <div className="cart-item-total">
                        {formatPrice(
                          Number(item.price || 0) * quantity
                        )}
                      </div>

                    </div>

                    {isMaxStockReached && stock > 0 && (
                      <p className="cart-max-stock-message">
                        Maximum available stock reached.
                      </p>
                    )}

                  </div>

                </article>
              );
            })}

          </div>

          {/* Continue Shopping */}
          <Link
            to="/shop"
            className="continue-shopping"
          >
            <span>←</span> Continue Shopping
          </Link>

        </section>

        {/* Order Summary */}
        <aside className="cart-summary">

          <div className="summary-heading">
            <h2>Order Summary</h2>
            <span>01</span>
          </div>

          <div className="summary-row">
            <span>Subtotal ({totalItems} items)</span>
            <strong>{formatPrice(subtotal)}</strong>
          </div>

          <div className="summary-row">
            <span>Shipping</span>

            <span className="shipping-note">
              Calculated at checkout
            </span>
          </div>

          <div className="summary-divider" />

          <div className="summary-total">
            <span>Estimated Total</span>
            <strong>{formatPrice(subtotal)}</strong>
          </div>

          <p className="summary-tax-note">
            Final shipping charges and applicable taxes, if any,
            will be shown at checkout.
          </p>

          {/* Checkout */}
          <button
            type="button"
            className="checkout-btn"
            onClick={handleCheckout}
          >
            Proceed to Checkout <span>→</span>
          </button>

          <div className="cart-secure-note">
            <span>✓</span>
            Secure checkout experience
          </div>

          <div className="cart-summary-footer">
            <p>Need assistance?</p>
            <Link to="/contact">
              Contact Support
            </Link>
          </div>

        </aside>

      </div>

    </main>
  );
};

export default Cart;
