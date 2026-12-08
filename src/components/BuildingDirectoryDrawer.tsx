import { useEffect } from 'react';
import {
  JOURNEY_CHAPTERS,
  NAV_CHAPTERS,
  type JourneyChapterId,
} from '../scene/cameraJourney';
import { COMPANY_INFO, PROJECTS, type ProjectSpec } from '../data/siteData';

interface BuildingDirectoryDrawerProps {
  open: boolean;
  activeChapter: JourneyChapterId;
  onClose: () => void;
  onNavigateChapter: (id: JourneyChapterId) => void;
  onOpenProject: (id: ProjectSpec['id']) => void;
  onEnterExplore: () => void;
}

export function BuildingDirectoryDrawer({
  open,
  activeChapter,
  onClose,
  onNavigateChapter,
  onOpenProject,
  onEnterExplore,
}: BuildingDirectoryDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Building Architectural Directory"
      className="fixed inset-0 z-50 flex justify-end bg-[#0a0b09]/72 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-[440px] flex-col justify-between overflow-y-auto border-l border-[#b8844c]/40 bg-[#121311] p-6 text-[#f2ede4] shadow-[-28px_0_72px_-16px_rgba(0,0,0,0.9)] sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <div className="flex items-start justify-between border-b border-[#f2ede4]/14 pb-4">
            <div>
              <div className="font-tech text-[10px] uppercase tracking-[0.2em] text-[#d49f63]">
                Meridian Structural Tower
              </div>
              <h2 className="font-editorial mt-1 text-3xl font-medium text-[#f2ede4]">
                Building Directory
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="btn-outline font-tech px-3 py-1.5 text-[10px] uppercase tracking-[0.14em]"
            >
              Close
            </button>
          </div>

          <div className="mt-5">
            <div className="font-tech text-[9.5px] uppercase tracking-[0.16em] text-[#8e897f]">
              Spatial Floor Index · Click to Navigate
            </div>
            <div className="mt-2.5 divide-y divide-[#f2ede4]/10 border-y border-[#f2ede4]/14">
              {NAV_CHAPTERS.map((nav) => {
                const chapter = JOURNEY_CHAPTERS.find((c) => c.id === nav.id);
                const isActive = activeChapter === nav.id;
                return (
                  <button
                    key={nav.id}
                    type="button"
                    onClick={() => {
                      onNavigateChapter(nav.id);
                      onClose();
                    }}
                    className={`row-interactive group flex w-full items-center justify-between py-3 text-left ${
                      isActive ? 'text-[#f2ede4]' : 'text-[#b5afa3] hover:text-[#f2ede4]'
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <span
                        className={`font-tech flex w-11 items-center justify-center border py-0.5 text-[10px] font-semibold tracking-[0.08em] ${
                          isActive
                            ? 'border-[#d49f63] bg-[#b8844c] text-[#111210]'
                            : 'border-[#f2ede4]/20 text-[#d49f63] group-hover:border-[#d49f63]'
                        }`}
                      >
                        {nav.floorCode}
                      </span>
                      <div>
                        <div className="text-[13.5px] font-medium">{nav.label}</div>
                        <div className="text-[11px] text-[#8e897f]">
                          {chapter
                            ? chapter.subtitle
                            : 'Full Structural Brief & Zurich/NYC/SGP Studios'}
                        </div>
                      </div>
                    </div>
                    <span className="font-tech text-[9.5px] text-[#8e897f]">
                      {chapter ? chapter.elevationLabel : 'RFP'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6">
            <div className="font-tech text-[9.5px] uppercase tracking-[0.16em] text-[#8e897f]">
              Interactive 3D Project Maquettes
            </div>
            <div className="mt-2.5 grid gap-2">
              {PROJECTS.map((prj) => (
                <button
                  key={prj.id}
                  type="button"
                  onClick={() => {
                    onOpenProject(prj.id);
                    onClose();
                  }}
                  className="group flex items-center justify-between border border-[#f2ede4]/14 bg-[#181915] px-3.5 py-2.5 text-left transition-colors hover:border-[#d49f63]"
                >
                  <div>
                    <div className="font-tech text-[9px] uppercase tracking-[0.14em] text-[#d49f63]">
                      {prj.code} · {prj.year}
                    </div>
                    <div className="mt-0.5 text-[13px] font-medium text-[#f2ede4]">
                      {prj.name}
                    </div>
                  </div>
                  <span className="font-tech text-[9.5px] uppercase tracking-[0.12em] text-[#cfcac0] group-hover:text-[#d49f63]">
                    3D Studio →
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-[#f2ede4]/14 pt-5">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                onNavigateChapter('arrival');
                onClose();
              }}
              className="btn-primary font-tech flex-1 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.12em]"
            >
              Main Entrance
            </button>
            <button
              type="button"
              onClick={() => {
                onEnterExplore();
                onClose();
              }}
              className="btn-outline font-tech flex-1 px-3 py-2 text-[10px] uppercase tracking-[0.12em]"
            >
              Free 3D Orbit
            </button>
          </div>
          <div className="font-tech mt-4 flex items-center justify-between text-[10px] text-[#8e897f]">
            <span>{COMPANY_INFO.email}</span>
            <span>{COMPANY_INFO.phone}</span>
          </div>
        </div>
      </aside>
    </div>
  );
}
