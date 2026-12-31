/** A value object for a `jsonb` column. The driver would send an array as a PostgreSQL array. */
export function toJsonb(value: object | null): string | null {
  return value === null ? null : JSON.stringify(value);
}
