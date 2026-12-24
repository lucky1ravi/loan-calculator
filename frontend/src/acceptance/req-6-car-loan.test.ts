import { expect, test } from "vitest";
import { CAR_LIMITS, box, enter, entry, expectNoResults, expectResults, messageOf, openApp, show } from "./helpers";

test("req_6_a_car_loan_opens_with_its_values_and_results", async () => {
  const { user } = await openApp();
  await show(user, "car");
  expect(entry("amount")).toBe("800000");
  expect(box("rate").value).toBe("9.5");
  expect(box("years").value).toBe("5");
  expectResults("₹16,801", "₹2,08,089", "₹10,08,089");
});

test("req_6_b_8_years_are_refused_for_a_car_loan", async () => {
  const { user } = await openApp();
  await show(user, "car");
  await enter(user, "years", "8");
  expect(messageOf("years")).toMatch(/\b1\b[\s\S]*\b7\b/);
  expectNoResults(CAR_LIMITS);
});

test("req_6_c_the_home_amount_is_still_there_after_a_visit_to_the_car_loan", async () => {
  const { user } = await openApp();
  await enter(user, "amount", "3000000");
  await show(user, "car");
  expect(entry("amount")).toBe("800000");
  await show(user, "home");
  expect(entry("amount")).toBe("3000000");
});
