import type { Field, Limit } from "./settings";

/** The number that was typed, or null if it is empty, not a number or outside the limits. */
export function readEntry(field: Field, typed: string, { min, max }: Limit): number | null {
  const text = field === "amount" ? typed.trim().replace(/,/g, "") : typed.trim();
  const shape = field === "rate" ? /^\d+(\.\d{1,2})?$/ : /^\d+$/;
  const value = Number(text);
  return shape.test(text) && value >= min && value <= max ? value : null;
}
