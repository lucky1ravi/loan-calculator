import { expect, test } from "vitest";
import { box, chart, enter, entry, openApp, show, tableRows } from "../helpers";

test("req_6_a_the_car_loan_has_the_chart_and_the_yearly_table", async () => {
  const { user } = await openApp();
  await show(user, "car");
  expect(chart()).not.toBeNull();
  expect(tableRows()).toHaveLength(5);
  expect(tableRows()[0]).toEqual(["Year 1", "1,31,234", "70,383", "6,68,766"]);
});

test("req_6_c_each_calculator_keeps_its_own_entries", async () => {
  const { user } = await openApp();
  await show(user, "car");
  await enter(user, "amount", "900000");
  await enter(user, "rate", "11");
  await show(user, "personal");
  expect(entry("amount")).toBe("500000");
  await show(user, "home");
  expect(box("rate").value).toBe("8.5");
  await show(user, "car");
  expect(entry("amount")).toBe("900000");
  expect(box("rate").value).toBe("11");
});
