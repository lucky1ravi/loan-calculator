import { expect, test } from "vitest";
import { excelRows, type Cell } from "./files";
import { catchDownloads, download, enter, openApp, tryDownload } from "./helpers";

/** The row that has this name in one of its cells. */
function named(rows: Cell[][], name: RegExp) {
  const row = rows.find((cells) => cells.some((cell) => typeof cell === "string" && name.test(cell)));
  return (row ?? []).filter((cell): cell is number => typeof cell === "number");
}

/** A yearly row, with its amounts in whole rupees. */
function year(rows: Cell[][], n: number) {
  const row = rows.find((cells) => cells[0] === `Year ${n}`) ?? [];
  return row.slice(1).map((cell) => (typeof cell === "number" ? Math.round(cell) : cell));
}

test("req_10_a_the_home_loan_excel_shows_what_the_screen_shows_as_numbers", async () => {
  const downloads = catchDownloads();
  try {
    const { user } = await openApp();
    const rows = await excelRows(await download(user, downloads, "Excel"));
    expect(named(rows, /loan amount/i)).toEqual([2500000]);
    // 8.5 as a number, or 0.085 shown as a percentage.
    expect([8.5, 0.085]).toContain(named(rows, /yearly rate/i)[0]);
    expect(named(rows, /length in years/i)).toEqual([20]);
    expect(named(rows, /monthly instalment/i).map(Math.round)).toEqual([21696]);
    expect(named(rows, /total interest/i).map(Math.round)).toEqual([2706939]);
    expect(named(rows, /total payment/i).map(Math.round)).toEqual([5206939]);
    expect(year(rows, 1)).toEqual([49756, 210591, 2450244]);
    expect(year(rows, 20)).toEqual([248746, 11601, 0]);
    expect(rows.filter((cells) => /^Year \d+$/.test(String(cells[0])))).toHaveLength(20);
  } finally {
    downloads.restore();
  }
});

test("req_10_b_no_excel_file_while_an_entry_is_empty", async () => {
  const downloads = catchDownloads();
  try {
    const { user } = await openApp();
    await download(user, downloads, "Excel");
    await enter(user, "amount", "");
    await tryDownload(user, "Excel");
    expect(downloads.files).toHaveLength(1);
  } finally {
    downloads.restore();
  }
});
