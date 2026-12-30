
const roundCurrency = (value) => {
  return Math.round((value + Number.EPSILON) * 100) / 100;
};

const calculateGST = ({
  taxableValue,
  gstRate,
  sellerStateCode,
  placeOfSupplyStateCode
}) => {
  const amount = Number(taxableValue);
  const rate = Number(gstRate);

  if (!Number.isFinite(amount) || amount < 0) {
    throw new Error('Invalid taxable amount.');
  }

  if (!Number.isFinite(rate) || rate < 0 || rate > 100) {
    throw new Error('Invalid GST rate.');
  }

  if (!sellerStateCode || !placeOfSupplyStateCode) {
    throw new Error('Seller state and place of supply are required.');
  }

  const sameState =
    String(sellerStateCode).trim() ===
    String(placeOfSupplyStateCode).trim();

  const totalTax = roundCurrency(amount * rate / 100);

  let cgst = 0;
  let sgst = 0;
  let igst = 0;

  if (sameState) {
    cgst = roundCurrency(totalTax / 2);
    sgst = roundCurrency(totalTax - cgst);
  } else {
    igst = totalTax;
  }

  return {
    taxableValue: roundCurrency(amount),
    gstRate: rate,
    cgst,
    sgst,
    igst,
    totalTax,
    total: roundCurrency(amount + totalTax),
    taxType: sameState ? 'CGST_SGST' : 'IGST'
  };
};

module.exports = {
  calculateGST,
  roundCurrency
};
