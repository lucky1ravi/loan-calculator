import { expect, test } from "vitest";
import { box, enter, expectResults, openApp, result, slide } from "./helpers";
import { waitFor } from "@testing-library/react";

test("req_2_a_results_of_the_opening_loan", async () => {
  await openApp();
  expectResults("₹21,696", "₹27,06,939", "₹52,06,939");
});

test("req_2_b_results_change_while_typing_and_sliding_with_no_button", async () => {
  const { user } = await openApp();
  await user.clear(box("amount"));
  await user.type(box("amount"), "3000000");
  await waitFor(() => expectResults("₹26,035", "₹32,48,327", "₹62,48,327"), { timeout: 1000 });
  slide("amount", "2500000");
  await waitFor(() => expect(result("instalment", "₹21,696")).toBe(true), { timeout: 1000 });
});

test("req_2_c_results_of_1_lakh_at_5_for_1_year", async () => {
  const { user } = await openApp();
  await enter(user, "amount", "100000");
  await enter(user, "rate", "5");
  await enter(user, "years", "1");
  expectResults("₹8,561", "₹2,729", "₹1,02,729");
});

test("req_2_b_all_results_follow_three_changed_entries", async () => {
  const { user } = await openApp();
  await enter(user, "amount", "3000000");
  await enter(user, "rate", "9");
  await enter(user, "years", "15");
  expectResults("₹30,428", "₹24,77,040", "₹54,77,040");
});

test("req_2_a_total_payment_uses_the_unrounded_instalment_on_the_largest_loan", async () => {
  const { user } = await openApp();
  await enter(user, "amount", "20000000");
  await enter(user, "rate", "20");
  await enter(user, "years", "30");
  expectResults("₹3,34,204", "₹10,03,13,345", "₹12,03,13,345");
});
