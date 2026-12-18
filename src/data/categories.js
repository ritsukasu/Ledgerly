export const expenseCategories = [
  'Housing',
  'Groceries',
  'Food & Dining',
  'Transport',
  'Utilities',
  'Shopping',
  'Entertainment',
  'Health',
  'Education',
  'Subscriptions',
  'Other',
];

export const incomeCategories = ['Salary', 'Freelance', 'Allowance', 'Investments', 'Gifts', 'Other Income'];

export const allCategories = [...expenseCategories, ...incomeCategories];

export const paymentMethods = ['Cash', 'Debit Card', 'Credit Card', 'E-Wallet', 'Bank Transfer'];

export const subscriptionCategories = ['Entertainment', 'Software', 'Cloud Storage', 'Fitness', 'Education', 'Utilities', 'Other'];

export const goalColors = ['#0F766E', '#4338CA', '#B45309', '#BE185D', '#0369A1', '#4D7C0F'];

export const chartPalette = ['#0F766E', '#4338CA', '#B45309', '#BE185D', '#0369A1', '#78716C'];

export function categoriesFor(type) {
  return type === 'income' ? incomeCategories : expenseCategories;
}
