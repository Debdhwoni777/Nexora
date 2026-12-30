
import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const AdminProducts = () => {
  const { user } = useContext(AuthContext);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await fetch('/api/products');
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch products');
      }

      setProducts(
        Array.isArray(data.products) ? data.products : []
      );
    } catch (err) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this product?'
    );

    if (!confirmed) return;

    try {
      const response = await fetch('/api/products/' + id, {
        method: 'DELETE',
        headers: {
          Authorization: 'Bearer ' + user?.token
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to delete product');
      }

      setProducts((previousProducts) =>
        previousProducts.filter((product) => product._id !== id)
      );
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <h2 style={headingStyle}>Manage Products</h2>

        <Link to="/admin/add-product" className="btn">
          + Add Product
        </Link>
      </div>

      {loading && <p>Loading products...</p>}

      {error && (
        <p style={{ color: '#f87171' }}>
          {error}
        </p>
      )}

      {!loading && !error && products.length === 0 && (
        <p>No products found.</p>
      )}

      {!loading && !error && products.length > 0 && (
        <div style={{ overflowX: 'auto' }}>
          <table style={tableStyle}>
            <thead>
              <tr>
                <th style={thStyle}>ID</th>
                <th style={thStyle}>NAME</th>
                <th style={thStyle}>PRICE</th>
                <th style={thStyle}>CATEGORY</th>
                <th style={thStyle}>STOCK</th>
                <th style={thStyle}>GST</th>
                <th style={thStyle}>HSN CODE</th>
                <th style={thStyle}>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {products.map((product) => (
                <tr key={product._id} style={rowStyle}>
                  <td style={tdStyle}>
                    {product._id
                      ? product._id.substring(0, 8) + '...'
                      : '-'}
                  </td>

                  <td style={tdStyle}>{product.name}</td>

                  <td style={tdStyle}>
                    ₹{Number(product.price || 0).toFixed(2)}
                  </td>

                  <td style={tdStyle}>{product.category}</td>

                  <td style={tdStyle}>{product.stock}</td>

                  <td style={tdStyle}>
                    {product.gstRate ?? 0}%
                  </td>

                  <td style={tdStyle}>
                    {product.hsnCode || '-'}
                  </td>

                  <td style={tdStyle}>
                    <Link
                      to={'/admin/edit-product/' + product._id}
                      style={editBtn}
                    >
                      Edit
                    </Link>

                    <button
                      onClick={() => handleDelete(product._id)}
                      style={deleteBtn}
                    >
                      Delete
                    </button>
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

const containerStyle = {
  maxWidth: '1200px',
  margin: '40px auto',
  padding: '30px',
  background: '#111C30',
  borderRadius: '12px',
  border: '1px solid rgba(255,255,255,0.08)',
  color: '#F1F5F9'
};

const headerStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '20px',
  flexWrap: 'wrap',
  gap: '15px'
};

const headingStyle = {
  color: '#60A5FA',
  margin: 0
};

const tableStyle = {
  width: '100%',
  borderCollapse: 'collapse',
  minWidth: '850px'
};

const rowStyle = {
  borderBottom: '1px solid rgba(255,255,255,0.1)'
};

const thStyle = {
  padding: '15px',
  textAlign: 'left',
  color: '#60A5FA',
  fontSize: '0.85rem'
};

const tdStyle = {
  padding: '15px',
  textAlign: 'left'
};

const editBtn = {
  background: '#2563EB',
  color: '#FFFFFF',
  padding: '7px 12px',
  borderRadius: '5px',
  marginRight: '8px',
  textDecoration: 'none',
  display: 'inline-block'
};

const deleteBtn = {
  background: '#DC2626',
  color: '#FFFFFF',
  padding: '7px 12px',
  borderRadius: '5px',
  border: 'none',
  cursor: 'pointer'
};

export default AdminProducts;
