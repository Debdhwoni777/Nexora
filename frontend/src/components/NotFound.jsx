
import React from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/notFound.css";

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <section className="nx404">

      <div className="nx404-top">
        <Link to="/" className="nx404-logo">
          NEXORA<span>.</span>
        </Link>

        <span className="nx404-index">
          DIGITAL EXPERIENCE / 001
        </span>
      </div>

      <div className="nx404-main">

        <div className="nx404-art">

          <div className="nx404-art-label">
            LOCATION NOT FOUND
          </div>

          <div className="nx404-art-number">
            <span>4</span>
            <span className="nx404-zero">0</span>
            <span>4</span>
          </div>

          <div className="nx404-art-line"></div>

          <div className="nx404-coordinates">
            <span>LAT: UNKNOWN</span>
            <span>LONG: UNKNOWN</span>
          </div>

          <div className="nx404-square"></div>

        </div>

        <div className="nx404-message">

          <span className="nx404-kicker">
            ERROR — 404
          </span>

          <h1>
            Wrong turn.
            <br />
            <span>New direction.</span>
          </h1>

          <p>
            Whatever you were looking for,
            it isn't here. But there's plenty
            more to discover at Nexora.
          </p>

          <div className="nx404-actions">

            <Link to="/" className="nx404-primary">
              Explore Nexora <span>↗</span>
            </Link>

            <Link to="/shop" className="nx404-secondary">
              Browse Products
            </Link>

          </div>

          <button
            type="button"
            className="nx404-back"
            onClick={() => navigate(-1)}
          >
            ← Return to previous page
          </button>

        </div>

      </div>

      <div className="nx404-bottom">
        <span>INNOVATION HAS NO WRONG TURNS.</span>
        <span>NEXORA / {new Date().getFullYear()}</span>
      </div>

    </section>
  );
};

export default NotFound;
