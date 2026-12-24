import { useState, type MouseEvent } from "react";
import { loanExcel } from "../../export/excel";
import { loanPdf } from "../../export/pdf";
import type { LoanReport } from "../../export/report";
import { saveFile } from "../../export/save";

const BUTTON = "min-h-[42px] cursor-pointer rounded-lg border border-brand px-[18px] font-semibold";

const FILES = {
  PDF: { write: loanPdf, ending: "pdf", look: "bg-brand text-white" },
  Excel: { write: loanExcel, ending: "xlsx", look: "bg-white text-brand" },
};
type Kind = keyof typeof FILES;
const KINDS = Object.keys(FILES) as Kind[];

type Props = {
  /** The loan on the screen, or null while an entry is wrong. */
  report: LoanReport | null;
  /** The texts of the entry fields. A refusal is shown until one of them changes. */
  entries: object;
};

export function Downloads({ report, entries }: Props) {
  const [refused, setRefused] = useState<{ kind: Kind; entries: object } | null>(null);

  function download(kind: Kind, event: MouseEvent<HTMLButtonElement>) {
    if (!report) {
      setRefused({ kind, entries });
      const calculator = event.currentTarget.closest("[data-calculator]");
      calculator?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }
    const { write, ending } = FILES[kind];
    saveFile(write(report), `${report.name.toLowerCase().replace(" ", "-")}.${ending}`);
  }

  return (
    <>
      <div className="mt-4 flex flex-wrap gap-2">
        {KINDS.map((kind) => (
          <button
            key={kind}
            type="button"
            onClick={(event) => download(kind, event)}
            className={`${BUTTON} ${FILES[kind].look}`}
          >
            Download {kind}
          </button>
        ))}
      </div>
      {refused?.entries === entries && (
        <p role="status" className="mt-1.5 font-semibold text-danger">
          No {refused.kind} file was made. Correct the entry marked in red first.
        </p>
      )}
    </>
  );
}
