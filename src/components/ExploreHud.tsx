import { useState } from 'react';
import {
  PROJECTS,
  SECTION_CAMERAS,
  type CameraShot,
  type HotspotSpec,
} from '../data/siteData';

interface ExploreHudProps {
  activeHotspot: HotspotSpec | null;
  onSelectHotspot: (spot: HotspotSpec | null) => void;
  onJumpCamera: (shot: CameraShot) => void;
}

const FOCUS_PRESETS: { id: string; label: string; shot: CameraShot }[] = [
  { id: 'site', label: 'Overview', shot: SECTION_CAMERAS.hero },
  {
    id: 'lobby',
    label: 'L00 Lobby',
    shot: { position: [0.45, 2.95, 2.55], target: [-5.4, 3.35, 0.85], fov: 50 },
  },
  {
    id: 'gallery',
    label: 'L00E Projects',
    shot: { position: [4.65, 2.95, 1.95], target: [7.45, 2.35, 0.15], fov: 48 },
  },
  {
    id: 'services',
    label: 'L01 Services',
    shot: { position: [1.25, 9.55, 0.9], target: [-2.3, 8.75, 3.65], fov: 50 },
  },
  {
    id: 'tech',
    label: 'L02 Tech',
    shot: { position: [2.45, 14.65, 1.15], target: [-2.2, 13.95, 2.85], fov: 49 },
  },
  { id: 'aurelia', label: 'Aurelia', shot: PROJECTS[1].camera },
  { id: 'vanguard', label: 'Vanguard', shot: PROJECTS[2].camera },
];

export function ExploreHud({
  activeHotspot,
  onSelectHotspot,
  onJumpCamera,
}: ExploreHudProps) {
  const [activePreset, setActivePreset] = useState<string>('site');

  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between p-5 pt-24 sm:p-8 sm:pt-28">
      {/* Top-Left: Chamfered Warm Limestone Field Note */}
      <div className="flex items-start justify-between">
        {activeHotspot ? (
          <div className="folio-limestone pointer-events-auto max-w-sm border-l-[3px] border-[#8c5720] p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="font-tech text-[10px] uppercase tracking-[0.16em] text-[#8c5720]">
                  {activeHotspot.category}
                </div>
                <h3 className="font-editorial mt-1 text-2xl font-medium text-[#141512]">
                  {activeHotspot.label}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onSelectHotspot(null)}
                className="font-tech border border-[#141512]/25 px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] text-[#141512] transition-colors hover:bg-[#141512] hover:text-[#f2ede4]"
              >
                Close
              </button>
            </div>
            <p className="mt-3 text-[13px] leading-relaxed text-[#3c3a35]">
              {activeHotspot.specs}
            </p>
            <div className="font-tech mt-4 border-t border-[#141512]/14 pt-3 text-[10.5px] uppercase tracking-[0.1em] text-[#8c5720]">
              {activeHotspot.metric}
            </div>
          </div>
        ) : (
          <div />
        )}
      </div>

      {/* Bottom: Legible Hint + Drafted Interior & Exterior Focus Bar */}
      <div className="relative flex items-end justify-center sm:justify-between">
        <p className="control-dock font-tech hidden px-3.5 py-1.5 text-[10px] uppercase tracking-[0.14em] text-[#cfcac0] lg:block">
          Drag Orbit · Wheel Zoom · Esc Film
        </p>

        <div className="control-dock pointer-events-auto flex flex-wrap items-center justify-center gap-1 p-1 sm:mx-auto lg:mx-0">
          {FOCUS_PRESETS.map((preset) => {
            const selected = activePreset === preset.id && !activeHotspot;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setActivePreset(preset.id);
                  onSelectHotspot(null);
                  onJumpCamera(preset.shot);
                }}
                className={`font-tech px-3.5 py-1.5 text-[10.5px] uppercase tracking-[0.12em] transition-colors ${
                  selected
                    ? 'bg-[#f2ede4] font-semibold text-[#141512]'
                    : 'text-[#cfcac0] hover:text-[#f2ede4]'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {/* Spacer balancing ViewCubeGizmo on desktop */}
        <div className="hidden w-24 lg:block" aria-hidden="true" />
      </div>
    </div>
  );
}
