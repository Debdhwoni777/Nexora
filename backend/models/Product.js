
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required.'],
      trim: true,
      minlength: [2, 'Product name must be at least 2 characters.'],
      maxlength: [100, 'Product name cannot exceed 100 characters.']
    },

    description: {
      type: String,
      required: [true, 'Product description is required.'],
      trim: true,
      minlength: [5, 'Description must be at least 5 characters.']
    },

    price: {
      type: Number,
      required: [true, 'Product price is required.'],
      min: [0, 'Price cannot be negative.']
    },

    category: {
      type: String,
      required: [true, 'Product category is required.'],
      trim: true
    },

    stock: {
      type: Number,
      required: [true, 'Product stock is required.'],
      min: [0, 'Stock cannot be negative.'],
      validate: {
        validator: Number.isInteger,
        message: 'Stock must be a whole number.'
      }
    },

    // Demo GST configuration
    gstRate: {
      type: Number,
      required: [true, 'Product GST rate is required.'],
      default: 0,
      min: [0, 'GST rate cannot be negative.'],
      max: [100, 'GST rate cannot exceed 100%.']
    },

    hsnCode: {
      type: String,
      trim: true,
      default: ''
    },

    imageUrl: {
      type: String,
      required: [true, 'Product image is required.'],
      trim: true
    },

    ratings: {
      type: Number,
      default: 0,
      min: [0, 'Ratings cannot be below 0.'],
      max: [5, 'Ratings cannot exceed 5.']
    },

    numReviews: {
      type: Number,
      default: 0,
      min: [0, 'Number of reviews cannot be negative.'],
      validate: {
        validator: Number.isInteger,
        message: 'Number of reviews must be a whole number.'
      }
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Product', productSchema);
