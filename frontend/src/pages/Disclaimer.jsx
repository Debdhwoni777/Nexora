
import React from 'react';
import '../styles/disclaimer.css';

const disclaimerSections = [
  {
    number: '01',
    title: 'Accuracy of Information',
    content:
      'Product descriptions, images, prices, availability, and other information displayed on Nexora may be provided for demonstration purposes. Some products or images may be sample or placeholder content and may not represent actual products available for purchase. We make reasonable efforts to keep displayed information accurate and updated.'
  },
  {
    number: '02',
    title: 'Payment Processing',
    content:
      'Payment functionality may operate in a testing or sandbox environment during development. Test transactions do not represent actual purchases or financial deductions. If live payment processing is enabled, transactions will be subject to the payment provider’s terms, conditions, and applicable policies.'
  },
  {
    number: '03',
    title: 'External Links',
    content:
      'Nexora may contain links to external websites or third-party services. These websites are not controlled by Nexora. We are not responsible for their content, availability, privacy practices, or services. Please review their respective terms and policies before using them.'
  },
  {
    number: '04',
    title: 'Limitation of Responsibility',
    content:
      'To the extent permitted by applicable law, Nexora is not responsible for losses resulting from reliance on demonstration content, temporary service interruptions, or third-party website content. Nothing in this disclaimer excludes rights or protections that cannot legally be excluded.'
  },
  {
    number: '05',
    title: 'Updates to This Disclaimer',
    content:
      'We may update this disclaimer when the website, its features, or applicable requirements change. Any updated version will be published on this page. We recommend reviewing this page periodically.'
  }
];

const Disclaimer = () => {
  return (
    <main className="disclaimer-page">
      <section className="disclaimer-container">

        <header className="disclaimer-header">
          <span className="disclaimer-eyebrow">
            NEXORA INFORMATION
          </span>

          <h1>Legal & Site Disclaimer</h1>

          <p>
            Important information about the content, services,
            functionality, and limitations of the Nexora platform.
          </p>

          <div className="disclaimer-notice">
            <span className="notice-icon">ⓘ</span>

            <div>
              <strong>Important Notice</strong>
              <span>
                Please read this disclaimer carefully before
                using the Nexora website.
              </span>
            </div>
          </div>
        </header>

        <section className="disclaimer-content">
          <h2>General Disclaimer</h2>

          <p className="disclaimer-intro">
            Nexora is an e-commerce web application project.
            Certain features, product listings, images, and
            functionalities may be included for development,
            testing, or demonstration purposes. Information
            displayed on the platform should be interpreted
            according to the actual availability and status
            of each service.
          </p>

          <div className="disclaimer-sections">
            {disclaimerSections.map((section) => (
              <article
                className="disclaimer-section"
                key={section.number}
              >
                <div className="disclaimer-number">
                  {section.number}
                </div>

                <div className="disclaimer-section-details">
                  <h3>{section.title}</h3>
                  <p>{section.content}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <footer className="disclaimer-footer">
          <div>
            <h3>Have Questions?</h3>
            <p>
              If you need clarification about this disclaimer
              or the Nexora platform, please contact our team.
            </p>
          </div>

          <a href="/contact" className="disclaimer-contact-btn">
            Contact Support <span>→</span>
          </a>
        </footer>

      </section>
    </main>
  );
};

export default Disclaimer;
