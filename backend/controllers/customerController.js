
const mongoose = require('mongoose');
const Customer = require('../models/Customer');

// Validate MongoDB Customer ID
const validateCustomerId = (id) => {
  return mongoose.isValidObjectId(id);
};

// GET ALL CUSTOMERS
const getCustomers = async (req, res, next) => {
  try {
    const customers = await Customer.find({
      isActive: true
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: customers.length,
      customers
    });
  } catch (error) {
    next(error);
  }
};

// GET SINGLE CUSTOMER
const getCustomerById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!validateCustomerId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid customer ID.'
      });
    }

    const customer = await Customer.findOne({
      _id: id,
      isActive: true
    });

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found.'
      });
    }

    return res.status(200).json({
      success: true,
      customer
    });
  } catch (error) {
    next(error);
  }
};

// CREATE CUSTOMER
const createCustomer = async (req, res, next) => {
  try {
    const {
      name,
      phone = '',
      email = '',
      gstin = '',
      billingAddress = {}
    } = req.body || {};

    if (
      typeof name !== 'string' ||
      !name.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Customer name is required.'
      });
    }

    if (
      typeof phone !== 'string' ||
      typeof email !== 'string' ||
      typeof gstin !== 'string'
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid customer contact information.'
      });
    }

    if (
      !billingAddress ||
      typeof billingAddress !== 'object' ||
      Array.isArray(billingAddress)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid billing address.'
      });
    }

    const customer = await Customer.create({
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      gstin: gstin.trim().toUpperCase(),
      billingAddress
    });

    return res.status(201).json({
      success: true,
      message: 'Customer created successfully.',
      customer
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE CUSTOMER
const updateCustomer = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!validateCustomerId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid customer ID.'
      });
    }

    const customer = await Customer.findOne({
      _id: id,
      isActive: true
    });

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found.'
      });
    }

    const {
      name,
      phone,
      email,
      gstin,
      billingAddress
    } = req.body || {};

    if (name !== undefined) {
      if (typeof name !== 'string' || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Customer name cannot be empty.'
        });
      }

      customer.name = name.trim();
    }

    if (phone !== undefined) {
      if (typeof phone !== 'string') {
        return res.status(400).json({
          success: false,
          message: 'Invalid phone number.'
        });
      }

      customer.phone = phone.trim();
    }

    if (email !== undefined) {
      if (typeof email !== 'string') {
        return res.status(400).json({
          success: false,
          message: 'Invalid email address.'
        });
      }

      customer.email = email.trim();
    }

    if (gstin !== undefined) {
      if (typeof gstin !== 'string') {
        return res.status(400).json({
          success: false,
          message: 'Invalid GSTIN.'
        });
      }

      customer.gstin = gstin.trim().toUpperCase();
    }

    if (billingAddress !== undefined) {
      if (
        !billingAddress ||
        typeof billingAddress !== 'object' ||
        Array.isArray(billingAddress)
      ) {
        return res.status(400).json({
          success: false,
          message: 'Invalid billing address.'
        });
      }

      const allowedAddressFields = [
        'addressLine',
        'city',
        'state',
        'stateCode',
        'postalCode',
        'country'
      ];

      for (const field of allowedAddressFields) {
        if (billingAddress[field] !== undefined) {
          if (typeof billingAddress[field] !== 'string') {
            return res.status(400).json({
              success: false,
              message: `Invalid billing address field: ${field}.`
            });
          }

          customer.billingAddress[field] =
            billingAddress[field].trim();
        }
      }
    }

    const updatedCustomer = await customer.save();

    return res.status(200).json({
      success: true,
      message: 'Customer updated successfully.',
      customer: updatedCustomer
    });
  } catch (error) {
    next(error);
  }
};

// DEACTIVATE CUSTOMER
// Keep customer records because existing invoices may reference them.
const deactivateCustomer = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!validateCustomerId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid customer ID.'
      });
    }

    const customer = await Customer.findById(id);

    if (!customer || !customer.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Active customer not found.'
      });
    }

    customer.isActive = false;

    await customer.save();

    return res.status(200).json({
      success: true,
      message: 'Customer deactivated successfully.'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deactivateCustomer
};
