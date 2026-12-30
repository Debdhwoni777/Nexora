
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

import { addToCart } from '../redux/cartSlice';
import '../styles/product.css';

const ProductCard = ({ product }) => {
  const [imageError, setImageError] = useState(false);
  const [added, setAdded] = useState(false);

  const dispatch = useDispatch();

  const cartItems = useSelector(
    (state) => state.cart.cartItems || []
  );

  if (!product) return null;

  const {
    _id,
    name = 'Unnamed Product',
    price = 0,
    imageUrl,
    category = 'General',
  } = product;

  // Support both stock field names
  const stock = Number(
    product.stock ?? product.countInStock ?? 0
  );

  const numericPrice = Number(price);

  const formattedPrice = (
    Number.isFinite(numericPrice) ? numericPrice : 0
  ).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const existingItem = cartItems.find(
    (item) => item.productId === _id
  );

  const currentQty = Number(existingItem?.qty || 0);

  const isOutOfStock = !Number.isFinite(stock) || stock <= 0;

  const isMaxStockReached = currentQty >= stock;

  const hasValidImage = Boolean(imageUrl) && !imageError;

  // Add product to cart
  const handleAddToCart = () => {
    if (!_id || isOutOfStock || isMaxStockReached) return;

    dispatch(
      addToCart({
        productId: _id,
        name,
        price: numericPrice,
        imageUrl,
        stock,
        category,
        qty: currentQty + 1,
      })
    );

    setAdded(true);

    setTimeout(() => {
      setAdded(false);
    }, 1500);
  };

  return (
    <article className="product-card">

      {/* PRODUCT IMAGE */}
      <div className="product-image-wrapper">

        {hasValidImage ? (
          <img
            src={imageUrl}
            alt={name}
            className="product-image"
            loading="lazy"
            decoding="async"
            onError={() => setImageError(true)}
          />
        ) : (
          <div
            className="product-image-placeholder"
            role="img"
            aria-label={`Image unavailable for ${name}`}
          >
            <span className="placeholder-icon">◇</span>
            <span>Image unavailable</span>
          </div>
        )}

        {/* STOCK STATUS */}
        <span
          className={`stock-badge ${
            isOutOfStock ? 'out-of-stock' : 'in-stock'
          }`}
        >
          <span className="stock-indicator" />
          {isOutOfStock ? 'Out of Stock' : 'In Stock'}
        </span>

        <div className="product-image-overlay">
          <span>Explore Product</span>
        </div>

      </div>

      {/* PRODUCT DETAILS */}
      <div className="product-info">

        <div className="product-category-row">
          <span className="product-category">
            {category}
          </span>

          <span className="product-stock-text">
            {isOutOfStock
              ? 'Unavailable'
              : `${stock - currentQty} Available`}
          </span>
        </div>

        <h3 className="product-name" title={name}>
          {name}
        </h3>

        <div className="product-price-section">
          <span className="price-label">
            Price
          </span>

          <p className="price">
            <span className="currency-symbol">₹</span>
            {formattedPrice}
          </p>
        </div>

        {/* VIEW DETAILS */}
        <Link
          to={_id ? `/product/${_id}` : '#'}
          className="product-view-btn"
          aria-label={`View details for ${name}`}
          onClick={(event) => {
            if (!_id) event.preventDefault();
          }}
        >
          <span>View Details</span>
          <span className="product-btn-arrow">↗</span>
        </Link>

        {/* ADD TO CART */}
        <button
          type="button"
          className="product-add-cart-btn"
          onClick={handleAddToCart}
          disabled={
            ! _id ||
            isOutOfStock ||
            isMaxStockReached
          }
        >
          {isOutOfStock
            ? 'Out of Stock'
            : isMaxStockReached
              ? 'Stock Limit Reached'
              : added
                ? '✓ Added to Cart'
                : '+ Add to Cart'}
        </button>

      </div>
    </article>
  );
};

export default ProductCard;
