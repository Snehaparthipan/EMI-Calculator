import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateEMI, validateInputs, toMonths, formatCurrency } from './emiCalculator.js';

const near = (actual, expected, tol = 0.02) =>
  assert.ok(Math.abs(actual - expected) <= tol, `${actual} not within ${tol} of ${expected}`);

test('Test 1: ₹5,00,000 @ 10% for 5 years', () => {
  const r = calculateEMI({ principal: 500000, annualRate: 10, months: toMonths(5, 'years') });
  near(r.emi, 10623.52);
});

test('Test 2: ₹1,00,000 @ 0% for 10 months', () => {
  const r = calculateEMI({ principal: 100000, annualRate: 0, months: 10 });
  assert.equal(r.emi, 10000);
  assert.equal(r.totalInterest, 0);
});

test('Test 3: ₹2,00,000 @ 12% for 2 years', () => {
  const r = calculateEMI({ principal: 200000, annualRate: 12, months: 24 });
  near(r.emi, 9414.7, 0.05);
});

test('decimal interest rate and totals are consistent', () => {
  const r = calculateEMI({ principal: 300000, annualRate: 8.75, months: 36 });
  near(r.totalPayment, r.emi * 36, 1e-6);
  near(r.totalInterest, r.totalPayment - 300000, 1e-6);
});

test('maximum allowed values stay finite', () => {
  const r = calculateEMI({ principal: 10000000, annualRate: 100, months: 480 });
  assert.ok(Number.isFinite(r.emi) && r.emi > 0);
});

test('invalid calculator inputs return null', () => {
  assert.equal(calculateEMI({ principal: 1000, annualRate: 5, months: 0 }), null);
  assert.equal(calculateEMI({ principal: -5, annualRate: 5, months: 12 }), null);
  assert.equal(calculateEMI({ principal: 1000, annualRate: -1, months: 12 }), null);
});

test('months and years convert correctly', () => {
  assert.equal(toMonths(2, 'years'), 24);
  assert.equal(toMonths(18, 'months'), 18);
  const a = validateInputs({ amount: '100000', rate: '10', tenure: '1.5', unit: 'years' });
  assert.equal(a.values.months, 18);
});

test('validation: empty, negative, zero, out-of-range, invalid characters', () => {
  const empty = validateInputs({ amount: '', rate: '', tenure: '', unit: 'months' });
  assert.equal(empty.values, null);
  assert.equal(Object.keys(empty.errors).length, 3);

  assert.match(validateInputs({ amount: '-5', rate: '5', tenure: '5', unit: 'months' }).errors.amount, /negative/);
  assert.match(validateInputs({ amount: '500', rate: '5', tenure: '5', unit: 'months' }).errors.amount, /between/);
  assert.match(validateInputs({ amount: '20000000', rate: '5', tenure: '5', unit: 'months' }).errors.amount, /between/);
  assert.match(validateInputs({ amount: '5000', rate: '101', tenure: '5', unit: 'months' }).errors.rate, /exceed/);
  assert.match(validateInputs({ amount: '5000', rate: '-1', tenure: '5', unit: 'months' }).errors.rate, /negative/);
  assert.match(validateInputs({ amount: '5000', rate: '5', tenure: '0', unit: 'months' }).errors.tenure, /greater than zero/);
  assert.match(validateInputs({ amount: '5e3', rate: '5', tenure: '5', unit: 'months' }).errors.amount, /valid number/);
  assert.match(validateInputs({ amount: '5000', rate: '5', tenure: '2.5', unit: 'months' }).errors.tenure, /whole number/);
  assert.equal(validateInputs({ amount: '5,00,000', rate: '0', tenure: '10', unit: 'months' }).errors.rate, undefined);
});

test('currency uses Indian grouping', () => {
  assert.equal(formatCurrency(10000000), '₹1,00,00,000.00');
});
