import { affordableAmount } from "../../loan/calculate";
import { rupees } from "../../loan/format";
import type { Calculator } from "../../loan/settings";
import { CalculatorFrame, Estimate, MainResult } from "./CalculatorFrame";
import { useEntries } from "./useEntries";

/** The loan that a monthly instalment pays for. It may be more than a home loan's limit. */
export function AffordCalculator({ calculator }: { calculator: Calculator<"instalment" | "rate" | "years"> }) {
  const { values, inputs } = useEntries(calculator);

  return (
    <CalculatorFrame
      heading="The loan an instalment pays for"
      inputs={inputs}
      results={
        values && (
          <>
            <MainResult name="Loan amount this pays for" figure={rupees(affordableAmount(values))} />
            <Estimate />
          </>
        )
      }
    />
  );
}
