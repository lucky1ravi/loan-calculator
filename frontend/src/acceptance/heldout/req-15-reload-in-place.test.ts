import { expect, test } from "vitest";
import { box, enter, entry, openApp, show } from "../helpers";
import { render } from "@testing-library/react";

import { createElement } from "react";
import { vi } from "vitest";

test("req_15_a_a_reload_on_the_car_loan_keeps_no_entry", async () => {
  const first = await openApp();
  await show(first.user, "car");
  await enter(first.user, "amount", "900000");
  await enter(first.user, "years", "7");
  first.view.unmount();
  // A reload: the address stays as it is, and the code starts again.
  vi.resetModules();
  const { App } = await import("../../App");
  render(createElement(App));
  await show(first.user, "car");
  expect(entry("amount")).toBe("800000");
  expect(box("years").value).toBe("5");
});
