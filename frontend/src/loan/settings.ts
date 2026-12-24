export type Field = "amount" | "rate" | "years";
export type Limit = { min: number; max: number; step: number };
export type Calculator = {
  name: string;
  opening: Record<Field, number>;
  limits: Record<Field, Limit>;
};

export const CALCULATORS = {
  home: {
    name: "Home loan",
    opening: { amount: 2500000, rate: 8.5, years: 20 },
    limits: {
      amount: { min: 100000, max: 20000000, step: 10000 },
      rate: { min: 5, max: 20, step: 0.05 },
      years: { min: 1, max: 30, step: 1 },
    },
  },
} satisfies Record<string, Calculator>;
