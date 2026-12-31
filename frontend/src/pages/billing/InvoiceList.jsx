
import React, {
  useCallback,
  useContext,
  useEffect,
  useState
} from 'react';

import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import '../../styles/billing.css';

const InvoiceList = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');

  // FETCH INVOICES
  const fetchInvoices = useCallback(async () => {
    if (!user?.token) return;

    try {
      setLoading(true);
      setError('');

      const params = new URLSearchParams({
        limit: '100'
      });

      if (search.trim()) {
        params.set('search', search.trim());
      }

      if (status) {
        params.set('status', status);
      }

      const response = await fetch(
        `/api/invoices?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${user.token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Failed to load invoices'
        );
      }

      setInvoices(
        Array.isArray(data.invoices)
          ? data.invoices
          : []
      );
    } catch (err) {
      setError(
        err.message || 'Something went wrong while loading invoices.'
      );
    } finally {
      setLoading(false);
    }
  }, [user?.token, search, status]);

  // ADMIN AUTHENTICATION AND FETCH
  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/login');
      return;
    }

    fetchInvoices();
  }, [user, navigate, fetchInvoices]);

  // CANCEL INVOICE
  const cancelInvoice = async (invoiceId) => {
    const reason = window.prompt(
      'Enter cancellation reason:'
    );

    if (!reason || !reason.trim()) return;

    try {
      setError('');

      const response = await fetch(
        `/api/invoices/${invoiceId}/cancel`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${user.token}`
          },
          body: JSON.stringify({
            reason: reason.trim()
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Cancellation failed'
        );
      }

      await fetchInvoices();
    } catch (err) {
      setError(
        err.message || 'Failed to cancel invoice.'
      );
    }
  };

  if (!user || user.role !== 'admin') {
    return null;
  }

  return (
    <div className="billing-container">

      {/* PAGE HEADER */}
      <div className="billing-header">
        <div>
          <h1>Invoice Management</h1>
          <p>Manage and track your Nexora invoices.</p>
        </div>

        <button
          type="button"
          className="billing-btn"
          onClick={() =>
            navigate('/admin/billing/pos')
          }
        >
          + Create Invoice
        </button>
      </div>

      {/* SEARCH AND FILTER */}
      <div className="invoice-filters">
        <input
          type="text"
          className="pos-input"
          placeholder="Search invoice number..."
          value={search}
          onChange={(e) =>
            setSearch(e.target.value)
          }
        />

        <select
          className="pos-input"
          value={status}
          onChange={(e) =>
            setStatus(e.target.value)
          }
        >
          <option value="">All Invoices</option>
          <option value="issued">Issued</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="billing-error">
          {error}
        </div>
      )}

      {/* INVOICE TABLE */}
      {loading ? (
        <div className="billing-loading">
          Loading invoices...
        </div>
      ) : invoices.length === 0 ? (
        <div className="billing-empty">
          No invoices found.
        </div>
      ) : (
        <div className="billing-table-wrapper">
          <table className="billing-table">

            <thead>
              <tr>
                <th>Invoice No.</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {invoices.map((invoice) => (
                <tr key={invoice._id}>

                  {/* CLICKABLE INVOICE NUMBER */}
                  <td>
                    <button
                      type="button"
                      className="invoice-link"
                      onClick={() =>
                        navigate(
                          `/admin/billing/invoices/${invoice._id}`
                        )
                      }
                    >
                      {invoice.invoiceNumber}
                    </button>
                  </td>

                  {/* CUSTOMER */}
                  <td>
                    {invoice.customerSnapshot?.name ||
                      invoice.customer?.name ||
                      'N/A'}
                  </td>

                  {/* DATE */}
                  <td>
                    {invoice.createdAt
                      ? new Date(
                          invoice.createdAt
                        ).toLocaleDateString('en-IN')
                      : 'N/A'}
                  </td>

                  {/* TOTAL */}
                  <td>
                    ₹
                    {Number(
                      invoice.grandTotal || 0
                    ).toFixed(2)}
                  </td>

                  {/* PAYMENT STATUS */}
                  <td>
                    {invoice.paymentStatus || 'N/A'}
                  </td>

                  {/* INVOICE STATUS */}
                  <td>
                    <span
                      className={`invoice-status ${
                        invoice.invoiceStatus
                      }`}
                    >
                      {invoice.invoiceStatus}
                    </span>
                  </td>

                  {/* ACTION */}
                  <td>
                    {invoice.invoiceStatus === 'issued' ? (
                      <button
                        type="button"
                        className="invoice-cancel-btn"
                        onClick={() =>
                          cancelInvoice(invoice._id)
                        }
                      >
                        Cancel
                      </button>
                    ) : (
                      <span>—</span>
                    )}
                  </td>

                </tr>
              ))}
            </tbody>

          </table>
        </div>
      )}

    </div>
  );
};

export default InvoiceList;
