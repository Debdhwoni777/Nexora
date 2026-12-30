
import React, {
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useSelector, useDispatch } from "react-redux";
import { useNavigate, useLocation, Link } from "react-router-dom";

import { AuthContext } from "../context/AuthContext";
import { clearCart } from "../redux/cartSlice";

import "../styles/checkout.css";

const Checkout = () => {
  const { user } = useContext(AuthContext);

  const cartItems = useSelector(
    (state) => state.cart.cartItems || []
  );

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [address, setAddress] = useState({
    fullName: "",
    street: "",
    city: "",
    postalCode: "",
    country: "India",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // =====================================
  // CART TOTALS
  // =====================================

  const subtotal = useMemo(() => {
    return cartItems.reduce((total, item) => {
      return (
        total +
        Number(item.price || 0) * Number(item.qty || 0)
      );
    }, 0);
  }, [cartItems]);

  const shippingFee = 0;
  const totalPrice = subtotal + shippingFee;

  const totalItems = cartItems.reduce(
    (total, item) => total + Number(item.qty || 0),
    0
  );

  // =====================================
  // EMPTY CART REDIRECT
  // =====================================

  useEffect(() => {
    // Only redirect when the user is actually on checkout.
    // Do not redirect after navigating to order success.
    if (
      location.pathname === "/checkout" &&
      cartItems.length === 0 &&
      !loading
    ) {
      navigate("/cart", { replace: true });
    }
  }, [
    cartItems.length,
    loading,
    location.pathname,
    navigate,
  ]);

  // =====================================
  // ADDRESS INPUT
  // =====================================

  const handleAddressChange = (event) => {
    const { name, value } = event.target;

    setAddress((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // =====================================
  // FORMAT CURRENCY
  // =====================================

  const formatCurrency = (amount) => {
    return `₹${Number(amount || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  // =====================================
  // PLACE DEMO ORDER
  // =====================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;

    setError("");

    if (!user?.token) {
      navigate("/login");
      return;
    }

    if (cartItems.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    // Validate address
    const requiredFields = Object.values(address);

    if (
      requiredFields.some(
        (value) => !String(value).trim()
      )
    ) {
      setError(
        "Please complete all shipping address fields."
      );
      return;
    }

    if (!/^\d{6}$/.test(address.postalCode.trim())) {
      setError(
        "Please enter a valid 6-digit Indian PIN code."
      );
      return;
    }

    // Validate cart items
    const invalidItem = cartItems.some(
      (item) =>
        !item.productId ||
        !Number.isFinite(Number(item.price)) ||
        Number(item.price) < 0 ||
        !Number.isInteger(Number(item.qty)) ||
        Number(item.qty) < 1
    );

    if (invalidItem) {
      setError(
        "Some cart items contain invalid information."
      );
      return;
    }

    try {
      setLoading(true);

      const orderPayload = {
        items: cartItems,
        totalAmount: totalPrice,
        address: {
          ...address,
          fullName: address.fullName.trim(),
          street: address.street.trim(),
          city: address.city.trim(),
          postalCode: address.postalCode.trim(),
          country: address.country.trim(),
        },

        // Demo marker only; this is not a real payment.
        paymentId: `DEMO_ORDER_${Date.now()}`,
      };

      const response = await fetch("/api/orders", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },

        body: JSON.stringify(orderPayload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
          "Unable to place your demo order."
        );
      }

      // =====================================
      // ORDER SUCCESS
      // =====================================

      const orderId =
        data.order?._id ||
        data._id ||
        null;

      // Navigate with success state first.
      navigate("/ordersuccess", {
        replace: true,

        state: {
          demoOrder: true,
          orderId,
        },
      });

      // Clear cart after successful order creation.
      dispatch(clearCart());

    } catch (err) {
      console.error("Demo Order Error:", err);

      setError(
        err.message ||
        "Something went wrong. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  // =====================================
  // EMPTY CART FALLBACK
  // =====================================

  if (cartItems.length === 0) {
    return null;
  }

  // =====================================
  // RENDER
  // =====================================

  return (
    <main className="checkout-page">

      {/* PAGE HEADER */}

      <header className="checkout-header">
        <div>
          <span className="checkout-eyebrow">
            NEXORA SHOPPING
          </span>

          <h1>Checkout</h1>

          <p>
            Complete your delivery information to place
            your order.
          </p>
        </div>

        <Link
          to="/cart"
          className="checkout-back-link"
        >
          ← Back to Cart
        </Link>
      </header>

      {/* CHECKOUT STEPS */}

      <div className="checkout-steps">

        <div className="checkout-step completed">
          <span>✓</span>
          <p>Shopping Cart</p>
        </div>

        <div className="checkout-step-line active" />

        <div className="checkout-step current">
          <span>2</span>
          <p>Checkout</p>
        </div>

        <div className="checkout-step-line" />

        <div className="checkout-step">
          <span>3</span>
          <p>Confirmation</p>
        </div>

      </div>

      <form
        className="checkout-layout"
        onSubmit={handleSubmit}
      >

        {/* LEFT SIDE */}

        <section className="checkout-main">

          {/* SHIPPING ADDRESS */}

          <div className="checkout-card">

            <div className="checkout-card-heading">

              <div className="checkout-heading-icon">
                <span>⌖</span>
              </div>

              <div>
                <h2>Shipping Address</h2>

                <p>
                  Where should we deliver your order?
                </p>
              </div>

            </div>

            <div className="checkout-form-grid">

              <div className="checkout-field full-width">
                <label htmlFor="fullName">
                  Full Name *
                </label>

                <input
                  id="fullName"
                  type="text"
                  name="fullName"
                  placeholder="Enter your full name"
                  value={address.fullName}
                  onChange={handleAddressChange}
                  autoComplete="name"
                  maxLength={100}
                  required
                  disabled={loading}
                />
              </div>

              <div className="checkout-field full-width">
                <label htmlFor="street">
                  Street Address *
                </label>

                <input
                  id="street"
                  type="text"
                  name="street"
                  placeholder="House number, street, area"
                  value={address.street}
                  onChange={handleAddressChange}
                  autoComplete="street-address"
                  maxLength={200}
                  required
                  disabled={loading}
                />
              </div>

              <div className="checkout-field">
                <label htmlFor="city">
                  City *
                </label>

                <input
                  id="city"
                  type="text"
                  name="city"
                  placeholder="Enter city"
                  value={address.city}
                  onChange={handleAddressChange}
                  autoComplete="address-level2"
                  maxLength={100}
                  required
                  disabled={loading}
                />
              </div>

              <div className="checkout-field">
                <label htmlFor="postalCode">
                  PIN Code *
                </label>

                <input
                  id="postalCode"
                  type="text"
                  name="postalCode"
                  placeholder="6-digit PIN code"
                  value={address.postalCode}
                  onChange={handleAddressChange}
                  autoComplete="postal-code"
                  inputMode="numeric"
                  maxLength={6}
                  pattern="[0-9]{6}"
                  required
                  disabled={loading}
                />
              </div>

              <div className="checkout-field full-width">
                <label htmlFor="country">
                  Country *
                </label>

                <input
                  id="country"
                  type="text"
                  name="country"
                  value={address.country}
                  onChange={handleAddressChange}
                  autoComplete="country-name"
                  required
                  disabled={loading}
                />
              </div>

            </div>

          </div>

          {/* ORDER ITEMS */}

          <div className="checkout-card">

            <div className="checkout-card-heading">

              <div className="checkout-heading-icon">
                <span>▤</span>
              </div>

              <div>
                <h2>Order Items</h2>

                <p>
                  {totalItems} items in your shopping cart
                </p>
              </div>

            </div>

            <div className="checkout-items">

              {cartItems.map((item, index) => (
                <div
                  className="checkout-item"
                  key={item.productId || index}
                >

                  <div className="checkout-item-image">

                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.name || "Product"}
                      />
                    ) : (
                      <span>Product</span>
                    )}

                  </div>

                  <div className="checkout-item-details">

                    <h3>
                      {item.name || "Unnamed Product"}
                    </h3>

                    <p>
                      Quantity: {item.qty}
                    </p>

                  </div>

                  <strong className="checkout-item-price">
                    {formatCurrency(
                      Number(item.price || 0) *
                      Number(item.qty || 0)
                    )}
                  </strong>

                </div>
              ))}

            </div>

          </div>

        </section>

        {/* RIGHT SIDE */}

        <aside className="checkout-sidebar">

          <div className="checkout-card checkout-summary-card">

            <h2>Order Summary</h2>

            <div className="checkout-summary-row">
              <span>
                Subtotal ({totalItems} items)
              </span>

              <strong>
                {formatCurrency(subtotal)}
              </strong>
            </div>

            <div className="checkout-summary-row">
              <span>Shipping Fee</span>

              <strong className="free-shipping">
                Free
              </strong>
            </div>

            <div className="checkout-summary-divider" />

            <div className="checkout-total-row">
              <span>Total Amount</span>

              <strong>
                {formatCurrency(totalPrice)}
              </strong>
            </div>

            {/* DEMO NOTICE */}

            <div className="checkout-demo-notice">

              <span>ⓘ</span>

              <div>
                <strong>Demo Checkout</strong>

                <p>
                  This is a test order. No real payment
                  will be collected.
                </p>
              </div>

            </div>

            {/* ERROR */}

            {error && (
              <div
                className="checkout-error"
                role="alert"
              >
                {error}
              </div>
            )}

            {/* PLACE ORDER BUTTON */}

            <button
              type="submit"
              className="checkout-place-order-btn"
              disabled={
                loading ||
                cartItems.length === 0
              }
            >

              {loading ? (
                <>
                  <span className="checkout-button-spinner" />
                  Placing Order...
                </>
              ) : (
                <>
                  Place Demo Order
                  <span>→</span>
                </>
              )}

            </button>

            <p className="checkout-terms">
              By placing this test order, you confirm
              that your delivery information is correct.
            </p>

          </div>

          {/* HELP CARD */}

          <div className="checkout-help-card">

            <span className="checkout-help-icon">
              ⓘ
            </span>

            <div>
              <h3>Need Help?</h3>

              <p>
                Please review your delivery details
                before placing your order.
              </p>
            </div>

          </div>

        </aside>

      </form>

    </main>
  );
};

export default Checkout;
