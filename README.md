# NEXORA

<div align="center">

  <img src="./frontend/public/NexoraIcon.png" alt="NEXORA Logo" width="120" />

  # NEXORA

  ### Innovation Meets Commerce.

  **A Full-Stack E-Commerce & Electronics Business Management Platform**

  Built with React.js, Node.js, Express.js and MongoDB.

  <br />

  [GitHub Repository](https://github.com/Debdhwoni777/Nexora) · [Developer Profile](https://github.com/Debdhwoni777)

  <br />

  ![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
  ![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)
  ![Express](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
  ![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white)
  ![Redux](https://img.shields.io/badge/Redux_Toolkit-593D88?style=for-the-badge&logo=redux&logoColor=white)

</div>

---

## Overview

**NEXORA** is a modern full-stack e-commerce and business management platform developed to combine online shopping with electronics retail operations.

The platform brings together a customer-focused shopping experience and an administrative environment for managing products, customers, orders and billing operations.

Designed with a modern interface, structured backend architecture and scalable database integration, NEXORA aims to deliver a unified digital commerce experience.

## Core Features

### 01. E-Commerce Platform

- Responsive and modern shopping interface.
- Product catalogue and product details.
- Shopping cart with quantity management.
- User registration and authentication.
- Personal user profiles.
- Order placement and order history.
- Individual order details.
- Order status tracking.

### 02. Admin Management System

- Centralized Admin Dashboard.
- Product creation and management.
- Product editing and inventory information.
- Customer and user management.
- Order management.
- Order status updates.
- Administrative access control.

### 03. Electronics Billing System

- Dedicated billing dashboard.
- Point of Sale (POS) interface.
- Customer management.
- Invoice management.
- Invoice details and records.
- GST-related product information.
- HSN code and tax-rate fields.

### 04. Additional Development

- Cloudinary-based product image management.
- Email configuration support.
- PDF invoice generation planned.
- Barcode scanner integration planned.
- Thermal printer integration planned.
- Production payment gateway integration planned.

### Payment Status

The current checkout workflow supports demo order placement.

Real payment collection and Razorpay production integration are not currently enabled.

---

## Technology Stack

| Category | Technology |
|---|---|
| Frontend | React.js (Create React App) |
| Routing | React Router DOM |
| State Management | Redux Toolkit |
| Authentication | JWT + React Context API |
| Backend | Node.js |
| API Framework | Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Image Management | Cloudinary |
| API Architecture | REST API |
| Styling | CSS |
| Version Control | Git & GitHub |
| Deployment | Vercel (planned) |

---

## Project Architecture

```text
NEXORA/
│
├── frontend/
│   ├── public/
│   │   └── NexoraIcon.png
│   │
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   │   └── billing/
│   │   ├── redux/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── index.js
│   │
│   ├── package.json
│   └── .env.example
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── seed.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── .gitignore
└── README.md
```

*The structure above is a project overview; individual filenames may vary as development progresses.*

---

## Installation & Setup

### Prerequisites

Make sure the following tools are installed:

- Node.js and npm
- MongoDB or MongoDB Atlas
- Git
- Visual Studio Code or another code editor

### 1. Clone the Repository

```bash
git clone https://github.com/Debdhwoni777/Nexora.git

cd Nexora
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Configure Backend Environment

Create a `.env` file inside the `backend` directory.

Use the following template, adding only the credentials and integrations configured in your application.

```env
PORT=5000
NODE_ENV=development

FRONTEND_URL=http://localhost:3000

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_private_jwt_secret

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

GMAIL_USER=your_email
GMAIL_PASS=your_email_app_password

RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

ADMIN_NAME=your_admin_name
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_secure_admin_password
```

**Security:** Never upload your actual `.env` file or private credentials to GitHub.

Some integrations above are optional or planned. Check your backend configuration and environment validator for the exact required variable names.

### 4. Install Frontend Dependencies

Open another terminal:

```bash
cd frontend
npm install
```

Create `frontend/.env`:

```env
REACT_APP_API_URL=http://localhost:5000
```

### 5. Run the Application

Start the backend:

```bash
cd backend
npm run dev
```

Start the frontend in another terminal:

```bash
cd frontend
npm start
```

### Local Development URLs

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend | http://localhost:5000 |

---

## API Modules

The backend exposes REST API modules for the following application areas:

| API Base Path | Purpose |
|---|---|
| `/api/auth` | Authentication |
| `/api/products` | Product management |
| `/api/orders` | Order management |
| `/api/payment` | Payment-related routes |
| `/api/analytics` | Analytics |
| `/api/billing` | Billing operations |
| `/api/customers` | Customer management |
| `/api/invoices` | Invoice management |

Protected operations require the appropriate authentication and authorization.

---

## Deployment

NEXORA is being prepared for production deployment.

### Planned Production Architecture

- **Source Code:** GitHub
- **Frontend:** Vercel
- **Backend:** Vercel Node.js Functions, subject to backend compatibility
- **Database:** MongoDB Atlas
- **Image Storage:** Cloudinary

### Deployment Checklist

- [ ] Upload the latest source code to GitHub.
- [ ] Configure production environment variables.
- [ ] Prepare the Express backend for serverless deployment.
- [ ] Configure MongoDB Atlas connectivity.
- [ ] Deploy the backend.
- [ ] Deploy the React frontend.
- [ ] Configure the production API URL.
- [ ] Configure CORS.
- [ ] Test authentication and authorization.
- [ ] Test product and order operations.
- [ ] Verify administrator functionality.

---

## Security Practices

NEXORA follows these important security principles:

- Keep private credentials outside source control.
- Use environment variables for sensitive configuration.
- Protect private API endpoints using authentication middleware.
- Apply role-based authorization to administrative routes.
- Validate incoming API requests.
- Keep database credentials private.
- Never expose payment gateway secret keys.

---

## Roadmap

The following improvements are planned for future development:

- [ ] Production payment gateway integration.
- [ ] Advanced GST invoice generation.
- [ ] PDF invoice export.
- [ ] Barcode scanning.
- [ ] Thermal printer integration.
- [ ] Advanced inventory management.
- [ ] Business analytics and reporting.
- [ ] Further UI and performance improvements.

---

## About the Developer

<div align="center">

  <h2>Debdhwoni Mondal</h2>

  **Founder, Creator & Developer of NEXORA**

  Full-Stack Development · Programming · Electronics · Technology

  <br />

  [GitHub Profile](https://github.com/Debdhwoni777)

  [Explore NEXORA Repository](https://github.com/Debdhwoni777/Nexora)

</div>

---

<div align="center">

  ### NEXORA

  **Innovation Meets Commerce.**

  Designed & Developed by **Debdhwoni Mondal**.

  © 2026 NEXORA. All rights reserved.

</div>