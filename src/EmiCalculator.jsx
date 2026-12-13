import { useMemo, useState } from "react";
import { calculateEmi, validateInputs } from "./emi.js";
import "./styles.css";

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

const INITIAL = { amount: "", rate: "", tenure: "", unit: "years" };

export default function EmiCalculator({ initialValues = INITIAL }) {
  const [values, setValues] = useState(initialValues);
  const [touched, setTouched] = useState({});

  const { errors, parsed } = useMemo(() => validateInputs(values), [values]);
  const result = useMemo(() => (parsed ? calculateEmi(parsed) : null), [parsed]);

  const onChange = (e) => setValues((v) => ({ ...v, [e.target.name]: e.target.value }));
  const onBlur = (e) => setTouched((t) => ({ ...t, [e.target.name]: true }));
  const reset = () => {
    setValues(initialValues);
    setTouched({});
  };

  // Show an error only after the user has visited the field.
  const err = (name) => (touched[name] ? errors[name] : undefined);

  const field = (name, label, props = {}) => (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        type="number"
        inputMode="decimal"
        value={values[name]}
        onChange={onChange}
        onBlur={onBlur}
        aria-invalid={Boolean(err(name))}
        aria-describedby={err(name) ? `${name}-error` : undefined}
        {...props}
      />
      {err(name) && (
        <p id={`${name}-error`} className="error" role="alert">
          {err(name)}
        </p>
      )}
    </div>
  );

  const interestShare = result ? (result.totalInterest / result.totalPayment) * 100 : 0;

  return (
    <section className="emi" aria-labelledby="emi-title">
      <h1 id="emi-title">Loan EMI Calculator</h1>

      <div className="form">
        {field("amount", "Loan amount (₹)", {
          min: 0,
          step: "1000",
          placeholder: "e.g. 500000",
        })}
        {field("rate", "Interest rate (% per year)", {
          min: 0,
          step: "0.1",
          placeholder: "e.g. 10.5",
        })}

        <div className="field">
          <label htmlFor="tenure">Tenure</label>
          <div className="row">
            <input
              id="tenure"
              name="tenure"
              type="number"
              inputMode="numeric"
              min="1"
              step="1"
              placeholder="e.g. 5"
              value={values.tenure}
              onChange={onChange}
              onBlur={onBlur}
              aria-invalid={Boolean(err("tenure"))}
              aria-describedby={err("tenure") ? "tenure-error" : undefined}
            />
            <select
              name="unit"
              value={values.unit}
              onChange={onChange}
              aria-label="Tenure unit"
            >
              <option value="years">Years</option>
              <option value="months">Months</option>
            </select>
          </div>
          {err("tenure") && (
            <p id="tenure-error" className="error" role="alert">
              {err("tenure")}
            </p>
          )}
        </div>

        <button type="button" className="reset" onClick={reset}>
          Reset
        </button>
      </div>

      <div className="results" aria-live="polite">
        {result ? (
          <>
            <div className="primary">
              <span className="label">Monthly EMI</span>
              <strong>{inr.format(result.emi)}</strong>
            </div>
            <dl>
              <div>
                <dt>Total interest</dt>
                <dd>{inr.format(result.totalInterest)}</dd>
              </div>
              <div>
                <dt>Total payment</dt>
                <dd>{inr.format(result.totalPayment)}</dd>
              </div>
            </dl>
            <div
              className="split"
              role="img"
              aria-label={`${interestShare.toFixed(0)}% of total payment is interest`}
            >
              <span style={{ width: `${100 - interestShare}%` }} className="principal" />
              <span style={{ width: `${interestShare}%` }} className="interest" />
            </div>
            <p className="legend">
              <span className="dot principal" /> Principal
              <span className="dot interest" /> Interest ({interestShare.toFixed(1)}%)
            </p>
          </>
        ) : (
          <p className="placeholder">Enter valid loan details to see your EMI.</p>
        )}
      </div>
    </section>
  );
}