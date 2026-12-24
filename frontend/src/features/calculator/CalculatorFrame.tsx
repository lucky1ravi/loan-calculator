import type { ReactNode } from "react";
import { ESTIMATE } from "../../export/report";

const CARD = "min-w-0 rounded-lg border border-line bg-white p-[18px] max-[480px]:p-3";

type Props = {
  heading: string;
  inputs: ReactNode;
  /** The results, or null while an entry is wrong. */
  results: ReactNode;
  /** What stands under the results, also while an entry is wrong. */
  actions?: ReactNode;
  /** What stands under the entries and results, across the page. */
  children?: ReactNode;
};

/** The layout that all calculators share. */
export function CalculatorFrame({ heading, inputs, results, actions, children }: Props) {
  return (
    <>
      <h2 className="mt-5 mb-3 text-[22px] font-bold">{heading}</h2>
      <div className="grid items-start gap-4 min-[761px]:grid-cols-2">
        <section className={`${CARD} space-y-[18px]`}>{inputs}</section>
        <section className={CARD}>
          <div aria-live="polite">
            {results ?? <p>No results show while an entry is wrong. Correct the field marked in red.</p>}
          </div>
          {actions}
        </section>
      </div>
      {children}
    </>
  );
}

/** The one big figure of a calculator. */
export function MainResult({ name, figure }: { name: string; figure: string }) {
  return (
    <div className="mb-3 rounded-lg bg-tint px-4 py-3.5">
      <span className="block text-soft">{name}</span>
      <strong className="text-[32px] leading-tight wrap-anywhere text-brand">{figure}</strong>
    </div>
  );
}

export function Estimate() {
  return (
    <p className="mt-4 border-l-4 border-brand py-1 pl-2.5 font-semibold">
      {ESTIMATE}
    </p>
  );
}
