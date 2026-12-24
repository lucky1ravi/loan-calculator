import { expect, test } from "vitest";
import { enter, expectResults, messageOf, openApp, show, slide, entry } from "../helpers";

test("req_7_a_the_personal_loan_has_its_own_upper_limits", async () => {
  const { user } = await openApp();
  await show(user, "personal");
  await enter(user, "amount", "4000000");
  await enter(user, "rate", "30");
  await enter(user, "years", "5");
  expect(messageOf("rate")).toBe("");
  expectResults("₹1,29,414", "₹37,64,815", "₹77,64,815");
  slide("amount", "0");
  expect(entry("amount")).toBe("50000");
});
