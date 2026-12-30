
const mongoose = require("mongoose");
const Order = require("../models/Order");
const Product = require("../models/Product");
const sendEmail = require("../utils/sendEmail");

// ==========================================
// ADD ORDER ITEMS
// ==========================================

const addOrderItems = async (req, res) => {
  try {
    const { items, address } = req.body;

    // Validate items
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        message: "No order items provided.",
      });
    }

    // Validate address
    const requiredFields = [
      "fullName",
      "street",
      "city",
      "postalCode",
      "country",
    ];

    if (
      !address ||
      requiredFields.some(
        (field) =>
          typeof address[field] !== "string" ||
          !address[field].trim()
      )
    ) {
      return res.status(400).json({
        message: "Invalid shipping address.",
      });
    }

    if (!/^\d{6}$/.test(address.postalCode.trim())) {
      return res.status(400).json({
        message: "Invalid PIN code.",
      });
    }

    // Validate product IDs and quantities
    for (const item of items) {
      if (
        !mongoose.Types.ObjectId.isValid(item.productId) ||
        !Number.isInteger(Number(item.qty)) ||
        Number(item.qty) < 1
      ) {
        return res.status(400).json({
          message: "Invalid product ID or quantity.",
        });
      }
    }

    // Prevent duplicate product entries
    const productIds = items.map(
      (item) => String(item.productId)
    );

    if (new Set(productIds).size !== productIds.length) {
      return res.status(400).json({
        message: "Duplicate products are not allowed.",
      });
    }

    // Fetch products
    const products = await Product.find({
      _id: { $in: productIds },
    });

    if (products.length !== items.length) {
      return res.status(404).json({
        message: "One or more products were not found.",
      });
    }

    const orderItems = [];
    let calculatedTotal = 0;

    // Validate stock and calculate total
    for (const item of items) {
      const product = products.find(
        (p) => p._id.toString() === String(item.productId)
      );

      if (!product) {
        return res.status(404).json({
          message: "Product not found.",
        });
      }

      const qty = Number(item.qty);

      if (product.stock < qty) {
        return res.status(400).json({
          message: `Insufficient stock for ${product.name}. Available: ${product.stock}`,
        });
      }

      const price = Number(product.price);

      orderItems.push({
        productId: product._id,
        qty,
        price,
      });

      calculatedTotal += price * qty;
    }

    calculatedTotal = Number(calculatedTotal.toFixed(2));

    // Create order
    const order = new Order({
      userId: req.user._id,
      items: orderItems,
      totalAmount: calculatedTotal,
      address: {
        fullName: address.fullName.trim(),
        street: address.street.trim(),
        city: address.city.trim(),
        postalCode: address.postalCode.trim(),
        country: address.country.trim(),
      },
      paymentId: "DEMO_ORDER",
      status: "Pending",
    });

    const createdOrder = await order.save();

    // Deduct stock atomically after order creation.
    // If stock changes concurrently, revert the new order.
    const stockUpdates = [];

    try {
      for (const item of orderItems) {
        const updatedProduct = await Product.findOneAndUpdate(
          {
            _id: item.productId,
            stock: { $gte: item.qty },
          },
          {
            $inc: { stock: -item.qty },
          },
          { new: true }
        );

        if (!updatedProduct) {
          throw new Error(
            "Stock changed while placing the order. Please try again."
          );
        }

        stockUpdates.push(item);
      }
    } catch (stockError) {
      // Restore any stock already deducted
      for (const item of stockUpdates) {
        await Product.updateOne(
          { _id: item.productId },
          { $inc: { stock: item.qty } }
        );
      }

      await Order.findByIdAndDelete(createdOrder._id);

      return res.status(409).json({
        message: stockError.message,
      });
    }

    // Send confirmation email
    try {
      if (req.user.email) {
        const message = `
          <h2>Nexora Order Confirmation</h2>
          <p>Hello ${req.user.name || "Customer"},</p>
          <p>Your demo order has been placed successfully.</p>
          <p>Order ID: <strong>${createdOrder._id}</strong></p>
          <p>Total Amount: <strong>₹${calculatedTotal.toFixed(2)}</strong></p>
          <p>Delivery Address: ${createdOrder.address.street}, ${createdOrder.address.city}</p>
          <p>Status: Pending</p>
          <p>No real payment has been collected.</p>
          <p>Thank you for shopping with Nexora!</p>
        `;

        await sendEmail({
          email: req.user.email,
          subject: "Nexora - Order Confirmation",
          message,
        });
      }
    } catch (emailError) {
      console.error("Email failed:", emailError.message);
    }

    return res.status(201).json({
      success: true,
      message: "Order placed successfully.",
      order: createdOrder,
    });

  } catch (error) {
    console.error("Add Order Error:", error);

    return res.status(500).json({
      message: "Unable to create order.",
    });
  }
};

// ==========================================
// GET MY ORDERS
// ==========================================

const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      userId: req.user._id,
    })
      .populate("items.productId", "name imageUrl")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      orders,
    });

  } catch (error) {
    console.error("Get My Orders Error:", error);

    return res.status(500).json({
      message: "Unable to fetch your orders.",
    });
  }
};

// ==========================================
// GET ALL ORDERS - ADMIN
// ==========================================

const getOrders = async (req, res) => {
  try {
    const orders = await Order.find({})
      .populate("userId", "name email")
      .populate("items.productId", "name imageUrl")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      orders,
    });

  } catch (error) {
    console.error("Get All Orders Error:", error);

    return res.status(500).json({
      message: "Unable to fetch orders.",
    });
  }
};

// ==========================================
// UPDATE ORDER STATUS - ADMIN
// ==========================================

const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "Pending",
      "Shipped",
      "Delivered",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid order status.",
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        message: "Order not found.",
      });
    }

    order.status = status;

    const updatedOrder = await order.save();

    return res.status(200).json({
      success: true,
      message: "Order status updated successfully.",
      order: updatedOrder,
    });

  } catch (error) {
    console.error("Update Order Status Error:", error);

    return res.status(500).json({
      message: "Unable to update order status.",
    });
  }
};

module.exports = {
  addOrderItems,
  getMyOrders,
  getOrders,
  updateOrderStatus,
};
