
const express = require('express');

const {
  createInvoice
} = require('../controllers/billingController');

const { protect } = require('../middleware/authMiddleware');
const { admin } = require('../middleware/adminMiddleware');

const router = express.Router();

// All billing routes require Admin authentication
router.use(protect, admin);

// Create a new demo invoice
router.post('/invoices', createInvoice);

module.exports = router;

