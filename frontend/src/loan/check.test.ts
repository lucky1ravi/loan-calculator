import { expect, test } from "vitest";
import { readEntry } from "./check";
import { CALCULATORS } from "./settings";

const { amount, rate, years } = CALCULATORS.home.limits;

test("commas are accepted in an amount only", () => {
  expect(readEntry("amount", " 30,00,000 ", amount)).toBe(3000000);
  expect(readEntry("rate", "8,5", rate)).toBeNull();
});

test("empty, not a number, too many decimals and out of range are refused", () => {
  for (const typed of ["", "  ", "abc", "1e6", "-200000", "99999", "20000001"]) {
    expect(readEntry("amount", typed, amount), typed).toBeNull();
  }
  expect(readEntry("rate", "8.55", rate)).toBe(8.55);
  expect(readEntry("rate", "8.555", rate)).toBeNull();
  expect(readEntry("years", "2.5", years)).toBeNull();
});
