const test = require('node:test');
const assert = require('node:assert/strict');

const {
  calculateGST
} = require('../utils/gstCalculator');

// Test 1: Same-state GST
test('calculates CGST and SGST for same-state sale', () => {
  const result = calculateGST({
    taxableValue: 1000,
    gstRate: 18,
    sellerStateCode: '19',
    placeOfSupplyStateCode: '19'
  });

  assert.equal(result.cgst, 90);
  assert.equal(result.sgst, 90);
  assert.equal(result.igst, 0);
  assert.equal(result.total, 1180);
  assert.equal(result.taxType, 'CGST_SGST');
});

// Test 2: Different-state GST
test('calculates IGST for different-state sale', () => {
  const result = calculateGST({
    taxableValue: 1000,
    gstRate: 18,
    sellerStateCode: '19',
    placeOfSupplyStateCode: '27'
  });

  assert.equal(result.cgst, 0);
  assert.equal(result.sgst, 0);
  assert.equal(result.igst, 180);
  assert.equal(result.total, 1180);
  assert.equal(result.taxType, 'IGST');
});

// Test 3: Zero GST
test('calculates zero GST correctly', () => {
  const result = calculateGST({
    taxableValue: 500,
    gstRate: 0,
    sellerStateCode: '19',
    placeOfSupplyStateCode: '19'
  });

  assert.equal(result.totalTax, 0);
  assert.equal(result.total, 500);
});

// Test 4: Invalid taxable amount
test('rejects negative taxable amount', () => {
  assert.throws(() => {
    calculateGST({
      taxableValue: -100,
      gstRate: 18,
      sellerStateCode: '19',
      placeOfSupplyStateCode: '19'
    });
  }, /Invalid taxable amount/);
});

// Test 5: Invalid GST rate
test('rejects invalid GST rate', () => {
  assert.throws(() => {
    calculateGST({
      taxableValue: 1000,
      gstRate: 150,
      sellerStateCode: '19',
      placeOfSupplyStateCode: '19'
    });
  }, /Invalid GST rate/);
});

// Test 6: Missing state code
test('rejects missing state codes', () => {
  assert.throws(() => {
    calculateGST({
      taxableValue: 1000,
      gstRate: 18,
      sellerStateCode: '',
      placeOfSupplyStateCode: '19'
    });
  }, /state.*required/i);
});