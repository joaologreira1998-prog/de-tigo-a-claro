/** Calendar date as YYYY-MM-DD, handled in UTC so the user's time zone never shifts it. */
export type IsoDate = string;

export const PQR_RESPONSE_BUSINESS_DAYS = 15;
export const TERMINATION_NOTICE_BUSINESS_DAYS = 3;

const DAY_MS = 86_400_000;
const fromIso = (iso: IsoDate): Date => new Date(`${iso}T00:00:00Z`);
const toIso = (date: Date): IsoDate => date.toISOString().slice(0, 10);
const addDays = (date: Date, days: number): Date => new Date(date.getTime() + days * DAY_MS);
const utc = (year: number, month: number, day: number): Date =>
  new Date(Date.UTC(year, month - 1, day));
const mondayOnOrAfter = (date: Date): Date => addDays(date, (8 - date.getUTCDay()) % 7);

/** Anonymous Gregorian algorithm. */
function easterSunday(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return utc(year, Math.floor(n / 31), (n % 31) + 1);
}

const FIXED_HOLIDAYS = [
  [1, 1],
  [5, 1],
  [7, 20],
  [8, 7],
  [12, 8],
  [12, 25],
] as const;

/** Ley 51 de 1983 moves these to the following Monday when they fall on another weekday. */
const MONDAY_HOLIDAYS = [
  [1, 6],
  [3, 19],
  [6, 29],
  [8, 15],
  [10, 12],
  [11, 1],
  [11, 11],
] as const;

/** Days from Easter Sunday: Holy Thursday, Good Friday, Ascension, Corpus Christi, Sacred Heart. */
const EASTER_OFFSETS = [-3, -2, 43, 64, 71] as const;

const holidaysByYear = new Map<number, Set<IsoDate>>();

export function colombianHolidays(year: number): Set<IsoDate> {
  const cached = holidaysByYear.get(year);
  if (cached) return cached;
  const easter = easterSunday(year);
  const holidays = new Set(
    [
      ...FIXED_HOLIDAYS.map(([month, day]) => utc(year, month, day)),
      ...MONDAY_HOLIDAYS.map(([month, day]) => mondayOnOrAfter(utc(year, month, day))),
      ...EASTER_OFFSETS.map((offset) => addDays(easter, offset)),
    ].map(toIso),
  );
  holidaysByYear.set(year, holidays);
  return holidays;
}

export function isBusinessDay(iso: IsoDate): boolean {
  const date = fromIso(iso);
  const weekday = date.getUTCDay();
  return weekday !== 0 && weekday !== 6 && !colombianHolidays(date.getUTCFullYear()).has(iso);
}

/** Counts business days after `start` (before it when `days` is negative); `start` itself is not counted. */
export function addBusinessDays(start: IsoDate, days: number): IsoDate {
  const step = Math.sign(days);
  let date = fromIso(start);
  for (let remaining = Math.abs(days); remaining > 0;) {
    date = addDays(date, step);
    if (isBusinessDay(toIso(date))) remaining--;
  }
  return toIso(date);
}

/**
 * Billing cut-off on which a termination requested on `requestDate` takes effect, and the last
 * day a request still reaches that cut-off (art. 2.1.8.3.2, Resolución CRC 5050 de 2016).
 */
export function terminationCutoff(
  requestDate: IsoDate,
  cutoffDay: number,
): { cutoff: IsoDate; lastRequestDay: IsoDate } {
  const request = fromIso(requestDate);
  for (let monthOffset = 0; ; monthOffset++) {
    const year = request.getUTCFullYear();
    const monthIndex = request.getUTCMonth() + monthOffset;
    const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
    const cutoff = toIso(new Date(Date.UTC(year, monthIndex, Math.min(cutoffDay, daysInMonth))));
    const lastRequestDay = addBusinessDays(cutoff, -TERMINATION_NOTICE_BUSINESS_DAYS);
    if (requestDate <= lastRequestDay) return { cutoff, lastRequestDay };
  }
}
