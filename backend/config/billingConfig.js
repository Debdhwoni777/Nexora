
const billingConfig = {
  // Business Configuration
  business: {
    name: 'Nexora Demo Store',
    mode: 'demo',
    currency: 'INR',
    currencySymbol: '₹',
    country: 'India',

    // Demo business location
    state: 'West Bengal',
    stateCode: '19',

    demoWatermark: true
  },

  // Invoice Configuration
  invoice: {
    prefix: 'NEX',
    numbering: 'automatic',
    yearBased: true,
    startingNumber: 1
  },

  // GST Configuration
  gst: {
    enabled: true,
    mode: 'configurable',
    defaultRate: 0,
    supportedTypes: [
      'CGST_SGST',
      'IGST'
    ]
  },

  // Inventory Configuration
  inventory: {
    autoDeductStock: true,
    preventNegativeStock: true
  },

  // Access Configuration
  access: {
    adminOnly: true
  }
};

module.exports = billingConfig;
