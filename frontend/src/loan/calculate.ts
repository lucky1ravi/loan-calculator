/** The loan amount that a monthly instalment pays for, unrounded. */
export function affordableAmount({ instalment, rate, years }: Record<"instalment" | "rate" | "years", number>) {
  const monthlyRate = rate / 1200;
  return (instalment * (1 - (1 + monthlyRate) ** -(years * 12))) / monthlyRate;
}

/** The results of a loan and its years, unrounded. Round them only where they are shown. */
export function calculateLoan({ amount, rate, years }: Record<"amount" | "rate" | "years", number>) {
  const monthlyRate = rate / 1200;
  const months = years * 12;
  const growth = (1 + monthlyRate) ** months;
  const instalment = (amount * monthlyRate * growth) / (growth - 1);
  const totalPayment = instalment * months;

  let balance = amount;
  const rows = Array.from({ length: years }, (_, index) => {
    let principal = 0;
    let interest = 0;
    for (let month = 0; month < 12; month++) {
      const charge = balance * monthlyRate;
      interest += charge;
      principal += instalment - charge;
      balance -= instalment - charge;
    }
    const year = index + 1;
    // The loan is paid off, so what rounding errors leave over is not a balance.
    return { year, principal, interest, balance: year === years ? 0 : balance };
  });

  return { instalment, totalInterest: totalPayment - amount, totalPayment, rows };
}
