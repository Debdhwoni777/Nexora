
const express = require('express');

const {
  getInvoices,
  getInvoiceById,
  cancelInvoice
} = require('../controllers/invoiceController');

const { protect } = require('../middleware/authMiddleware');
const { admin } = require('../middleware/adminMiddleware');

const router = express.Router();

// All invoice routes are Admin only
router.use(protect, admin);

// GET all invoices with filters
router.get('/', getInvoices);

// GET single invoice
router.get('/:id', getInvoiceById);

// CANCEL invoice
router.patch('/:id/cancel', cancelInvoice);

module.exports = router;
