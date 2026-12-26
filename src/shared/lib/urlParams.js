// Anyone can type anything into the address bar, so URL values are checked before use.

/** The value if it is one of `allowed`, otherwise the fallback. */
export const oneOf = (value, allowed, fallback) => (allowed.includes(value) ? value : fallback);

/** Whole number >= 1, otherwise 1. */
export const pageNumber = (value) => {
  const page = Number(value);
  return Number.isInteger(page) && page >= 1 ? page : 1;
};
