import { ErrorBoundary } from "./ErrorBoundary";
import { LoanCalculator } from "./features/calculator/LoanCalculator";
import { CALCULATORS } from "./loan/settings";

const WRAP = "mx-auto max-w-[1040px] px-4 max-[480px]:px-2.5";

export function App() {
  return (
    <ErrorBoundary>
      <header className="bg-brand text-white">
        <div className={WRAP}>
          <h1 className="py-3.5 text-xl font-bold">Loan Calculator</h1>
        </div>
      </header>
      <main className={WRAP}>
        <LoanCalculator calculator={CALCULATORS.home} />
        <p className="pt-5 pb-8 text-sm text-soft">
          Nothing you enter is kept. When you reload the page, the opening values come back.
        </p>
      </main>
    </ErrorBoundary>
  );
}
