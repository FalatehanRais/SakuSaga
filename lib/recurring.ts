import { toDateInput } from "@/lib/date-range";
import type { RecurrenceFrequency } from "@/lib/types/finance";

export const RECURRENCE_FREQUENCIES: RecurrenceFrequency[] = [
  "daily",
  "weekly",
  "monthly",
  "yearly",
];

/** Narrow a database string to a known frequency, defaulting to monthly. */
export function toRecurrenceFrequency(value: string): RecurrenceFrequency {
  return (
    RECURRENCE_FREQUENCIES.find((frequency) => frequency === value) ??
    "monthly"
  );
}

/**
 * Next due date after logging a recurring rule. Month/year steps clamp to the
 * last day of the target month so 31 Jan + 1 month lands on 28/29 Feb.
 */
export function nextRunDate(
  from: string,
  frequency: RecurrenceFrequency,
): string {
  const [year, month, day] = from.split("-").map(Number);

  if (frequency === "daily") {
    return toDateInput(new Date(year, month - 1, day + 1));
  }

  if (frequency === "weekly") {
    return toDateInput(new Date(year, month - 1, day + 7));
  }

  const step = frequency === "yearly" ? 12 : 1;
  const targetYear = year + Math.floor((month - 1 + step) / 12);
  const targetMonth = (month - 1 + step) % 12;
  const lastDay = new Date(targetYear, targetMonth + 1, 0).getDate();

  return toDateInput(
    new Date(targetYear, targetMonth, Math.min(day, lastDay)),
  );
}
