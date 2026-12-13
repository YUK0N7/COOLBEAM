// Fixed locale so server and browser render identical numbers.
const fmt = (value: number, digits: number) =>
  value.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });

export const formatInt = (value: number) => fmt(Math.round(value), 0);
export const formatHei = (value: number) => fmt(value, 1);
export const formatTonnes = (kg: number) => fmt(kg / 1000, 1);
export const formatKg = (kg: number) => fmt(Math.round(kg), 0);
export const formatPct = (value: number) => fmt(value, 1);
export const signed = (value: number, digits = 1) =>
  `${value > 0 ? "+" : value < 0 ? "−" : ""}${fmt(Math.abs(value), digits)}`;
export const signedTonnes = (kg: number) => signed(kg / 1000, 1);
export const signedKg = (kg: number) => signed(Math.round(kg), 0);
