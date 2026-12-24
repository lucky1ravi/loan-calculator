import { useState } from "react";
import { isMoney, readEntry } from "../../loan/check";
import { grouped } from "../../loan/format";
import type { Calculator, Field } from "../../loan/settings";
import { EntryField } from "./EntryField";

/**
 * The entries of one calculator. `values` holds their numbers, or null while any of them is
 * wrong, `inputs` their fields and `texts` what stands in them.
 */
export function useEntries<F extends Field>({ opening, limits }: Calculator<F>) {
  const fields = Object.keys(opening) as F[];
  // Entries live only here, in memory. A reload starts again from the opening values.
  const [texts, setTexts] = useState(
    () =>
      Object.fromEntries(
        fields.map((field) => [field, isMoney(field) ? grouped(opening[field]) : String(opening[field])]),
      ) as Record<F, string>,
  );
  const [last, setLast] = useState(opening);

  function change(field: F, text: string) {
    setTexts((before) => ({ ...before, [field]: text }));
    const value = readEntry(field, text, limits[field]);
    if (value !== null) {
      setLast((before) => ({ ...before, [field]: value }));
    }
  }

  const read = fields.map((field) => [field, readEntry(field, texts[field], limits[field])] as const);
  const values = read.every(([, value]) => value !== null)
    ? (Object.fromEntries(read) as Record<F, number>)
    : null;

  const inputs = fields.map((field) => (
    <EntryField
      key={field}
      field={field}
      limit={limits[field]}
      text={texts[field]}
      last={last[field]}
      onChange={(text) => change(field, text)}
    />
  ));

  return { values, inputs, texts };
}
