const mongoose = require("mongoose");

const Product = require("../models/Product");
const Customer = require("../models/Customer");
const Invoice = require("../models/Invoice");

const billingConfig = require("../config/billingConfig");
const generateInvoiceNumber = require("../utils/generateInvoiceNumber");

const { calculateGST, roundCurrency } = require("../utils/gstCalculator");

// Create a new demo invoice
const createInvoice = async (req, res, next) => {
  const session = await mongoose.startSession();

  try {
    const {
      customerId,
      items,
      discount = 0,
      paymentMethod = "unpaid",
      paymentStatus = "pending",
      notes = "",
    } = req.body || {};
    // Basic validation
    if (!mongoose.isValidObjectId(customerId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID.",
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one product is required.",
      });
    }

    if (!Number.isFinite(Number(discount)) || Number(discount) < 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid discount amount.",
      });
    }

    const allowedPaymentMethods = ["cash", "card", "upi", "other", "unpaid"];

    const allowedPaymentStatuses = ["pending", "paid", "partial", "refunded"];

    if (!allowedPaymentMethods.includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method.",
      });
    }

    if (!allowedPaymentStatuses.includes(paymentStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment status.",
      });
    }

    // Validate and consolidate product quantities
    const quantityMap = new Map();

    for (const item of items) {
      if (
        !item ||
        !mongoose.isValidObjectId(item.productId) ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid product ID or quantity.",
        });
      }

      const productId = String(item.productId);

      quantityMap.set(
        productId,
        (quantityMap.get(productId) || 0) + item.quantity,
      );
    }

    const normalizedItems = Array.from(
      quantityMap,
      ([productId, quantity]) => ({
        productId,
        quantity,
      }),
    );

    // Business configuration
    const sellerStateCode = billingConfig.business.stateCode;

    if (!sellerStateCode) {
      return res.status(500).json({
        success: false,
        message: "Business state configuration is missing.",
      });
    }

    let createdInvoice;

    await session.withTransaction(async () => {
      // Find active customer
      const customer = await Customer.findOne({
        _id: customerId,
        isActive: true,
      }).session(session);

      if (!customer) {
        throw new Error("Active customer not found.");
      }

      const placeOfSupplyStateCode = customer.billingAddress?.stateCode;

      if (!placeOfSupplyStateCode) {
        throw new Error(
          "Customer state code is required for demo GST calculation.",
        );
      }

      // Fetch products
      const productIds = normalizedItems.map((item) => item.productId);

      const products = await Product.find({
        _id: { $in: productIds },
      }).session(session);

      if (products.length !== normalizedItems.length) {
        throw new Error("One or more products were not found.");
      }

      const productMap = new Map(
        products.map((product) => [String(product._id), product]),
      );

      let subtotal = 0;

      const preparedItems = normalizedItems.map((item) => {
        const product = productMap.get(item.productId);

        if (!product) {
          throw new Error("Product not found.");
        }

        if (
          billingConfig.inventory.preventNegativeStock &&
          product.stock < item.quantity
        ) {
          throw new Error(`Insufficient stock for ${product.name}.`);
        }

        const lineSubtotal = roundCurrency(product.price * item.quantity);

        subtotal = roundCurrency(subtotal + lineSubtotal);

        return {
          product,
          quantity: item.quantity,
          lineSubtotal,
        };
      });

      const discountAmount = roundCurrency(Number(discount));

      if (discountAmount > subtotal) {
        throw new Error("Discount cannot exceed the subtotal.");
      }

      // Allocate discount proportionally across invoice items.
      let allocatedDiscount = 0;

      const calculatedItems = preparedItems.map((item, index) => {
        let itemDiscount;

        if (index === preparedItems.length - 1) {
          itemDiscount = roundCurrency(discountAmount - allocatedDiscount);
        } else {
          itemDiscount =
            subtotal > 0
              ? roundCurrency((discountAmount * item.lineSubtotal) / subtotal)
              : 0;

          allocatedDiscount = roundCurrency(allocatedDiscount + itemDiscount);
        }

        const taxableValue = roundCurrency(item.lineSubtotal - itemDiscount);

        const gst = billingConfig.gst.enabled
          ? calculateGST({
              taxableValue,
              gstRate: item.product.gstRate,
              sellerStateCode,
              placeOfSupplyStateCode,
            })
          : calculateGST({
              taxableValue,
              gstRate: 0,
              sellerStateCode,
              placeOfSupplyStateCode,
            });

        return {
          product: item.product._id,
          name: item.product.name,
          hsnCode: item.product.hsnCode || "",
          quantity: item.quantity,
          unitPrice: item.product.price,
          gstRate: billingConfig.gst.enabled ? item.product.gstRate : 0,
          taxableValue: gst.taxableValue,
          cgst: gst.cgst,
          sgst: gst.sgst,
          igst: gst.igst,
          total: gst.total,
        };
      });

      // Calculate invoice totals
      const taxableAmount = roundCurrency(
        calculatedItems.reduce((sum, item) => sum + item.taxableValue, 0),
      );

      const cgst = roundCurrency(
        calculatedItems.reduce((sum, item) => sum + item.cgst, 0),
      );

      const sgst = roundCurrency(
        calculatedItems.reduce((sum, item) => sum + item.sgst, 0),
      );

      const igst = roundCurrency(
        calculatedItems.reduce((sum, item) => sum + item.igst, 0),
      );

      const grandTotal = roundCurrency(
        calculatedItems.reduce((sum, item) => sum + item.total, 0),
      );

      // Generate invoice number inside transaction
      const invoiceNumber = await generateInvoiceNumber(session);

      // Deduct stock atomically
      if (billingConfig.inventory.autoDeductStock) {
        for (const item of normalizedItems) {
          const stockUpdate = await Product.updateOne(
            {
              _id: item.productId,
              stock: { $gte: item.quantity },
            },
            {
              $inc: {
                stock: -item.quantity,
              },
            },
            { session },
          );

          if (stockUpdate.modifiedCount !== 1) {
            throw new Error("Stock changed during billing. Please retry.");
          }
        }
      }

      // Create invoice
      const invoice = new Invoice({
        invoiceNumber,

        customer: customer._id,

        customerSnapshot: {
          name: customer.name,
          phone: customer.phone,
          email: customer.email,
          gstin: customer.gstin,
          billingAddress: customer.billingAddress,
        },

        items: calculatedItems,

        subtotal,
        discount: discountAmount,
        taxableAmount,

        cgst,
        sgst,
        igst,

        grandTotal,

        placeOfSupply: {
          state: customer.billingAddress?.state || "",
          stateCode: placeOfSupplyStateCode,
        },

        paymentMethod,
        paymentStatus,

        invoiceStatus: "issued",

        notes,

        createdBy: req.user._id,
      });

      await invoice.save({ session });

      createdInvoice = invoice;
    });

    return res.status(201).json({
      success: true,
      message: "Demo invoice created successfully.",
      invoice: createdInvoice,
      demo: true,
    });
  } catch (error) {
    next(error);
  } finally {
    await session.endSession();
  }
};

module.exports = {
  createInvoice,
};
