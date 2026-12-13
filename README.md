# Loan EMI Calculator

A small React component that calculates the monthly EMI, total interest and total payment for a loan, with live results and input validation.

## Run it

```bash
npm install
npm run dev      # start the app
npm test         # run unit tests (Vitest)
npm run build    # production build
```

## How it works

**Formula:** `EMI = P × r × (1+r)^n / ((1+r)^n − 1)`
where `P` = loan amount, `r` = annual rate / 12 / 100, `n` = tenure in months.
Total payment = EMI × n, and total interest = total payment − P.

**Validation** (errors appear once a field has been visited):

| Field | Rule |
| --- | --- |
| Amount | Required, ₹1,000 to ₹10,00,00,000 |
| Interest rate | Required, 0% to 40% per year |
| Tenure | Required, whole number, 1 to 360 months (30 years); years or months selectable |

Results are shown only when every input is valid.

## Decisions worth noting

- **Logic is separate from UI** (`src/emi.js`), so the maths and validation are unit tested without rendering anything.
- **0% interest is handled explicitly.** The standard formula divides by zero there, so EMI becomes `P / n`.
- **Whole-number tenure only**, to avoid ambiguous inputs like 2.5 months.
- **Accessibility:** labels tied to inputs, `aria-invalid` and `role="alert"` on errors, `aria-live` on the results.
- **Amounts are formatted in INR** using Indian digit grouping (`Intl.NumberFormat("en-IN")`).

## Structure

```
src/
  EmiCalculator.jsx   # the component (default export, optional `initialValues` prop)
  emi.js              # calculateEmi + validateInputs
  emi.test.js         # unit tests
  styles.css
  main.jsx            # demo entry
```

## With more time

Amortization schedule, a currency/locale prop, slider inputs, and a component-level test with React Testing Library.
