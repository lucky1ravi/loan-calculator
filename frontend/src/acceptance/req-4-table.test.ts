import { expect, test } from "vitest";
import { enter, openApp, tableRows } from "./helpers";

const years = (count: number) => Array.from({ length: count }, (_, i) => `Year ${i + 1}`);

test("req_4_a_20_years_give_20_rows_and_end_at_0", async () => {
  await openApp();
  const rows = tableRows();
  expect(rows.map((row) => row[0])).toEqual(years(20));
  expect(rows[19]?.[3]).toBe("0");
});

test("req_4_b_a_1_year_loan_gives_one_row", async () => {
  const { user } = await openApp();
  await enter(user, "amount", "100000");
  await enter(user, "years", "1");
  const rows = tableRows();
  expect(rows).toHaveLength(1);
  expect(rows[0]?.[1]).toBe("1,00,000");
  expect(rows[0]?.[3]).toBe("0");
});

test("req_4_c_year_1_of_the_opening_loan", async () => {
  await openApp();
  expect(tableRows()[0]).toEqual(["Year 1", "49,756", "2,10,591", "24,50,244"]);
});
