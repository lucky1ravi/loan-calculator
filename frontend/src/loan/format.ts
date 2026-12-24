/** Whole number with Indian digit grouping, such as 25,00,000. */
export const grouped = (value: number) => Math.round(value).toLocaleString("en-IN");

export const rupees = (value: number) => `₹${grouped(value)}`;
