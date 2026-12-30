
const InvoiceCounter = require('../models/InvoiceCounter');
const billingConfig = require('../config/billingConfig');

const generateInvoiceNumber = async (session) => {
  const prefix = billingConfig.invoice.prefix;
  const year = new Date().getFullYear();

  const counter = await InvoiceCounter.findOneAndUpdate(
    { prefix, year },
    {
      $inc: { sequence: 1 },
      $setOnInsert: { prefix, year }
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
      session
    }
  );

  if (!counter) {
    throw new Error('Unable to generate invoice number.');
  }

  const sequence = String(counter.sequence).padStart(6, '0');

  return `${prefix}-${year}-${sequence}`;
};

module.exports = generateInvoiceNumber;
