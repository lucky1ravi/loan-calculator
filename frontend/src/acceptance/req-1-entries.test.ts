import { expect, test } from "vitest";
import { box, enter, entry, openApp, slide, slider, messageOf } from "./helpers";

test("req_1_a_home_loan_opens_with_25_lakh_at_8_5_for_20_years", async () => {
  await openApp();
  expect(entry("amount")).toBe("2500000");
  expect(box("rate").value).toBe("8.5");
  expect(box("years").value).toBe("20");
});

test("req_1_b_a_typed_amount_is_grouped_and_moves_the_slider", async () => {
  const { user } = await openApp();
  await enter(user, "amount", "3000000");
  expect(box("amount").value).toBe("30,00,000");
  expect(slider("amount").value).toBe("3000000");
});

test("req_1_c_each_slider_stops_at_both_limits", async () => {
  await openApp();
  for (const [field, low, high] of [
    ["amount", "100000", "20000000"],
    ["rate", "5", "20"],
    ["years", "1", "30"],
  ] as const) {
    slide(field, "0");
    expect(entry(field), `${field} at the low end`).toBe(low);
    slide(field, "999999999");
    expect(entry(field), `${field} at the high end`).toBe(high);
  }
});

test("req_1_b_a_typed_rate_with_2_decimals_and_a_length_move_their_sliders", async () => {
  const { user } = await openApp();
  await enter(user, "rate", "10.25");
  await enter(user, "years", "4");
  expect(box("rate").value).toBe("10.25");
  expect(Number(slider("rate").value)).toBeCloseTo(10.25, 0);
  expect(slider("years").value).toBe("4");
  expect(messageOf("rate")).toBe("");
});

test("req_1_c_the_limits_themselves_can_be_typed", async () => {
  const { user } = await openApp();
  for (const [field, value] of [
    ["amount", "100000"], ["amount", "20000000"],
    ["rate", "5"], ["rate", "20"],
    ["years", "1"], ["years", "30"],
  ] as const) {
    await enter(user, field, value);
    expect(messageOf(field), `${field} ${value}`).toBe("");
    expect(slider(field).value).toBe(value);
  }
});
