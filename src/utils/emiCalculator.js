// Pure calculation, validation and formatting helpers. No React in here.

export const LIMITS = {
  MIN_AMOUNT: 1000,
  MAX_AMOUNT: 10000000, // ₹1,00,00,000
  MAX_RATE: 100,
  MAX_TENURE_MONTHS: 480, // 40 years (practical upper bound, keeps maths well-behaved)
};

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const wholeCurrencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

/** Rounding happens only here, at display time. */
export const formatCurrency = (value) => currencyFormatter.format(value);
export const formatWholeCurrency = (value) => wholeCurrencyFormatter.format(value);

/**
 * Reducing-balance EMI.
 * EMI = P·r·(1+r)^n / ((1+r)^n − 1), r = annualRate / 12 / 100.
 * 0% interest: EMI = P / n.
 * Returns null if inputs are unusable or the result is not finite.
 */
export function calculateEMI({ principal, annualRate, months }) {
  if (!(principal > 0) || !(months > 0) || !(annualRate >= 0)) return null;

  const monthlyRate = annualRate / 12 / 100;
  let emi;

  if (monthlyRate === 0) {
    emi = principal / months;
  } else {
    const growth = Math.pow(1 + monthlyRate, months);
    emi = (principal * monthlyRate * growth) / (growth - 1);
  }

  const totalPayment = emi * months;
  const totalInterest = totalPayment - principal;

  if (![emi, totalPayment, totalInterest].every(Number.isFinite)) return null;
  return { emi, totalPayment, totalInterest: Math.max(totalInterest, 0), principal, annualRate, months };
}

/**
 * Month-by-month amortization schedule for a valid calculateEMI() result.
 * Each row: { month, payment, principal, interest, balance }.
 * The final row is adjusted so the closing balance is exactly 0.
 */
export function buildAmortizationSchedule({ principal, annualRate, months, emi }) {
  const monthlyRate = annualRate / 12 / 100;
  const rows = [];
  let balance = principal;

  for (let month = 1; month <= months; month++) {
    const interest = balance * monthlyRate;
    const isLast = month === months;
    const principalPaid = isLast ? balance : Math.min(balance, emi - interest);
    const payment = interest + principalPaid;
    balance = Math.max(balance - principalPaid, 0);
    rows.push({ month, payment, principal: principalPaid, interest, balance });
    if (isLast) break;
  }

  return rows;
}

export const toMonths = (tenure, unit) =>
  unit === 'years' ? Math.round(tenure * 12 * 1e6) / 1e6 : tenure;

/** Parses a user-typed numeric string. Returns { value } or { error }. */
function parseNumber(raw, label) {
  const text = String(raw).trim().replace(/,/g, '');
  if (text === '') return { error: `${label} is required.` };
  if (text.startsWith('-')) return { error: `${label} cannot be negative.` };
  if (!/^(\d+\.?\d*|\.\d+)$/.test(text)) {
    return { error: `${label} must be a valid number (digits only).` };
  }
  return { value: Number(text) };
}

/**
 * Validates all fields. Returns { errors, values }.
 * `values` is null unless every field is valid, so callers can never
 * calculate from bad input.
 */
export function validateInputs({ amount, rate, tenure, unit }) {
  const errors = {};

  const a = parseNumber(amount, 'Loan amount');
  if (a.error) errors.amount = a.error;
  else if (a.value < LIMITS.MIN_AMOUNT || a.value > LIMITS.MAX_AMOUNT) {
    errors.amount = `Enter an amount between ${formatWholeCurrency(LIMITS.MIN_AMOUNT)} and ${formatWholeCurrency(LIMITS.MAX_AMOUNT)}.`;
  }

  const r = parseNumber(rate, 'Interest rate');
  if (r.error) errors.rate = r.error;
  else if (r.value > LIMITS.MAX_RATE) {
    errors.rate = `Interest rate cannot exceed ${LIMITS.MAX_RATE}%.`;
  }

  const t = parseNumber(tenure, 'Tenure');
  let months;
  if (t.error) errors.tenure = t.error;
  else if (t.value <= 0) errors.tenure = 'Tenure must be greater than zero.';
  else {
    months = toMonths(t.value, unit);
    if (!Number.isInteger(months)) {
      errors.tenure =
        unit === 'years'
          ? 'Tenure must be a whole number of months (e.g. 1.5 years = 18 months).'
          : 'Tenure must be a whole number of months.';
    } else if (months > LIMITS.MAX_TENURE_MONTHS) {
      errors.tenure = `Tenure cannot exceed ${LIMITS.MAX_TENURE_MONTHS / 12} years (${LIMITS.MAX_TENURE_MONTHS} months).`;
    }
  }

  if (Object.keys(errors).length > 0) return { errors, values: null };
  return { errors, values: { principal: a.value, annualRate: r.value, months } };
}
