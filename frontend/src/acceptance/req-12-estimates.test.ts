import { expect, test } from "vitest";
import { excelRows, pdfText } from "./files";
import { catchDownloads, download, openApp, pageText, show } from "./helpers";

const statement = /estimates?[^.]{0,40}not a loan offer/i;

test("req_12_a_all_four_calculators_say_results_are_estimates", async () => {
  const { user } = await openApp();
  expect(pageText()).toMatch(statement);
  for (const calculator of ["car", "personal", "afford"] as const) {
    await show(user, calculator);
    expect(pageText(), calculator).toMatch(statement);
  }
});

test("req_12_b_the_pdf_and_the_excel_file_say_it_too", async () => {
  const downloads = catchDownloads();
  try {
    const { user } = await openApp();
    const pdf = await pdfText(await download(user, downloads, "PDF"));
    expect(pdf.replace(/\s/g, "")).toMatch(/estimates?.{0,40}notaloanoffer/i);
    const rows = await excelRows(await download(user, downloads, "Excel"));
    expect(rows.flat().join(" ")).toMatch(statement);
  } finally {
    downloads.restore();
  }
});
