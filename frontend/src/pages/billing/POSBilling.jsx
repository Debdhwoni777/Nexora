
import React, {
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";

import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import "../../styles/billing.css";

const POSBilling = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  // ==============================
  // STATE MANAGEMENT
  // ==============================

  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [cart, setCart] = useState([]);

  const [customerId, setCustomerId] = useState("");
  const [search, setSearch] = useState("");
  const [discount, setDiscount] = useState(0);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ==============================
  // API HEADERS
  // ==============================

  const headers = useMemo(
    () => ({
      Authorization: `Bearer ${user?.token}`,
      "Content-Type": "application/json"
    }),
    [user?.token]
  );

  // ==============================
  // FETCH PRODUCTS AND CUSTOMERS
  // ==============================

  useEffect(() => {
    if (!user || user.role !== "admin") {
      navigate("/login");
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        const [
          productResponse,
          customerResponse
        ] = await Promise.all([
          fetch("/api/products"),
          fetch("/api/customers", { headers })
        ]);

        const productData = await productResponse.json();
        const customerData = await customerResponse.json();

        if (!productResponse.ok) {
          throw new Error(
            productData.message || "Unable to load products."
          );
        }

        setProducts(
          Array.isArray(productData.products)
            ? productData.products
            : []
        );

        if (customerResponse.status === 401) {
          navigate("/login");
          return;
        }

        if (!customerResponse.ok) {
          throw new Error(
            customerData.message || "Unable to load customers."
          );
        }

        setCustomers(
          Array.isArray(customerData.customers)
            ? customerData.customers
            : []
        );

      } catch (err) {
        setError(
          err.message || "Failed to load POS data."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();

  }, [user, navigate, headers]);

  // ==============================
  // ADD PRODUCT TO CART
  // ==============================

  const addToCart = (product) => {
    setError("");
    setSuccess("");

    if (product.stock < 1) {
      setError("This product is out of stock.");
      return;
    }

    setCart((previous) => {
      const existing = previous.find(
        (item) => item._id === product._id
      );

      if (existing) {
        if (existing.quantity >= product.stock) {
          setError("Maximum available stock reached.");
          return previous;
        }

        return previous.map((item) =>
          item._id === product._id
            ? {
                ...item,
                quantity: item.quantity + 1
              }
            : item
        );
      }

      return [
        ...previous,
        {
          ...product,
          quantity: 1
        }
      ];
    });
  };

  // ==============================
  // UPDATE PRODUCT QUANTITY
  // ==============================

  const updateQuantity = (productId, quantity) => {
    const product = products.find(
      (item) => item._id === productId
    );

    if (!product) return;

    const nextQuantity = Number(quantity);

    if (
      !Number.isInteger(nextQuantity) ||
      nextQuantity < 1
    ) {
      removeFromCart(productId);
      return;
    }

    if (nextQuantity > product.stock) {
      setError(
        "Quantity cannot exceed available stock."
      );
      return;
    }

    setError("");

    setCart((previous) =>
      previous.map((item) =>
        item._id === productId
          ? {
              ...item,
              quantity: nextQuantity
            }
          : item
      )
    );
  };

  // ==============================
  // REMOVE PRODUCT FROM CART
  // ==============================

  const removeFromCart = (productId) => {
    setCart((previous) =>
      previous.filter(
        (item) => item._id !== productId
      )
    );
  };

  // ==============================
  // BILL CALCULATIONS
  // ==============================

  const subtotal = cart.reduce(
    (total, item) =>
      total + item.price * item.quantity,
    0
  );

  const safeDiscount = Math.min(
    subtotal,
    Math.max(0, Number(discount) || 0)
  );

  const taxableAmount = Math.max(
    0,
    subtotal - safeDiscount
  );

  // GST calculation
  const gstTotal = cart.reduce(
    (total, item) => {
      const itemSubtotal =
        item.price * item.quantity;

      const allocatedDiscount =
        subtotal > 0
          ? (itemSubtotal / subtotal) * safeDiscount
          : 0;

      const itemTaxable =
        itemSubtotal - allocatedDiscount;

      const gst =
        itemTaxable *
        (Number(item.gstRate) || 0) /
        100;

      return total + gst;
    },
    0
  );

  const grandTotal = taxableAmount + gstTotal;

  // ==============================
  // CURRENCY FORMATTER
  // ==============================

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2
    }).format(amount);

  // ==============================
  // PRODUCT SEARCH
  // ==============================

  const filteredProducts = products.filter(
    (product) =>
      product.name
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  // ==============================
  // CREATE INVOICE
  // ==============================

  const createInvoice = async () => {
    if (!customerId) {
      setError("Please select a customer.");
      return;
    }

    if (cart.length === 0) {
      setError("Please add at least one product.");
      return;
    }

    if (
      Number(discount) < 0 ||
      Number(discount) > subtotal
    ) {
      setError("Please enter a valid discount.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const response = await fetch(
        "/api/billing/invoices",
        {
          method: "POST",
          headers,
          body: JSON.stringify({
            customerId,

            items: cart.map((item) => ({
              productId: item._id,
              quantity: item.quantity
            })),

            discount: safeDiscount,
            paymentMethod: "unpaid",
            paymentStatus: "pending",
            notes: "Nexora POS demo invoice"
          })
        }
      );

      const data = await response.json();

      if (response.status === 401) {
        navigate("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.message || "Invoice creation failed."
        );
      }

      setSuccess(
        `Invoice ${data.invoice.invoiceNumber} created successfully.`
      );

      // Reset cart
      setCart([]);
      setDiscount(0);
      setCustomerId("");

      // Update local product stock
      setProducts((previous) =>
        previous.map((product) => {
          const soldItem = cart.find(
            (item) => item._id === product._id
          );

          return soldItem
            ? {
                ...product,
                stock:
                  product.stock - soldItem.quantity
              }
            : product;
        })
      );

    } catch (err) {
      setError(
        err.message || "Something went wrong."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ==============================
  // LOADING SCREEN
  // ==============================

  if (loading) {
    return (
      <div className="billing-loading">
        Loading POS...
      </div>
    );
  }

  // ==============================
  // MAIN UI
  // ==============================

  return (
    <main className="billing-dashboard pos-page">

      {/* PAGE HEADER */}

      <header className="billing-header">
        <div>
          <p className="billing-eyebrow">
            NEXORA BUSINESS
          </p>

          <h1>POS Billing</h1>

          <p>Create a new demo invoice.</p>
        </div>

        <button
          type="button"
          className="billing-primary-btn"
          onClick={() =>
            navigate("/admin/billing")
          }
        >
          Back to Dashboard
        </button>
      </header>

      {/* ERROR MESSAGE */}

      {error && (
        <div className="billing-error">
          {error}
        </div>
      )}

      {/* SUCCESS MESSAGE */}

      {success && (
        <div className="billing-success">
          {success}
        </div>
      )}

      <div className="pos-layout">

        {/* ==========================
            PRODUCT SECTION
        ========================== */}

        <section className="billing-recent pos-products">

          <h2>Select Products</h2>

          <input
            type="search"
            className="pos-input"
            placeholder="Search products..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />

          <div className="pos-product-grid">

            {filteredProducts.map((product) => (
              <article
                className="pos-product-card"
                key={product._id}
              >

                <img
                  src={product.imageUrl}
                  alt={product.name}
                />

                <h3>{product.name}</h3>

                <p>
                  {formatCurrency(product.price)}
                </p>

                <small>
                  Stock: {product.stock}
                </small>

                <small>
                  GST: {product.gstRate || 0}%
                </small>

                <button
                  type="button"
                  className="billing-primary-btn"
                  disabled={product.stock < 1}
                  onClick={() =>
                    addToCart(product)
                  }
                >
                  {product.stock < 1
                    ? "Out of Stock"
                    : "Add to Cart"}
                </button>

              </article>
            ))}

            {filteredProducts.length === 0 && (
              <p className="billing-empty">
                No products found.
              </p>
            )}

          </div>
        </section>

        {/* ==========================
            CART AND INVOICE SECTION
        ========================== */}

        <aside className="billing-recent pos-cart">

          <h2>Invoice Details</h2>

          {/* CUSTOMER SELECTION */}

          <label htmlFor="pos-customer">
            Select Customer
          </label>

          <select
            id="pos-customer"
            className="pos-input"
            value={customerId}
            onChange={(event) =>
              setCustomerId(event.target.value)
            }
          >
            <option value="">
              Choose customer
            </option>

            {customers.map((customer) => (
              <option
                key={customer._id}
                value={customer._id}
              >
                {customer.name} - {customer.phone}
              </option>
            ))}

          </select>

          {/* CART ITEMS */}

          {cart.length === 0 ? (
            <p className="billing-empty">
              Your cart is empty.
            </p>
          ) : (
            <div className="pos-cart-items">

              {cart.map((item) => (
                <div
                  className="pos-cart-item"
                  key={item._id}
                >

                  <div>
                    <strong>{item.name}</strong>

                    <p>
                      {formatCurrency(item.price)} each
                    </p>
                  </div>

                  <input
                    type="number"
                    min="1"
                    max={item.stock}
                    value={item.quantity}
                    aria-label={`Quantity for ${item.name}`}
                    onChange={(event) =>
                      updateQuantity(
                        item._id,
                        event.target.value
                      )
                    }
                  />

                  <button
                    type="button"
                    className="pos-remove-btn"
                    onClick={() =>
                      removeFromCart(item._id)
                    }
                  >
                    Remove
                  </button>

                </div>
              ))}

            </div>
          )}

          {/* BILL SUMMARY */}

          <div className="pos-summary">

            <div>
              <span>Subtotal</span>

              <strong>
                {formatCurrency(subtotal)}
              </strong>
            </div>

            {/* DISCOUNT */}

            <div className="pos-discount-row">

              <label htmlFor="pos-discount">
                Discount (₹)
              </label>

              <input
                id="pos-discount"
                type="number"
                min="0"
                max={subtotal}
                value={discount}
                onChange={(event) =>
                  setDiscount(event.target.value)
                }
              />

            </div>

            <div>
              <span>Taxable Amount</span>

              <strong>
                {formatCurrency(taxableAmount)}
              </strong>
            </div>

            <div>
              <span>Estimated GST</span>

              <strong>
                {formatCurrency(gstTotal)}
              </strong>
            </div>

            {/* GRAND TOTAL */}

            <div className="pos-grand-total">

              <span>Grand Total</span>

              <strong>
                {formatCurrency(grandTotal)}
              </strong>

            </div>

          </div>

          {/* PAYMENT NOTICE */}

          <p className="pos-payment-note">
            Demo mode: payment integration is disabled.
            Invoice will be created with payment status Pending.
          </p>

          {/* GENERATE INVOICE */}

          <button
            type="button"
            className="billing-primary-btn pos-submit-btn"
            disabled={
              submitting ||
              cart.length === 0 ||
              !customerId
            }
            onClick={createInvoice}
          >
            {submitting
              ? "Creating Invoice..."
              : "Generate Invoice"}
          </button>

        </aside>

      </div>
    </main>
  );
};

export default POSBilling;
