
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const path = require('path');

dotenv.config();

// Environment Validation
const validateEnv = require('./config/validateEnv');
validateEnv();

// Database Connection
const connectDB = require('./config/db');

// Error Middleware
const {
  notFound,
  errorHandler
} = require('./middleware/errorMiddleware');

const app = express();

// CORS Configuration
const allowedOrigins = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));

// Body Parser
app.use(express.json({ limit: '10kb' }));

// API Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/payment', require('./routes/paymentRoutes'));
app.use('/api/analytics', require('./routes/analyticsRoutes'));

// Billing Routes (Admin Only)
app.use('/api/billing', require('./routes/billingRoutes'));

// Customer Routes
app.use('/api/customers', require('./routes/customerRoutes'));

// Invoice Management Routes (Admin Only)
app.use('/api/invoices', require('./routes/invoiceRoutes'));

// Production Frontend
if (process.env.NODE_ENV === 'production') {
  const buildPath = path.join(__dirname, '../frontend/build');

  app.use(express.static(buildPath));

  app.get('/{*splat}', (req, res, next) => {
    res.sendFile(
      path.join(buildPath, 'index.html'),
      (error) => {
        if (error) next(error);
      }
    );
  });
} else {
  // Development Home Route
  app.get('/', (req, res) => {
    res.send('Nexora API is running in Development mode.');
  });
}

// 404 Not Found Middleware
app.use(notFound);

// Centralized Error Handler
app.use(errorHandler);

// Start Server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Nexora server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Database connection failed. Server not started.');
    process.exit(1);
  }
};

startServer();
