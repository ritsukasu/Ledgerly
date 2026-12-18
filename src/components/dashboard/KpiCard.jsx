export default function KpiCard({ label, icon: Icon, value, footer, iconClassName = 'bg-elevated text-ink-2', className = '' }) {
  return (
    <div className={`card flex min-w-0 flex-col p-4 sm:p-5 ${className}`}>
      <div className="flex items-center justify-between gap-3">
        <p className="truncate text-[13px] font-medium text-ink-2 sm:text-sm">{label}</p>
        <span className={`hidden size-8 shrink-0 items-center sm:flex justify-center rounded-lg ${iconClassName}`}>
          <Icon size={16} aria-hidden />
        </span>
      </div>
      <div className="kpi mt-2 truncate text-xl leading-tight font-bold text-ink sm:mt-3 sm:text-[26px]">{value}</div>
      <div className="mt-2 min-h-6 text-xs text-muted [&_.vs]:hidden sm:[&_.vs]:inline">{footer}</div>
    </div>
  );
}
