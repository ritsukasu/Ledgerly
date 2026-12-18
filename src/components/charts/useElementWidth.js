import { useEffect, useRef, useState } from 'react';

export function useElementSize(fallback = { width: 600, height: 260 }) {
  const ref = useRef(null);
  const [size, setSize] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const update = () => {
      const rect = el.getBoundingClientRect();
      setSize({ width: Math.max(240, Math.floor(rect.width)), height: Math.max(220, Math.floor(rect.height)) });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, size];
}

export function niceTicks(maxValue, count = 4) {
  if (!Number.isFinite(maxValue) || maxValue <= 0) return [0, 25, 50, 75, 100].map((v) => v * 100);
  const rough = maxValue / count;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * magnitude).find((s) => s >= rough) ?? 10 * magnitude;
  const ticks = [];
  for (let v = 0; v <= maxValue + step * 0.001; v += step) ticks.push(Math.round(v));
  if (ticks[ticks.length - 1] < maxValue) ticks.push(Math.round(ticks[ticks.length - 1] + step));
  return ticks;
}
