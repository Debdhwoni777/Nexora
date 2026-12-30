
import React, { useContext, useState } from "react";
import {
  NavLink,
  Link,
  useNavigate,
} from "react-router-dom";

import { AuthContext } from "../context/AuthContext";
import { useSelector } from "react-redux";

import "../styles/navbar.css";

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);

  const cartItems = useSelector(
    (state) => state.cart.cartItems || []
  );

  const cartCount = cartItems.reduce(
    (total, item) =>
      total + Number(item.quantity ?? 1),
    0
  );

  const closeMenu = () => setMenuOpen(false);

  const toggleMenu = () => {
    setMenuOpen((previous) => !previous);
  };

  const handleLogout = () => {
    closeMenu();
    logout();
    navigate("/login");
  };

  const getNavLinkClass = ({ isActive }) =>
    isActive ? "nav-link active" : "nav-link";

  return (
    <header className="nexora-header">
      <nav className="navbar">

        {/* BRAND */}
        <div className="navbar-brand">
          <Link
            to="/"
            onClick={closeMenu}
            className="navbar-brand-link"
            aria-label="Nexora Home"
          >
            <img
              src="/NexoraIcon.png"
              alt="Nexora"
              className="navbar-logo"
            />
          </Link>
        </div>

        {/* MOBILE MENU */}
        <button
          type="button"
          className={`mobile-menu-toggle ${
            menuOpen ? "open" : ""
          }`}
          onClick={toggleMenu}
          aria-label={
            menuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={menuOpen}
          aria-controls="nexora-navigation"
        >
          <span />
          <span />
          <span />
        </button>

        {/* NAVIGATION */}
        <div
          id="nexora-navigation"
          className={`navbar-menu ${
            menuOpen ? "show" : ""
          }`}
        >
          <ul className="navbar-links">

            <li>
              <NavLink
                to="/"
                end
                className={getNavLinkClass}
                onClick={closeMenu}
              >
                Home
              </NavLink>
            </li>

            <li>
              <NavLink
                to="/shop"
                className={getNavLinkClass}
                onClick={closeMenu}
              >
                Shop
              </NavLink>
            </li>

            <li>
              <NavLink
                to="/about"
                className={getNavLinkClass}
                onClick={closeMenu}
              >
                About
              </NavLink>
            </li>

            {/* CART */}
            <li>
              <NavLink
                to="/cart"
                className={getNavLinkClass}
                onClick={closeMenu}
              >
                <span>Cart</span>

                <span className="cart-count">
                  {cartCount}
                </span>
              </NavLink>
            </li>

            {user ? (
              <>

                <li>
                  <NavLink
                    to="/orders"
                    className={getNavLinkClass}
                    onClick={closeMenu}
                  >
                    My Orders
                  </NavLink>
                </li>

                <li>
                  <NavLink
                    to="/profile"
                    className={getNavLinkClass}
                    onClick={closeMenu}
                  >
                    Profile
                  </NavLink>
                </li>

                {user.role === "admin" && (
                  <li>
                    <NavLink
                      to="/admin"
                      className={getNavLinkClass}
                      onClick={closeMenu}
                    >
                      Admin
                    </NavLink>
                  </li>
                )}

                <li className="navbar-user">
                  <span className="user-greeting">
                    Hi, {user.name}
                  </span>
                </li>

                <li>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="btn-logout"
                  >
                    Logout
                  </button>
                </li>

              </>
            ) : (
              <li>
                <Link
                  to="/login"
                  className="navbar-login-btn"
                  onClick={closeMenu}
                >
                  Login <span>↗</span>
                </Link>
              </li>
            )}

          </ul>
        </div>

      </nav>
    </header>
  );
};

export default Navbar;
