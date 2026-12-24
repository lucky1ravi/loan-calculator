import { expect, test } from "vitest";
import { enter, openApp, tableRows } from "../helpers";

test("req_4_a_the_largest_loan_has_30_rows_and_ends_at_0", async () => {
  const { user } = await openApp();
  await enter(user, "amount", "20000000");
  await enter(user, "rate", "20");
  await enter(user, "years", "30");
  const rows = tableRows();
  expect(rows).toHaveLength(30);
  expect(rows[0]).toEqual(["Year 1", "11,458", "39,98,987", "1,99,88,542"]);
  expect(rows[29]).toEqual(["Year 30", "36,07,767", "4,02,678", "0"]);
});
