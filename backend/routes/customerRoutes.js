
const express = require('express');

const {
  getCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deactivateCustomer
} = require('../controllers/customerController');

const { protect } = require('../middleware/authMiddleware');
const { admin } = require('../middleware/adminMiddleware');

const router = express.Router();

// All customer routes are Admin only
router.use(protect, admin);

// GET all customers
router.get('/', getCustomers);

// CREATE customer
router.post('/', createCustomer);

// GET single customer
router.get('/:id', getCustomerById);

// UPDATE customer
router.put('/:id', updateCustomer);

// DEACTIVATE customer
router.patch('/:id/deactivate', deactivateCustomer);

module.exports = router;
