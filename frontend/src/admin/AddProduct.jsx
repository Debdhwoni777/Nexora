
import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const AddProduct = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    stock: '',
    gstRate: '0',
    hsnCode: ''
  });

  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);

  if (!user || user.role !== 'admin') {
    navigate('/');
    return null;
  }

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!image) {
      return alert('Please select a product image.');
    }

    const gstRate = Number(formData.gstRate);

    if (!Number.isFinite(gstRate) || gstRate < 0 || gstRate > 100) {
      return alert('GST Rate must be between 0 and 100.');
    }

    if (formData.hsnCode.trim().length > 20) {
      return alert('HSN Code cannot exceed 20 characters.');
    }

    setLoading(true);

    const data = new FormData();

    data.append('name', formData.name.trim());
    data.append('description', formData.description.trim());
    data.append('price', formData.price);
    data.append('category', formData.category.trim());
    data.append('stock', formData.stock);
    data.append('gstRate', String(gstRate));
    data.append('hsnCode', formData.hsnCode.trim());
    data.append('image', image);

    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${user.token}`
        },
        body: data
      });

      const responseData = await res.json();

      if (res.ok) {
        alert('Product created successfully!');
        navigate('/shop');
      } else {
        alert(responseData.message || 'Error creating product.');
      }
    } catch (error) {
      console.error('Create Product Error:', error);
      alert('Unable to connect to the server.');
    } finally {
      setLoading(false);
    }
  };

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
        Add New Product
      </h2>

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
          value={formData.name}
          onChange={handleChange}
          required
          minLength={2}
          maxLength={100}
          style={inputStyle}
        />

        {/* DESCRIPTION */}
        <textarea
          name="description"
          placeholder="Description"
          value={formData.description}
          onChange={handleChange}
          required
          minLength={5}
          rows="4"
          style={inputStyle}
        />

        {/* PRICE */}
        <input
          type="number"
          name="price"
          placeholder="Price (₹)"
          value={formData.price}
          onChange={handleChange}
          required
          min="0"
          step="0.01"
          style={inputStyle}
        />

        {/* CATEGORY */}
        <input
          type="text"
          name="category"
          placeholder="Category"
          value={formData.category}
          onChange={handleChange}
          required
          style={inputStyle}
        />

        {/* STOCK */}
        <input
          type="number"
          name="stock"
          placeholder="Stock Quantity"
          value={formData.stock}
          onChange={handleChange}
          required
          min="0"
          step="1"
          style={inputStyle}
        />

        {/* GST SECTION */}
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
            value={formData.hsnCode}
            onChange={handleChange}
            maxLength={20}
            style={inputStyle}
          />

          <p
            style={{
              color: '#71717a',
              fontSize: '12px',
              marginTop: '10px'
            }}
          >
            Enter the applicable GST rate and verified HSN code
            for this product.
          </p>
        </div>

        {/* PRODUCT IMAGE */}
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
            Upload Product Image (Cloudinary)
          </label>

          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            required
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
          {loading ? 'Uploading & Creating...' : 'Publish Product'}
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

export default AddProduct;
