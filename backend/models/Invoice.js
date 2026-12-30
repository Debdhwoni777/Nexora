
const mongoose = require('mongoose');

// Invoice Item Schema
const invoiceItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },

    name: {
      type: String,
      required: true,
      trim: true
    },

    hsnCode: {
      type: String,
      trim: true,
      default: ''
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: 'Quantity must be a whole number.'
      }
    },

    unitPrice: {
      type: Number,
      required: true,
      min: 0
    },

    gstRate: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },

    taxableValue: {
      type: Number,
      required: true,
      min: 0
    },

    cgst: {
      type: Number,
      default: 0,
      min: 0
    },

    sgst: {
      type: Number,
      default: 0,
      min: 0
    },

    igst: {
      type: Number,
      default: 0,
      min: 0
    },

    total: {
      type: Number,
      required: true,
      min: 0
    }
  },
  { _id: false }
);

// Main Invoice Schema
const invoiceSchema = new mongoose.Schema(
  {
    invoiceNumber: {
      type: String,
      required: true,
      unique: true,
      immutable: true,
      trim: true
    },

    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: true
    },

    customerSnapshot: {
      name: { type: String, required: true },
      phone: { type: String, default: '' },
      email: { type: String, default: '' },
      gstin: { type: String, default: '' },

      billingAddress: {
        addressLine: { type: String, default: '' },
        city: { type: String, default: '' },
        state: { type: String, default: '' },
        stateCode: { type: String, default: '' },
        postalCode: { type: String, default: '' },
        country: { type: String, default: 'India' }
      }
    },

    items: {
      type: [invoiceItemSchema],
      required: true,
      validate: {
        validator: (items) => items.length > 0,
        message: 'Invoice must contain at least one item.'
      }
    },

    subtotal: {
      type: Number,
      required: true,
      min: 0
    },

    discount: {
      type: Number,
      default: 0,
      min: 0
    },

    taxableAmount: {
      type: Number,
      required: true,
      min: 0
    },

    cgst: {
      type: Number,
      default: 0,
      min: 0
    },

    sgst: {
      type: Number,
      default: 0,
      min: 0
    },

    igst: {
      type: Number,
      default: 0,
      min: 0
    },

    grandTotal: {
      type: Number,
      required: true,
      min: 0
    },

    placeOfSupply: {
      state: { type: String, default: '' },
      stateCode: { type: String, default: '' }
    },

    paymentMethod: {
      type: String,
      enum: ['cash', 'card', 'upi', 'other', 'unpaid'],
      default: 'unpaid'
    },

    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'partial', 'refunded'],
      default: 'pending'
    },

    invoiceStatus: {
      type: String,
      enum: ['issued', 'cancelled'],
      default: 'issued'
    },

    // Cancellation Information
    cancellationReason: {
      type: String,
      trim: true,
      default: ''
    },

    notes: {
      type: String,
      trim: true,
      default: ''
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  {
    timestamps: true
  }
);

// Invoice Search Indexes
invoiceSchema.index({ createdAt: -1 });
invoiceSchema.index({ customer: 1, createdAt: -1 });
invoiceSchema.index({ invoiceStatus: 1 });

const Invoice = mongoose.model('Invoice', invoiceSchema);

module.exports = Invoice;
