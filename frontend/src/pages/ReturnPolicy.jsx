
import React from 'react';
import '../styles/returnPolicy.css';

const policySections = [
  {
    number: '01',
    title: 'Eligibility for Returns',
    content:
      'To qualify for a return, products must be unused, in their original condition, and kept in their original packaging. A valid receipt or proof of purchase is required.'
  },
  {
    number: '02',
    title: 'Refund Processing',
    content:
      'Once your returned product has been received and inspected, we will notify you about the approval or rejection of your refund. Approved refunds will be initiated through the original payment method. Please allow 5–7 business days for the refund to be processed.'
  },
  {
    number: '03',
    title: 'Non-Returnable Items',
    content:
      'Certain products may not be eligible for return, including perishable goods, custom-made products, digital products, and items that have been damaged or tampered with after delivery. Product-specific return restrictions will be communicated where applicable.'
  },
  {
    number: '04',
    title: 'Return Shipping Costs',
    content:
      'Customers may be responsible for the shipping costs associated with returning an item. Any applicable restocking or additional charges will be communicated before the return is processed.'
  }
];

const ReturnPolicy = () => {
  return (
    <main className="return-policy-page">
      <section className="return-policy-container">

        <header className="return-policy-header">
          <span className="return-policy-eyebrow">
            NEXORA CUSTOMER SUPPORT
          </span>

          <h1>Return & Refund Policy</h1>

          <p>
            Your satisfaction matters to us. Learn about our return
            process, refund conditions, and important guidelines.
          </p>

          <div className="return-policy-highlight">
            <span className="highlight-icon">↻</span>
            <div>
              <strong>30-Day Return Window</strong>
              <span>
                Eligible products can be returned within 30 days
                of receiving your order.
              </span>
            </div>
          </div>
        </header>

        <section className="return-policy-content">
          <h2>Our Return Policy</h2>

          <p className="return-policy-intro">
            At Nexora, we aim to provide a reliable shopping
            experience. If you are not satisfied with your purchase,
            you may request a return within 30 days of receiving
            your order, subject to the eligibility conditions below.
          </p>

          <div className="policy-sections">
            {policySections.map((section) => (
              <article
                className="policy-section"
                key={section.number}
              >
                <div className="policy-number">
                  {section.number}
                </div>

                <div className="policy-section-details">
                  <h3>{section.title}</h3>
                  <p>{section.content}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <footer className="return-policy-footer">
          <div>
            <h3>Need Help With a Return?</h3>
            <p>
              If you have questions about a return or refund,
              please contact our support team.
            </p>
          </div>

          <a href="/contact" className="return-contact-btn">
            Contact Support <span>→</span>
          </a>
        </footer>

      </section>
    </main>
  );
};

export default ReturnPolicy;
