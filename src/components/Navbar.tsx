import type { LightingMood } from '../data/siteData';
import type { JourneyChapterId } from '../scene/cameraJourney';

interface NavbarProps {
  lightingMood: LightingMood;
  exploreMode: boolean;
  soundEnabled: boolean;
  onNavigateChapter: (id: JourneyChapterId) => void;
  onOpenDirectory: () => void;
  onChangeMood: (mood: LightingMood) => void;
  onToggleSound: () => void;
  onToggleExplore: () => void;
}

const MOOD_CYCLE: { id: LightingMood; label: string }[] = [
  { id: 'golden', label: 'Golden' },
  { id: 'blueprint', label: 'Daylight' },
  { id: 'night', label: 'Evening' },
];

export function Navbar({
  lightingMood,
  exploreMode,
  soundEnabled,
  onNavigateChapter,
  onOpenDirectory,
  onChangeMood,
  onToggleSound,
  onToggleExplore,
}: NavbarProps) {
  const moodIndex = Math.max(
    0,
    MOOD_CYCLE.findIndex((m) => m.id === lightingMood),
  );
  const currentMood = MOOD_CYCLE[moodIndex] ?? MOOD_CYCLE[0];
  const nextMood = MOOD_CYCLE[(moodIndex + 1) % MOOD_CYCLE.length];

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40">
      <div className="mx-auto flex max-w-[1480px] items-center justify-between px-4 py-4 sm:px-8 sm:py-5 lg:px-12">
        <button
          type="button"
          onClick={() => {
            if (exploreMode) onToggleExplore();
            onNavigateChapter('arrival');
          }}
          title="Return to Main Entrance"
          className="btn-outline pointer-events-auto group flex h-9 shrink-0 items-center gap-3 px-4 text-left focus:outline-none"
        >
          <span
            className="h-3.5 w-[2px] bg-[#b8844c] transition-all duration-300 group-hover:h-4 group-hover:bg-[#d49f63]"
            aria-hidden="true"
          />
          <span className="font-tech text-[12px] font-medium tracking-[0.26em] text-[#f2ede4]">
            STRATA
          </span>
        </button>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenDirectory}
            title="Open Architectural Building Directory (D)"
            className="btn-outline font-tech flex h-9 items-center gap-2 px-3.5 text-[10.5px] uppercase tracking-[0.14em]"
          >
            <span className="text-[#d49f63]">≡</span>
            <span>Directory</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
            title={
              soundEnabled
                ? 'Mute architectural ambience'
                : 'Enable subtle architectural ambience'
            }
            className="btn-outline font-tech hidden h-9 items-center gap-2 px-3.5 text-[10.5px] uppercase tracking-[0.14em] md:flex"
          >
            <span
              className={`h-1.5 w-1.5 ${
                soundEnabled ? 'bg-[#d49f63]' : 'bg-[#f2ede4]/35'
              }`}
              aria-hidden="true"
            />
            <span>{soundEnabled ? 'Audio On' : 'Audio Off'}</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeMood(nextMood.id)}
            title={`Lighting: ${currentMood.label}`}
            aria-label={`Switch lighting from ${currentMood.label} to ${nextMood.label}`}
            className="btn-outline font-tech hidden h-9 items-center px-3.5 text-[10.5px] uppercase tracking-[0.14em] sm:flex"
          >
            {currentMood.label}
          </button>

          <button
            type="button"
            onClick={onToggleExplore}
            className={`font-tech flex h-9 shrink-0 items-center whitespace-nowrap px-4 text-[10.5px] uppercase tracking-[0.14em] ${
              exploreMode ? 'btn-primary font-semibold' : 'btn-outline'
            }`}
          >
            {exploreMode ? 'Return to Tour' : 'Explore 3D'}
          </button>
        </div>
      </div>
    </header>
  );
}
