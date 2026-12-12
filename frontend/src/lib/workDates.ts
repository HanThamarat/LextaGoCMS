/**
 * Calendar days for the Project workspace — plain "YYYY-MM-DD" strings in the viewer's local calendar.
 * Never go through `toISOString()` for a day: that shifts it by the UTC offset.
 */
const pad = (n: number) => String(n).padStart(2, "0");

export const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function parseDay(day: string): Date {
  const [y, m, d] = day.split("-").map(Number) as [number, number, number];
  return new Date(y, m - 1, d);
}

export const today = () => dayKey(new Date());

export function addDays(day: string, n: number): string {
  const d = parseDay(day);
  d.setDate(d.getDate() + n);
  return dayKey(d);
}

export function addMonths(day: string, n: number): string {
  const d = parseDay(day);
  d.setDate(1);
  d.setMonth(d.getMonth() + n);
  return dayKey(d);
}

/** Whole days from `a` to `b` (DST-safe: both days are read as UTC midnights). */
export function diffDays(a: string, b: string): number {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);
}

/** Monday of the week containing `day`. */
export function startOfWeek(day: string): string {
  const dow = (parseDay(day).getDay() + 6) % 7; // Mon = 0
  return addDays(day, -dow);
}

export const weekDays = (anchor: string): string[] => Array.from({ length: 7 }, (_, i) => addDays(startOfWeek(anchor), i));

/** Weeks (Mon–Sun rows) that cover the month of `anchor`. */
export function monthGrid(anchor: string): string[][] {
  const first = `${anchor.slice(0, 7)}-01`;
  const last = addDays(addMonths(first, 1), -1);
  const weeks: string[][] = [];
  for (let start = startOfWeek(first); start <= last; start = addDays(start, 7)) weeks.push(weekDays(start));
  return weeks;
}

/** The days a task covers: start..due, or the one date it has. null = unscheduled. */
export function taskSpan(task: { startDate: string | null; dueDate: string | null }): [string, string] | null {
  const start = task.startDate ?? task.dueDate;
  const end = task.dueDate ?? task.startDate;
  return start && end ? [start, end] : null;
}

export const isOverdue = (task: { dueDate: string | null; status: string }) => !!task.dueDate && task.status !== "done" && task.dueDate < today();
