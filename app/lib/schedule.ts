// The two weekly Google Meet calls: Wednesday and Friday at 8:30pm UK time.
export const CALL_HOUR = 20;
export const CALL_MINUTE = 30;
const CALL_DAYS = [3, 5]; // 3 = Wednesday, 5 = Friday

// The moment (in ms since 1970) when it is the given clock time in London.
function ukInstant(y: number, m: number, d: number, h: number, mi: number): number {
  const guess = Date.UTC(y, m - 1, d, h, mi);
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
  }).formatToParts(new Date(guess));
  const g = (t: string) => Number(parts.find((x) => x.type === t)?.value);
  const shown = Date.UTC(g("year"), g("month") - 1, g("day"), g("hour"), g("minute"));
  return guess - (shown - guess);
}

// The next few calls after "now", soonest first.
export function nextCalls(nowMs: number, count = 2): number[] {
  const out: number[] = [];
  const base = new Date(nowMs);
  for (let add = 0; add < 21 && out.length < count; add++) {
    const day = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth(), base.getUTCDate() + add));
    if (!CALL_DAYS.includes(day.getUTCDay())) continue;
    const t = ukInstant(day.getUTCFullYear(), day.getUTCMonth() + 1, day.getUTCDate(), CALL_HOUR, CALL_MINUTE);
    if (t > nowMs) out.push(t);
  }
  return out;
}
