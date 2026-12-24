import { expect, test } from "vitest";
import { expectResults, openApp, show } from "./helpers";
import { screen } from "@testing-library/react";

const account = /sign.?(in|up)|log.?(in|out)|register|account|password|admin/i;
const controls = () => [...screen.queryAllByRole("link"), ...screen.queryAllByRole("button")];

test("req_14_a_the_home_loan_shows_at_once_with_no_sign_in", async () => {
  await openApp();
  expectResults("₹21,696", "₹27,06,939", "₹52,06,939");
  expect(document.querySelector('input[type="password"]')).toBeNull();
});

test("req_14_b_no_calculator_has_an_account_password_or_admin_page", async () => {
  const { user } = await openApp();
  for (const calculator of ["car", "personal", "afford", "home"] as const) {
    await show(user, calculator);
    expect(document.querySelector('input[type="password"]')).toBeNull();
    for (const control of controls()) {
      expect(`${control.textContent} ${control.getAttribute("aria-label") ?? ""}`).not.toMatch(account);
    }
  }
});
