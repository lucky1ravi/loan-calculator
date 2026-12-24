import { expect, test } from "vitest";
import { openApp, pageText, show } from "./helpers";

import page from "../../index.html?raw";

test("req_11_a_the_page_is_titled_loan_calculator", () => {
  expect(new DOMParser().parseFromString(page, "text/html").title).toBe("Loan Calculator");
});

test("req_11_a_every_calculator_carries_the_name", async () => {
  const { user } = await openApp();
  for (const calculator of ["car", "personal", "afford", "home"] as const) {
    await show(user, calculator);
    expect(pageText(), calculator).toContain("Loan Calculator");
    expect(document.title === "" || document.title === "Loan Calculator", "the title").toBe(true);
  }
});
