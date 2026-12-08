import { useState, type FormEvent } from 'react';
import {
  CONSTRUCTION_STAGES,
  PROJECTS,
  SERVICES,
  SITE_HOTSPOTS,
  type HotspotSpec,
  type ProjectSpec,
  type SectionId,
  type ServiceDiscipline,
} from '../data/siteData';

interface EditorialSectionsProps {
  selectedProject: ProjectSpec;
  selectedService: ServiceDiscipline;
  processStage: number;
  autoBuildRunning: boolean;
  activeHotspot: HotspotSpec | null;
  onSelectProject: (id: ProjectSpec['id']) => void;
  onSelectService: (id: ServiceDiscipline['id']) => void;
  onChangeProcessStage: (stage: number) => void;
  onToggleAutoBuild: () => void;
  onSelectHotspot: (spot: HotspotSpec | null) => void;
  onEnterExplore: () => void;
  onNavigate: (id: SectionId) => void;
}

export function EditorialSections({
  selectedProject,
  selectedService,
  processStage,
  autoBuildRunning,
  activeHotspot,
  onSelectProject,
  onSelectService,
  onChangeProcessStage,
  onToggleAutoBuild,
  onSelectHotspot,
  onEnterExplore,
  onNavigate,
}: EditorialSectionsProps) {
  const activeStageObj =
    CONSTRUCTION_STAGES.find((s) => s.stage === processStage) ?? CONSTRUCTION_STAGES[4];

  const [formState, setFormState] = useState({
    name: '',
    company: '',
    email: '',
    discipline: 'High-Rise Construction',
    scale: '$25M – $100M',
    brief: '',
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim() || !formState.email.trim() || !formState.brief.trim()) {
      setFormError('Please enter your name, work email, and a brief project outline.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formState.email)) {
      setFormError('Please enter a valid work email address.');
      return;
    }
    setFormError(null);
    const refId = `STR-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    setSubmittedRef(refId);
  };

  return (
    <main className="pointer-events-none relative z-10">
      {/* =========================================================
          01 HERO — TWO-TONE BASALT & LIMESTONE ARCHITECTURAL PLINTHS
         ========================================================= */}
      <section
        id="hero"
        data-section="hero"
        className="relative flex min-h-screen flex-col justify-end px-5 pb-10 pt-28 sm:px-8 lg:px-12 lg:pb-12"
      >
        <div className="relative mx-auto flex w-full max-w-[1480px] flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          {/* Primary Basalt Architectural Plinth */}
          <div className="folio-basalt pointer-events-auto max-w-[560px] border-l-[3px] border-[#c48b4b] p-7 sm:p-9 lg:p-10">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#d9a466]">
              Architectural Engineering & Construction
            </p>

            <h1 className="mt-3.5 text-3xl font-semibold leading-[1.08] tracking-[-0.03em] text-[#f3efe6] sm:text-5xl lg:text-[54px]">
              Architecture engineered to <span className="font-light text-[#d9a466]">endure.</span>
            </h1>

            <p className="mt-4 max-w-md text-[14.5px] font-light leading-[1.7] text-[#cfcac0]">
              STRATA unites structural engineering, architectural design, and turnkey construction
              for landmark towers and civic infrastructure worldwide.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="btn-primary rounded-full px-7 py-3 text-[13px] font-medium"
              >
                Start a Project
              </button>
              <button
                type="button"
                onClick={() => onNavigate('projects')}
                className="btn-outline rounded-full px-7 py-3 text-[13px] font-medium"
              >
                Selected Works
              </button>
            </div>
          </div>

          {/* Contrasting Warm Limestone Datum Block */}
          <div className="folio-limestone pointer-events-auto grid w-full max-w-md grid-cols-3 divide-x divide-[#141513]/14 px-6 py-5 sm:mr-24 lg:mr-28 lg:w-auto">
            <div className="pr-5">
              <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6b675e]">
                Elevation
              </div>
              <div className="mt-1.5 text-lg font-semibold tabular-nums tracking-tight text-[#141513]">
                46.8 m
              </div>
              <div className="mt-0.5 text-[11px] font-medium text-[#945c1e]">Level 14</div>
            </div>
            <div className="px-4 sm:px-5">
              <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6b675e]">
                Cranes
              </div>
              <div className="mt-1.5 whitespace-nowrap text-lg font-semibold tabular-nums tracking-tight text-[#141513]">
                02 Live
              </div>
              <div className="mt-0.5 whitespace-nowrap text-[11px] text-[#5a574f]">18 t Tip</div>
            </div>
            <div className="pl-5">
              <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6b675e]">
                Concrete
              </div>
              <div className="mt-1.5 text-lg font-semibold tabular-nums tracking-tight text-[#141513]">
                38.4k m³
              </div>
              <div className="mt-0.5 text-[11px] text-[#5a574f]">LEED Plat.</div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          02 PRACTICE — WARM LIMESTONE ARCHITECTURAL FOLIO
         ========================================================= */}
      <section
        id="about"
        data-section="about"
        className="flex min-h-screen items-center px-5 py-28 sm:px-8 lg:px-12"
      >
        <div className="mx-auto w-full max-w-[1480px]">
          <div className="folio-limestone pointer-events-auto max-w-[460px] border-l-[3px] border-[#945c1e] p-7 sm:p-9">
            <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#945c1e]">
              Architectural Practice
            </div>
            <h2 className="mt-3 text-3xl font-semibold leading-[1.12] tracking-[-0.025em] text-[#141513] sm:text-[34px]">
              Structural rigor, expressed in raw material.
            </h2>
            <p className="mt-4 text-[14px] font-normal leading-[1.72] text-[#3f3d38]">
              Founded by civil engineers and facade architects, STRATA removes the gap between
              drawing and construction. Every slab pour, steel truss node, and unitized glazing bay
              is coordinated from one structural model.
            </p>

            {/* Key Practice Credentials */}
            <div className="mt-7 grid grid-cols-3 gap-4 border-y border-[#141513]/14 py-5">
              <div>
                <div className="text-xl font-semibold tabular-nums text-[#141513]">48M+</div>
                <div className="mt-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6b675e]">
                  Sq Ft Built
                </div>
              </div>
              <div>
                <div className="text-xl font-semibold tabular-nums text-[#141513]">99.4%</div>
                <div className="mt-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6b675e]">
                  On Schedule
                </div>
              </div>
              <div>
                <div className="text-xl font-semibold tabular-nums text-[#945c1e]">26 yr</div>
                <div className="mt-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6b675e]">
                  Practice
                </div>
              </div>
            </div>

            {/* Interactive Architectural Detail Views */}
            <div className="mt-6">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6b675e]">
                  Architectural Detail Views
                </span>
                {activeHotspot && (
                  <button
                    type="button"
                    onClick={() => onSelectHotspot(null)}
                    className="link-underline text-[11px] font-semibold uppercase tracking-[0.14em] text-[#945c1e]"
                  >
                    Reset View
                  </button>
                )}
              </div>

              <div className="mt-3 divide-y divide-[#141513]/12 border-t border-[#141513]/12">
                {SITE_HOTSPOTS.map((spot, idx) => {
                  const selected = activeHotspot?.id === spot.id;
                  return (
                    <button
                      key={spot.id}
                      type="button"
                      onClick={() => onSelectHotspot(selected ? null : spot)}
                      className={`row-interactive group flex w-full items-center justify-between py-3.5 text-left ${
                        selected ? 'text-[#141513]' : 'text-[#3f3d38] hover:text-[#141513]'
                      }`}
                    >
                      <div className="flex items-baseline gap-3">
                        <span className="text-[11px] font-semibold tabular-nums text-[#945c1e]">
                          0{idx + 1}
                        </span>
                        <span className="text-[13.5px] font-medium">{spot.label}</span>
                      </div>
                      <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#6b675e] transition-colors duration-200 group-hover:text-[#945c1e]">
                        {spot.category}
                      </span>
                    </button>
                  );
                })}
              </div>

              {activeHotspot && (
                <div className="mt-4 border-l-2 border-[#945c1e] bg-[#141513]/[0.05] px-4 py-3">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#945c1e]">
                    {activeHotspot.metric}
                  </div>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#3f3d38]">
                    {activeHotspot.specs}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          03 WORKS — DEEP BASALT ARCHITECTURAL MONOGRAPH
         ========================================================= */}
      <section
        id="projects"
        data-section="projects"
        className="flex min-h-screen items-center px-5 py-28 sm:px-8 lg:px-12"
      >
        <div className="mx-auto w-full max-w-[1480px]">
          <div className="folio-basalt pointer-events-auto max-w-[470px] border-l-[3px] border-[#c48b4b] p-7 sm:p-9">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#d9a466]">
                Selected Works
              </span>
              <span className="text-[11px] uppercase tracking-[0.12em] text-[#948f85]">
                Portfolio
              </span>
            </div>

            {/* Smooth Animated Hairline Tabs */}
            <div className="mt-5 grid grid-cols-3 gap-4 border-b border-[#f3efe6]/15">
              {PROJECTS.map((prj, i) => {
                const isSelected = selectedProject.id === prj.id;
                return (
                  <button
                    key={prj.id}
                    type="button"
                    data-active={isSelected}
                    onClick={() => onSelectProject(prj.id)}
                    className={`link-underline pb-3.5 text-left transition-all duration-300 ${
                      isSelected
                        ? 'text-[#f3efe6]'
                        : 'text-[#948f85] hover:-translate-y-0.5 hover:text-[#e6e1d8]'
                    }`}
                  >
                    <div className="text-[10px] font-semibold tabular-nums text-[#d9a466]">
                      0{i + 1}
                    </div>
                    <div className="mt-0.5 truncate text-[13.5px] font-medium">
                      {prj.name.split(' ')[0]}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Monograph Spec Sheet */}
            <div className="mt-6">
              <div className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.14em] text-[#a39e93]">
                <span>{selectedProject.code}</span>
                <span className="tabular-nums text-[#8d887e]">{selectedProject.year}</span>
              </div>

              <h2 className="mt-2 text-3xl font-semibold leading-[1.12] tracking-[-0.025em] text-[#f3efe6] sm:text-[34px]">
                {selectedProject.name}
              </h2>

              <p className="mt-2 text-[12.5px] font-medium text-[#d9a466]">
                {selectedProject.location}, {selectedProject.status}
              </p>

              <p className="mt-4 text-[14px] font-light leading-[1.72] text-[#cfcac0]">
                {selectedProject.summary}
              </p>

              <div className="mt-6 space-y-3 border-t border-[#f3efe6]/14 pt-5 text-xs">
                <div className="flex justify-between gap-4">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#948f85]">
                    System
                  </span>
                  <span className="text-right text-[#eae5dc]">
                    {selectedProject.structuralSystem}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#948f85]">
                    Scale
                  </span>
                  <span className="text-right text-[#eae5dc]">
                    {selectedProject.height}, {selectedProject.area}
                  </span>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-3 gap-4 border-t border-[#f3efe6]/14 pt-5">
                {selectedProject.metrics.map((m) => (
                  <div key={m.label}>
                    <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#948f85]">
                      {m.label}
                    </div>
                    <div className="mt-1 text-sm font-medium tabular-nums text-[#f3efe6]">
                      {m.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          04 DISCIPLINES — RIGHT-ALIGNED WARM LIMESTONE FOLIO
         ========================================================= */}
      <section
        id="services"
        data-section="services"
        className="flex min-h-screen items-center px-5 py-28 sm:px-8 lg:px-12"
      >
        <div className="mx-auto flex w-full max-w-[1480px] justify-end md:pr-16 lg:pr-20">
          <div className="folio-limestone-right pointer-events-auto w-full max-w-[470px] border-r-[3px] border-[#945c1e] p-7 sm:p-9">
            <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#945c1e]">
              Integrated Disciplines
            </div>
            <h2 className="mt-3 text-3xl font-semibold leading-[1.12] tracking-[-0.025em] text-[#141513] sm:text-[34px]">
              One practice across every structural layer.
            </h2>

            <div className="mt-6 divide-y divide-[#141513]/12 border-y border-[#141513]/14">
              {SERVICES.map((srv) => {
                const active = selectedService.id === srv.id;
                return (
                  <button
                    key={srv.id}
                    type="button"
                    onClick={() => onSelectService(srv.id)}
                    className={`row-interactive group flex w-full items-center justify-between py-3.5 text-left ${
                      active ? 'text-[#141513]' : 'text-[#5a574f] hover:text-[#141513]'
                    }`}
                  >
                    <span className="flex items-baseline gap-3.5">
                      <span className="text-[11px] font-semibold tabular-nums text-[#945c1e]">
                        {srv.index}
                      </span>
                      <span className="text-[14px] font-medium">{srv.title}</span>
                    </span>
                    <span
                      className={`h-[2px] bg-[#945c1e] transition-all duration-300 ${
                        active ? 'w-7 opacity-100' : 'w-0 opacity-0 group-hover:w-5 group-hover:opacity-75'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>

            <div className="mt-6">
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#945c1e]">
                {selectedService.zoneLabel}
              </div>
              <p className="mt-2 text-[15px] font-semibold leading-snug text-[#141513]">
                {selectedService.tagline}
              </p>
              <p className="mt-2.5 text-[13.5px] font-normal leading-[1.7] text-[#3f3d38]">
                {selectedService.description}
              </p>

              <ul className="mt-5 space-y-2 border-t border-[#141513]/12 pt-4">
                {selectedService.capabilities.map((cap) => (
                  <li key={cap} className="flex items-center gap-3 text-[12.5px] font-medium text-[#2b2a26]">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#945c1e]" aria-hidden="true" />
                    <span>{cap}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          05 SEQUENCE — HORIZONTAL LIMESTONE ARCHITECTURAL DRAWING BAR
         ========================================================= */}
      <section
        id="process"
        data-section="process"
        className="flex min-h-screen flex-col justify-end px-5 pb-12 pt-28 sm:px-8 lg:px-12"
      >
        <div className="mx-auto w-full max-w-[1480px] sm:pr-24 lg:pr-28">
          <div className="folio-limestone pointer-events-auto max-w-[650px] border-l-[3px] border-[#945c1e] p-7 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#945c1e]">
                  Construction Sequence
                </div>
                <h2 className="mt-1.5 text-2xl font-semibold leading-[1.15] tracking-[-0.025em] text-[#141513] sm:text-3xl">
                  {activeStageObj.title}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onToggleAutoBuild}
                  className={`rounded-full px-4 py-1.5 text-[11.5px] font-medium tracking-[0.02em] ${
                    autoBuildRunning ? 'btn-dark' : 'btn-outline-light'
                  }`}
                >
                  {autoBuildRunning ? 'Stop' : 'Play Sequence'}
                </button>
                <button
                  type="button"
                  onClick={() => onChangeProcessStage(Math.max(1, processStage - 1))}
                  disabled={processStage <= 1}
                  aria-label="Previous construction stage"
                  className="btn-outline-light rounded-full px-3.5 py-1.5 text-[11.5px] font-medium disabled:pointer-events-none disabled:opacity-30"
                >
                  Prev
                </button>
                <button
                  type="button"
                  onClick={() => onChangeProcessStage(Math.min(5, processStage + 1))}
                  disabled={processStage >= 5}
                  aria-label="Next construction stage"
                  className="btn-outline-light rounded-full px-3.5 py-1.5 text-[11.5px] font-medium disabled:pointer-events-none disabled:opacity-30"
                >
                  Next
                </button>
              </div>
            </div>

            {/* Smooth Architectural Timeline Scrubber */}
            <div
              className="mt-6 grid grid-cols-5 gap-3"
              role="tablist"
              aria-label="Construction stages"
            >
              {CONSTRUCTION_STAGES.map((st) => {
                const completed = st.stage <= processStage;
                const current = st.stage === processStage;
                return (
                  <button
                    key={st.stage}
                    type="button"
                    role="tab"
                    aria-selected={current}
                    onClick={() => onChangeProcessStage(st.stage)}
                    className={`group pt-2 text-left transition-all duration-300 hover:-translate-y-0.5 ${
                      current ? 'text-[#141513]' : 'text-[#6b675e] hover:text-[#141513]'
                    }`}
                  >
                    <div className="h-[2.5px] w-full overflow-hidden bg-[#141513]/14 transition-all duration-300 group-hover:h-[4px]">
                      <div
                        className={`h-full transition-all duration-500 ${
                          current
                            ? 'w-full bg-[#945c1e]'
                            : completed
                              ? 'w-full bg-[#141513]/65'
                              : 'w-0 group-hover:w-1/3 group-hover:bg-[#141513]/30'
                        }`}
                      />
                    </div>
                    <div className="mt-2.5 text-[10px] font-semibold tabular-nums">0{st.stage}</div>
                    <div className="hidden truncate text-[12px] font-medium sm:block">
                      {st.title.split(' ')[0]}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6b675e]">
              <span className="text-[#945c1e]">{activeStageObj.elevation}</span>
              <span>{activeStageObj.duration}</span>
            </div>

            <p className="mt-2.5 text-[13.5px] font-normal leading-[1.7] text-[#3f3d38]">
              {activeStageObj.description}
            </p>

            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t border-[#141513]/12 pt-3.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#2b2a26]">
              {activeStageObj.structuralHighlights.map((item) => (
                <span key={item} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#945c1e]" aria-hidden="true" />
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          06 COMMISSION — SPLIT LIMESTONE / BASALT ARCHITECTURAL BAND
         ========================================================= */}
      <section
        id="contact"
        data-section="contact"
        className="pointer-events-auto relative grid lg:grid-cols-12"
      >
        {/* Left: Warm Limestone Studio Column */}
        <div className="bg-[#f3efe6] px-6 py-20 text-[#141513] sm:px-10 lg:col-span-5 lg:px-14 lg:py-28">
          <div className="mx-auto max-w-md lg:ml-auto lg:mr-0">
            <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#945c1e]">
              Commission
            </div>
            <h2 className="mt-3 text-3xl font-semibold leading-[1.12] tracking-[-0.025em] text-[#141513] sm:text-[36px]">
              Initiate structural feasibility & delivery.
            </h2>
            <p className="mt-4 text-[14.5px] font-normal leading-[1.75] text-[#3f3d38]">
              Collaborate with our principal architects and civil directors for early-stage
              massing, structural value engineering, and turnkey high-rise delivery.
            </p>

            <div className="mt-10 space-y-5 border-t border-[#141513]/14 pt-6 text-xs">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#945c1e]">
                    Zurich Studio
                  </div>
                  <div className="mt-1 text-[13px] font-medium text-[#141513]">
                    Hardturmstrasse 161, 8005 Zurich, Switzerland
                  </div>
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6b675e]">
                  CET
                </span>
              </div>
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#945c1e]">
                  International Desks
                </div>
                <div className="mt-1 text-[13px] font-medium text-[#141513]">
                  New York, 432 Park South
                </div>
                <div className="mt-0.5 text-[13px] font-medium text-[#141513]">
                  Singapore, Marina Bay
                </div>
              </div>
              <div className="flex flex-wrap gap-x-6 gap-y-1 border-t border-[#141513]/12 pt-4 text-[13px] font-medium text-[#141513]">
                <a
                  href="mailto:studio@strata-construct.ch"
                  className="link-underline transition-colors hover:text-[#945c1e]"
                >
                  studio@strata-construct.ch
                </a>
                <span className="tabular-nums text-[#5a574f]">+41 44 580 24 00</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Deep Basalt Consultation Column */}
        <div className="bg-[#121311] px-6 py-20 text-[#f3efe6] sm:px-10 lg:col-span-7 lg:px-16 lg:py-28 lg:pr-28">
          <div className="mx-auto max-w-2xl lg:mx-0">
            {submittedRef ? (
              <div className="py-4">
                <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#d9a466]">
                  Inquiry Logged {submittedRef}
                </div>
                <h3 className="mt-3 text-2xl font-semibold leading-[1.2] tracking-[-0.02em] text-[#f3efe6]">
                  Thank you, {formState.name}. Your structural brief has been logged.
                </h3>
                <p className="mt-3 max-w-lg text-[14.5px] font-light leading-[1.7] text-[#cfcac0]">
                  A Principal Director for{' '}
                  <span className="text-[#f3efe6]">{formState.discipline}</span> ({formState.scale})
                  will review your scope and reply to{' '}
                  <span className="text-[#d9a466]">{formState.email}</span> within one business day.
                </p>
                <div className="mt-8 flex flex-wrap gap-3.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedRef(null);
                      setFormState({
                        name: '',
                        company: '',
                        email: '',
                        discipline: 'High-Rise Construction',
                        scale: '$25M – $100M',
                        brief: '',
                      });
                    }}
                    className="btn-outline rounded-full px-6 py-2.5 text-[12.5px] font-medium"
                  >
                    New Inquiry
                  </button>
                  <button
                    type="button"
                    onClick={onEnterExplore}
                    className="btn-primary rounded-full px-6 py-2.5 text-[12.5px] font-medium"
                  >
                    Explore Site
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleFormSubmit} noValidate className="space-y-6">
                <div className="flex items-center justify-between border-b border-[#f3efe6]/14 pb-3.5">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#d9a466]">
                    Project Consultation Brief
                  </span>
                  <span className="text-[11px] uppercase tracking-[0.14em] text-[#948f85]">
                    Confidential
                  </span>
                </div>

                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="rfp-name"
                      className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[#a39e93]"
                    >
                      Full Name *
                    </label>
                    <input
                      id="rfp-name"
                      type="text"
                      required
                      value={formState.name}
                      onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                      placeholder="Elena Vance"
                      className="mt-2 w-full border-b border-[#f3efe6]/22 bg-transparent pb-2.5 pt-1 text-sm text-[#f3efe6] placeholder-[#6e6a62] transition-colors duration-200 hover:border-[#f3efe6]/45 focus:border-[#d9a466] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="rfp-company"
                      className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[#a39e93]"
                    >
                      Organization
                    </label>
                    <input
                      id="rfp-company"
                      type="text"
                      value={formState.company}
                      onChange={(e) => setFormState({ ...formState, company: e.target.value })}
                      placeholder="Helvetia Urban Properties"
                      className="mt-2 w-full border-b border-[#f3efe6]/22 bg-transparent pb-2.5 pt-1 text-sm text-[#f3efe6] placeholder-[#6e6a62] transition-colors duration-200 hover:border-[#f3efe6]/45 focus:border-[#d9a466] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-6 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="rfp-email"
                      className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[#a39e93]"
                    >
                      Work Email *
                    </label>
                    <input
                      id="rfp-email"
                      type="email"
                      required
                      value={formState.email}
                      onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                      placeholder="e.vance@domain.ch"
                      className="mt-2 w-full border-b border-[#f3efe6]/22 bg-transparent pb-2.5 pt-1 text-sm text-[#f3efe6] placeholder-[#6e6a62] transition-colors duration-200 hover:border-[#f3efe6]/45 focus:border-[#d9a466] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="rfp-discipline"
                      className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[#a39e93]"
                    >
                      Scope
                    </label>
                    <select
                      id="rfp-discipline"
                      value={formState.discipline}
                      onChange={(e) => setFormState({ ...formState, discipline: e.target.value })}
                      className="mt-2 w-full cursor-pointer border-b border-[#f3efe6]/22 bg-[#121311] pb-2.5 pt-1 text-sm text-[#f3efe6] transition-colors duration-200 hover:border-[#f3efe6]/45 focus:border-[#d9a466] focus:outline-none"
                    >
                      <option>High-Rise Construction</option>
                      <option>Architectural Design & Envelope</option>
                      <option>Structural Engineering</option>
                      <option>Transit & Urban Infrastructure</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="rfp-scale"
                      className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[#a39e93]"
                    >
                      Estimated CapEx
                    </label>
                    <select
                      id="rfp-scale"
                      value={formState.scale}
                      onChange={(e) => setFormState({ ...formState, scale: e.target.value })}
                      className="mt-2 w-full cursor-pointer border-b border-[#f3efe6]/22 bg-[#121311] pb-2.5 pt-1 text-sm text-[#f3efe6] transition-colors duration-200 hover:border-[#f3efe6]/45 focus:border-[#d9a466] focus:outline-none"
                    >
                      <option>$10M – $25M</option>
                      <option>$25M – $100M</option>
                      <option>$100M – $350M</option>
                      <option>$350M+ Landmark</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="rfp-brief"
                    className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[#a39e93]"
                  >
                    Site Location & Structural Brief *
                  </label>
                  <textarea
                    id="rfp-brief"
                    rows={3}
                    required
                    value={formState.brief}
                    onChange={(e) => setFormState({ ...formState, brief: e.target.value })}
                    placeholder="Outline parcel dimensions, target floor count, structural objectives, and schedule..."
                    className="mt-2 w-full border-b border-[#f3efe6]/22 bg-transparent pb-2.5 pt-1 text-sm text-[#f3efe6] placeholder-[#6e6a62] transition-colors duration-200 hover:border-[#f3efe6]/45 focus:border-[#d9a466] focus:outline-none"
                  />
                </div>

                {formError && (
                  <p className="text-xs font-medium text-[#e08b6e]" role="alert">
                    {formError}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <span className="text-[11px] text-[#948f85]">
                    Principal review within 24 hours.
                  </span>
                  <button
                    type="submit"
                    className="btn-primary rounded-full px-7 py-3 text-[13px] font-medium"
                  >
                    Send Inquiry
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Quiet Architectural Colophon Footer */}
      <footer className="pointer-events-auto border-t border-[#f3efe6]/10 bg-[#0d0e0c] px-5 py-7 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-[1480px] flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-4 text-[11px] font-medium uppercase tracking-[0.16em] text-[#9b968c]">
            <span className="text-[#f3efe6]">STRATA</span>
            <span>Zurich, New York, Singapore</span>
          </div>
          <div className="text-[11px] uppercase tracking-[0.12em] text-[#7d786e]">
            © {new Date().getFullYear()} STRATA Structural Practice
          </div>
        </div>
      </footer>
    </main>
  );
}
