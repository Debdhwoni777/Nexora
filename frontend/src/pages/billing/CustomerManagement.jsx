
import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import '../../styles/billing.css';

const initialForm = {
  name: '',
  phone: '',
  email: '',
  gstin: '',
  billingAddress: {
    addressLine: '',
    city: '',
    state: 'West Bengal',
    stateCode: '19',
    postalCode: '',
    country: 'India'
  }
};

const CustomerManagement = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${user?.token}`
  };

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await fetch('/api/customers', { headers });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to load customers');
      }

      setCustomers(data.customers || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/login');
      return;
    }

    fetchCustomers();
  }, [user, navigate]);

  const updateField = (e) => {
    const { name, value } = e.target;

    if (name.startsWith('billingAddress.')) {
      const field = name.split('.')[1];

      setForm((prev) => ({
        ...prev,
        billingAddress: {
          ...prev.billingAddress,
          [field]: value
        }
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (customer) => {
    setForm({
      name: customer.name || '',
      phone: customer.phone || '',
      email: customer.email || '',
      gstin: customer.gstin || '',
      billingAddress: {
        ...initialForm.billingAddress,
        ...(customer.billingAddress || {})
      }
    });

    setEditingId(customer._id);
    setShowForm(true);
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError('');
      setSuccess('');

      const url = editingId
        ? `/api/customers/${editingId}`
        : '/api/customers';

      const response = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers,
        body: JSON.stringify(form)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Could not save customer');
      }

      setSuccess(
        editingId
          ? 'Customer updated successfully.'
          : 'Customer created successfully.'
      );

      resetForm();
      await fetchCustomers();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async (customerId) => {
    const confirmed = window.confirm(
      'Are you sure you want to deactivate this customer?'
    );

    if (!confirmed) return;

    try {
      setError('');
      setSuccess('');

      const response = await fetch(
        `/api/customers/${customerId}/deactivate`,
        {
          method: 'PATCH',
          headers
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Could not deactivate customer');
      }

      setSuccess('Customer deactivated successfully.');
      await fetchCustomers();
    } catch (err) {
      setError(err.message);
    }
  };

  if (!user || user.role !== 'admin') return null;

  return (
    <div className="billing-container">
      <div className="billing-header">
        <div>
          <h1>Customer Management</h1>
          <p>Manage your Nexora customers.</p>
        </div>

        <button
          className="billing-btn"
          onClick={() => {
            resetForm();
            setShowForm(true);
            setError('');
            setSuccess('');
          }}
        >
          + Add Customer
        </button>
      </div>

      {error && <div className="billing-error">{error}</div>}
      {success && <div className="billing-success">{success}</div>}

      {showForm && (
        <form className="customer-form" onSubmit={handleSubmit}>
          <h2>{editingId ? 'Edit Customer' : 'Add New Customer'}</h2>

          <div className="customer-form-grid">
            <input
              className="pos-input"
              name="name"
              placeholder="Customer Name *"
              value={form.name}
              onChange={updateField}
              required
              minLength={2}
              maxLength={100}
            />

            <input
              className="pos-input"
              name="phone"
              placeholder="Phone Number"
              value={form.phone}
              onChange={updateField}
            />

            <input
              className="pos-input"
              type="email"
              name="email"
              placeholder="Email Address"
              value={form.email}
              onChange={updateField}
            />

            <input
              className="pos-input"
              name="gstin"
              placeholder="GSTIN (Optional)"
              value={form.gstin}
              onChange={updateField}
              maxLength={15}
            />

            <input
              className="pos-input"
              name="billingAddress.addressLine"
              placeholder="Address"
              value={form.billingAddress.addressLine}
              onChange={updateField}
            />

            <input
              className="pos-input"
              name="billingAddress.city"
              placeholder="City"
              value={form.billingAddress.city}
              onChange={updateField}
            />

            <input
              className="pos-input"
              name="billingAddress.state"
              placeholder="State"
              value={form.billingAddress.state}
              onChange={updateField}
            />

            <input
              className="pos-input"
              name="billingAddress.stateCode"
              placeholder="State Code"
              value={form.billingAddress.stateCode}
              onChange={updateField}
              required
            />

            <input
              className="pos-input"
              name="billingAddress.postalCode"
              placeholder="Postal Code"
              value={form.billingAddress.postalCode}
              onChange={updateField}
            />

            <input
              className="pos-input"
              name="billingAddress.country"
              placeholder="Country"
              value={form.billingAddress.country}
              onChange={updateField}
            />
          </div>

          <div className="customer-form-actions">
            <button
              type="submit"
              className="billing-btn"
              disabled={saving}
            >
              {saving ? 'Saving...' : editingId ? 'Update Customer' : 'Save Customer'}
            </button>

            <button
              type="button"
              className="invoice-cancel-btn"
              onClick={resetForm}
              disabled={saving}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="customer-list-section">
        <h2>Customers ({customers.length})</h2>

        {loading ? (
          <div className="billing-loading">Loading customers...</div>
        ) : customers.length === 0 ? (
          <div className="billing-empty">No customers found.</div>
        ) : (
          <div className="billing-table-wrapper">
            <table className="billing-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>GSTIN</th>
                  <th>City</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {customers.map((customer) => (
                  <tr key={customer._id}>
                    <td>{customer.name}</td>
                    <td>{customer.phone || '—'}</td>
                    <td>{customer.email || '—'}</td>
                    <td>{customer.gstin || '—'}</td>
                    <td>{customer.billingAddress?.city || '—'}</td>
                    <td>
                      <div className="customer-actions">
                        <button
                          className="billing-btn"
                          onClick={() => handleEdit(customer)}
                        >
                          Edit
                        </button>

                        <button
                          className="invoice-cancel-btn"
                          onClick={() => handleDeactivate(customer._id)}
                        >
                          Deactivate
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerManagement;
