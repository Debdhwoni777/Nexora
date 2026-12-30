
import React from "react";
import { Link, useLocation } from "react-router-dom";
import "../styles/orderSuccess.css";

const OrderSuccess = () => {
  const location = useLocation();

  const orderId = location.state?.orderId;
  const isDemoOrder = location.state?.demoOrder === true;

  return (
    <main className="order-success-page">

      <div className="order-success-card">

        {/* SUCCESS ICON */}

        <div className="success-icon-wrapper">
          <div className="success-icon-circle">
            <svg
              viewBox="0 0 52 52"
              className="success-check-icon"
              aria-hidden="true"
            >
              <path
                d="M14 27 L22 35 L39 17"
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <div className="success-glow"></div>
        </div>

        {/* SUCCESS CONTENT */}

        <span className="success-eyebrow">
          NEXORA ORDER CONFIRMATION
        </span>

        <h1>
          Order Placed
          <span> Successfully!</span>
        </h1>

        <p className="success-description">
          Thank you for shopping with Nexora. Your order
          has been received successfully and is ready
          for processing.
        </p>

        {/* ORDER INFORMATION */}

        {orderId && (
          <div className="success-order-id">
            <span>YOUR ORDER ID</span>

            <strong title={orderId}>
              #{orderId}
            </strong>
          </div>
        )}

        {/* DEMO NOTICE */}

        {isDemoOrder && (
          <div className="success-demo-notice">
            <span className="demo-notice-icon">ⓘ</span>

            <div>
              <strong>Demo Order Confirmation</strong>

              <p>
                This order was placed in demo mode.
                No real payment was collected.
              </p>
            </div>
          </div>
        )}

        {/* ORDER STATUS */}

        <div className="success-status">
          <div className="success-status-icon">
            <span>✓</span>
          </div>

          <div>
            <strong>Order Received</strong>
            <p>
              Your order is waiting for processing.
            </p>
          </div>

          <span className="success-status-badge">
            Pending
          </span>
        </div>

        {/* ACTION BUTTONS */}

        <div className="success-actions">

          <Link
            to="/shop"
            className="success-primary-btn"
          >
            Continue Shopping
            <span>→</span>
          </Link>

          <Link
            to="/orders"
            className="success-secondary-btn"
          >
            View My Orders
          </Link>

        </div>

        {/* FOOTER */}

        <div className="success-footer">
          <span>Thank you for choosing</span>
          <strong>NEXORA</strong>
        </div>

      </div>

    </main>
  );
};

export default OrderSuccess;
