import { useId } from 'react';

export function LogoMark({ size = 28 }) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden className="shrink-0">
      <defs>
        <linearGradient id={`${id}bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0F766E" />
          <stop offset="1" stopColor="#0B5B55" />
        </linearGradient>
        <linearGradient id={`${id}bar`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2DD4BF" />
          <stop offset="1" stopColor="#14B8A6" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill={`url(#${id}bg)`} />
      <path fill="#fff" fillOpacity=".08" fillRule="evenodd" d="M18 0H46A18 18 0 0 1 64 18V46A18 18 0 0 1 46 64H18A18 18 0 0 1 0 46V18A18 18 0 0 1 18 0ZM18 1H46A17 17 0 0 1 63 18V46A17 17 0 0 1 46 63H18A17 17 0 0 1 1 46V18A17 17 0 0 1 18 1Z" />
      <path fill="#F4FBF9" d="M14 17a4 4 0 0 1 8 0v21a5 5 0 0 0 5 5h19a4 4 0 0 1 0 8H22a8 8 0 0 1-8-8z" />
      <rect x="27" y="33" width="5" height="8" rx="2.5" fill={`url(#${id}bar)`} />
      <rect x="35" y="27" width="5" height="14" rx="2.5" fill={`url(#${id}bar)`} />
      <rect x="43" y="20" width="5" height="21" rx="2.5" fill={`url(#${id}bar)`} />
    </svg>
  );
}

export default function Logo({ showText = true, size = 28 }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark size={size} />
      {showText && (
        <span className="text-[17px] leading-none font-semibold tracking-[-0.02em] text-ink">
          Ledger<span className="text-accent">ly</span>
        </span>
      )}
    </span>
  );
}
