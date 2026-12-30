# NEXORA — Full-Stack E-Commerce & Electronics Billing Platform

<div align="center">

  <img src="./frontend/public/NexoraIcon.png" alt="NEXORA Logo" width="110" />

  <h1>NEXORA</h1>

  **A Modern E-Commerce & Business Management Platform**

  Built with React, Node.js, Express.js and MongoDB.

  [GitHub Repository](https://github.com/Debdhwoni777/Nexora)

</div>

---

## About NEXORA

NEXORA is a full-stack e-commerce platform designed to provide a modern online shopping experience alongside business management and electronics shop billing capabilities.

The platform combines a responsive customer-facing storefront with user authentication, product management, order processing and an administrative dashboard.

It is being developed with a focus on usability, scalability, security and professional interface design.

## Features

### Customer Experience
- Modern and responsive shopping interface.
- Product browsing and product details.
- Shopping cart management.
- User registration and login.
- Personal user profile.
- Order placement and order history.
- Individual order details and status tracking.

### Administration
- Admin dashboard.
- Product management.
- Add and edit products.
- Order management.
- User management.
- Order status updates.

### Billing Management
- Electronics shop billing dashboard.
- POS billing interface.
- Invoice management.
- Customer management.
- Invoice details.
- GST-related product information.
- PDF invoice and thermal printer support are part of the planned billing development.

### Current Payment Status
- Demo order workflow is available.
- Real payment gateway integration is not currently enabled.
- Razorpay integration is planned for a later development phase.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js (Create React App) |
| Routing | React Router |
| State Management | Redux Toolkit |
| Authentication | AuthContext, JWT |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| API Communication | REST API |
| Styling | CSS |
| Version Control | Git & GitHub |

---

## Project Architecture

```text
NEXORA/
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       ├── redux/
│       └── styles/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── seed.js
│
├── .gitignore
└── README.md
```

---

## Getting Started

### Prerequisites

Install the following tools:

- Node.js and npm
- MongoDB or MongoDB Atlas
- Git
- A code editor such as Visual Studio Code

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

```env
PORT=5000
NODE_ENV=development

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_private_jwt_secret

CLIENT_URL=http://localhost:3000
```

Add other environment variables only if required by your actual backend configuration.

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

### 5. Start the Application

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

The development servers are expected to run at:

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend | http://localhost:5000 |

---

## Environment & Security

For security reasons:

- Never commit `.env` files.
- Never expose database credentials.
- Never publish JWT secrets.
- Keep payment gateway secret keys private.
- Use environment variables for sensitive configuration.
- Use appropriate authentication and authorization middleware.

---

## Deployment

NEXORA is being prepared for production deployment.

Planned deployment workflow:

1. Push source code to GitHub.
2. Deploy the frontend using Vercel.
3. Configure backend hosting and production environment variables.
4. Connect the backend to MongoDB Atlas.
5. Configure CORS and the production API URL.
6. Test customer and administrator workflows.

---

## Future Development

- Production payment gateway integration.
- Advanced GST billing and invoice generation.
- Barcode scanner integration.
- Thermal printer support.
- Improved inventory management.
- Enhanced analytics and reporting.
- Further UI and performance improvements.

---

## Developer

<div align="center">

  <h2>Debdhwoni Mondal</h2>

  **Creator & Developer of NEXORA**

  Interested in Full-Stack Development, Programming, Electronics and Technology.

  [GitHub Profile](https://github.com/Debdhwoni777)

  [NEXORA Repository](https://github.com/Debdhwoni777/Nexora)

</div>

---

<div align="center">

  **NEXORA — Innovation Meets Commerce.**

  Designed & Developed by **Debdhwoni Mondal**.

</div>