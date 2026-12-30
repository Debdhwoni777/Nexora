
const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Customer name is required.'],
      trim: true,
      minlength: 2,
      maxlength: 100
    },

    phone: {
      type: String,
      trim: true,
      default: ''
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: ''
    },

    gstin: {
      type: String,
      trim: true,
      uppercase: true,
      default: '',
      validate: {
        validator: (value) =>
          !value || /^[0-9A-Z]{15}$/.test(value),
        message: 'GSTIN must contain 15 alphanumeric characters.'
      }
    },

    billingAddress: {
      addressLine: {
        type: String,
        trim: true,
        default: ''
      },

      city: {
        type: String,
        trim: true,
        default: ''
      },

      state: {
        type: String,
        trim: true,
        default: ''
      },

      stateCode: {
        type: String,
        trim: true,
        default: ''
      },

      postalCode: {
        type: String,
        trim: true,
        default: ''
      },

      country: {
        type: String,
        trim: true,
        default: 'India'
      }
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

// Search optimization
customerSchema.index({ name: 1 });
customerSchema.index({ phone: 1 });
customerSchema.index({ gstin: 1 });

const Customer = mongoose.model('Customer', customerSchema);

module.exports = Customer;
