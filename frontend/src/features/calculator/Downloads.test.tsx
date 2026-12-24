import { screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { box, catchDownloads, enter, openApp, show, tryDownload } from "../../acceptance/helpers";

test("a refused download says so and puts the cursor in the wrong field until it is changed", async () => {
  const downloads = catchDownloads();
  try {
    const { user } = await openApp();
    await show(user, "car");
    await enter(user, "years", "8");
    await tryDownload(user, "PDF");

    expect(screen.getByRole("status").textContent).toMatch(/no pdf file was made/i);
    expect(document.activeElement).toBe(box("years"));
    expect(downloads.files).toHaveLength(0);

    await enter(user, "years", "5");
    expect(screen.queryByRole("status")).toBeNull();
    await enter(user, "years", "8");
    expect(screen.queryByRole("status")).toBeNull();
  } finally {
    downloads.restore();
  }
});
