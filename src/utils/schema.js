import { isValidISODate, todayISO } from './date.js';
import { currencyCodes } from './money.js';
import { goalColors } from '../data/categories.js';

export const schemaVersion = 2;
const maxCents = 1_000_000_000_00;

const isText = (v, max = 120) => typeof v === 'string' && v.trim().length > 0 && v.length <= max;
const isCents = (v, { allowZero = false } = {}) =>
  Number.isSafeInteger(v) && v <= maxCents && (allowZero ? v >= 0 : v > 0);
const isId = (v) => typeof v === 'string' && v.length > 0 && v.length <= 64;

export function normalizeTransaction(t) {
  if (!t || typeof t !== 'object') return null;
  if (!isId(t.id) || !['income', 'expense'].includes(t.type)) return null;
  if (!isCents(t.amount) || !isText(t.category, 40) || !isValidISODate(t.date)) return null;
  return {
    id: t.id,
    type: t.type,
    amount: t.amount,
    category: t.category.trim(),
    date: t.date,
    method: isText(t.method, 40) ? t.method.trim() : 'Cash',
    note: typeof t.note === 'string' ? t.note.slice(0, 200) : '',
    createdAt: Number.isFinite(t.createdAt) ? t.createdAt : 0,
  };
}

export function normalizeSubscription(s) {
  if (!s || typeof s !== 'object') return null;
  if (!isId(s.id) || !isText(s.name, 60) || !isCents(s.amount)) return null;
  if (!['monthly', 'yearly'].includes(s.cycle) || !isValidISODate(s.startDate)) return null;
  return {
    id: s.id,
    name: s.name.trim(),
    amount: s.amount,
    cycle: s.cycle,
    category: isText(s.category, 40) ? s.category.trim() : 'Other',
    startDate: s.startDate,
    active: s.active !== false,
  };
}

export function normalizeGoal(g) {
  if (!g || typeof g !== 'object') return null;
  if (!isId(g.id) || !isText(g.name, 60) || !isCents(g.target) || !isCents(g.saved, { allowZero: true })) return null;
  return {
    id: g.id,
    name: g.name.trim(),
    target: g.target,
    saved: g.saved,
    targetDate: isValidISODate(g.targetDate) ? g.targetDate : todayISO(),
    color: goalColors.includes(g.color) ? g.color : goalColors[0],
  };
}

export function normalizeSettings(s) {
  const source = s && typeof s === 'object' ? s : {};
  return {
    currency: currencyCodes.includes(source.currency) ? source.currency : 'PHP',
    privacy: source.privacy === true,
    sidebarCollapsed: source.sidebarCollapsed === true,
  };
}

const migrations = {
  1: (data) => {
    const toCents = (n) => (typeof n === 'number' ? Math.round(n * 100) : n);
    return {
      ...data,
      version: 2,
      transactions: (data.transactions ?? []).map((t) => ({ ...t, amount: toCents(t.amount) })),
      subscriptions: (data.subscriptions ?? []).map((s) => ({ ...s, amount: toCents(s.amount) })),
      goals: (data.goals ?? []).map((g) => ({ ...g, target: toCents(g.target), saved: toCents(g.saved) })),
    };
  },
};

export function migrate(data) {
  let current = data;
  let version = Number.isInteger(current?.version) ? current.version : 1;
  while (version < schemaVersion) {
    const step = migrations[version];
    if (!step) throw new Error(`No migration from schema v${version}`);
    current = step(current);
    version = current.version;
  }
  return current;
}

function normalizeList(list, normalize) {
  if (!Array.isArray(list)) return { items: [], dropped: 0 };
  const seen = new Set();
  const items = [];
  for (const raw of list) {
    const item = normalize(raw);
    if (item && !seen.has(item.id)) {
      seen.add(item.id);
      items.push(item);
    }
  }
  return { items, dropped: list.length - items.length };
}

export function sanitizeState(data) {
  const transactions = normalizeList(data.transactions, normalizeTransaction);
  const subscriptions = normalizeList(data.subscriptions, normalizeSubscription);
  const goals = normalizeList(data.goals, normalizeGoal);
  return {
    state: {
      settings: normalizeSettings(data.settings),
      transactions: transactions.items,
      subscriptions: subscriptions.items,
      goals: goals.items,
    },
    dropped: transactions.dropped + subscriptions.dropped + goals.dropped,
  };
}

export function validateBackup(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return { ok: false, error: 'This file isn’t a Ledgerly backup.' };
  }
  if (data.app !== 'ledgerly') return { ok: false, error: 'This file isn’t a Ledgerly backup (missing app signature).' };
  if (!Number.isInteger(data.version) || data.version > schemaVersion) {
    return { ok: false, error: `Unsupported backup version: ${data.version ?? 'unknown'}.` };
  }
  for (const key of ['transactions', 'subscriptions', 'goals']) {
    if (!Array.isArray(data[key])) return { ok: false, error: `Backup is missing its “${key}” list.` };
  }
  let migrated;
  try {
    migrated = migrate(data);
  } catch (err) {
    return { ok: false, error: err.message };
  }
  const { state, dropped } = sanitizeState(migrated);
  const total = data.transactions.length + data.subscriptions.length + data.goals.length;
  if (total > 0 && dropped === total) return { ok: false, error: 'None of the records in this backup are valid.' };
  return { ok: true, state, dropped };
}

export function toBackup(state) {
  return {
    app: 'ledgerly',
    version: schemaVersion,
    exportedAt: new Date().toISOString(),
    settings: state.settings,
    transactions: state.transactions,
    subscriptions: state.subscriptions,
    goals: state.goals,
  };
}
