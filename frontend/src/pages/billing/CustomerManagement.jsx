
import React, {
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo
} from 'react';

import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import '../../styles/billing.css';

// ======================================
// INITIAL CUSTOMER FORM
// ======================================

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

// ======================================
// CUSTOMER MANAGEMENT COMPONENT
// ======================================

const CustomerManagement = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  // State Management
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // ======================================
  // API HEADERS
  // ======================================

  const headers = useMemo(() => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${user?.token}`
  }), [user?.token]);

  // ======================================
  // FETCH CUSTOMERS
  // ======================================

  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const response = await fetch('/api/customers', {
        headers
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Failed to load customers'
        );
      }

      setCustomers(
        Array.isArray(data.customers)
          ? data.customers
          : []
      );

    } catch (err) {
      setError(
        err.message || 'Failed to load customers'
      );
    } finally {
      setLoading(false);
    }
  }, [headers]);

  // ======================================
  // AUTHORIZATION & INITIAL FETCH
  // ======================================

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/login', { replace: true });
      return;
    }

    fetchCustomers();
  }, [user, navigate, fetchCustomers]);

  // ======================================
  // UPDATE FORM FIELDS
  // ======================================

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

  // ======================================
  // RESET FORM
  // ======================================

  const resetForm = () => {
    setForm({
      ...initialForm,
      billingAddress: {
        ...initialForm.billingAddress
      }
    });

    setEditingId(null);
    setShowForm(false);
  };

  // ======================================
  // EDIT CUSTOMER
  // ======================================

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

  // ======================================
  // SAVE / UPDATE CUSTOMER
  // ======================================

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
        throw new Error(
          data.message || 'Could not save customer'
        );
      }

      setSuccess(
        editingId
          ? 'Customer updated successfully.'
          : 'Customer created successfully.'
      );

      resetForm();

      await fetchCustomers();

    } catch (err) {
      setError(
        err.message || 'Something went wrong'
      );
    } finally {
      setSaving(false);
    }
  };

  // ======================================
  // DEACTIVATE CUSTOMER
  // ======================================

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
        throw new Error(
          data.message || 'Could not deactivate customer'
        );
      }

      setSuccess('Customer deactivated successfully.');

      await fetchCustomers();

    } catch (err) {
      setError(
        err.message || 'Failed to deactivate customer'
      );
    }
  };

  // ======================================
  // AUTHORIZATION CHECK
  // ======================================

  if (!user || user.role !== 'admin') {
    return null;
  }

  // ======================================
  // RENDER
  // ======================================

  return (
    <div className="billing-container">

      {/* HEADER */}

      <div className="billing-header">

        <div>
          <h1>Customer Management</h1>
          <p>Manage your Nexora customers.</p>
        </div>

        <button
          type="button"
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

      {/* CUSTOMER FORM */}

      {showForm && (
        <form
          className="customer-form"
          onSubmit={handleSubmit}
        >

          <h2>
            {editingId ? 'Edit Customer' : 'Add New Customer'}
          </h2>

          <div className="customer-form-grid">

            {/* NAME */}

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

            {/* PHONE */}

            <input
              className="pos-input"
              type="tel"
              name="phone"
              placeholder="Phone Number"
              value={form.phone}
              onChange={updateField}
            />

            {/* EMAIL */}

            <input
              className="pos-input"
              type="email"
              name="email"
              placeholder="Email Address"
              value={form.email}
              onChange={updateField}
            />

            {/* GSTIN */}

            <input
              className="pos-input"
              name="gstin"
              placeholder="GSTIN (Optional)"
              value={form.gstin}
              onChange={updateField}
              maxLength={15}
            />

            {/* ADDRESS */}

            <input
              className="pos-input"
              name="billingAddress.addressLine"
              placeholder="Address"
              value={form.billingAddress.addressLine}
              onChange={updateField}
            />

            {/* CITY */}

            <input
              className="pos-input"
              name="billingAddress.city"
              placeholder="City"
              value={form.billingAddress.city}
              onChange={updateField}
            />

            {/* STATE */}

            <input
              className="pos-input"
              name="billingAddress.state"
              placeholder="State"
              value={form.billingAddress.state}
              onChange={updateField}
            />

            {/* STATE CODE */}

            <input
              className="pos-input"
              name="billingAddress.stateCode"
              placeholder="State Code"
              value={form.billingAddress.stateCode}
              onChange={updateField}
              required
            />

            {/* POSTAL CODE */}

            <input
              className="pos-input"
              name="billingAddress.postalCode"
              placeholder="Postal Code"
              value={form.billingAddress.postalCode}
              onChange={updateField}
            />

            {/* COUNTRY */}

            <input
              className="pos-input"
              name="billingAddress.country"
              placeholder="Country"
              value={form.billingAddress.country}
              onChange={updateField}
            />

          </div>

          {/* FORM ACTIONS */}

          <div className="customer-form-actions">

            <button
              type="submit"
              className="billing-btn"
              disabled={saving}
            >
              {saving
                ? 'Saving...'
                : editingId
                  ? 'Update Customer'
                  : 'Save Customer'}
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

      {/* CUSTOMER LIST */}

      <div className="customer-list-section">

        <h2>
          Customers ({customers.length})
        </h2>

        {loading ? (

          <div className="billing-loading">
            Loading customers...
          </div>

        ) : customers.length === 0 ? (

          <div className="billing-empty">
            No customers found.
          </div>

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

                    <td>
                      {customer.name}
                    </td>

                    <td>
                      {customer.phone || '—'}
                    </td>

                    <td>
                      {customer.email || '—'}
                    </td>

                    <td>
                      {customer.gstin || '—'}
                    </td>

                    <td>
                      {customer.billingAddress?.city || '—'}
                    </td>

                    <td>

                      <div className="customer-actions">

                        <button
                          type="button"
                          className="billing-btn"
                          onClick={() => handleEdit(customer)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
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
