import { useState, type MouseEvent } from "react";
import { loanPdf } from "../../export/pdf";
import type { LoanReport } from "../../export/report";
import { saveFile } from "../../export/save";

type Props = {
  /** The loan on the screen, or null while an entry is wrong. */
  report: LoanReport | null;
  /** The texts of the entry fields. A refusal is shown until one of them changes. */
  entries: object;
};

export function Downloads({ report, entries }: Props) {
  const [refused, setRefused] = useState<object | null>(null);

  function downloadPdf(event: MouseEvent<HTMLButtonElement>) {
    if (!report) {
      setRefused(entries);
      const calculator = event.currentTarget.closest("[data-calculator]");
      calculator?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }
    saveFile(loanPdf(report), `${report.name.toLowerCase().replace(" ", "-")}.pdf`);
  }

  return (
    <>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={downloadPdf}
          className="min-h-[42px] cursor-pointer rounded-lg border border-brand bg-brand px-[18px] font-semibold text-white"
        >
          Download PDF
        </button>
      </div>
      {refused === entries && (
        <p role="status" className="mt-1.5 font-semibold text-danger">
          No PDF file was made. Correct the entry marked in red first.
        </p>
      )}
    </>
  );
}
