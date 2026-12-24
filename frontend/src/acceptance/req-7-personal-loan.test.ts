import { expect, test } from "vitest";
import { PERSONAL_LIMITS, box, enter, entry, expectNoResults, expectResults, messageOf, openApp, show } from "./helpers";

test("req_7_a_personal_loan_opens_with_its_values_and_results", async () => {
  const { user } = await openApp();
  await show(user, "personal");
  expect(entry("amount")).toBe("500000");
  expect(box("rate").value).toBe("14");
  expect(box("years").value).toBe("3");
  expectResults("₹17,089", "₹1,15,197", "₹6,15,197");
});

test("req_7_b_a_rate_of_7_is_refused_for_a_personal_loan", async () => {
  const { user } = await openApp();
  await show(user, "personal");
  await enter(user, "rate", "7");
  expect(messageOf("rate")).toMatch(/\b8\b[\s\S]*\b30\b/);
  expectNoResults(PERSONAL_LIMITS);
});
