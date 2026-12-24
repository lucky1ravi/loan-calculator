import { expect, test } from "vitest";
import { CAR_LIMITS, HOME_LIMITS, PERSONAL_LIMITS, enter, expectNoResults, messageOf, openApp, show } from "../helpers";

test("req_5_a_an_amount_just_outside_either_limit_is_refused", async () => {
  const { user } = await openApp();
  for (const value of ["99999", "20000001"]) {
    await enter(user, "amount", value);
    expect(messageOf("amount"), value).toMatch(/1,00,000[\s\S]*2,00,00,000/);
    expectNoResults(HOME_LIMITS);
  }
});

test("req_5_b_the_car_and_personal_loans_refuse_wrong_entries_too", async () => {
  const { user } = await openApp();
  await show(user, "car");
  await enter(user, "amount", "5000001");
  expect(messageOf("amount")).toMatch(/1,00,000[\s\S]*50,00,000/);
  expectNoResults(CAR_LIMITS);
  await show(user, "personal");
  await enter(user, "years", "");
  expect(messageOf("years")).toMatch(/\b1\b[\s\S]*\b5\b/);
  expectNoResults(PERSONAL_LIMITS);
});
