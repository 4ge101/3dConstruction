import { Html } from '@react-three/drei';
import {
  ARCHITECTURAL_FEATURES,
  type ArchitecturalFeatureSpec,
} from './cameraJourney';

interface JourneyFeaturePinsProps {
  scrollProgress: number;
  visible: boolean;
  hoveredFeatureId: string | null;
  inspectedFeatureId: string | null;
  onHoverFeature: (id: string | null) => void;
  onInspectFeature: (feature: ArchitecturalFeatureSpec) => void;
}

/**
 * Scene-scoped minimalist architectural reticles.
 * Only renders pins belonging to the room/zone currently in view so the 3D space
 * stays clean, legible, and free of distant pin clutter.
 */
export function JourneyFeaturePins({
  scrollProgress,
  visible,
  hoveredFeatureId,
  inspectedFeatureId,
  onHoverFeature,
  onInspectFeature,
}: JourneyFeaturePinsProps) {
  if (!visible) return null;

  const activePins = ARCHITECTURAL_FEATURES.filter(
    (f) =>
      f.id === inspectedFeatureId ||
      (scrollProgress >= f.visibleRange[0] && scrollProgress <= f.visibleRange[1]),
  );

  if (activePins.length === 0) return null;

  return (
    <group name="Journey_Feature_Pins">
      {activePins.map((feat) => {
        const isInspected = inspectedFeatureId === feat.id;
        const isHovered = hoveredFeatureId === feat.id;
        const showLabel = isInspected || isHovered;

        return (
          <Html
            key={feat.id}
            position={feat.anchor}
            center
            zIndexRange={[16, 0]}
          >
            <button
              type="button"
              onMouseEnter={() => onHoverFeature(feat.id)}
              onMouseLeave={() => onHoverFeature(null)}
              onClick={(e) => {
                e.stopPropagation();
                onInspectFeature(feat);
              }}
              aria-label={`Inspect ${feat.name}`}
              className="group relative flex items-center focus:outline-none"
            >
              {/* Sharp Drafted Architectural Reticle (zero generic round pills) */}
              <span
                className={`beacon-pulse font-tech relative flex h-6 w-6 shrink-0 items-center justify-center border text-[9px] tracking-[0.06em] transition-all duration-200 ${
                  isInspected
                    ? 'scale-110 border-[#d49f63] bg-[#b8844c] text-[#111210]'
                    : isHovered
                      ? 'scale-105 border-[#d49f63] bg-[#161714] text-[#f2ede4]'
                      : 'border-[#f2ede4]/40 bg-[#111210]/85 text-[#f2ede4] group-hover:border-[#d49f63]'
                }`}
              >
                +
              </span>

              {/* Clean Technical Drawing Callout Label */}
              <span
                className={`pointer-events-none ml-2 flex items-center gap-2 whitespace-nowrap border px-2.5 py-1 text-left transition-all duration-200 ${
                  showLabel
                    ? 'translate-x-0 border-[#b8844c]/70 bg-[#111210]/94 opacity-100'
                    : '-translate-x-1 border-[#f2ede4]/20 bg-[#111210]/85 opacity-0 group-hover:translate-x-0 group-hover:opacity-100'
                }`}
              >
                <span className="font-tech text-[9px] uppercase tracking-[0.14em] text-[#d49f63]">
                  {feat.code}
                </span>
                <span className="text-[11px] font-medium tracking-[0.01em] text-[#f2ede4]">
                  {feat.name}
                </span>
              </span>
            </button>
          </Html>
        );
      })}
    </group>
  );
}
