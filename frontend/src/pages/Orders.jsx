
import React, { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { AuthContext } from "../context/AuthContext";
import "../styles/orders.css";

const Orders = () => {
  const { user } = useContext(AuthContext);

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =====================================
  // FETCH CUSTOMER ORDERS
  // =====================================

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      if (!user?.token) {
        throw new Error("Please login to view your orders.");
      }

      const response = await fetch("/api/orders/myorders", {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to fetch orders."
        );
      }

      const ordersData = Array.isArray(data)
        ? data
        : Array.isArray(data.orders)
          ? data.orders
          : [];

      setOrders(ordersData);

    } catch (err) {
      console.error("Fetch Orders Error:", err);

      setError(
        err.message || "Something went wrong."
      );

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.token]);

  // =====================================
  // FORMAT DATE
  // =====================================

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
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
  // STATUS CLASS
  // =====================================

  const getStatusClass = (status) => {
    switch (status) {
      case "Delivered":
        return "delivered";

      case "Shipped":
        return "shipped";

      case "Pending":
      default:
        return "pending";
    }
  };

  // =====================================
  // ORDER PROGRESS
  // =====================================

  const getProgress = (status) => {
    switch (status) {
      case "Delivered":
        return 3;

      case "Shipped":
        return 2;

      case "Pending":
      default:
        return 1;
    }
  };

  // =====================================
  // LOADING
  // =====================================

  if (loading) {
    return (
      <main className="orders-page">
        <div className="orders-loading">
          <div className="orders-spinner" />
          <p>Loading your orders...</p>
        </div>
      </main>
    );
  }

  // =====================================
  // ERROR
  // =====================================

  if (error) {
    return (
      <main className="orders-page">
        <div className="orders-error">

          <div className="orders-error-icon">!</div>

          <h2>Unable to Load Orders</h2>

          <p>{error}</p>

          <button
            type="button"
            onClick={fetchOrders}
            className="orders-retry-btn"
          >
            Try Again
          </button>

        </div>
      </main>
    );
  }

  // =====================================
  // EMPTY ORDERS
  // =====================================

  if (orders.length === 0) {
    return (
      <main className="orders-page">

        <div className="orders-header">
          <div>
            <span className="orders-eyebrow">
              NEXORA ACCOUNT
            </span>

            <h1>My Orders</h1>

            <p>
              Track and manage your purchases.
            </p>
          </div>
        </div>

        <div className="orders-empty">

          <div className="orders-empty-icon">
            <span>▤</span>
          </div>

          <h2>No Orders Yet</h2>

          <p>
            You haven't placed any orders yet.
            Explore our products and find something you love.
          </p>

          <Link
            to="/shop"
            className="orders-shop-btn"
          >
            Explore Products →
          </Link>

        </div>

      </main>
    );
  }

  // =====================================
  // MAIN RENDER
  // =====================================

  return (
    <main className="orders-page">

      {/* HEADER */}

      <header className="orders-header">

        <div>
          <span className="orders-eyebrow">
            NEXORA ACCOUNT
          </span>

          <h1>My Orders</h1>

          <p>
            Track and manage all your purchases in one place.
          </p>
        </div>

        <Link
          to="/shop"
          className="orders-continue-btn"
        >
          Continue Shopping →
        </Link>

      </header>

      {/* SUMMARY */}

      <section className="orders-summary">

        <div className="orders-summary-card">
          <span>Total Orders</span>
          <strong>{orders.length}</strong>
        </div>

        <div className="orders-summary-card">
          <span>Pending</span>

          <strong>
            {orders.filter(
              (order) => order.status === "Pending"
            ).length}
          </strong>
        </div>

        <div className="orders-summary-card">
          <span>Shipped</span>

          <strong>
            {orders.filter(
              (order) => order.status === "Shipped"
            ).length}
          </strong>
        </div>

        <div className="orders-summary-card">
          <span>Delivered</span>

          <strong>
            {orders.filter(
              (order) => order.status === "Delivered"
            ).length}
          </strong>
        </div>

      </section>

      {/* ORDER LIST */}

      <section className="orders-list">

        <div className="orders-list-heading">

          <h2>Order History</h2>

          <span>
            {orders.length}{" "}
            {orders.length === 1 ? "Order" : "Orders"}
          </span>

        </div>

        {orders.map((order) => {
          const progress = getProgress(order.status);

          return (
            <article
              className="order-card"
              key={order._id}
            >

              {/* ORDER HEADER */}

              <div className="order-card-header">

                <div className="order-id-section">

                  <span>ORDER ID</span>

                  <strong>
                    #{order._id}
                  </strong>

                  <small>
                    Placed on {formatDate(order.createdAt)}
                  </small>

                </div>

                <div className="order-status-section">

                  <span className="order-status-label">
                    ORDER STATUS
                  </span>

                  <span
                    className={`order-status-badge ${getStatusClass(
                      order.status
                    )}`}
                  >
                    {order.status || "Pending"}
                  </span>

                </div>

              </div>

              {/* PRODUCTS */}

              <div className="order-products">

                {(order.items || []).map((item, index) => {
                  const product = item.productId;

                  return (
                    <div
                      className="order-product"
                      key={product?._id || index}
                    >

                      <div className="order-product-image">

                        {product?.imageUrl ? (
                          <img
                            src={product.imageUrl}
                            alt={product.name || "Product"}
                          />
                        ) : (
                          <span>Product</span>
                        )}

                      </div>

                      <div className="order-product-info">

                        <h3>
                          {product?.name || "Product"}
                        </h3>

                        <p>
                          Quantity: {item.qty}
                        </p>

                        <span>
                          {formatCurrency(item.price)} each
                        </span>

                      </div>

                      <strong className="order-product-total">
                        {formatCurrency(
                          Number(item.price || 0) *
                          Number(item.qty || 0)
                        )}
                      </strong>

                    </div>
                  );
                })}

              </div>

              {/* ORDER PROGRESS */}

              <div className="order-progress-section">

                <h3>Order Progress</h3>

                <div className="order-progress">

                  {[
                    "Pending",
                    "Shipped",
                    "Delivered",
                  ].map((step, index) => {
                    const stepNumber = index + 1;
                    const completed = progress >= stepNumber;

                    return (
                      <React.Fragment key={step}>

                        <div
                          className={`order-progress-step ${
                            completed ? "completed" : ""
                          }`}
                        >

                          <div className="order-progress-circle">
                            {completed ? "✓" : stepNumber}
                          </div>

                          <span>{step}</span>

                        </div>

                        {index !== 2 && (
                          <div
                            className={`order-progress-line ${
                              progress > stepNumber
                                ? "completed"
                                : ""
                            }`}
                          />
                        )}

                      </React.Fragment>
                    );
                  })}

                </div>

              </div>

              {/* ORDER FOOTER */}

              <div className="order-card-footer">

                <div className="order-total-section">

                  <span>Total Amount</span>

                  <strong>
                    {formatCurrency(order.totalAmount)}
                  </strong>

                </div>

                <div className="order-footer-actions">

                  <div className="order-demo-label">
                    Demo Order · No real payment collected
                  </div>

                  <Link
                    to={`/orders/${order._id}`}
                    className="order-details-btn"
                  >
                    View Details →
                  </Link>

                </div>

              </div>

            </article>
          );
        })}

      </section>

    </main>
  );
};

export default Orders;
