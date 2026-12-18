const pad = (n) => String(n).padStart(2, '0');

export function toISODate(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function todayISO() {
  return toISODate(new Date());
}

export function parseISODate(iso) {
  const [y, m, d] = String(iso).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function isValidISODate(iso) {
  if (typeof iso !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  return toISODate(parseISODate(iso)) === iso;
}

export function monthKey(iso) {
  return String(iso).slice(0, 7);
}

export function currentMonthKey() {
  return monthKey(todayISO());
}

export function shiftMonthKey(key, delta) {
  const [y, m] = key.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
}

export function monthLabel(key, style = 'long') {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', style === 'short' ? { month: 'short' } : { month: 'long', year: 'numeric' });
}

export function formatDate(iso, opts = { month: 'short', day: 'numeric', year: 'numeric' }) {
  return parseISODate(iso).toLocaleDateString('en-US', opts);
}

export function daysBetween(fromISO, toISO) {
  const ms = parseISODate(toISO) - parseISODate(fromISO);
  return Math.round(ms / 86_400_000);
}

function addMonthsClamped(date, months, anchorDay) {
  const target = new Date(date.getFullYear(), date.getMonth() + months, 1);
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  target.setDate(Math.min(anchorDay, lastDay));
  return target;
}

export function nextRenewalDate(anchorISO, cycle, fromISO = todayISO()) {
  const anchor = parseISODate(anchorISO);
  const from = parseISODate(fromISO);
  const step = cycle === 'yearly' ? 12 : 1;
  const anchorDay = anchor.getDate();
  let n = 0;
  let candidate = anchor;
  if (candidate < from) {
    const monthsApart = (from.getFullYear() - anchor.getFullYear()) * 12 + (from.getMonth() - anchor.getMonth());
    n = Math.max(0, Math.floor(monthsApart / step));
    candidate = addMonthsClamped(anchor, n * step, anchorDay);
    while (candidate < from) {
      n += 1;
      candidate = addMonthsClamped(anchor, n * step, anchorDay);
    }
  }
  return toISODate(candidate);
}

export function renewalLabel(days) {
  if (days <= 0) return 'Renews today';
  if (days === 1) return 'Renews tomorrow';
  if (days < 7) return `Renews in ${days} days`;
  if (days < 14) return 'Renews in 1 week';
  if (days < 60) return `Renews in ${Math.round(days / 7)} weeks`;
  return `Renews in ${Math.round(days / 30)} months`;
}

export function relativeDeadline(iso, fromISO = todayISO()) {
  const days = daysBetween(fromISO, iso);
  if (days < 0) return { text: `${Math.abs(days)} day${days === -1 ? '' : 's'} overdue`, overdue: true, days };
  if (days === 0) return { text: 'Due today', overdue: false, days };
  if (days < 45) return { text: `${days} day${days === 1 ? '' : 's'} left`, overdue: false, days };
  const months = Math.round(days / 30.44);
  return { text: `${months} month${months === 1 ? '' : 's'} left`, overdue: false, days };
}
