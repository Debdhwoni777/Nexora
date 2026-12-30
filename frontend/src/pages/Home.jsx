
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import ProductCard from '../components/ProductCard';

import '../styles/product.css';
import '../styles/home.css';

const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await fetch('/api/products', {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error('Unable to load products.');
        }

        const data = await response.json();

        // Supports both array and { products: [] } responses.
        const productList = Array.isArray(data)
          ? data
          : Array.isArray(data.products)
            ? data.products
            : [];

        setProducts(productList.slice(0, 4));
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Product fetch error:', err);
          setError('Unable to load featured products. Please try again.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => controller.abort();
  }, []);

  return (
    <main className="home-container">

      {/* HERO SECTION */}
      <section className="home-hero">

        <div className="hero-content">

          <span className="hero-badge">
            WELCOME TO NEXORA
          </span>

          <h1>
            Discover Technology.
            <span> Experience Innovation.</span>
          </h1>

          <p>
            Explore quality products, discover modern technology
            and enjoy a seamless shopping experience with Nexora.
          </p>

          <div className="hero-actions">
            <Link to="/shop" className="hero-primary-btn">
              Explore Collection
              <span>↗</span>
            </Link>

            <Link to="/about" className="hero-secondary-btn">
              Discover Nexora
            </Link>
          </div>

          <div className="hero-highlights">
            <div className="hero-highlight">
              <span className="highlight-icon">✦</span>
              <span>Quality Products</span>
            </div>

            <div className="hero-highlight">
              <span className="highlight-icon">✓</span>
              <span>Easy Shopping</span>
            </div>

            <div className="hero-highlight">
              <span className="highlight-icon">◆</span>
              <span>Modern Experience</span>
            </div>
          </div>

        </div>

        <div className="hero-decoration" aria-hidden="true">
          <div className="hero-orbit orbit-one"></div>
          <div className="hero-orbit orbit-two"></div>
          <div className="hero-glow"></div>

          <div className="hero-symbol">
            N
            <span>.</span>
          </div>
        </div>

      </section>

      {/* FEATURED PRODUCTS */}
      <section className="featured-section">

        <div className="featured-header">

          <div>
            <span className="section-eyebrow">
              HANDPICKED FOR YOU
            </span>

            <h2>Featured Products</h2>

            <p>
              Explore some of our selected products.
            </p>
          </div>

          <Link to="/shop" className="view-all-link">
            View All Products
            <span>→</span>
          </Link>

        </div>

        {/* LOADING */}
        {loading && (
          <div className="home-status" role="status">
            <div className="home-spinner"></div>
            <p>Loading featured products...</p>
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="home-status home-error" role="alert">
            <p>{error}</p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="home-retry-btn"
            >
              Try Again
            </button>
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && !error && products.length === 0 && (
          <div className="home-status">
            <span className="empty-icon">◇</span>
            <h3>No Products Available</h3>
            <p>New products will appear here when available.</p>
          </div>
        )}

        {/* PRODUCT GRID */}
        {!loading && !error && products.length > 0 && (
          <div className="product-grid">
            {products.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
              />
            ))}
          </div>
        )}

      </section>

      {/* BOTTOM CTA */}
      <section className="home-cta">

        <div>
          <span className="section-eyebrow">
            THE NEXORA EXPERIENCE
          </span>

          <h2>Find Something You'll Love.</h2>

          <p>
            Explore our collection and discover products
            that match your interests.
          </p>
        </div>

        <Link to="/shop" className="cta-button">
          Start Exploring
          <span>↗</span>
        </Link>

      </section>

    </main>
  );
};

export default Home;
