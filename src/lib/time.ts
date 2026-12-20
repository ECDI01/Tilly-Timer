export type Countdown = {
  id: string;
  name: string;
  emoji: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM or '' for no time
  theme: string;
  repeat: boolean; // repeat every year
  since: boolean; // count "days since" once passed
  createdAt: number;
  rDay: string; // reminder time on the day (Pro can change it)
  rBefore: string; // reminder time the day before
  rWeek: boolean; // Pro: also remind one week before
  photo: string | null; // Pro: photo background (file address on this phone)
};

export type Alarm = {
  id: string;
  time: string; // HH:MM
  label: string;
  days: number[]; // 0 = Sunday ... 6 = Saturday. Empty = once.
  on: boolean;
  sound: string; // sound id, or 'song'
  snooze: boolean;
};

export function daysText(days: number[]) {
  const d = days.slice().sort();
  if (!d.length) return 'Once';
  if (d.length === 7) return 'Every day';
  if (d.join() === '1,2,3,4,5') return 'Weekdays';
  if (d.join() === '0,6') return 'Weekends';
  const n = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return [1, 2, 3, 4, 5, 6, 0].filter((x) => d.includes(x)).map((x) => n[x]).join(', ');
}

export function ampm(t: string) {
  const [h, m] = (t || '00:00').split(':').map(Number);
  return { time: `${h % 12 === 0 ? 12 : h % 12}:${pad(m)}`, ampm: h >= 12 ? 'pm' : 'am' };
}

/** When the next switched-on alarm rings. */
export function nextAlarm(alarms: Alarm[], now: number) {
  let best: { a: Alarm; at: Date } | null = null;
  for (const a of alarms.filter((x) => x.on)) {
    const [h, m] = a.time.split(':').map(Number);
    for (let i = 0; i < 8; i++) {
      const d = new Date(now);
      d.setDate(d.getDate() + i);
      d.setHours(h, m, 0, 0);
      if (d.getTime() > now && (!a.days.length || a.days.includes(d.getDay()))) {
        if (!best || d < best.at) best = { a, at: d };
        break;
      }
    }
  }
  return best;
}

const pad = (n: number) => String(n).padStart(2, '0');
export const isoDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const hhmm = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const midnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

export function fmtTime(t: string) {
  if (!t) return '';
  const [h, m] = t.split(':').map(Number);
  const ap = h >= 12 ? 'pm' : 'am';
  const hh = h % 12 === 0 ? 12 : h % 12;
  return `${hh}:${pad(m)} ${ap}`;
}

export function parseLocal(date: string, time: string) {
  const [y, mo, d] = date.split('-').map(Number);
  const [h, mi] = (time || '00:00').split(':').map(Number);
  return new Date(y, mo - 1, d, h, mi, 0, 0);
}

/** The moment being counted to (next occurrence for yearly repeats). */
export function target(cd: Pick<Countdown, 'date' | 'time' | 'repeat'>, now: number): Date | null {
  if (!cd.date) return null;
  const t = parseLocal(cd.date, cd.time);
  if (isNaN(t.getTime())) return null;
  if (cd.repeat) {
    const today = midnight(new Date(now));
    t.setFullYear(new Date(now).getFullYear());
    if (midnight(t) < today) t.setFullYear(t.getFullYear() + 1);
  }
  return t;
}

export type Info = { big: string; unit: string; short: string; dateLabel: string; t: Date | null; dd: number };

export function info(cd: Pick<Countdown, 'date' | 'time' | 'repeat' | 'since'>, now: number): Info {
  const t = target(cd, now);
  if (!t) return { big: '–', unit: 'pick a date', short: '', dateLabel: 'No date yet', t: null, dd: 0 };
  const dd = Math.round((midnight(t) - midnight(new Date(now))) / 86400000);
  let big: string, unit: string, short: string;
  if (dd > 1) { big = String(dd); unit = 'days to go'; short = 'days'; }
  else if (dd === 1) { big = '1'; unit = 'day to go'; short = 'day'; }
  else if (dd === 0) { big = 'Today'; unit = 'it’s here!'; short = ''; }
  else if (cd.since) { big = String(-dd); unit = -dd === 1 ? 'day since' : 'days since'; short = 'since'; }
  else { big = 'Done'; unit = 'date passed'; short = ''; }
  const sameYr = t.getFullYear() === new Date(now).getFullYear();
  const dateLabel =
    t.toLocaleDateString('en-AU', sameYr ? { day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short', year: 'numeric' }) +
    (cd.time ? ' · ' + fmtTime(cd.time) : '');
  return { big, unit, short, dateLabel, t, dd };
}

export function parts(ms: number) {
  const a = Math.abs(ms);
  return {
    days: String(Math.floor(a / 86400000)),
    hours: pad(Math.floor(a / 3600000) % 24),
    mins: pad(Math.floor(a / 60000) % 60),
    secs: pad(Math.floor(a / 1000) % 60),
  };
}

/** Upcoming soonest first, then past events (most recent first). */
export function sortCountdowns(items: Countdown[], now: number) {
  const list = items.map((cd) => ({ cd, i: info(cd, now) }));
  const up = list.filter((x) => x.i.dd >= 0).sort((a, b) => (a.i.t?.getTime() ?? 0) - (b.i.t?.getTime() ?? 0));
  const past = list.filter((x) => x.i.dd < 0).sort((a, b) => (b.i.t?.getTime() ?? 0) - (a.i.t?.getTime() ?? 0));
  return up.concat(past);
}

/** "2 h 5 min" */
export function inText(ms: number) {
  const mins = Math.max(1, Math.round(ms / 60000));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return (h ? h + ' h ' : '') + m + ' min';
}
