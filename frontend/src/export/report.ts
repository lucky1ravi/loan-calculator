import type { calculateLoan } from "../loan/calculate";

/** What the screen and the downloaded file of a loan say, in the same words. */
export const ESTIMATE = "These results are estimates, not a loan offer.";
export const YEAR_HEADINGS = ["Year", "Principal paid", "Interest paid", "Balance left"] as const;

/** A loan as the screen shows it: its entries and unrounded results. */
export type LoanReport = { name: string; amount: number; rate: number; years: number } & ReturnType<
  typeof calculateLoan
>;
