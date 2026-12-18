import { useEffect, useState } from 'react';

export default function ProgressBar({ value, color, label }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setShown(value));
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value)} className="h-2.5 w-full overflow-hidden rounded-full bg-elevated">
      <div className="h-full rounded-full transition-[width] duration-700 ease-out" style={{ width: `${shown}%`, background: color }} />
    </div>
  );
}
