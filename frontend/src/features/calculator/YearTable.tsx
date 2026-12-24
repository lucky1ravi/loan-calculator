import { YEAR_HEADINGS } from "../../export/report";
import type { calculateLoan } from "../../loan/calculate";
import { rupees } from "../../loan/format";

const CELL = "border-b px-2 py-[7px] text-right first:text-left max-[480px]:px-[3px]";
const HEAD = `${CELL} border-b-2 border-brand align-bottom text-soft`;
const DATA = `${CELL} border-line whitespace-nowrap`;

export function YearTable({ rows }: { rows: ReturnType<typeof calculateLoan>["rows"] }) {
  return (
    <section className="mt-4 rounded-lg border border-line bg-white p-[18px] max-[480px]:px-1.5 max-[480px]:py-3">
      <h3 className="mb-2.5 text-[17px] font-bold">Year by year</h3>
      {/* A table too wide for the screen scrolls here, so that the page doesn't. */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm tabular-nums">
          <thead>
            <tr>
              {YEAR_HEADINGS.map((heading) => (
                <th key={heading} scope="col" className={HEAD}>
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.year}>
                <td className={DATA}>Year {row.year}</td>
                <td className={DATA}>{rupees(row.principal)}</td>
                <td className={DATA}>{rupees(row.interest)}</td>
                <td className={DATA}>{rupees(row.balance)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
