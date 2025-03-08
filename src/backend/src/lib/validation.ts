const MAX_INTEGER = 2_147_483_647;

export const parseNonNegativeInteger = (value: unknown): number | null => {
  const number = typeof value === "number"
    ? value
    : typeof value === "string" && /^\d+$/.test(value)
      ? Number(value)
      : NaN;
  return Number.isInteger(number) && number >= 0 && number <= MAX_INTEGER ? number : null;
};
