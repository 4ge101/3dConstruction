import { Html } from '@react-three/drei';
import type { HotspotSpec } from '../data/siteData';

interface HotspotPinsProps {
  hotspots: HotspotSpec[];
  activeHotspotId: string | null;
  visible: boolean;
  onSelect: (hotspot: HotspotSpec) => void;
}

export function HotspotPins({
  hotspots,
  activeHotspotId,
  visible,
  onSelect,
}: HotspotPinsProps) {
  if (!visible) return null;

  return (
    <group>
      {hotspots.map((spot, index) => {
        const isActive = activeHotspotId === spot.id;
        return (
          <Html
            key={spot.id}
            position={spot.position}
            center
            distanceFactor={56}
            zIndexRange={[15, 0]}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelect(spot);
              }}
              aria-label={`Inspect ${spot.label}`}
              className="group relative flex items-center focus:outline-none"
            >
              {/* Drafted Spatial 3D Reticle Node */}
              <span
                className={`beacon-pulse font-tech relative flex h-7 w-7 shrink-0 items-center justify-center border text-[10px] transition-all duration-200 ${
                  isActive
                    ? 'scale-110 border-[#d49f63] bg-[#b8844c] text-[#111210]'
                    : 'border-[#f2ede4]/35 bg-[#111210]/90 text-[#f2ede4] group-hover:scale-110 group-hover:border-[#d49f63]'
                }`}
              >
                0{index + 1}
              </span>

              {/* Crisp Technical Callout on Hover or Active */}
              <span
                className={`pointer-events-none ml-2 whitespace-nowrap border px-3 py-1 text-[11px] font-medium tracking-[0.02em] transition-all duration-200 ${
                  isActive
                    ? 'translate-x-0 border-[#b8844c]/75 bg-[#111210]/95 text-[#f2ede4] opacity-100'
                    : '-translate-x-1.5 border-[#f2ede4]/20 bg-[#111210]/92 text-[#f2ede4] opacity-0 group-hover:translate-x-0 group-hover:opacity-100'
                }`}
              >
                {spot.label}
              </span>
            </button>
          </Html>
        );
      })}
    </group>
  );
}
