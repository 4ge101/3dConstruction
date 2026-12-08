import { useState } from 'react';
import { NAV_CHAPTERS, type JourneyChapterId } from '../scene/cameraJourney';

interface SpatialNavRailProps {
  activeChapter: JourneyChapterId;
  onNavigate: (id: JourneyChapterId) => void;
}

export function SpatialNavRail({ activeChapter, onNavigate }: SpatialNavRailProps) {
  const [expanded, setExpanded] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeIndex = Math.max(
    0,
    NAV_CHAPTERS.findIndex((item) => item.id === activeChapter),
  );
  const activeItem = NAV_CHAPTERS[activeIndex] ?? NAV_CHAPTERS[0];

  return (
    <>
      {/* Desktop: Architectural Building Elevator / Floor Elevation Rail */}
      <aside
        aria-label="Building Floor Navigation"
        onMouseEnter={() => setExpanded(true)}
        onMouseLeave={() => setExpanded(false)}
        onFocus={() => setExpanded(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setExpanded(false);
          }
        }}
        className="spatial-rail-stage pointer-events-auto fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 md:block lg:right-9"
      >
        <nav
          className={`spatial-rail transition-all duration-300 ${
            expanded
              ? 'folio-basalt-subtle border-r-[2px] border-[#b8844c] px-4 py-3.5 shadow-[0_24px_48px_-16px_rgba(0,0,0,0.8)]'
              : 'px-2 py-2'
          }`}
        >
          <ul className="relative flex flex-col gap-1.5">
            {NAV_CHAPTERS.map((item) => {
              const isActive = item.id === activeChapter;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    aria-current={isActive ? 'step' : undefined}
                    className="group flex w-full items-center justify-end gap-3 py-1.5 text-right focus:outline-none"
                  >
                    <span
                      className={`whitespace-nowrap text-[11px] uppercase tracking-[0.12em] transition-all duration-300 ${
                        expanded
                          ? isActive
                            ? 'translate-x-0 font-medium text-[#f2ede4] opacity-100'
                            : 'translate-x-0 font-normal text-[#a39e93] opacity-100 group-hover:-translate-x-1 group-hover:text-[#f2ede4]'
                          : isActive
                            ? 'translate-x-0 border border-[#f2ede4]/16 bg-[#111210]/92 px-2.5 py-0.5 font-medium text-[#f2ede4] opacity-100'
                            : 'pointer-events-none translate-x-2 opacity-0'
                      }`}
                    >
                      <span className="font-tech mr-1.5 text-[9.5px] text-[#d49f63]">
                        {item.floorCode}
                      </span>
                      {item.label}
                    </span>

                    <span className="relative flex h-4 w-7 items-center justify-end">
                      <span
                        className={`block transition-all duration-300 ${
                          isActive
                            ? 'h-[2px] w-7 bg-[#d49f63]'
                            : 'h-[1.5px] w-3 bg-[#f2ede4]/45 group-hover:w-6 group-hover:bg-[#f2ede4]'
                        }`}
                      />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>

      {/* Mobile: Compact Architectural Floor Switcher */}
      <div className="pointer-events-auto fixed bottom-4 right-4 z-30 md:hidden">
        {mobileOpen && (
          <div className="control-dock mb-2 w-52 p-1.5">
            <nav aria-label="Mobile building floors" className="flex flex-col">
              {NAV_CHAPTERS.map((item) => {
                const isActive = item.id === activeChapter;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onNavigate(item.id);
                      setMobileOpen(false);
                    }}
                    className={`flex items-center justify-between px-3 py-2 text-left text-[11.5px] uppercase tracking-[0.12em] transition-colors ${
                      isActive
                        ? 'bg-[#f2ede4]/12 font-medium text-[#f2ede4]'
                        : 'text-[#a8a296] hover:text-[#f2ede4]'
                    }`}
                  >
                    <span>
                      <span className="font-tech mr-2 text-[9.5px] text-[#d49f63]">
                        {item.floorCode}
                      </span>
                      {item.label}
                    </span>
                    {isActive && <span className="h-1.5 w-1.5 bg-[#d49f63]" />}
                  </button>
                );
              })}
            </nav>
          </div>
        )}

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          className="btn-outline font-tech ml-auto flex items-center gap-2 px-3.5 py-2 text-[10.5px] uppercase tracking-[0.14em]"
        >
          <span className="text-[#d49f63]">{activeItem.floorCode}</span>
          <span>{activeItem.label}</span>
        </button>
      </div>
    </>
  );
}
