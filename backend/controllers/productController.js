
const mongoose = require('mongoose');
const Product = require('../models/Product');
const cloudinary = require('../config/cloudinary');

// ==========================================
// CLOUDINARY IMAGE UPLOAD HELPER
// ==========================================

const uploadImageToCloudinary = (buffer) => {
  return new Promise((resolve, reject) => {
    if (!Buffer.isBuffer(buffer)) {
      return reject(new Error('Invalid image buffer.'));
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        resource_type: 'image',
        folder: 'nexora/products'
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        if (!result || !result.secure_url) {
          return reject(
            new Error('Cloudinary image upload failed.')
          );
        }

        resolve(result);
      }
    );

    uploadStream.end(buffer);
  });
};

// ==========================================
// VALIDATION HELPERS
// ==========================================

// Validate MongoDB Product ID
const validateProductId = (id) => {
  return mongoose.isValidObjectId(id);
};

// Validate GST Rate
const validateGSTRate = (rate) => {
  const numericRate = Number(rate);

  if (
    !Number.isFinite(numericRate) ||
    numericRate < 0 ||
    numericRate > 100
  ) {
    return null;
  }

  return numericRate;
};

// ==========================================
// GET ALL PRODUCTS
// ==========================================

const getProducts = async (req, res, next) => {
  try {
    const products = await Product.find({})
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: products.length,
      products
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// GET SINGLE PRODUCT
// ==========================================

const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!validateProductId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID.'
      });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.'
      });
    }

    return res.status(200).json({
      success: true,
      product
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// CREATE PRODUCT
// ==========================================

const createProduct = async (req, res, next) => {
  try {
    const {
      name,
      description,
      price,
      category,
      stock,
      gstRate = 0,
      hsnCode = ''
    } = req.body || {};

    // Required field validation
    if (
      typeof name !== 'string' ||
      !name.trim() ||
      typeof description !== 'string' ||
      !description.trim() ||
      price === undefined ||
      typeof category !== 'string' ||
      !category.trim() ||
      stock === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required product fields.'
      });
    }

    // Validate price
    const numericPrice = Number(price);

    if (
      !Number.isFinite(numericPrice) ||
      numericPrice < 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Price must be a valid non-negative number.'
      });
    }

    // Validate stock
    const numericStock = Number(stock);

    if (
      !Number.isInteger(numericStock) ||
      numericStock < 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Stock must be a non-negative whole number.'
      });
    }

    // Validate GST rate
    const numericGSTRate = validateGSTRate(gstRate);

    if (numericGSTRate === null) {
      return res.status(400).json({
        success: false,
        message: 'GST rate must be between 0 and 100.'
      });
    }

    // Validate HSN Code
    if (typeof hsnCode !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'HSN Code must be a valid string.'
      });
    }

    if (hsnCode.trim().length > 20) {
      return res.status(400).json({
        success: false,
        message: 'HSN Code cannot exceed 20 characters.'
      });
    }

    // Validate product image
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({
        success: false,
        message: 'Product image is required.'
      });
    }

    // Upload image buffer directly to Cloudinary
    const result = await uploadImageToCloudinary(
      req.file.buffer
    );

    // Create product
    const product = await Product.create({
      name: name.trim(),
      description: description.trim(),
      price: numericPrice,
      category: category.trim(),
      stock: numericStock,
      gstRate: numericGSTRate,
      hsnCode: hsnCode.trim(),
      imageUrl: result.secure_url
    });

    return res.status(201).json({
      success: true,
      message: 'Product created successfully.',
      product
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// UPDATE PRODUCT
// ==========================================

const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!validateProductId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID.'
      });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.'
      });
    }

    const {
      name,
      description,
      price,
      category,
      stock,
      gstRate,
      hsnCode
    } = req.body || {};

    // Update name
    if (name !== undefined) {
      if (
        typeof name !== 'string' ||
        !name.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: 'Product name cannot be empty.'
        });
      }

      product.name = name.trim();
    }

    // Update description
    if (description !== undefined) {
      if (
        typeof description !== 'string' ||
        !description.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: 'Product description cannot be empty.'
        });
      }

      product.description = description.trim();
    }

    // Update price
    if (price !== undefined) {
      const numericPrice = Number(price);

      if (
        !Number.isFinite(numericPrice) ||
        numericPrice < 0
      ) {
        return res.status(400).json({
          success: false,
          message: 'Price must be a valid non-negative number.'
        });
      }

      product.price = numericPrice;
    }

    // Update category
    if (category !== undefined) {
      if (
        typeof category !== 'string' ||
        !category.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: 'Category cannot be empty.'
        });
      }

      product.category = category.trim();
    }

    // Update stock
    if (stock !== undefined) {
      const numericStock = Number(stock);

      if (
        !Number.isInteger(numericStock) ||
        numericStock < 0
      ) {
        return res.status(400).json({
          success: false,
          message: 'Stock must be a non-negative whole number.'
        });
      }

      product.stock = numericStock;
    }

    // Update GST rate
    if (gstRate !== undefined) {
      const numericGSTRate = validateGSTRate(gstRate);

      if (numericGSTRate === null) {
        return res.status(400).json({
          success: false,
          message: 'GST rate must be between 0 and 100.'
        });
      }

      product.gstRate = numericGSTRate;
    }

    // Update HSN Code
    if (hsnCode !== undefined) {
      if (typeof hsnCode !== 'string') {
        return res.status(400).json({
          success: false,
          message: 'HSN Code must be a valid string.'
        });
      }

      if (hsnCode.trim().length > 20) {
        return res.status(400).json({
          success: false,
          message: 'HSN Code cannot exceed 20 characters.'
        });
      }

      product.hsnCode = hsnCode.trim();
    }

    // Optional image update
    if (req.file) {
      if (!req.file.buffer) {
        return res.status(400).json({
          success: false,
          message: 'Invalid product image.'
        });
      }

      // Upload new image directly from memory
      const result = await uploadImageToCloudinary(
        req.file.buffer
      );

      product.imageUrl = result.secure_url;
    }

    // Save updated product
    const updatedProduct = await product.save();

    return res.status(200).json({
      success: true,
      message: 'Product updated successfully.',
      product: updatedProduct
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// DELETE PRODUCT
// ==========================================

const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!validateProductId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID.'
      });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.'
      });
    }

    await product.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Product removed successfully.'
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// EXPORT CONTROLLERS
// ==========================================

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};
