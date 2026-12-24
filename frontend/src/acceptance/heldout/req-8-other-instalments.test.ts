import { expect, test } from "vitest";
import { enter, openApp, pageText, show } from "../helpers";

test("req_8_a_the_loan_follows_the_entries_and_may_pass_the_home_loan_limit", async () => {
  const { user } = await openApp();
  await show(user, "afford");
  await enter(user, "instalment", "30000");
  await enter(user, "rate", "9");
  await enter(user, "years", "15");
  expect(pageText()).toMatch(/₹ ?29,57,802/);
  await enter(user, "instalment", "500000");
  await enter(user, "rate", "5");
  await enter(user, "years", "30");
  expect(pageText()).toMatch(/₹ ?9,31,40,809/);
});
