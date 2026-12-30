
const test = require('node:test');
const assert = require('node:assert/strict');

const Product = require('../models/Product');

test('Product model accepts valid GST fields', () => {
  const product = new Product({
    name: 'Demo Laptop',
    description: 'Demo laptop for testing',
    price: 50000,
    category: 'Electronics',
    stock: 10,
    gstRate: 18,
    hsnCode: '847130',
    imageUrl: 'https://example.com/laptop.jpg'
  });

  assert.equal(product.gstRate, 18);
  assert.equal(product.hsnCode, '847130');
});

test('Product model defaults GST rate to zero', () => {
  const product = new Product({
    name: 'Demo Mouse',
    description: 'Demo mouse for testing',
    price: 500,
    category: 'Accessories',
    stock: 20,
    imageUrl: 'https://example.com/mouse.jpg'
  });

  assert.equal(product.gstRate, 0);
});

test('Product model rejects GST rate above 100', () => {
  const product = new Product({
    name: 'Demo Monitor',
    description: 'Demo monitor for testing',
    price: 5000,
    category: 'Electronics',
    stock: 5,
    gstRate: 150,
    imageUrl: 'https://example.com/monitor.jpg'
  });

  const error = product.validateSync();

  assert.ok(error);
  assert.ok(error.errors.gstRate);
});

test('Product model rejects negative GST rate', () => {
  const product = new Product({
    name: 'Demo Keyboard',
    description: 'Demo keyboard for testing',
    price: 1000,
    category: 'Accessories',
    stock: 10,
    gstRate: -5,
    imageUrl: 'https://example.com/keyboard.jpg'
  });

  const error = product.validateSync();

  assert.ok(error);
  assert.ok(error.errors.gstRate);
});
