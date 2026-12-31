
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');

dotenv.config();

const validateEnv = require('./config/validateEnv');
const connectDB = require('./config/db');

const {
  notFound,
  errorHandler
} = require('./middleware/errorMiddleware');

const app = express();

// Validate environment variables
validateEnv();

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

// Connect to MongoDB before handling API requests
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
});

// Health Check
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'NEXORA API is running.'
  });
});

// API Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/payment', require('./routes/paymentRoutes'));
app.use('/api/analytics', require('./routes/analyticsRoutes'));
app.use('/api/billing', require('./routes/billingRoutes'));
app.use('/api/customers', require('./routes/customerRoutes'));
app.use('/api/invoices', require('./routes/invoiceRoutes'));

// 404 Middleware
app.use(notFound);

// Centralized Error Handler
app.use(errorHandler);

// Local development server only
if (require.main === module) {
  const PORT = process.env.PORT || 5000;

  connectDB()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`NEXORA server running on port ${PORT}`);
      });
    })
    .catch((error) => {
      console.error('Database connection failed:', error.message);
      process.exitCode = 1;
    });
}

// Export Express app for Vercel
module.exports = app;
