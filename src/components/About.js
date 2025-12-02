import React from 'react';

const qaContent = [
  {
    question: 'What is this project about?',
    answer:
      'The Inventory Management System (IMS) is a React-based application backed by a Flask API that helps track products, monitor stock levels, record sales, and keep every action auditable.',
  },
  {
    question: 'How do I get started?',
      answer:
      'Log in using your credentials. If you are new, sign up first. After authentication, head to the Home dashboard where you can add products, edit or delete existing items, and view live inventory metrics.',
  },
  {
    question: 'How do I add a product?',
    answer:
      'Use the “Quick Add Product” form on the Home page. Provide the name, SKU, category, quantity, unit price, and supplier ID. The form talks to the `/api/items` endpoint to persist the record.',
  },
  {
    question: 'Can I track sales?',
    answer:
      'Yes. The Sales page lets you record sales events with product, quantity, and date. You can also fetch historical data and compute total units sold via the `/api/sales` endpoints.',
  },
  {
    question: 'Which technologies power this system?',
    answer:
      'Frontend: React with React Router and Axios. Backend: Flask with JWT authentication and a relational database interacted with through SQLAlchemy-style helpers.',
  },
  {
    question: 'What makes this system useful?',
    answer:
      'It centralizes inventory operations: admins can quickly add products, managers can update or delete them in bulk, and sales teams can log transactions, all while keeping the data synchronized through secure APIs.',
  },
];

export default function About() {
  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-10">
          <h1 className="display-5 fw-bold mb-4 text-center">Inventory Management System</h1>
          <p className="lead text-muted mb-5 text-center">
            A modern solution for managing products, stock, and sales in one secure workspace.
          </p>

          <div className="about-card p-4 p-md-5 mb-4">
            <h2 className="h4 text-uppercase text-primary fw-bold mb-3">How It Works</h2>
            <p className="mb-2">
              1. <strong>Authenticate:</strong> Use the login page to enter your workspace. Sign up if you are new.
            </p>
            <p className="mb-2">
              2. <strong>Manage Products:</strong> The Home dashboard lets you add new items, update existing ones, or delete outdated stock.
            </p>
            <p className="mb-2">
              3. <strong>Record Sales:</strong> Move to the Sales tab to log transactions and analyze performance.
            </p>
            <p className="mb-0">
              4. <strong>Stay In Sync:</strong> Every action is routed through the protected Flask APIs, ensuring the database stays accurate.
            </p>
          </div>

          <div className="accordion" id="aboutAccordion">
            {qaContent.map((item, index) => (
              <div className="accordion-item" key={item.question}>
                <h2 className="accordion-header" id={`heading-${index}`}>
                  <button
                    className={`accordion-button ${index !== 0 ? 'collapsed' : ''}`}
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target={`#collapse-${index}`}
                    aria-expanded={index === 0 ? 'true' : 'false'}
                    aria-controls={`collapse-${index}`}
                  >
                    {item.question}
                  </button>
                </h2>
                <div
                  id={`collapse-${index}`}
                  className={`accordion-collapse collapse ${index === 0 ? 'show' : ''}`}
                  aria-labelledby={`heading-${index}`}
                  data-bs-parent="#aboutAccordion"
                >
                  <div className="accordion-body">{item.answer}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="about-cta text-center mt-5">
            <h3 className="fw-bold">Ready to manage your inventory smarter?</h3>
            <p className="text-muted mb-3">
              Log in, explore the dashboard, and keep every product and sale in sync.
            </p>
            <a href="/home" className="btn btn-primary btn-lg">
              Go to Dashboard
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
