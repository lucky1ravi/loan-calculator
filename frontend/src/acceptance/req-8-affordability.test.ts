import { expect, test } from "vitest";
import { AFFORD_LIMITS, box, downloadControl, enter, entry, expectNoResults, messageOf, openApp, pageText, show } from "./helpers";

test("req_8_a_25000_a_month_pays_for_28_80_771", async () => {
  const { user } = await openApp();
  await show(user, "afford");
  expect(entry("instalment")).toBe("25000");
  expect(box("rate").value).toBe("8.5");
  expect(box("years").value).toBe("20");
  expect(pageText()).toMatch(/₹ ?28,80,771/);
  expect(downloadControl("PDF")).toBeNull();
  expect(downloadControl("Excel")).toBeNull();
});

test("req_8_b_an_instalment_of_500_is_refused", async () => {
  const { user } = await openApp();
  await show(user, "afford");
  await enter(user, "instalment", "500");
  expect(messageOf("instalment")).toMatch(/1,000[\s\S]*5,00,000/);
  expectNoResults(AFFORD_LIMITS);
});

test("req_8_c_31_years_are_refused", async () => {
  const { user } = await openApp();
  await show(user, "afford");
  await enter(user, "years", "31");
  expect(messageOf("years")).toMatch(/\b1\b[\s\S]*\b30\b/);
  expectNoResults(AFFORD_LIMITS);
});
