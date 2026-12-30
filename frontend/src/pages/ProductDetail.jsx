import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { addToCart } from "../redux/cartSlice";
import "../styles/product.css";

const ProductDetail = () => {
  const { id } = useParams();
  const dispatch = useDispatch();

  const cartItems = useSelector((state) => state.cart.cartItems || []);

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [imageError, setImageError] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);
  const [cartMessage, setCartMessage] = useState("");

  // Fetch product details
  useEffect(() => {
    const controller = new AbortController();

    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");
        setProduct(null);
        setImageError(false);

        const res = await fetch(`/api/products/${id}`, {
          signal: controller.signal,
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || "Failed to load product.");
        }

        if (!data.success || !data.product) {
          throw new Error("Product information is unavailable.");
        }
        console.log("PRODUCT API RESPONSE:", data);
        console.log("PRODUCT STOCK:", data.product.stock);
        console.log("PRODUCT ID:", data.product._id);
        setProduct(data.product);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Product Fetch Error:", err);
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchProduct();

    return () => controller.abort();
  }, [id]);

  // Product stock
  const stock = Number(product?.stock ?? product?.countInStock ?? 0);

  // Existing cart item
  const existingItem = cartItems.find(
    (item) => item.productId === product?._id,
  );

  const currentQty = Number(existingItem?.qty || 0);

  const isOutOfStock = !Number.isFinite(stock) || stock <= 0;

  const isMaxStockReached = currentQty >= stock;

  // Add product to cart
  const handleAddToCart = () => {
    if (!product || isOutOfStock || isMaxStockReached || addingToCart) {
      return;
    }

    setAddingToCart(true);
    setCartMessage("");

    try {
      dispatch(
        addToCart({
          productId: product._id,
          name: product.name,
          price: Number(product.price),
          imageUrl: product.imageUrl,
          category: product.category,

          // Important: pass actual available stock
          stock: stock,

          // Increase existing quantity by one
          qty: currentQty + 1,
        }),
      );

      setCartMessage("✓ Product added to your cart!");
    } catch (err) {
      console.error("Add to Cart Error:", err);
      setCartMessage("Unable to add product. Please try again.");
    } finally {
      setAddingToCart(false);
    }
  };

  // Loading
  if (loading) {
    return (
      <div className="product-detail-status">
        <div className="loading-spinner"></div>
        <p>Loading Product...</p>
      </div>
    );
  }

  // Error
  if (error || !product) {
    return (
      <div className="product-detail-status error-message">
        <h2>Product Not Found</h2>

        <p>{error || "The requested product could not be found."}</p>

        <Link to="/shop" className="btn">
          Back to Shop
        </Link>
      </div>
    );
  }

  const formattedPrice = Number(product.price || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const inStock = !isOutOfStock;

  return (
    <div className="product-detail-wrapper">
      {/* Breadcrumb Navigation */}
      <nav className="product-breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>

        <Link to="/shop">Shop</Link>
        <span>/</span>

        <span>{product.category}</span>
        <span>/</span>

        <span className="breadcrumb-current">{product.name}</span>
      </nav>

      {/* Product Details */}
      <div className="product-detail">
        {/* Product Image */}
        <div className="detail-image-container">
          {!imageError && product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              className="detail-image"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="detail-image-placeholder">
              Product Image Unavailable
            </div>
          )}
        </div>

        {/* Product Information */}
        <div className="detail-info">
          <span className="detail-category">{product.category}</span>

          <h2>{product.name}</h2>

          <p className="detail-price">₹{formattedPrice}</p>

          {/* Description */}
          <div className="detail-description">
            <h4>Product Description</h4>
            <p>{product.description}</p>
          </div>

          {/* Stock Information */}
          <div className="detail-stock">
            <span className={inStock ? "in-stock" : "out-of-stock"}>
              {inStock
                ? `● In Stock (${stock} units available)`
                : "● Temporarily Out of Stock"}
            </span>

            {existingItem && <p>Already in cart: {currentQty} units</p>}
          </div>

          {/* Add to Cart */}
          <div className="detail-actions">
            <button
              type="button"
              onClick={handleAddToCart}
              className="btn"
              disabled={!inStock || isMaxStockReached || addingToCart}
            >
              {addingToCart
                ? "Adding..."
                : !inStock
                  ? "Out of Stock"
                  : isMaxStockReached
                    ? "Maximum Stock Reached"
                    : "Add to Shopping Cart"}
            </button>
          </div>

          {/* Cart Message */}
          {cartMessage && (
            <p role="status" className="cart-feedback-message">
              {cartMessage}
            </p>
          )}

          <Link to="/shop" className="back-to-shop">
            ← Continue Shopping
          </Link>

          {existingItem && (
            <div className="view-cart-link">
              <Link to="/cart">View Shopping Cart →</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
