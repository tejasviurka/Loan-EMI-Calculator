import { describe, it, expect } from "vitest";
import { calculateEmi, validateInputs } from "./emi.js";

describe("calculateEmi", () => {
  it("matches a known value (1,00,000 @ 12% for 12 months)", () => {
    const { emi, totalInterest } = calculateEmi({ principal: 100000, annualRate: 12, months: 12 });
    expect(emi).toBeCloseTo(8884.88, 2);
    expect(totalInterest).toBeCloseTo(6618.55, 2);
  });

  it("handles a 0% rate without dividing by zero", () => {
    const { emi, totalInterest } = calculateEmi({ principal: 120000, annualRate: 0, months: 12 });
    expect(emi).toBe(10000);
    expect(totalInterest).toBe(0);
  });
});

describe("validateInputs", () => {
  const ok = { amount: "500000", rate: "10.5", tenure: "5", unit: "years" };

  it("accepts valid input and converts years to months", () => {
    const { errors, parsed } = validateInputs(ok);
    expect(errors).toEqual({});
    expect(parsed).toEqual({ principal: 500000, annualRate: 10.5, months: 60 });
  });

  it("rejects empty, out-of-range and fractional values", () => {
    expect(validateInputs({ ...ok, amount: "" }).errors.amount).toBeTruthy();
    expect(validateInputs({ ...ok, amount: "-5" }).errors.amount).toBeTruthy();
    expect(validateInputs({ ...ok, rate: "55" }).errors.rate).toBeTruthy();
    expect(validateInputs({ ...ok, tenure: "2.5" }).errors.tenure).toBeTruthy();
    expect(validateInputs({ ...ok, tenure: "31" }).errors.tenure).toBeTruthy();
    expect(validateInputs({ ...ok, tenure: "400", unit: "months" }).errors.tenure).toBeTruthy();
  });
});
