import { useEffect, useState } from 'react';
import { useProgress } from '@react-three/drei';

export function LoadingOverlay() {
  const { active, progress } = useProgress();
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (!active && progress >= 100) {
      const id = window.setTimeout(() => setDismissed(true), 380);
      return () => window.clearTimeout(id);
    }
    const safety = window.setTimeout(() => {
      if (!active) setDismissed(true);
    }, 1800);
    return () => window.clearTimeout(safety);
  }, [active, progress]);

  if (dismissed) return null;

  const pct = Math.min(100, Math.round(progress));

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#111210] transition-opacity duration-500 ${
        !active && pct >= 100 ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      role="status"
      aria-live="polite"
    >
      <div className="w-full max-w-xs px-6">
        <div className="flex items-baseline justify-between">
          <span className="text-xs font-semibold tracking-[0.28em] text-[#f2efe9]">
            STRATA
          </span>
          <span className="text-[11px] font-medium tabular-nums text-[#c48b4b]">{pct}%</span>
        </div>

        <div className="mt-4 h-[1px] w-full overflow-hidden bg-[#f2efe9]/15">
          <div
            className="h-full bg-[#c48b4b] transition-[width] duration-200 ease-out"
            style={{ width: `${Math.max(8, pct)}%` }}
          />
        </div>

        <div className="mt-3.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#7d786e]">
          Architectural Engineering
        </div>
      </div>
    </div>
  );
}
