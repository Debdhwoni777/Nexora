
import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useParams, useNavigate } from 'react-router-dom';

const initialFormData = {
  name: '',
  description: '',
  price: '',
  category: '',
  stock: '',
  gstRate: '0',
  hsnCode: ''
};

const EditProduct = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState(initialFormData);
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState('');

  // FETCH EXISTING PRODUCT
  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/login');
      return;
    }

    const fetchProduct = async () => {
      try {
        setFetching(true);
        setError('');

        const res = await fetch(`/api/products/${id}`, {
          headers: {
            Authorization: `Bearer ${user.token}`
          }
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || 'Failed to fetch product');
        }

        const product = data.product;

        if (!product) {
          throw new Error('Product data not found');
        }

        setFormData({
          name: product.name || '',
          description: product.description || '',
          price: String(product.price ?? ''),
          category: product.category || '',
          stock: String(product.stock ?? ''),
          gstRate: String(product.gstRate ?? 0),
          hsnCode: product.hsnCode || ''
        });

      } catch (err) {
        setError(err.message);
      } finally {
        setFetching(false);
      }
    };

    fetchProduct();
  }, [id, user, navigate]);

  // HANDLE INPUT CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  // UPDATE PRODUCT
  const handleSubmit = async (e) => {
    e.preventDefault();

    const gstRate = Number(formData.gstRate);

    if (!Number.isFinite(gstRate) || gstRate < 0 || gstRate > 100) {
      return alert('GST Rate must be between 0 and 100.');
    }

    if (formData.hsnCode.trim().length > 20) {
      return alert('HSN Code cannot exceed 20 characters.');
    }

    try {
      setLoading(true);
      setError('');

      const data = new FormData();

      data.append('name', formData.name.trim());
      data.append('description', formData.description.trim());
      data.append('price', formData.price);
      data.append('category', formData.category.trim());
      data.append('stock', formData.stock);
      data.append('gstRate', String(gstRate));
      data.append('hsnCode', formData.hsnCode.trim());

      if (image) {
        data.append('image', image);
      }

      const res = await fetch(`/api/products/${id}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${user.token}`
        },
        body: data
      });

      const responseData = await res.json();

      if (!res.ok) {
        throw new Error(
          responseData.message || 'Product update failed'
        );
      }

      alert('Product updated successfully!');
      navigate('/admin/products');

    } catch (err) {
      console.error('Update Product Error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!user || user.role !== 'admin') {
    return null;
  }

  if (fetching) {
    return (
      <div style={{ color: '#fff', textAlign: 'center', padding: '40px' }}>
        Loading product...
      </div>
    );
  }

  if (error && !formData.name) {
    return (
      <div style={{ maxWidth: '600px', margin: '40px auto', color: '#fff' }}>
        <p style={{ color: '#f87171' }}>{error}</p>
        <button
          className="btn"
          onClick={() => navigate('/admin/products')}
        >
          Back to Products
        </button>
      </div>
    );
  }

  return (
    <div
      style={{
        maxWidth: '600px',
        margin: '40px auto',
        background: '#18181b',
        padding: '40px',
        borderRadius: '12px',
        border: '1px solid rgba(255,255,255,0.05)'
      }}
    >
      <h2
        style={{
          color: '#f97316',
          marginBottom: '20px'
        }}
      >
        Edit Product
      </h2>

      {error && (
        <div
          style={{
            color: '#f87171',
            background: 'rgba(239,68,68,0.1)',
            padding: '12px',
            borderRadius: '6px',
            marginBottom: '15px'
          }}
        >
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '15px'
        }}
      >

        {/* PRODUCT NAME */}
        <input
          type="text"
          name="name"
          placeholder="Product Name"
          required
          minLength={2}
          maxLength={100}
          value={formData.name}
          onChange={handleChange}
          style={inputStyle}
        />

        {/* DESCRIPTION */}
        <textarea
          name="description"
          placeholder="Description"
          required
          minLength={5}
          rows="4"
          value={formData.description}
          onChange={handleChange}
          style={inputStyle}
        />

        {/* PRICE */}
        <input
          type="number"
          name="price"
          placeholder="Price (₹)"
          required
          min="0"
          step="0.01"
          value={formData.price}
          onChange={handleChange}
          style={inputStyle}
        />

        {/* CATEGORY */}
        <input
          type="text"
          name="category"
          placeholder="Category"
          required
          value={formData.category}
          onChange={handleChange}
          style={inputStyle}
        />

        {/* STOCK */}
        <input
          type="number"
          name="stock"
          placeholder="Stock Quantity"
          required
          min="0"
          step="1"
          value={formData.stock}
          onChange={handleChange}
          style={inputStyle}
        />

        {/* GST INFORMATION */}
        <div
          style={{
            padding: '20px',
            background: '#09090b',
            border: '1px solid #27272a',
            borderRadius: '8px'
          }}
        >
          <h3
            style={{
              color: '#60a5fa',
              marginBottom: '15px'
            }}
          >
            GST Information
          </h3>

          <label style={labelStyle}>
            GST Rate (%)
          </label>

          <select
            name="gstRate"
            value={formData.gstRate}
            onChange={handleChange}
            required
            style={inputStyle}
          >
            <option value="0">0%</option>
            <option value="5">5%</option>
            <option value="12">12%</option>
            <option value="18">18%</option>
            <option value="28">28%</option>
          </select>

          <label style={labelStyle}>
            HSN Code
          </label>

          <input
            type="text"
            name="hsnCode"
            placeholder="Enter HSN Code"
            maxLength={20}
            value={formData.hsnCode}
            onChange={handleChange}
            style={inputStyle}
          />

          <p
            style={{
              color: '#71717a',
              fontSize: '12px',
              marginTop: '10px'
            }}
          >
            Verify the applicable GST rate and HSN classification
            before saving.
          </p>
        </div>

        {/* IMAGE UPDATE */}
        <div
          style={{
            padding: '15px',
            border: '1px dashed #f97316',
            borderRadius: '8px'
          }}
        >
          <label
            style={{
              display: 'block',
              marginBottom: '10px',
              color: '#a1a1aa'
            }}
          >
            Replace Image (Optional)
          </label>

          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => setImage(e.target.files[0] || null)}
            style={{ color: '#fff' }}
          />
        </div>

        {/* SUBMIT */}
        <button
          type="submit"
          disabled={loading}
          className="btn"
          style={{
            marginTop: '10px',
            opacity: loading ? 0.6 : 1,
            cursor: loading ? 'not-allowed' : 'pointer'
          }}
        >
          {loading ? 'Updating...' : 'Update Product'}
        </button>

      </form>
    </div>
  );
};

const inputStyle = {
  width: '100%',
  boxSizing: 'border-box',
  padding: '12px',
  background: '#09090b',
  border: '1px solid #27272a',
  borderRadius: '6px',
  color: '#fff',
  fontSize: '15px',
  outline: 'none'
};

const labelStyle = {
  display: 'block',
  color: '#a1a1aa',
  fontSize: '14px',
  marginBottom: '8px',
  marginTop: '12px'
};

export default EditProduct;
