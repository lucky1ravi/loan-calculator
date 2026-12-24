import type { calculateLoan } from "../loan/calculate";

/** What the screen and the downloaded file of a loan say, in the same words. */
export const ESTIMATE = "These results are estimates, not a loan offer.";
export const YEAR_HEADINGS = ["Year", "Principal paid", "Interest paid", "Balance left"] as const;

/** A loan as the screen shows it: its entries and unrounded results. */
export type LoanReport = { name: string; amount: number; rate: number; years: number } & ReturnType<
  typeof calculateLoan
>;

export const title = ({ name }: LoanReport) => `Loan Calculator: ${name}`;

export type Kind = "amount" | "rate" | "years";

/** The entries and results above the yearly table, in order. Each file writes them its own way. */
export function summary(report: LoanReport): { label: string; value: number; kind: Kind }[] {
  return [
    { label: "Loan amount", value: report.amount, kind: "amount" },
    { label: "Yearly rate", value: report.rate, kind: "rate" },
    { label: "Length in years", value: report.years, kind: "years" },
    { label: "Monthly instalment", value: report.instalment, kind: "amount" },
    { label: "Total interest", value: report.totalInterest, kind: "amount" },
    { label: "Total payment", value: report.totalPayment, kind: "amount" },
  ];
}
