import { render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import { App } from "../../App";

afterEach(() => window.history.replaceState(null, "", "/"));

test.each([
  ["#afford", "The loan an instalment pays for"],
  ["#home", "Home loan"],
  ["#nothing", "Home loan"],
  ["", "Home loan"],
])("the address %j opens %s", (hash, heading) => {
  window.history.replaceState(null, "", `/${hash}`);
  render(<App />);
  expect(screen.getByRole("heading", { level: 2 }).textContent).toBe(heading);
});
