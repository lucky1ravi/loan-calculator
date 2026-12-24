import { expect, test } from "vitest";
import { bytesOf, pdfText } from "../acceptance/files";
import { calculateLoan } from "../loan/calculate";
import { loanPdf } from "./pdf";

const entries = { amount: 20000000, rate: 20, years: 30 };
const largest = () => loanPdf({ name: "Home loan", ...entries, ...calculateLoan(entries) });
const read = async (blob: Blob) => new TextDecoder().decode(await bytesOf(blob));

test("the largest and longest loan is on one page, with nothing below its foot", async () => {
  const raw = await read(largest());
  expect(raw.match(/\/Type \/Page\b/g)).toHaveLength(1);
  const heights = [...raw.matchAll(/BT [\d.]+ (-?[\d.]+) Td/g)].map((found) => Number(found[1]));
  expect(Math.min(...heights)).toBeGreaterThan(40);
  expect(await pdfText(largest())).toContain("Year 30");
});

test("the table of contents points at each object, and there is no date", async () => {
  const raw = await read(largest());
  const table = Number(/startxref\n(\d+)/.exec(raw)?.[1]);
  expect(raw.slice(table, table + 4)).toBe("xref");
  const offsets = [...raw.matchAll(/(\d{10}) 00000 n /g)].map((found) => Number(found[1]));
  expect(offsets).toHaveLength(9);
  offsets.forEach((offset, index) => expect(raw.slice(offset)).toMatch(new RegExp(`^${index + 1} 0 obj`)));
  expect(raw).not.toMatch(/CreationDate|ModDate/);
});

test("the rupee sign can be read back as its character", async () => {
  expect(await pdfText(largest())).toMatch(/₹ ?2,00,00,000/);
});
