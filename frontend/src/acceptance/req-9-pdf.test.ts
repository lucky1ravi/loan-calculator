import { expect, test } from "vitest";
import { pdfText } from "./files";
import { catchDownloads, download, enter, openApp, show, tryDownload } from "./helpers";

/** The text of the PDF without spaces and "₹", so that only the words and figures count. */
const plain = async (blob: Blob) => (await pdfText(blob)).replace(/[\s₹]/g, "");

test("req_9_a_the_car_loan_pdf_shows_what_the_screen_shows", async () => {
  const downloads = catchDownloads();
  try {
    const { user } = await openApp();
    await show(user, "car");
    const text = await plain(await download(user, downloads, "PDF"));
    expect(text).toMatch(/carloan/i);
    expect(text).toContain("8,00,000");
    expect(text).toMatch(/9\.50?%/);
    expect(text).toMatch(/lengthinyears:?5|5years/i);
    for (const figure of ["16,801", "2,08,089", "10,08,089"]) expect(text).toContain(figure);
    for (const row of [
      "Year11,31,23470,3836,68,766",
      "Year21,44,25957,3595,24,506",
      "Year51,91,61510,0030",
    ]) expect(text).toContain(row);
  } finally {
    downloads.restore();
  }
});

test("req_9_b_no_pdf_while_an_entry_is_out_of_range", async () => {
  const downloads = catchDownloads();
  try {
    const { user } = await openApp();
    await download(user, downloads, "PDF");
    await enter(user, "rate", "25");
    await tryDownload(user, "PDF");
    expect(downloads.files).toHaveLength(1);
  } finally {
    downloads.restore();
  }
});

test("req_9_c_two_downloads_show_the_same_figures", async () => {
  const downloads = catchDownloads();
  try {
    const { user } = await openApp();
    const first = await plain(await download(user, downloads, "PDF"));
    const second = await plain(await download(user, downloads, "PDF"));
    expect(first).toContain("52,06,939");
    expect(second).toBe(first);
  } finally {
    downloads.restore();
  }
});
