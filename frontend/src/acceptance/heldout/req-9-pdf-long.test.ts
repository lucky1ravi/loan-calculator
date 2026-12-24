import { expect, test } from "vitest";
import { pdfText } from "../files";
import { catchDownloads, download, enter, openApp } from "../helpers";

/** The text of the PDF without spaces and "₹", so that only the words and figures count. */
const plain = async (blob: Blob) => (await pdfText(blob)).replace(/[\s₹]/g, "");

test("req_9_a_the_pdf_of_a_changed_30_year_home_loan_has_all_its_rows", async () => {
  const downloads = catchDownloads();
  try {
    const { user } = await openApp();
    await enter(user, "amount", "20000000");
    await enter(user, "rate", "20");
    await enter(user, "years", "30");
    const text = await plain(await download(user, downloads, "PDF"));
    expect(text).toMatch(/homeloan/i);
    for (const figure of ["2,00,00,000", "3,34,204", "10,03,13,345", "12,03,13,345"]) expect(text).toContain(figure);
    expect(text).toContain("Year111,45839,98,9871,99,88,542");
    for (let year = 2; year <= 29; year++) expect(text).toContain(`Year${year}`);
    expect(text).toContain("Year3036,07,7674,02,6780");
  } finally {
    downloads.restore();
  }
});
