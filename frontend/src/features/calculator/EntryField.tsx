import { useId } from "react";
import { entryMessage, isMoney, readEntry } from "../../loan/check";
import { grouped, rupees } from "../../loan/format";
import type { Field, Limit } from "../../loan/settings";

const LABELS: Record<Field, string> = {
  amount: "Loan amount",
  instalment: "Monthly instalment",
  rate: "Yearly rate",
  years: "Length in years",
};

/** How the limits are written under the slider. */
const END: Record<Field, (value: number) => string> = {
  amount: rupees,
  instalment: rupees,
  rate: (value) => `${value}%`,
  years: (value) => `${value} ${value === 1 ? "year" : "years"}`,
};

const UNIT = "flex items-center self-stretch bg-tint px-3 text-soft";

type Props = {
  field: Field;
  limit: Limit;
  /** The text in the box. */
  text: string;
  /** The last right value, where the slider stays while the text is wrong. */
  last: number;
  onChange: (text: string) => void;
};

export function EntryField({ field, limit, text, last, onChange }: Props) {
  // Every calculator has a rate and a length, so an id can't come from the field's name alone.
  const id = useId();
  const errorId = `${id}-error`;
  const money = isMoney(field);
  const value = readEntry(field, text, limit);
  const wrong = value === null;

  function groupAmount() {
    if (money && value !== null) {
      onChange(grouped(value));
    }
  }

  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-semibold">
        {LABELS[field]}
      </label>
      <div
        className={`flex items-center overflow-hidden rounded-lg border bg-white focus-within:outline-3 focus-within:outline-focus ${wrong ? "border-2 border-danger" : "border-field"}`}
      >
        {money && <span className={UNIT}>₹</span>}
        <input
          id={id}
          type="text"
          inputMode={field === "rate" ? "decimal" : "numeric"}
          autoComplete="off"
          aria-invalid={wrong}
          aria-describedby={wrong ? errorId : undefined}
          value={text}
          onChange={(event) => onChange(event.target.value)}
          onBlur={groupAmount}
          className="h-[42px] w-full min-w-0 flex-1 px-3 text-lg font-semibold focus-visible:outline-hidden"
        />
        {field === "rate" && <span className={UNIT}>%</span>}
        {field === "years" && <span className={UNIT}>years</span>}
      </div>
      {wrong && (
        <p id={errorId} role="alert" className="mt-1.5 font-semibold text-danger">
          {entryMessage(field, limit)}
        </p>
      )}
      <input
        type="range"
        aria-label={`${LABELS[field]} slider`}
        autoComplete="off"
        {...limit}
        value={last}
        onChange={(event) => {
          const slid = event.target.value;
          onChange(money ? grouped(Number(slid)) : slid);
        }}
        className="mt-0.5 h-10 w-full accent-brand"
      />
      <div className="-mt-1.5 flex justify-between text-sm text-soft">
        <span>{END[field](limit.min)}</span>
        <span>{END[field](limit.max)}</span>
      </div>
    </div>
  );
}
