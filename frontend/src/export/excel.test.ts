import { expect, test } from "vitest";
import { bytesOf, excelRows } from "../acceptance/files";
import { calculateLoan } from "../loan/calculate";
import { crc32, loanExcel } from "./excel";

const entries = { amount: 20000000, rate: 20, years: 30 };
const largest = () => loanExcel({ name: "Home loan", ...entries, ...calculateLoan(entries) });

test("the check sum is the one that zip files use", () => {
  expect(crc32(new TextEncoder().encode("123456789"))).toBe(0xcbf43926);
});

test("each file in the zip is stored as it is, with its right check sum and no date of today", async () => {
  const data = await bytesOf(largest());
  const view = new DataView(data.buffer);
  let at = 0;
  let count = 0;
  while (view.getUint32(at, true) === 0x04034b50) {
    expect(view.getUint16(at + 8, true)).toBe(0); // not compressed
    expect(view.getUint32(at + 10, true)).toBe(0x00210000); // 1 January 1980, 00:00
    const size = view.getUint32(at + 18, true);
    const start = at + 30 + view.getUint16(at + 26, true);
    expect(view.getUint32(at + 14, true)).toBe(crc32(data.subarray(start, start + size)));
    at = start + size;
    count++;
  }
  expect(count).toBe(6);
});

test("every part is well-formed XML, and the largest loan has 30 years of whole rupees", async () => {
  const text = new TextDecoder().decode(await bytesOf(largest()));
  const documents = text.match(/<\?xml[\s\S]*?(?=PK|$)/g) ?? [];
  expect(documents).toHaveLength(6);
  for (const xml of documents) {
    const parsed = new DOMParser().parseFromString(xml, "application/xml");
    expect(parsed.getElementsByTagName("parsererror")).toHaveLength(0);
  }
  const rows = await excelRows(largest());
  expect(rows.filter((cells) => /^Year \d+$/.test(String(cells[0])))).toHaveLength(30);
  expect(rows.flat().filter((cell) => typeof cell === "number" && !Number.isInteger(cell))).toEqual([]);
});
