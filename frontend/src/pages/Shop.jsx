
import React, { useEffect, useState } from 'react';
import ProductCard from '../components/ProductCard';
import '../styles/product.css';

const Shop = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError('');

        const res = await fetch('/api/products');
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || 'Failed to fetch products.');
        }

        if (!Array.isArray(data.products)) {
          throw new Error('Invalid product response from server.');
        }

        setProducts(data.products);
      } catch (error) {
        console.error('Product Fetch Error:', error);
        setError(error.message || 'Something went wrong.');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(search.toLowerCase().trim())
  );

  return (
    <div className="shop-container">
      <h2>All Products</h2>

      <input
        type="text"
        placeholder="Search products..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="search-bar"
        aria-label="Search products"
      />

      {loading ? (
        <div>Loading products...</div>
      ) : error ? (
        <div className="error-message" role="alert">
          {error}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="empty-message">
          {search
            ? 'No products found matching your search.'
            : 'No products available.'}
        </div>
      ) : (
        <div className="product-grid">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product._id}
              product={product}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Shop;
