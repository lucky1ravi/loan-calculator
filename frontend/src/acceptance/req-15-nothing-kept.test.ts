import { expect, test } from "vitest";
import { box, enter, entry, openApp, show } from "./helpers";

test("req_15_a_a_reload_brings_back_the_opening_values", async () => {
  const first = await openApp();
  await enter(first.user, "amount", "3000000");
  await enter(first.user, "rate", "11");
  first.view.unmount();
  const { user } = await openApp();
  expect(entry("amount")).toBe("2500000");
  expect(box("rate").value).toBe("8.5");
  await show(user, "car");
  expect(entry("amount")).toBe("800000");
});

test("req_15_b_nothing_entered_is_stored_or_put_in_the_address", async () => {
  const { user } = await openApp();
  await enter(user, "amount", "3456789");
  await show(user, "afford");
  await enter(user, "instalment", "34567");
  const stored = JSON.stringify([{ ...localStorage }, { ...sessionStorage }, document.cookie]);
  expect(stored).not.toMatch(/34,?56,?789|34,?567/);
  expect(window.location.href).not.toMatch(/3456789|34567/);
  expect(document.cookie).toBe("");
});
