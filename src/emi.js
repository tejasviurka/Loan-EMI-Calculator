// Pure logic, kept separate from the UI so it is easy to test.

export const LIMITS = {
  amount: { min: 1000, max: 100000000 }, // ₹1,000 to ₹10 crore
  rate: { min: 0, max: 40 }, // % per year
  months: { min: 1, max: 360 }, // up to 30 years
};

/**
 * EMI = P * r * (1+r)^n / ((1+r)^n - 1)
 * P = principal, r = monthly rate (annual / 12 / 100), n = months.
 * When r = 0 the formula divides by zero, so EMI is simply P / n.
 */
export function calculateEmi({ principal, annualRate, months }) {
  const r = annualRate / 12 / 100;
  const emi =
    r === 0
      ? principal / months
      : (principal * r * Math.pow(1 + r, months)) /
        (Math.pow(1 + r, months) - 1);
  const totalPayment = emi * months;
  return { emi, totalPayment, totalInterest: totalPayment - principal };
}

// Returns a number, or null for empty / non-numeric text.
function toNumber(text) {
  if (text === undefined || text === null || String(text).trim() === "") return null;
  const n = Number(text);
  return Number.isFinite(n) ? n : null;
}

/**
 * values: { amount, rate, tenure, unit } as raw strings from the form.
 * Returns { errors, parsed }. `parsed` is null unless every field is valid.
 */
export function validateInputs({ amount, rate, tenure, unit }) {
  const errors = {};
  const { amount: A, rate: R, months: M } = LIMITS;

  const principal = toNumber(amount);
  if (principal === null) errors.amount = "Enter the loan amount.";
  else if (principal < A.min || principal > A.max)
    errors.amount = `Amount must be between ₹${A.min.toLocaleString("en-IN")} and ₹${A.max.toLocaleString("en-IN")}.`;

  const annualRate = toNumber(rate);
  if (annualRate === null) errors.rate = "Enter the annual interest rate.";
  else if (annualRate < R.min || annualRate > R.max)
    errors.rate = `Rate must be between ${R.min}% and ${R.max}%.`;

  const t = toNumber(tenure);
  let months = null;
  if (t === null) errors.tenure = "Enter the loan tenure.";
  else if (!Number.isInteger(t)) errors.tenure = "Tenure must be a whole number.";
  else {
    months = unit === "years" ? t * 12 : t;
    if (months < M.min || months > M.max)
      errors.tenure =
        unit === "years"
          ? `Tenure must be between 1 and ${M.max / 12} years.`
          : `Tenure must be between ${M.min} and ${M.max} months.`;
  }

  const valid = Object.keys(errors).length === 0;
  return { errors, parsed: valid ? { principal, annualRate, months } : null };
}
