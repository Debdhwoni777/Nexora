
const mongoose = require('mongoose');

const invoiceCounterSchema = new mongoose.Schema(
  {
    prefix: {
      type: String,
      required: true,
      trim: true,
      uppercase: true
    },

    year: {
      type: Number,
      required: true,
      min: 2000
    },

    sequence: {
      type: Number,
      required: true,
      default: 0,
      min: 0
    }
  },
  {
    timestamps: true
  }
);

// One counter per prefix and financial/calendar year.
invoiceCounterSchema.index(
  { prefix: 1, year: 1 },
  { unique: true }
);

const InvoiceCounter = mongoose.model(
  'InvoiceCounter',
  invoiceCounterSchema
);

module.exports = InvoiceCounter;
