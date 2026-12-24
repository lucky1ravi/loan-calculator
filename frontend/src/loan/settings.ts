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

const car: typeof home = {
  name: "Car loan",
  opening: { amount: 800000, rate: 9.5, years: 5 },
  limits: { amount: { min: 100000, max: 5000000, step: 10000 }, rate: RATE, years: { min: 1, max: 7, step: 1 } },
};

const personal: typeof home = {
  name: "Personal loan",
  opening: { amount: 500000, rate: 14, years: 3 },
  limits: {
    amount: { min: 50000, max: 4000000, step: 5000 },
    rate: { min: 8, max: 30, step: 0.05 },
    years: { min: 1, max: 5, step: 1 },
  },
};

const afford: Calculator<"instalment" | "rate" | "years"> = {
  name: "Affordability",
  opening: { instalment: 25000, rate: 8.5, years: 20 },
  limits: { instalment: { min: 1000, max: 500000, step: 500 }, rate: RATE, years: YEARS },
};

export const CALCULATORS = { home, car, personal, afford };
