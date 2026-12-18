import { toISODate } from '../utils/date.js';

const daysAgo = (n, base = new Date()) => {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() - n);
  return toISODate(d);
};

const transactionTemplates = [
  [1, 'expense', 342.75, 'Food & Dining', 'E-Wallet', 'Lunch with team'],
  [2, 'income', 19250, 'Salary', 'Bank Transfer', 'Payroll — 2nd half'],
  [3, 'expense', 2486.4, 'Groceries', 'Debit Card', 'Weekly groceries'],
  [4, 'expense', 185, 'Transport', 'E-Wallet', 'Ride home'],
  [5, 'expense', 12000, 'Housing', 'Bank Transfer', 'Monthly rent'],
  [6, 'expense', 1299, 'Shopping', 'Credit Card', 'Running shoes (sale)'],
  [8, 'expense', 549, 'Subscriptions', 'Credit Card', 'Netflix'],
  [9, 'expense', 268.5, 'Food & Dining', 'Cash', 'Coffee & pastry'],
  [10, 'expense', 2876.3, 'Utilities', 'Bank Transfer', 'Electric bill'],
  [11, 'expense', 3120.9, 'Groceries', 'Debit Card', 'Groceries + household'],
  [12, 'expense', 1499, 'Utilities', 'Bank Transfer', 'Fiber internet'],
  [13, 'expense', 650, 'Entertainment', 'E-Wallet', 'Movie night'],
  [15, 'expense', 420, 'Transport', 'Cash', 'Jeep + MRT load'],
  [17, 'income', 19250, 'Salary', 'Bank Transfer', 'Payroll — 1st half'],
  [18, 'expense', 980, 'Health', 'Cash', 'Pharmacy'],
  [19, 'expense', 2235.6, 'Groceries', 'Debit Card', 'Weekly groceries'],
  [21, 'expense', 1540, 'Food & Dining', 'Credit Card', 'Birthday dinner'],
  [23, 'income', 12000, 'Freelance', 'Bank Transfer', 'Landing page project'],
  [24, 'expense', 1850, 'Education', 'Credit Card', 'Online course'],
  [26, 'expense', 312.25, 'Transport', 'E-Wallet', 'Grab to client meeting'],
  [27, 'expense', 2689.15, 'Groceries', 'Debit Card', 'Groceries'],
  [29, 'expense', 760, 'Entertainment', 'E-Wallet', 'Concert ticket deposit'],
  [32, 'income', 19250, 'Salary', 'Bank Transfer', 'Payroll — 2nd half'],
  [33, 'expense', 438, 'Food & Dining', 'E-Wallet', 'Takeout'],
  [35, 'expense', 12000, 'Housing', 'Bank Transfer', 'Monthly rent'],
  [36, 'expense', 2950.8, 'Groceries', 'Debit Card', 'Weekly groceries'],
  [38, 'expense', 549, 'Subscriptions', 'Credit Card', 'Netflix'],
  [39, 'expense', 2410, 'Shopping', 'Credit Card', 'Desk lamp + cables'],
  [40, 'expense', 2654.7, 'Utilities', 'Bank Transfer', 'Electric bill'],
  [42, 'expense', 1499, 'Utilities', 'Bank Transfer', 'Fiber internet'],
  [43, 'expense', 205, 'Transport', 'Cash', 'Tricycle + jeep'],
  [44, 'expense', 2178.35, 'Groceries', 'Debit Card', 'Groceries'],
  [46, 'expense', 890, 'Food & Dining', 'Credit Card', 'Samgyup with friends'],
  [47, 'income', 19250, 'Salary', 'Bank Transfer', 'Payroll — 1st half'],
  [49, 'expense', 1200, 'Health', 'Debit Card', 'Dental cleaning'],
  [51, 'expense', 2765.5, 'Groceries', 'Debit Card', 'Weekly groceries'],
  [52, 'income', 8500, 'Freelance', 'E-Wallet', 'Logo revisions'],
  [54, 'expense', 499, 'Entertainment', 'E-Wallet', 'Game purchase'],
  [56, 'expense', 356.4, 'Transport', 'E-Wallet', 'Rides'],
  [58, 'income', 1500, 'Gifts', 'Cash', 'Gift from Tita'],
  [60, 'income', 42000, 'Investments', 'Bank Transfer', 'Opening balance — savings transfer'],
];

const subscriptionTemplates = [
  ['Netflix Premium', 549, 'monthly', 'Entertainment', 22, true],
  ['Spotify Family', 289, 'monthly', 'Entertainment', 27, true],
  ['iCloud+ 200GB', 149, 'monthly', 'Cloud Storage', 4, true],
  ['Canva Pro', 3999, 'yearly', 'Software', 340, true],
  ['Anytime Fitness', 1800, 'monthly', 'Fitness', 12, false],
];

const goalTemplates = [
  ['Emergency Fund', 100000, 46500, 300, '#0F766E'],
  ['New Laptop', 75000, 52300, 120, '#4338CA'],
  ['Siargao Trip', 30000, 8200, 210, '#B45309'],
];

export function createSeedData(base = new Date()) {
  const toCents = (n) => Math.round(n * 100);
  const created = base.getTime();

  const transactions = transactionTemplates.map(([offset, type, amount, category, method, note], i) => ({
    id: `txn_seed_${String(i + 1).padStart(3, '0')}`,
    type,
    amount: toCents(amount),
    category,
    date: daysAgo(offset, base),
    method,
    note,
    createdAt: created - offset * 86_400_000,
  }));

  const subscriptions = subscriptionTemplates.map(([name, amount, cycle, category, startedDaysAgo, active], i) => ({
    id: `sub_seed_${i + 1}`,
    name,
    amount: toCents(amount),
    cycle,
    category,
    startDate: daysAgo(startedDaysAgo, base),
    active,
  }));

  const goals = goalTemplates.map(([name, target, saved, daysAhead, color], i) => ({
    id: `goal_seed_${i + 1}`,
    name,
    target: toCents(target),
    saved: toCents(saved),
    targetDate: daysAgo(-daysAhead, base),
    color,
  }));

  return { transactions, subscriptions, goals };
}
