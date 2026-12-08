import { useMemo, useState } from 'react';
import {
  ARCHITECTURAL_FEATURES,
  JOURNEY_CHAPTERS,
  type ArchitecturalFeatureSpec,
  type JourneyChapterId,
  type JourneySceneChapter,
} from '../scene/cameraJourney';
import type { ProjectSpec } from '../data/siteData';

interface CinematicJourneyOverlayProps {
  scrollProgress: number;
  selectedProject: ProjectSpec;
  inspectFeature: ArchitecturalFeatureSpec | null;
  hoveredFeatureId: string | null;
  onOpenProjectModal: (id: ProjectSpec['id']) => void;
  onOpenDirectory: () => void;
  onCloseInspect: () => void;
  onNavigateChapter: (id: JourneyChapterId) => void;
  onEnterExplore: () => void;
}

function chapterVisibility(t: number, [start, end]: [number, number]): number {
  const fade = 0.03;
  if (t < start - fade || t > end + fade) return 0;
  if (t < start) return (t - (start - fade)) / fade;
  if (t > end) return 1 - (t - end) / fade;
  return 1;
}

export function CinematicJourneyOverlay({
  scrollProgress,
  selectedProject,
  inspectFeature,
  hoveredFeatureId,
  onOpenProjectModal,
  onOpenDirectory,
  onCloseInspect,
  onNavigateChapter,
  onEnterExplore,
}: CinematicJourneyOverlayProps) {
  const [notesExpanded, setNotesExpanded] = useState(false);

  const activeChapter: JourneySceneChapter = useMemo(() => {
    let best = JOURNEY_CHAPTERS[0];
    let bestVis = -1;
    for (const ch of JOURNEY_CHAPTERS) {
      const v = chapterVisibility(scrollProgress, ch.range);
      if (v > bestVis) {
        bestVis = v;
        best = ch;
      }
    }
    return best;
  }, [scrollProgress]);

  const hoveredFeature = useMemo(
    () => ARCHITECTURAL_FEATURES.find((f) => f.id === hoveredFeatureId) ?? null,
    [hoveredFeatureId],
  );

  const isArrival = activeChapter.id === 'arrival' && scrollProgress < 0.14;
  const isReveal = activeChapter.id === 'reveal' && scrollProgress > 0.9;
  const showScrollPrompt = scrollProgress < 0.05 && !inspectFeature;
  const pct = String(Math.round(Math.min(100, Math.max(0, scrollProgress * 100)))).padStart(
    2,
    '0',
  );

  return (
    <div className="pointer-events-none relative flex h-full w-full flex-col justify-between px-4 pb-6 pt-20 sm:px-8 sm:pb-8 sm:pt-24 lg:px-12 lg:pb-10">
      <div className="mx-auto flex w-full max-w-[1480px] flex-col items-center gap-2">
        <div
          className="control-dock font-tech flex items-center gap-3 px-4 py-1.5 text-[10px] uppercase tracking-[0.18em] text-[#e8e3d9]"
          aria-live="polite"
        >
          <span className="bg-[#b8844c] px-1.5 py-0.5 text-[9px] font-semibold text-[#111210]">
            {activeChapter.floorCode}
          </span>
          <span className="max-w-[180px] truncate font-sans text-[10.5px] font-medium tracking-[0.14em] sm:max-w-none">
            {activeChapter.spaceLabel}
          </span>
          <span
            className="hidden h-2.5 w-[1px] bg-[#f2ede4]/20 sm:inline-block"
            aria-hidden="true"
          />
          <span className="hidden text-[#a8a296] sm:inline">
            {activeChapter.elevationLabel}
          </span>
          <span
            className="hidden h-2.5 w-[1px] bg-[#f2ede4]/20 md:inline-block"
            aria-hidden="true"
          />
          <span className="hidden text-[#d49f63] md:inline">{pct}%</span>
        </div>

        {/* Quiet Hover Status Whisper when pointing at an interactive 3D architectural feature */}
        {hoveredFeature && !inspectFeature && (
          <div className="control-dock font-tech flex items-center gap-2 border-[#b8844c]/60 px-3 py-1 text-[9.5px] uppercase tracking-[0.16em] text-[#f2ede4]">
            <span className="text-[#d49f63]">{hoveredFeature.code}</span>
            <span>{hoveredFeature.name}</span>
            <span className="text-[#a8a296]">· Click to Inspect</span>
          </div>
        )}
      </div>

      {inspectFeature && (
        <div className="pointer-events-none mx-auto flex w-full max-w-[1480px] justify-end md:pr-14">
          <aside
            aria-label={`Inspecting ${inspectFeature.name}`}
            className="folio-limestone pointer-events-auto w-full max-w-[380px] border-l-[3px] border-[#8c5720] p-5 sm:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="font-tech text-[10px] uppercase tracking-[0.16em] text-[#8c5720]">
                  {inspectFeature.code} · {inspectFeature.elevation}
                </div>
                <h3 className="font-editorial mt-1 text-2xl font-medium leading-[1.08] text-[#141512]">
                  {inspectFeature.name}
                </h3>
                <div className="mt-1 text-[11px] font-medium uppercase tracking-[0.1em] text-[#58544c]">
                  {inspectFeature.zone}
                </div>
              </div>
              <button
                type="button"
                onClick={onCloseInspect}
                className="font-tech border border-[#141512]/25 px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-[#141512] transition-colors hover:bg-[#141512] hover:text-[#f2ede4]"
              >
                Close
              </button>
            </div>

            <div className="mt-3 border-t border-[#141512]/14 pt-3 text-[11px] font-medium uppercase tracking-[0.1em] text-[#8c5720]">
              {inspectFeature.material}
            </div>

            <p className="mt-2 text-[13px] leading-[1.65] text-[#3c3a35]">
              {inspectFeature.summary}
            </p>

            <div className="mt-4 grid grid-cols-3 gap-3 border-t border-[#141512]/14 pt-3">
              {inspectFeature.metrics.map((m) => (
                <div key={m.label}>
                  <div className="font-tech text-[9px] uppercase tracking-[0.12em] text-[#6b675e]">
                    {m.label}
                  </div>
                  <div className="font-tech mt-0.5 text-[12px] font-medium text-[#141512]">
                    {m.value}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-[#141512]/12 pt-3 text-[10.5px] text-[#58544c]">
              <span>Scroll to resume journey</span>
              <span className="font-tech uppercase tracking-[0.12em]">ESC</span>
            </div>
          </aside>
        </div>
      )}

      {/* Bottom Stage:
          - On Arrival & Final Reveal: refined architectural entry/exit framing.
          - Inside the Building: ultra-compact architectural floor whisper bar so the
            in-world 3D displays, maquettes, blueprint table & cutaway model take center stage! */}
      <div className="relative mx-auto flex w-full max-w-[1480px] items-end justify-between">
        <div
          className={`pointer-events-auto transition-all duration-300 ${
            inspectFeature ? 'opacity-25 sm:opacity-45' : 'opacity-100'
          }`}
        >
          {isArrival ? (
            <article className="folio-basalt w-full max-w-[430px] border-l-[3px] border-[#b8844c] p-5 sm:max-w-[460px] sm:p-7">
              <div className="flex items-center justify-between gap-3">
                <span className="font-tech text-[10px] uppercase tracking-[0.18em] text-[#d49f63]">
                  {activeChapter.eyebrow}
                </span>
                <span className="font-tech text-[10px] uppercase tracking-[0.12em] text-[#8e897f]">
                  {activeChapter.elevationLabel}
                </span>
              </div>
              <h1 className="font-editorial mt-2.5 text-3xl font-medium leading-[1.03] tracking-[-0.015em] text-[#f2ede4] sm:text-[42px]">
                {activeChapter.title}
              </h1>
              <p className="mt-2 text-[11.5px] font-medium uppercase tracking-[0.12em] text-[#d49f63]">
                {activeChapter.subtitle}
              </p>
              <p className="mt-3 text-[13px] font-light leading-[1.66] text-[#cfcac0]">
                {activeChapter.description}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigateChapter('lobby')}
                  className="btn-primary px-5 py-2.5 text-[11.5px] font-semibold uppercase tracking-[0.12em]"
                >
                  Enter Building →
                </button>
                <button
                  type="button"
                  onClick={onOpenDirectory}
                  className="btn-outline px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.12em]"
                >
                  Building Directory
                </button>
              </div>
            </article>
          ) : isReveal ? (
            <article className="folio-basalt w-full max-w-[430px] border-l-[3px] border-[#b8844c] p-5 sm:p-6">
              <div className="font-tech text-[10px] uppercase tracking-[0.18em] text-[#d49f63]">
                {activeChapter.eyebrow}
              </div>
              <h2 className="font-editorial mt-2 text-3xl font-medium leading-[1.06] text-[#f2ede4]">
                {activeChapter.title}
              </h2>
              <p className="mt-2 text-[13px] font-light leading-[1.64] text-[#cfcac0]">
                {activeChapter.description}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigateChapter('commission')}
                  className="btn-primary px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em]"
                >
                  Initiate Commission
                </button>
                <button
                  type="button"
                  onClick={onEnterExplore}
                  className="btn-outline px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.12em]"
                >
                  Free 3D Explore
                </button>
              </div>
            </article>
          ) : (
            /* INSIDE THE BUILDING: Minimalist Architectural Whisper Bar letting 3D Displays lead */
            <div className="w-full max-w-[360px] border-l-[2px] border-[#b8844c] bg-[#111210]/86 px-4 py-3 backdrop-blur-[2px]">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-tech text-[9px] uppercase tracking-[0.16em] text-[#d49f63]">
                    {activeChapter.floorCode} · {activeChapter.navLabel}
                  </div>
                  <div className="font-editorial mt-0.5 truncate text-[19px] font-medium leading-tight text-[#f2ede4]">
                    {activeChapter.subtitle}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setNotesExpanded((prev) => !prev)}
                  className="font-tech shrink-0 border border-[#f2ede4]/20 px-2 py-1 text-[9px] uppercase tracking-[0.14em] text-[#cfcac0] transition-colors hover:border-[#d49f63] hover:text-[#f2ede4]"
                >
                  {notesExpanded ? 'Hide' : 'Notes'}
                </button>
              </div>

              {notesExpanded && (
                <div className="mt-2.5 border-t border-[#f2ede4]/12 pt-2.5">
                  <p className="text-[12px] font-light leading-[1.6] text-[#cfcac0]">
                    {activeChapter.description}
                  </p>
                  <div className="mt-3 grid grid-cols-3 gap-2 border-t border-[#f2ede4]/10 pt-2.5">
                    {activeChapter.metrics.map((m) => (
                      <div key={m.label}>
                        <div className="font-tech text-[8.5px] uppercase tracking-[0.12em] text-[#8e897f]">
                          {m.label}
                        </div>
                        <div className="font-tech text-[11px] font-medium text-[#f2ede4]">
                          {m.value}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeChapter.id === 'gallery' && (
                <div className="mt-2.5 flex items-center justify-between border-t border-[#f2ede4]/12 pt-2">
                  <span className="font-tech text-[9px] uppercase tracking-[0.14em] text-[#9c968b]">
                    Click any 3D vitrine to inspect
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenProjectModal(selectedProject.id)}
                    className="font-tech text-[9.5px] uppercase tracking-[0.14em] text-[#d49f63] hover:underline"
                  >
                    Open 3D Studio →
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <div
          className={`pointer-events-none hidden flex-col items-center gap-2 pb-1 transition-opacity duration-500 lg:flex ${
            showScrollPrompt ? 'opacity-100' : 'opacity-0'
          }`}
          aria-hidden={!showScrollPrompt}
        >
          <span className="control-dock font-tech px-3.5 py-1.5 text-[9.5px] uppercase tracking-[0.2em] text-[#e8e3d9]">
            Scroll to Walk Through Every Floor
          </span>
          <div className="h-7 w-[1px] overflow-hidden bg-[#f2ede4]/22">
            <div className="scroll-cue-line h-1/2 w-full bg-[#d49f63]" />
          </div>
        </div>

        <div className="hidden w-24 sm:block" aria-hidden="true" />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-30 h-[2px] bg-[#f2ede4]/10"
      >
        <div
          className="h-full bg-[#b8844c] transition-[width] duration-75 ease-out"
          style={{ width: `${Math.min(100, Math.max(0, scrollProgress * 100))}%` }}
        />
      </div>
    </div>
  );
}
