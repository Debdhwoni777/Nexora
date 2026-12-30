
import React, { useContext, useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

import { AuthContext } from "../context/AuthContext";
import "../styles/orderDetails.css";


const OrderDetails = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =====================================
  // FETCH ORDER DETAILS
  // =====================================

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setLoading(true);
        setError("");

        if (!user?.token) {
          throw new Error("Please login to view order details.");
        }

        const response = await fetch("/api/orders/myorders", {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to fetch order."
          );
        }

        const orders = Array.isArray(data)
          ? data
          : Array.isArray(data.orders)
            ? data.orders
            : [];

        const foundOrder = orders.find(
          (item) => String(item._id) === String(id)
        );

        if (!foundOrder) {
          throw new Error(
            "Order not found or you do not have permission to view it."
          );
        }

        setOrder(foundOrder);

      } catch (err) {
        console.error("Order Details Error:", err);
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id, user?.token]);

  // =====================================
  // FORMAT DATE
  // =====================================

  const formatDate = (date) => {
    if (!date) return "Unavailable";

    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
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
  // ORDER PROGRESS
  // =====================================

  const getProgress = (status) => {
    switch (status) {
      case "Delivered":
        return 3;

      case "Shipped":
        return 2;

      default:
        return 1;
    }
  };

  // =====================================
  // LOADING
  // =====================================

  if (loading) {
    return (
      <main className="order-details-page">
        <div className="order-details-loading">
          <div className="order-details-spinner" />
          <p>Loading order details...</p>
        </div>
      </main>
    );
  }

  // =====================================
  // ERROR
  // =====================================

  if (error) {
    return (
      <main className="order-details-page">
        <div className="order-details-error">
          <h2>Unable to Load Order</h2>
          <p>{error}</p>

          <Link to="/orders" className="order-details-back-btn">
            ← Back to My Orders
          </Link>
        </div>
      </main>
    );
  }

  if (!order) return null;

  const progress = getProgress(order.status);

  // =====================================
  // MAIN RENDER
  // =====================================

  return (
    <main className="order-details-page">

      {/* HEADER */}

      <header className="order-details-header">
        <div>
          <span className="order-details-eyebrow">
            NEXORA ACCOUNT
          </span>

          <h1>Order Details</h1>

          <p>
            Review your order and delivery information.
          </p>
        </div>

        <Link to="/orders" className="order-details-back-btn">
          ← My Orders
        </Link>
      </header>

      {/* ORDER INFORMATION */}

      <section className="order-details-card">

        <div className="order-details-top">

          <div>
            <span>ORDER ID</span>
            <h2>#{order._id}</h2>
            <p>Placed on {formatDate(order.createdAt)}</p>
          </div>

          <span
            className={`order-details-status ${
              order.status?.toLowerCase() || "pending"
            }`}
          >
            {order.status || "Pending"}
          </span>

        </div>

        {/* PROGRESS */}

        <div className="order-details-progress">

          <h3>Order Tracking</h3>

          <div className="order-details-progress-track">

            {["Pending", "Shipped", "Delivered"].map(
              (step, index) => {
                const completed = progress >= index + 1;

                return (
                  <React.Fragment key={step}>

                    <div
                      className={`order-details-progress-step ${
                        completed ? "completed" : ""
                      }`}
                    >
                      <div className="order-details-progress-circle">
                        {completed ? "✓" : index + 1}
                      </div>

                      <span>{step}</span>
                    </div>

                    {index !== 2 && (
                      <div
                        className={`order-details-progress-line ${
                          progress > index + 1 ? "completed" : ""
                        }`}
                      />
                    )}

                  </React.Fragment>
                );
              }
            )}

          </div>

        </div>

      </section>

      {/* ORDER ITEMS */}

      <section className="order-details-card">

        <h2 className="order-details-section-title">
          Ordered Products
        </h2>

        <div className="order-details-products">

          {(order.items || []).map((item, index) => {
            const product = item.productId;

            return (
              <div
                className="order-details-product"
                key={product?._id || index}
              >

                <div className="order-details-product-image">

                  {product?.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.name || "Product"}
                    />
                  ) : (
                    <span>Product</span>
                  )}

                </div>

                <div className="order-details-product-info">

                  <h3>
                    {product?.name || "Product"}
                  </h3>

                  <p>Quantity: {item.qty}</p>

                  <span>
                    Unit Price: {formatCurrency(item.price)}
                  </span>

                </div>

                <strong>
                  {formatCurrency(
                    Number(item.price || 0) *
                    Number(item.qty || 0)
                  )}
                </strong>

              </div>
            );
          })}

        </div>

        <div className="order-details-total">
          <span>Total Amount</span>
          <strong>
            {formatCurrency(order.totalAmount)}
          </strong>
        </div>

        <p className="order-details-demo-notice">
          Demo Order · No real payment collected
        </p>

      </section>

      {/* SHIPPING ADDRESS */}

      <section className="order-details-card">

        <h2 className="order-details-section-title">
          Delivery Information
        </h2>

        <div className="order-details-address">

          <div>
            <span>Full Name</span>
            <strong>{order.address?.fullName || "N/A"}</strong>
          </div>

          <div>
            <span>Street Address</span>
            <strong>{order.address?.street || "N/A"}</strong>
          </div>

          <div>
            <span>City</span>
            <strong>{order.address?.city || "N/A"}</strong>
          </div>

          <div>
            <span>PIN Code</span>
            <strong>{order.address?.postalCode || "N/A"}</strong>
          </div>

          <div>
            <span>Country</span>
            <strong>{order.address?.country || "N/A"}</strong>
          </div>

        </div>

      </section>

      <div className="order-details-bottom">
        <Link to="/orders">
          ← Back to Order History
        </Link>
      </div>

    </main>
  );
};

export default OrderDetails;
