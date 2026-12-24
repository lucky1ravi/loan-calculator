import type { Field } from "./settings";

/** The results of a loan, unrounded. Round them only where they are shown. */
export function calculateLoan({ amount, rate, years }: Record<Field, number>) {
  const monthlyRate = rate / 1200;
  const months = years * 12;
  const growth = (1 + monthlyRate) ** months;
  const instalment = (amount * monthlyRate * growth) / (growth - 1);
  const totalPayment = instalment * months;
  return { instalment, totalInterest: totalPayment - amount, totalPayment };
}
