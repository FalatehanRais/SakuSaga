export interface DateRange {
  from: string;
  to: string;
}

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** Local-time YYYY-MM-DD, safe for date inputs and Postgres `date`. */
export function toDateInput(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function isDateInput(value: string): boolean {
  if (!DATE_PATTERN.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00`);
  return !Number.isNaN(parsed.getTime()) && toDateInput(parsed) === value;
}

/** Validates a from/to pair; returns null when either side is missing. */
export function parseDateRange(
  from?: string | null,
  to?: string | null,
): DateRange | null {
  if (!from || !to) return null;
  if (!isDateInput(from) || !isDateInput(to) || from > to) return null;
  return { from, to };
}

export function monthRange(reference = new Date()): DateRange {
  return {
    from: toDateInput(new Date(reference.getFullYear(), reference.getMonth(), 1)),
    to: toDateInput(
      new Date(reference.getFullYear(), reference.getMonth() + 1, 0),
    ),
  };
}

export function lastMonthRange(reference = new Date()): DateRange {
  return {
    from: toDateInput(
      new Date(reference.getFullYear(), reference.getMonth() - 1, 1),
    ),
    to: toDateInput(new Date(reference.getFullYear(), reference.getMonth(), 0)),
  };
}

export function lastDaysRange(days: number, reference = new Date()): DateRange {
  const start = new Date(reference);
  start.setDate(start.getDate() - (Math.max(1, days) - 1));
  return { from: toDateInput(start), to: toDateInput(reference) };
}

export function yearRange(reference = new Date()): DateRange {
  return {
    from: toDateInput(new Date(reference.getFullYear(), 0, 1)),
    to: toDateInput(new Date(reference.getFullYear(), 11, 31)),
  };
}

export function isSameRange(
  a: DateRange | null,
  b: DateRange | null,
): boolean {
  if (!a || !b) return a === b;
  return a.from === b.from && a.to === b.to;
}
