import { useState } from "react";
import { calculateLoan } from "../../loan/calculate";
import { readEntry } from "../../loan/check";
import { grouped, rupees } from "../../loan/format";
import type { Calculator, Field } from "../../loan/settings";
import { EntryField } from "./EntryField";
import { PieChart } from "./PieChart";
import { YearTable } from "./YearTable";

const CARD = "min-w-0 rounded-lg border border-line bg-white p-[18px] max-[480px]:p-3";
const ROW = "flex flex-wrap justify-between gap-x-3 border-b border-line py-[7px]";

export function LoanCalculator({ calculator }: { calculator: Calculator }) {
  const { name, opening, limits } = calculator;
  // Entries live only here, in memory. A reload starts again from the opening values.
  const [texts, setTexts] = useState<Record<Field, string>>(() => ({
    amount: grouped(opening.amount),
    rate: String(opening.rate),
    years: String(opening.years),
  }));
  const [last, setLast] = useState(opening);

  function change(field: Field, text: string) {
    setTexts((before) => ({ ...before, [field]: text }));
    const value = readEntry(field, text, limits[field]);
    if (value !== null) {
      setLast((before) => ({ ...before, [field]: value }));
    }
  }

  const amount = readEntry("amount", texts.amount, limits.amount);
  const rate = readEntry("rate", texts.rate, limits.rate);
  const years = readEntry("years", texts.years, limits.years);
  const results =
    amount !== null && rate !== null && years !== null
      ? { amount, ...calculateLoan({ amount, rate, years }) }
      : null;

  return (
    <>
      <h2 className="mt-5 mb-3 text-[22px] font-bold">{name}</h2>
      <div className="grid items-start gap-4 min-[761px]:grid-cols-2">
        <section className={`${CARD} space-y-[18px]`}>
          {(["amount", "rate", "years"] as const).map((field) => (
            <EntryField
              key={field}
              field={field}
              limit={limits[field]}
              text={texts[field]}
              last={last[field]}
              onChange={(text) => change(field, text)}
            />
          ))}
        </section>
        <section className={CARD} aria-live="polite">
          {results && (
            <>
              <div className="mb-3 rounded-lg bg-tint px-4 py-3.5">
                <span className="block text-soft">Monthly instalment</span>
                <strong className="text-[32px] leading-tight wrap-anywhere text-brand">
                  {rupees(results.instalment)}
                </strong>
              </div>
              <dl>
                <div className={ROW}>
                  <dt className="text-soft">Total interest</dt>
                  <dd className="font-bold">{rupees(results.totalInterest)}</dd>
                </div>
                <div className={ROW}>
                  <dt className="text-soft">Total payment</dt>
                  <dd className="font-bold">{rupees(results.totalPayment)}</dd>
                </div>
              </dl>
              <PieChart principal={results.amount} interest={results.totalInterest} />
              <p className="mt-4 border-l-4 border-brand py-1 pl-2.5 font-semibold">
                These results are estimates, not a loan offer.
              </p>
            </>
          )}
        </section>
      </div>
      {results && <YearTable rows={results.rows} />}
    </>
  );
}
