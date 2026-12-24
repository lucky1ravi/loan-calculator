import { useSyncExternalStore } from "react";
import { ErrorBoundary } from "./ErrorBoundary";
import { AffordCalculator } from "./features/calculator/AffordCalculator";
import { LoanCalculator } from "./features/calculator/LoanCalculator";
import { CALCULATORS } from "./loan/settings";

const WRAP = "mx-auto max-w-[1040px] px-4 max-[480px]:px-2.5";
const LINK = [
  "flex min-h-11 items-center rounded-t-lg px-4 focus-visible:-outline-offset-4 focus-visible:outline-white",
  "max-[480px]:flex-[1_1_40%] max-[480px]:justify-center max-[480px]:rounded-lg max-[480px]:px-1.5",
].join(" ");

const NAMES = Object.keys(CALCULATORS) as (keyof typeof CALCULATORS)[];

function onAddressChange(changed: () => void) {
  window.addEventListener("hashchange", changed);
  return () => window.removeEventListener("hashchange", changed);
}

/** The calculator that the address names, such as #afford. Any other address is the home loan. */
function useCurrentCalculator() {
  const hash = useSyncExternalStore(onAddressChange, () => window.location.hash);
  return NAMES.find((name) => hash === `#${name}`) ?? "home";
}

export function App() {
  const current = useCurrentCalculator();

  return (
    <ErrorBoundary>
      <header className="bg-brand text-white">
        <div className={WRAP}>
          <h1 className="pt-3.5 pb-2 text-xl font-bold">Loan Calculator</h1>
          <nav aria-label="Calculators" className="flex flex-wrap gap-1 max-[480px]:pb-2">
            {NAMES.map((name) => (
              <a
                key={name}
                href={`#${name}`}
                aria-current={name === current ? "page" : undefined}
                className={`${LINK} ${name === current ? "bg-page font-bold text-brand" : "hover:bg-brand-hover"}`}
              >
                {CALCULATORS[name].name}
              </a>
            ))}
          </nav>
        </div>
      </header>
      <main className={WRAP}>
        {/* All calculators stay on the page, so that each keeps its entries while another shows. */}
        {NAMES.map((name) => (
          <div key={name} hidden={name !== current}>
            {name === "afford" ? (
              <AffordCalculator calculator={CALCULATORS[name]} />
            ) : (
              <LoanCalculator calculator={CALCULATORS[name]} />
            )}
          </div>
        ))}
        <p className="pt-5 pb-8 text-sm text-soft">
          Nothing you enter is kept. When you reload the page, the opening values come back.
        </p>
      </main>
    </ErrorBoundary>
  );
}
