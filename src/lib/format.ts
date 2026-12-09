/**
 * "1 review", "2 reviews", "1 verified ustad", "0 verified ustads".
 * Pass `plural` for irregular words; otherwise an "s" is appended.
 */
/** Pakistani rupees, always as "PKR 1,500" (thousands grouped, no decimals). */
export function formatPkr(amount: number): string {
  return `PKR ${Math.round(amount).toLocaleString("en-US")}`;
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}
