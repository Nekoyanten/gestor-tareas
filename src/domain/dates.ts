/** Fecha local 'AAAA-MM-DD'. Se compara como texto. */
export type LocalDate = string;

const DAY = 86_400_000;
const utc = (d: LocalDate) => Date.parse(`${d}T00:00:00Z`);

export const addDays = (d: LocalDate, n: number): LocalDate => new Date(utc(d) + n * DAY).toISOString().slice(0, 10);
export const daysBetween = (from: LocalDate, to: LocalDate) => Math.round((utc(to) - utc(from)) / DAY);
/** 1 = lunes … 7 = domingo */
export const isoWeekday = (d: LocalDate) => new Date(utc(d)).getUTCDay() || 7;
export const weekStart = (d: LocalDate) => addDays(d, 1 - isoWeekday(d));

/** Fecha y hora de un instante en la zona de la persona. */
export function toLocal(instant: Date, timeZone: string): { date: LocalDate; hour: number } {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23',
  }).formatToParts(instant);
  const get = (type: string) => parts.find((p) => p.type === type)!.value;
  return { date: `${get('year')}-${get('month')}-${get('day')}`, hour: Number(get('hour')) };
}
