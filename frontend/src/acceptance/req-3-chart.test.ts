import { expect, test } from "vitest";
import { chart, enter, openApp, pageText } from "./helpers";

test("req_3_a_pie_chart_has_labelled_principal_and_interest", async () => {
  await openApp();
  expect(chart()).not.toBeNull();
  expect(pageText()).toMatch(/principal[^₹\d]{0,30}₹ ?25,00,000/i);
  // Once in the totals ("Total interest") and once as the label of the chart's part.
  expect(pageText().match(/interest[^₹\d]{0,30}₹ ?27,06,939/gi)?.length).toBeGreaterThanOrEqual(2);
});

test("req_3_b_no_chart_while_an_entry_is_out_of_range", async () => {
  const { user } = await openApp();
  expect(chart()).not.toBeNull();
  await enter(user, "amount", "50000");
  expect(chart()).toBeNull();
});

test("req_3_a_chart_labels_follow_the_entries", async () => {
  const { user } = await openApp();
  await enter(user, "amount", "3000000");
  expect(pageText()).toMatch(/principal[^₹\d]{0,30}₹ ?30,00,000/i);
  expect(pageText().match(/interest[^₹\d]{0,30}₹ ?32,48,327/gi)?.length).toBeGreaterThanOrEqual(2);
  expect(pageText()).not.toContain("27,06,939");
});
