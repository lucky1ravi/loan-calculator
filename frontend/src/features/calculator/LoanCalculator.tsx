import { calculateLoan } from "../../loan/calculate";
import { rupees } from "../../loan/format";
import type { Calculator } from "../../loan/settings";
import { CalculatorFrame, Estimate, MainResult } from "./CalculatorFrame";
import { Downloads } from "./Downloads";
import { PieChart } from "./PieChart";
import { useEntries } from "./useEntries";
import { YearTable } from "./YearTable";

const ROW = "flex flex-wrap justify-between gap-x-3 border-b border-line py-[7px]";

export function LoanCalculator({ calculator }: { calculator: Calculator<"amount" | "rate" | "years"> }) {
  const { values, inputs, texts } = useEntries(calculator);
  const results = values && { name: calculator.name, ...values, ...calculateLoan(values) };

  return (
    <div data-calculator>
      <CalculatorFrame
        heading={calculator.name}
        inputs={inputs}
        results={
          results && (
            <>
              <MainResult name="Monthly instalment" figure={rupees(results.instalment)} />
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
              <Estimate />
            </>
          )
        }
        actions={<Downloads report={results} entries={texts} />}
      >
        {results && <YearTable rows={results.rows} />}
      </CalculatorFrame>
    </div>
  );
}
