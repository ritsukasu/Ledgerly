import { LayoutDashboard, ListOrdered, Radar, PiggyBank, Settings } from 'lucide-react';

export const navItems = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'transactions', label: 'Transactions', icon: ListOrdered },
  { id: 'subscriptions', label: 'Subscriptions', icon: Radar },
  { id: 'goals', label: 'Savings Goals', icon: PiggyBank },
  { id: 'settings', label: 'Settings', icon: Settings },
];
