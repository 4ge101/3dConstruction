import { useState, type RefObject } from 'react';
import type { CameraShot } from '../data/siteData';

interface ViewCubeGizmoProps {
  cubeRef: RefObject<HTMLDivElement>;
  exploreMode: boolean;
  onSnapView: (shot: CameraShot) => void;
}

interface CubeFaceConfig {
  id: 'front' | 'back' | 'right' | 'left' | 'top' | 'bottom';
  faceLabel: string;
  hint: string;
  shot: CameraShot;
}

const CUBE_FACES: CubeFaceConfig[] = [
  {
    id: 'front',
    faceLabel: 'S',
    hint: 'South View',
    shot: { position: [48, 21, 60], target: [-2, 20, -2], fov: 41 },
  },
  {
    id: 'back',
    faceLabel: 'N',
    hint: 'North View',
    shot: { position: [-40, 26, -48], target: [0, 16, 0], fov: 41 },
  },
  {
    id: 'right',
    faceLabel: 'E',
    hint: 'East View',
    shot: { position: [56, 20, -18], target: [8, 12, -12], fov: 39 },
  },
  {
    id: 'left',
    faceLabel: 'W',
    hint: 'West View',
    shot: { position: [-46, 17, 36], target: [-12, 12, 2], fov: 39 },
  },
  {
    id: 'top',
    faceLabel: 'TOP',
    hint: 'Aerial Plan',
    shot: { position: [4, 76, 22], target: [0, 6, 0], fov: 38 },
  },
  {
    id: 'bottom',
    faceLabel: 'LOW',
    hint: 'Street Level',
    shot: { position: [28, 7.5, 32], target: [0, 24, 0], fov: 44 },
  },
];

export function ViewCubeGizmo({ cubeRef, exploreMode, onSnapView }: ViewCubeGizmoProps) {
  const [hoveredHint, setHoveredHint] = useState<string | null>(null);

  return (
    <div
      className={`pointer-events-auto fixed bottom-6 right-5 z-30 hidden flex-col items-center gap-2.5 sm:flex lg:bottom-8 lg:right-9 transition-opacity duration-300 ${
        exploreMode ? 'opacity-100' : 'opacity-85 hover:opacity-100'
      }`}
      aria-label="Site orientation compass"
    >
      <div className="relative flex h-[76px] w-[76px] items-center justify-center">
        <div className="view-cube-scene">
          <div
            ref={cubeRef}
            className="view-cube"
            style={{ transform: 'rotateX(-18deg) rotateY(-36deg)' }}
          >
            {CUBE_FACES.map((face) => (
              <button
                key={face.id}
                type="button"
                aria-label={`View ${face.hint}`}
                onMouseEnter={() => setHoveredHint(face.hint)}
                onMouseLeave={() => setHoveredHint(null)}
                onFocus={() => setHoveredHint(face.hint)}
                onBlur={() => setHoveredHint(null)}
                onClick={() => onSnapView(face.shot)}
                className={`view-cube-face view-cube-face--${face.id}`}
              >
                {face.faceLabel}
              </button>
            ))}
          </div>
        </div>
      </div>

      <span className="font-tech pointer-events-none select-none border border-[#f2ede4]/16 bg-[#111210]/90 px-2.5 py-0.5 text-[9.5px] uppercase tracking-[0.16em] text-[#f2ede4]">
        {hoveredHint ?? 'Orientation'}
      </span>
    </div>
  );
}
