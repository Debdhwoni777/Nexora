
const express = require("express");

const {
  addOrderItems,
  getMyOrders,
  getOrders,
  updateOrderStatus,
} = require("../controllers/orderController");

const { protect } = require("../middleware/authMiddleware");
const { admin } = require("../middleware/adminMiddleware");

const router = express.Router();

// Customer: Create order
router.post("/", protect, addOrderItems);

// Customer: Get own orders
router.get("/myorders", protect, getMyOrders);

// Admin: Get all orders
router.get("/", protect, admin, getOrders);

// Admin: Update order status
router.put("/:id/status", protect, admin, updateOrderStatus);

module.exports = router;
