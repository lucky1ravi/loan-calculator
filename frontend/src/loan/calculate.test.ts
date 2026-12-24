import { expect, test } from "vitest";
import { calculateLoan } from "./calculate";

test("the yearly rows add up to the totals and end at exactly 0", () => {
  const { rows, totalInterest } = calculateLoan({ amount: 20000000, rate: 20, years: 30 });
  const sum = (part: "principal" | "interest") => rows.reduce((total, row) => total + row[part], 0);
  expect(rows).toHaveLength(30);
  expect(sum("principal")).toBeCloseTo(20000000, 0);
  expect(sum("interest")).toBeCloseTo(totalInterest, 0);
  expect(Object.is(rows[29]?.balance, 0)).toBe(true);
});
