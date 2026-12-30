
import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/about.css';

const About = () => {
  const features = [
    {
      icon: '⚡',
      title: 'Quality Products',
      description:
        'Discover carefully selected electronics and accessories for your everyday needs.'
    },
    {
      icon: '🛡️',
      title: 'Secure Shopping',
      description:
        'Enjoy a smooth shopping experience with a focus on security and reliability.'
    },
    {
      icon: '🚀',
      title: 'Modern Experience',
      description:
        'Explore a clean, modern and user-friendly platform built for convenience.'
    },
    {
      icon: '💬',
      title: 'Customer Support',
      description:
        'We value our customers and aim to make every shopping experience better.'
    }
  ];

  return (
    <main className="about-page">
      <section className="about-hero">
        <div className="about-glow about-glow-one" />
        <div className="about-glow about-glow-two" />

        <div className="about-hero-content">
          <span className="about-badge">
            ABOUT NEXORA
          </span>

          <h1>
            Technology for
            <span> Everyday Life.</span>
          </h1>

          <p>
            Welcome to Nexora — your destination for electronics,
            technology and everyday digital essentials.
            We aim to make discovering and shopping for technology
            simple, convenient and enjoyable.
          </p>

          <div className="about-hero-actions">
            <Link to="/shop" className="about-primary-btn">
              Explore Products →
            </Link>

            <Link to="/" className="about-secondary-btn">
              Back to Home
            </Link>
          </div>
        </div>

        <div className="about-hero-visual">
          <div className="about-visual-card">
            <div className="about-visual-icon">N</div>
            <h2>NEXORA</h2>
            <p>Explore. Discover. Experience.</p>
            <div className="about-visual-line" />
            <span>YOUR TECH DESTINATION</span>
          </div>
        </div>
      </section>

      <section className="about-story">
        <div className="about-section-heading">
          <span>OUR STORY</span>
          <h2>More Than Just Shopping</h2>
        </div>

        <p>
          Nexora is an e-commerce platform focused on electronics
          and technology products. Our goal is to bring products
          and customers together through a simple and accessible
          online shopping experience.
        </p>

        <p>
          From exploring products to placing an order, we want
          every step to feel straightforward, reliable and
          convenient.
        </p>
      </section>

      <section className="about-mission">
        <div className="about-mission-content">
          <span>OUR MISSION</span>
          <h2>
            Making Technology
            <span> Accessible to Everyone.</span>
          </h2>
          <p>
            Our mission is to create a convenient online destination
            where people can explore technology products with
            confidence and ease.
          </p>
        </div>
      </section>

      <section className="about-features">
        <div className="about-section-heading">
          <span>WHY NEXORA</span>
          <h2>What We Focus On</h2>
          <p>
            The principles behind our shopping experience.
          </p>
        </div>

        <div className="about-feature-grid">
          {features.map((feature, index) => (
            <article className="about-feature-card" key={index}>
              <div className="about-feature-icon">
                {feature.icon}
              </div>

              <h3>{feature.title}</h3>

              <p>{feature.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="about-cta">
        <span>DISCOVER NEXORA</span>

        <h2>
          Ready to Explore
          <span> What's Next?</span>
        </h2>

        <p>
          Find your next favourite tech product with Nexora.
        </p>

        <Link to="/shop" className="about-primary-btn">
          Start Shopping →
        </Link>
      </section>
    </main>
  );
};

export default About;
