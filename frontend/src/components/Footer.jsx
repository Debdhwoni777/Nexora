
import React from "react";
import { Link } from "react-router-dom";
import "../styles/footer.css";

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="nexora-footer">

      {/* TOP ACCENT */}
      <div className="footer-top-line"></div>

      <div className="footer-container">

        {/* BRAND SECTION */}
        <div className="footer-brand">

          <Link to="/" className="footer-logo">
            NEXORA<span>.</span>
          </Link>

          <p className="footer-description">
            Discover technology that moves you forward.
            Explore quality electronics and digital
            essentials with Nexora.
          </p>

          <div className="footer-tagline">
            <span className="tagline-dot"></span>
            Explore. Discover. Experience.
          </div>

        </div>

        {/* EXPLORE */}
        <div className="footer-column">
          <h3>Explore</h3>

          <Link to="/">Home</Link>
          <Link to="/shop">Shop Products</Link>
          <Link to="/about">About Nexora</Link>
          <Link to="/cart">Shopping Cart</Link>
        </div>

        {/* CUSTOMER */}
        <div className="footer-column">
          <h3>My Account</h3>

          <Link to="/login">Login</Link>
          <Link to="/register">Create Account</Link>
          <Link to="/profile">My Profile</Link>
          <Link to="/orders">Track My Orders</Link>
        </div>

        {/* INFORMATION */}
        <div className="footer-column">
          <h3>Information</h3>

          <Link to="/return">Return Policy</Link>
          <Link to="/disclaimer">Disclaimer</Link>
        </div>

        {/* DEVELOPER */}
        <div className="footer-column footer-developer">

          <h3>Behind Nexora</h3>

          <p>
            Built with creativity, curiosity and a passion
            for technology.
          </p>

          <Link to="/developer" className="footer-developer-link">
            Meet the Developer
            <span>↗</span>
          </Link>

        </div>

      </div>

      {/* FOOTER BOTTOM */}
      <div className="footer-bottom">

        <div className="footer-bottom-inner">

          <p className="footer-copyright">
            © {year} <strong>NEXORA</strong>.
            All rights reserved.
          </p>

          <div className="footer-status">
            <span className="status-indicator"></span>
            Built for the future
          </div>

          <Link to="/developer" className="footer-credit">
            Crafted with <span>♥</span> by
            <strong> Dhwoni</strong>
          </Link>

        </div>

      </div>

    </footer>
  );
};

export default Footer;
