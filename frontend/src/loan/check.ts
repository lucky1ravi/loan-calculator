import { rupees } from "./format";
import type { Field, Limit } from "./settings";

/** Whether a field holds rupees. These take commas and are shown with them. */
export const isMoney = (field: Field) => field === "amount" || field === "instalment";

/** The number that was typed, or null if it is empty, not a number or outside the limits. */
export function readEntry(field: Field, typed: string, { min, max }: Limit): number | null {
  const text = isMoney(field) ? typed.trim().replace(/,/g, "") : typed.trim();
  const shape = field === "rate" ? /^\d+(\.\d{1,2})?$/ : /^\d+$/;
  const value = Number(text);
  return shape.test(text) && value >= min && value <= max ? value : null;
}

/** What to say by a field whose entry readEntry refuses. */
export function entryMessage(field: Field, { min, max }: Limit): string {
  if (field === "rate") return `Enter a rate from ${min}% to ${max}%, with up to 2 decimals.`;
  if (field === "years") return `Enter ${min} to ${max} years, in whole years.`;
  const what = field === "amount" ? "an amount" : "an instalment";
  return `Enter ${what} from ${rupees(min)} to ${rupees(max)}, in whole rupees.`;
}
