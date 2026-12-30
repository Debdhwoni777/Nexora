
const mongoose = require('mongoose');
const Invoice = require('../models/Invoice');

// GET ALL INVOICES
const getInvoices = async (req, res, next) => {
  try {
    const {
      search,
      customerId,
      status,
      startDate,
      endDate,
      page = 1,
      limit = 20
    } = req.query;

    const filter = {};

    if (search) {
      filter.invoiceNumber = {
        $regex: search.trim(),
        $options: 'i'
      };
    }

    if (customerId) {
      if (!mongoose.isValidObjectId(customerId)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid customer ID.'
        });
      }

      filter.customer = customerId;
    }

    if (status) {
      if (!['issued', 'cancelled'].includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid invoice status.'
        });
      }

      filter.invoiceStatus = status;
    }

    // Date filtering
    if (startDate || endDate) {
      const dateFilter = {};

      if (startDate) {
        const start = new Date(startDate);

        if (Number.isNaN(start.getTime())) {
          return res.status(400).json({
            success: false,
            message: 'Invalid start date.'
          });
        }

        start.setHours(0, 0, 0, 0);
        dateFilter.$gte = start;
      }

      if (endDate) {
        const end = new Date(endDate);

        if (Number.isNaN(end.getTime())) {
          return res.status(400).json({
            success: false,
            message: 'Invalid end date.'
          });
        }

        end.setHours(23, 59, 59, 999);
        dateFilter.$lte = end;
      }

      if (
        dateFilter.$gte &&
        dateFilter.$lte &&
        dateFilter.$gte > dateFilter.$lte
      ) {
        return res.status(400).json({
          success: false,
          message: 'Start date cannot be after end date.'
        });
      }

      filter.createdAt = dateFilter;
    }

    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    if (
      !Number.isInteger(pageNumber) ||
      pageNumber < 1 ||
      !Number.isInteger(limitNumber) ||
      limitNumber < 1 ||
      limitNumber > 100
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid pagination values.'
      });
    }

    const skip = (pageNumber - 1) * limitNumber;

    const [invoices, total] = await Promise.all([
      Invoice.find(filter)
        .populate('customer', 'name phone email')
        .populate('createdBy', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNumber),

      Invoice.countDocuments(filter)
    ]);

    return res.status(200).json({
      success: true,
      count: invoices.length,
      total,
      page: pageNumber,
      pages: Math.ceil(total / limitNumber),
      invoices
    });

  } catch (error) {
    next(error);
  }
};

// GET SINGLE INVOICE
const getInvoiceById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid invoice ID.'
      });
    }

    const invoice = await Invoice.findById(id)
      .populate('customer', 'name phone email')
      .populate('createdBy', 'name email');

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found.'
      });
    }

    return res.status(200).json({
      success: true,
      invoice
    });

  } catch (error) {
    next(error);
  }
};

// CANCEL INVOICE
const cancelInvoice = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason } = req.body || {};

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid invoice ID.'
      });
    }

    if (
      typeof reason !== 'string' ||
      !reason.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Cancellation reason is required.'
      });
    }

    if (reason.trim().length > 500) {
      return res.status(400).json({
        success: false,
        message: 'Cancellation reason cannot exceed 500 characters.'
      });
    }

    // Atomic update prevents cancelling an invoice twice
    const invoice = await Invoice.findOneAndUpdate(
      {
        _id: id,
        invoiceStatus: 'issued'
      },
      {
        $set: {
          invoiceStatus: 'cancelled',
          cancellationReason: reason.trim()
        }
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!invoice) {
      const existingInvoice = await Invoice.findById(id);

      if (!existingInvoice) {
        return res.status(404).json({
          success: false,
          message: 'Invoice not found.'
        });
      }

      return res.status(409).json({
        success: false,
        message: 'Invoice is already cancelled.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Invoice cancelled successfully.',
      invoice
    });

  } catch (error) {
    next(error);
  }
};

module.exports = {
  getInvoices,
  getInvoiceById,
  cancelInvoice
};
