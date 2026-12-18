import { chartPalette } from '../data/categories.js';
import { daysBetween, monthKey, nextRenewalDate, shiftMonthKey, todayISO } from './date.js';
import { percent } from './money.js';

export function sumBy(items, pick) {
  return items.reduce((total, item) => total + pick(item), 0);
}

export function totals(transactions) {
  let income = 0;
  let expense = 0;
  for (const t of transactions) {
    if (t.type === 'income') income += t.amount;
    else expense += t.amount;
  }
  return { income, expense, net: income - expense };
}

export function monthSummary(transactions, key) {
  const result = totals(transactions.filter((t) => monthKey(t.date) === key));
  return { ...result, savingsRate: percent(result.net, result.income) };
}

export function monthlySeries(transactions, endKey, count = 6) {
  const buckets = new Map();
  for (let i = count - 1; i >= 0; i -= 1) buckets.set(shiftMonthKey(endKey, -i), { income: 0, expense: 0 });
  for (const t of transactions) {
    const bucket = buckets.get(monthKey(t.date));
    if (bucket) bucket[t.type] += t.amount;
  }
  return [...buckets].map(([key, v]) => ({ key, ...v }));
}

export function chartMonthCount(transactions, endKey, max = 6) {
  if (transactions.length === 0) return max;
  const earliest = transactions.reduce((min, t) => (t.date < min ? t.date : min), transactions[0].date);
  const [ey, em] = monthKey(earliest).split('-').map(Number);
  const [y, m] = endKey.split('-').map(Number);
  const span = (y - ey) * 12 + (m - em) + 1;
  return Math.min(max, Math.max(3, span));
}

export function categoryBreakdown(transactions, key, { type = 'expense', maxSlices = 5 } = {}) {
  const map = new Map();
  for (const t of transactions) {
    if (t.type === type && (!key || monthKey(t.date) === key)) map.set(t.category, (map.get(t.category) ?? 0) + t.amount);
  }
  const sorted = [...map].map(([category, amount]) => ({ category, amount })).sort((a, b) => b.amount - a.amount);
  const total = sumBy(sorted, (s) => s.amount);
  const head = sorted.slice(0, maxSlices);
  const tail = sorted.slice(maxSlices);
  if (tail.length) head.push({ category: tail.length === 1 ? tail[0].category : `Other (${tail.length})`, amount: sumBy(tail, (s) => s.amount) });
  return {
    total,
    slices: head.map((s, i) => ({ ...s, share: percent(s.amount, total) ?? 0, color: chartPalette[i % chartPalette.length] })),
  };
}

export function monthlyCost(subscription) {
  return subscription.cycle === 'yearly' ? subscription.amount / 12 : subscription.amount;
}

export function monthlyBurn(subscriptions) {
  return Math.round(sumBy(subscriptions.filter((s) => s.active), monthlyCost));
}

export function yearlyBurn(subscriptions) {
  return sumBy(subscriptions.filter((s) => s.active), (s) => (s.cycle === 'yearly' ? s.amount : s.amount * 12));
}

export function withRenewal(subscription, today = todayISO()) {
  const next = nextRenewalDate(subscription.startDate, subscription.cycle, today);
  return { ...subscription, nextRenewal: next, daysUntil: daysBetween(today, next) };
}

export function goalProgress(goal) {
  const ratio = goal.target > 0 ? goal.saved / goal.target : 0;
  return {
    pct: Math.min(100, Math.max(0, ratio * 100)),
    remaining: Math.max(0, goal.target - goal.saved),
    complete: goal.saved >= goal.target,
  };
}
