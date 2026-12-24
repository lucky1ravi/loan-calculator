export type Field = "amount" | "instalment" | "rate" | "years";
export type Limit = { min: number; max: number; step: number };
export type Calculator<F extends Field> = {
  name: string;
  /** The fields of the calculator, in the order of the screen, with the values it opens with. */
  opening: Record<F, number>;
  limits: Record<F, Limit>;
};

const RATE: Limit = { min: 5, max: 20, step: 0.05 };
const YEARS: Limit = { min: 1, max: 30, step: 1 };

const home: Calculator<"amount" | "rate" | "years"> = {
  name: "Home loan",
  opening: { amount: 2500000, rate: 8.5, years: 20 },
  limits: { amount: { min: 100000, max: 20000000, step: 10000 }, rate: RATE, years: YEARS },
};

const afford: Calculator<"instalment" | "rate" | "years"> = {
  name: "Affordability",
  opening: { instalment: 25000, rate: 8.5, years: 20 },
  limits: { instalment: { min: 1000, max: 500000, step: 500 }, rate: RATE, years: YEARS },
};

export const CALCULATORS = { home, afford };
