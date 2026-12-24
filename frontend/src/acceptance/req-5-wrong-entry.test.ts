import { expect, test } from "vitest";
import { HOME_LIMITS, box, enter, expectNoResults, expectResults, messageOf, openApp, pageText, show } from "./helpers";

const amountRange = /1,00,000[\s\S]*2,00,00,000/;
const rateRange = /\b5\b[\s\S]*\b20\b/;
const yearsRange = /\b1\b[\s\S]*\b30\b/;

test("req_5_a_a_rate_of_25_is_refused_and_nothing_is_shown", async () => {
  const { user } = await openApp();
  await enter(user, "rate", "25");
  expect(messageOf("rate")).toMatch(rateRange);
  expectNoResults(HOME_LIMITS);
});

test("req_5_b_an_empty_amount_and_letters_are_refused", async () => {
  const { user } = await openApp();
  for (const value of ["", "abc"]) {
    await enter(user, "amount", value);
    expect(messageOf("amount"), `amount "${value}"`).toMatch(amountRange);
    expectNoResults(HOME_LIMITS);
  }
});

test("req_5_c_a_rate_of_8_555_and_a_length_of_2_5_years_are_refused", async () => {
  const { user } = await openApp();
  await enter(user, "rate", "8.555");
  expect(messageOf("rate")).toMatch(rateRange);
  expectNoResults(HOME_LIMITS);
  await enter(user, "rate", "8.5");
  await enter(user, "years", "2.5");
  expect(messageOf("years")).toMatch(yearsRange);
  expectNoResults(HOME_LIMITS);
});

test("req_5_d_correcting_the_entry_brings_the_results_back", async () => {
  const { user } = await openApp();
  await enter(user, "rate", "25");
  expect(messageOf("rate")).not.toBe("");
  await enter(user, "rate", "8.5");
  expect(messageOf("rate")).toBe("");
  expectResults("₹21,696", "₹27,06,939", "₹52,06,939");
});

test("req_5_e_commas_in_the_amount_and_the_instalment_are_accepted", async () => {
  const { user } = await openApp();
  await enter(user, "amount", "30,00,000");
  expect(messageOf("amount")).toBe("");
  expectResults("₹26,035", "₹32,48,327", "₹62,48,327");
  await show(user, "afford");
  await enter(user, "instalment", "30,000");
  await enter(user, "instalment", "25,000");
  expect(messageOf("instalment")).toBe("");
  expect(box("instalment").value).toBe("25,000");
  expect(pageText()).toContain("28,80,771");
});
