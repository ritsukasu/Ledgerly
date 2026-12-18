export default function Segmented({ value, onChange, options, label, size = 'md' }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex w-full rounded-lg border border-subtle bg-elevated p-1 sm:w-auto">
      {options.map((opt) => {
        const selected = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(opt.value)}
            className={`flex-1 rounded-md px-3 font-semibold transition-colors sm:flex-none ${size === 'sm' ? 'h-7 text-xs' : 'h-8 text-sm'} ${
              selected ? 'bg-surface text-ink shadow-sm shadow-black/5 ring-1 ring-subtle' : 'text-ink-2 hover:text-ink'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
