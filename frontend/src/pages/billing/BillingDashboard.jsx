
import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import '../../styles/billing.css';

const BillingDashboard = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/login');
      return;
    }

    const fetchInvoices = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await fetch('/api/invoices?limit=100', {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        });

        const data = await response.json();

        if (response.status === 401) {
          navigate('/login');
          return;
        }

        if (!response.ok) {
          throw new Error(data.message || 'Failed to load invoices');
        }

        setInvoices(data.invoices || []);
      } catch (err) {
        setError(err.message || 'Something went wrong');
      } finally {
        setLoading(false);
      }
    };

    fetchInvoices();
  }, [user, navigate]);

  const issuedInvoices = invoices.filter(
    (invoice) => invoice.invoiceStatus === 'issued'
  );

  const cancelledInvoices = invoices.filter(
    (invoice) => invoice.invoiceStatus === 'cancelled'
  );

  const paidInvoices = issuedInvoices.filter(
    (invoice) => invoice.paymentStatus === 'paid'
  );

  const pendingInvoices = issuedInvoices.filter(
    (invoice) => invoice.paymentStatus === 'pending'
  );

  const issuedValue = issuedInvoices.reduce(
    (total, invoice) => total + (invoice.grandTotal || 0),
    0
  );

  const paidValue = paidInvoices.reduce(
    (total, invoice) => total + (invoice.grandTotal || 0),
    0
  );

  const pendingValue = pendingInvoices.reduce(
    (total, invoice) => total + (invoice.grandTotal || 0),
    0
  );

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(amount);

  const formatDate = (date) =>
    new Date(date).toLocaleDateString('en-IN');

  const cards = [
    {
      title: 'Issued Invoice Value',
      value: formatCurrency(issuedValue),
      icon: '₹',
    },
    {
      title: 'Total Invoices',
      value: invoices.length,
      icon: '▤',
    },
    {
      title: 'Paid Amount',
      value: formatCurrency(paidValue),
      icon: '✓',
    },
    {
      title: 'Pending Amount',
      value: formatCurrency(pendingValue),
      icon: '◷',
    },
    {
      title: 'Cancelled Invoices',
      value: cancelledInvoices.length,
      icon: '×',
    },
  ];

  if (loading) {
    return (
      <div className="billing-loading">
        Loading billing dashboard...
      </div>
    );
  }

  return (
    <main className="billing-dashboard">
      <header className="billing-header">
        <div>
          <p className="billing-eyebrow">NEXORA BUSINESS</p>
          <h1>Billing Dashboard</h1>
          <p>Welcome back, {user?.name || 'Admin'}.</p>
        </div>

        <button
          className="billing-primary-btn"
          onClick={() => navigate('/admin/billing/pos')}
        >
          + Create Invoice
        </button>
      </header>

      {error && (
        <div className="billing-error">
          {error}
        </div>
      )}

      <section className="billing-stats">
        {cards.map((card) => (
          <article className="billing-stat-card" key={card.title}>
            <div className="billing-stat-icon">{card.icon}</div>
            <p>{card.title}</p>
            <h2>{card.value}</h2>
          </article>
        ))}
      </section>

      <section className="billing-actions">
        <h2>Quick Actions</h2>

        <div className="billing-action-grid">
          <button onClick={() => navigate('/admin/billing/pos')}>
            <span>＋</span>
            New Invoice
          </button>

          <button onClick={() => navigate('/admin/billing/invoices')}>
            <span>▤</span>
            Manage Invoices
          </button>

          <button onClick={() => navigate('/admin/billing/customers')}>
            <span>♙</span>
            Manage Customers
          </button>
        </div>
      </section>

      <section className="billing-recent">
        <div className="billing-section-heading">
          <h2>Recent Invoices</h2>

          <button
            onClick={() => navigate('/admin/billing/invoices')}
          >
            View All →
          </button>
        </div>

        {invoices.length === 0 ? (
          <p className="billing-empty">No invoices found.</p>
        ) : (
          <div className="billing-table-wrapper">
            <table className="billing-table">
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {invoices.slice(0, 5).map((invoice) => (
                  <tr key={invoice._id}>
                    <td>{invoice.invoiceNumber}</td>
                    <td>
                      {invoice.customerSnapshot?.name || 'Customer'}
                    </td>
                    <td>{formatDate(invoice.createdAt)}</td>
                    <td>{formatCurrency(invoice.grandTotal)}</td>
                    <td>
                      <span
                        className={`billing-status ${
                          invoice.invoiceStatus === 'issued'
                            ? 'issued'
                            : 'cancelled'
                        }`}
                      >
                        {invoice.invoiceStatus}
                      </span>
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

export default BillingDashboard;
