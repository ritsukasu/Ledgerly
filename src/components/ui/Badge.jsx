const tones = {
  neutral: 'bg-elevated text-ink-2 ring-subtle',
  accent: 'bg-accent-soft text-accent ring-[#CCFBF1]',
  income: 'bg-income-soft text-income ring-[#DCFCE7]',
  expense: 'bg-expense-soft text-expense ring-[#FEE2E2]',
  warning: 'bg-warning-soft text-warning ring-[#FEF3C7]',
};

export default function Badge({ tone = 'neutral', icon: Icon, children, className = '' }) {
  return (
    <span className={`num inline-flex h-6 items-center gap-1 rounded-full px-2.5 text-xs font-semibold whitespace-nowrap ring-1 ring-inset ${tones[tone]} ${className}`}>
      {Icon && <Icon size={12} aria-hidden />}
      {children}
    </span>
  );
}
