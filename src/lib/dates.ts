/** Dates are plain "YYYY-MM-DD" strings, calculated in UTC so time zones can't shift a day. */
const DAY = 86_400_000;

const toUtc = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
};
const toIso = (d: Date) => d.toISOString().slice(0, 10);

export const isIsoDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(toUtc(s).getTime()) && toIso(toUtc(s)) === s;
export const addDays = (iso: string, n: number) => toIso(new Date(toUtc(iso).getTime() + n * DAY));
export const daysBetween = (a: string, b: string) => Math.round((toUtc(b).getTime() - toUtc(a).getTime()) / DAY);

/** 0 = Monday, 6 = Sunday. */
export const weekdayIndex = (iso: string) => (toUtc(iso).getUTCDay() + 6) % 7;

export function todayIso() {
  const n = new Date();
  return toIso(new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())));
}
export function nextMonday(from = todayIso()) {
  const i = weekdayIndex(from);
  return addDays(from, i === 0 ? 0 : 7 - i);
}

const fmt = (o: Intl.DateTimeFormatOptions) => {
  const f = new Intl.DateTimeFormat("en-GB", { ...o, timeZone: "UTC" });
  return (iso: string) => f.format(toUtc(iso));
};
export const dayNumber = fmt({ day: "numeric" });
export const monthShort = fmt({ month: "short" });
export const dayMonth = fmt({ day: "numeric", month: "short" });
export const dayMonthYear = fmt({ day: "numeric", month: "long", year: "numeric" });
export const longDate = fmt({ weekday: "long", day: "numeric", month: "long" });
