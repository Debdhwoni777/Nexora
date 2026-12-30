
import React, {
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import { AuthContext } from "../context/AuthContext";
import "../styles/adminOrders.css";

const API_URL = "/api/orders";

const STATUS_OPTIONS = [
  "Pending",
  "Shipped",
  "Delivered",
];

const AdminOrders = () => {
  const { user } = useContext(AuthContext);

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  // =====================================
  // FETCH ORDERS
  // =====================================

  const fetchOrders = useCallback(async () => {
    if (!user?.token) {
      setError("Authentication required. Please login again.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccessMessage("");

      const response = await fetch(API_URL, {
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

      const orderList = Array.isArray(data)
        ? data
        : Array.isArray(data.orders)
          ? data.orders
          : [];

      setOrders(orderList);

    } catch (err) {
      console.error("Fetch Orders Error:", err);
      setError(err.message || "Unable to load orders.");

    } finally {
      setLoading(false);
    }
  }, [user?.token]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // =====================================
  // UPDATE ORDER STATUS
  // =====================================

  const updateStatus = async (orderId, newStatus) => {
    if (!user?.token || !orderId || updatingId !== null) {
      return;
    }

    if (!STATUS_OPTIONS.includes(newStatus)) {
      setError("Invalid order status.");
      return;
    }

    const selectedOrder = orders.find(
      (order) => order._id === orderId
    );

    if (!selectedOrder) return;

    if (selectedOrder.status === newStatus) return;

    try {
      setUpdatingId(orderId);
      setError("");
      setSuccessMessage("");

      const response = await fetch(
        `${API_URL}/${orderId}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${user.token}`,
          },
          body: JSON.stringify({
            status: newStatus,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to update order status."
        );
      }

      const updatedOrder = data.order;

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order._id === orderId
            ? {
                ...order,
                status: updatedOrder?.status || newStatus,
              }
            : order
        )
      );

      setSuccessMessage(
        `Order status updated to ${newStatus} successfully.`
      );

    } catch (err) {
      console.error("Update Status Error:", err);
      setError(err.message || "Status update failed.");

    } finally {
      setUpdatingId(null);
    }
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
  // FORMAT DATE
  // =====================================

  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "N/A";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // =====================================
  // SUMMARY
  // =====================================

  const totalOrders = orders.length;

  const pendingOrders = orders.filter(
    (order) => order.status === "Pending"
  ).length;

  const shippedOrders = orders.filter(
    (order) => order.status === "Shipped"
  ).length;

  const deliveredOrders = orders.filter(
    (order) => order.status === "Delivered"
  ).length;

  // =====================================
  // ORDER PROGRESS TRACKER
  // =====================================

  const renderProgressTracker = (order) => {
    const currentStatus = order.status || "Pending";

    const currentIndex = STATUS_OPTIONS.indexOf(currentStatus);

    const isUpdating = updatingId === order._id;

    return (
      <div className="admin-progress-wrapper">

        <div className="order-progress">

          {STATUS_OPTIONS.map((step, index) => {
            const isCompleted = index < currentIndex;
            const isCurrent = index === currentIndex;
            const isSelected = isCompleted || isCurrent;

            return (
              <React.Fragment key={step}>

                <button
                  type="button"
                  className={`progress-step ${
                    isCompleted ? "completed" : ""
                  } ${isCurrent ? "current" : ""}`}
                  disabled={
                    isUpdating ||
                    updatingId !== null ||
                    isSelected ||
                    currentIndex === -1
                  }
                  onClick={() =>
                    updateStatus(order._id, step)
                  }
                  title={
                    isSelected
                      ? `Current or completed: ${step}`
                      : `Change status to ${step}`
                  }
                >

                  <span className="progress-icon">
                    {isSelected ? "✓" : index + 1}
                  </span>

                  <span className="progress-label">
                    {step}
                  </span>

                </button>

                {index !== STATUS_OPTIONS.length - 1 && (
                  <div
                    className={`progress-line ${
                      index < currentIndex ? "active" : ""
                    }`}
                  />
                )}

              </React.Fragment>
            );
          })}

        </div>

        <div className="progress-admin-control">

          <div className="progress-current-status">
            Current Status:
            <strong>{currentStatus}</strong>
          </div>

          {currentIndex >= 0 &&
          currentIndex < STATUS_OPTIONS.length - 1 ? (

            <p className="progress-instruction">
              Select the next status above to update this order.
            </p>

          ) : currentStatus === "Delivered" ? (

            <span className="progress-complete-text">
              ✓ Order Completed
            </span>

          ) : (

            <span className="progress-warning-text">
              Unknown order status
            </span>

          )}

          {isUpdating && (
            <span className="progress-updating">
              Updating order...
            </span>
          )}

        </div>

      </div>
    );
  };

  // =====================================
  // MAIN UI
  // =====================================

  return (
    <main className="admin-orders-page">

      {/* HEADER */}

      <header className="admin-orders-header">

        <div>
          <span className="admin-section-label">
            NEXORA ADMIN PANEL
          </span>

          <h1>Order Management</h1>

          <p>
            Manage customer orders and track delivery progress.
          </p>
        </div>

        <button
          type="button"
          className="admin-refresh-btn"
          onClick={fetchOrders}
          disabled={loading || updatingId !== null}
        >
          <span>↻</span>
          {loading ? "Refreshing..." : "Refresh Orders"}
        </button>

      </header>

      {/* SUMMARY */}

      <section className="admin-orders-summary">

        <div className="admin-summary-card">
          <div className="summary-card-top">
            <span>Total Orders</span>
            <span className="summary-icon blue">▣</span>
          </div>

          <h2>{totalOrders}</h2>
          <small>All customer orders</small>
        </div>

        <div className="admin-summary-card">
          <div className="summary-card-top">
            <span>Pending Orders</span>
            <span className="summary-icon orange">◷</span>
          </div>

          <h2>{pendingOrders}</h2>
          <small>Waiting for shipment</small>
        </div>

        <div className="admin-summary-card">
          <div className="summary-card-top">
            <span>Shipped Orders</span>
            <span className="summary-icon blue">↗</span>
          </div>

          <h2>{shippedOrders}</h2>
          <small>Currently in transit</small>
        </div>

        <div className="admin-summary-card">
          <div className="summary-card-top">
            <span>Delivered Orders</span>
            <span className="summary-icon green">✓</span>
          </div>

          <h2>{deliveredOrders}</h2>
          <small>Successfully completed</small>
        </div>

      </section>

      {/* ERROR */}

      {error && (
        <div className="admin-orders-error" role="alert">
          <strong>!</strong>
          {error}
        </div>
      )}

      {/* SUCCESS */}

      {successMessage && (
        <div className="admin-orders-success" role="status">
          <strong>✓</strong>
          {successMessage}
        </div>
      )}

      {/* ORDERS TABLE */}

      <section className="admin-orders-table-container">

        <div className="admin-table-heading">

          <div>
            <h2>All Orders</h2>
            <p>Click a future progress step to update an order.</p>
          </div>

          <span className="admin-order-count">
            {totalOrders} Orders
          </span>

        </div>

        {loading ? (

          <div className="admin-orders-loading">
            <div className="admin-orders-spinner"></div>
            <p>Loading customer orders...</p>
          </div>

        ) : orders.length === 0 ? (

          <div className="admin-orders-empty">
            <div className="admin-empty-icon">▤</div>
            <h3>No Orders Found</h3>
            <p>Customer orders will appear here.</p>
          </div>

        ) : (

          <div className="admin-orders-table-scroll">

            <table className="admin-orders-table">

              <thead>
                <tr>
                  <th>ORDER ID</th>
                  <th>CUSTOMER</th>
                  <th>TOTAL AMOUNT</th>
                  <th>ORDER DATE</th>
                  <th>ORDER PROGRESS</th>
                </tr>
              </thead>

              <tbody>

                {orders.map((order) => (

                  <tr key={order._id}>

                    <td>
                      <span className="admin-order-id">
                        #{order._id?.slice(-8).toUpperCase() || "N/A"}
                      </span>
                    </td>

                    <td>
                      <div className="admin-customer-info">

                        <strong>
                          {order.userId?.name ||
                            order.user?.name ||
                            "Deleted User"}
                        </strong>

                        <small>
                          {order.userId?.email ||
                            order.user?.email ||
                            "No email available"}
                        </small>

                      </div>
                    </td>

                    <td className="admin-order-amount">
                      {formatCurrency(order.totalAmount)}
                    </td>

                    <td className="admin-order-date">
                      {formatDate(order.createdAt)}
                    </td>

                    <td className="admin-progress-cell">
                      {renderProgressTracker(order)}
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </section>

    </main>
  );
};

export default AdminOrders;
