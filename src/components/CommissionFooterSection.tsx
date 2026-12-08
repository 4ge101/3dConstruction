import { useState, type FormEvent } from 'react';
import {
  PROJECTS,
  SERVICES,
  type ProjectSpec,
  type ServiceDiscipline,
} from '../data/siteData';
import type { JourneyChapterId } from '../scene/cameraJourney';

interface CommissionFooterSectionProps {
  selectedProject: ProjectSpec;
  selectedService: ServiceDiscipline;
  onSelectProject: (id: ProjectSpec['id']) => void;
  onOpenProjectModal: (id: ProjectSpec['id']) => void;
  onSelectService: (id: ServiceDiscipline['id']) => void;
  onEnterExplore: () => void;
  onNavigateChapter: (id: JourneyChapterId) => void;
}

export function CommissionFooterSection({
  selectedProject,
  selectedService,
  onSelectProject,
  onOpenProjectModal,
  onSelectService,
  onEnterExplore,
  onNavigateChapter,
}: CommissionFooterSectionProps) {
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
    <div id="commission" className="pointer-events-auto relative z-20">
      <section className="border-t border-[#f2ede4]/14 bg-[#111210] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="mx-auto grid max-w-[1480px] gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#d9a466]">
                Selected Works
              </span>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => onOpenProjectModal(selectedProject.id)}
                  className="link-underline text-[11px] font-semibold uppercase tracking-[0.14em] text-[#d9a466] hover:text-[#f3efe6]"
                >
                  Open 3D Studio →
                </button>
                <button
                  type="button"
                  onClick={onEnterExplore}
                  className="link-underline text-[11px] font-semibold uppercase tracking-[0.14em] text-[#cfcac0] hover:text-[#f3efe6]"
                >
                  Free Explore
                </button>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-4 border-b border-[#f3efe6]/15">
              {PROJECTS.map((prj, i) => {
                const isSelected = selectedProject.id === prj.id;
                return (
                  <button
                    key={prj.id}
                    type="button"
                    data-active={isSelected}
                    onClick={() => onSelectProject(prj.id)}
                    className={`link-underline pb-3.5 text-left transition-colors ${
                      isSelected
                        ? 'text-[#f3efe6]'
                        : 'text-[#948f85] hover:text-[#e6e1d8]'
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

            <div className="mt-6">
              <div className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.14em] text-[#a39e93]">
                <span>{selectedProject.code}</span>
                <span className="tabular-nums text-[#8d887e]">{selectedProject.year}</span>
              </div>
              <h2 className="font-editorial mt-2 text-3xl font-medium tracking-[-0.015em] text-[#f2ede4] sm:text-4xl">
                {selectedProject.name}
              </h2>
              <p className="mt-1.5 text-[12.5px] font-medium text-[#d9a466]">
                {selectedProject.location} — {selectedProject.status}
              </p>
              <p className="mt-3.5 text-[14px] font-light leading-[1.72] text-[#cfcac0]">
                {selectedProject.summary}
              </p>
              <div className="mt-5 grid grid-cols-3 gap-4 border-t border-[#f3efe6]/12 pt-4">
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

          <div className="border-t border-[#f3efe6]/12 pt-10 lg:col-span-6 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0">
            <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#d9a466]">
              Integrated Disciplines
            </div>
            <div className="mt-4 divide-y divide-[#f3efe6]/12 border-y border-[#f3efe6]/14">
              {SERVICES.map((srv) => {
                const active = selectedService.id === srv.id;
                return (
                  <button
                    key={srv.id}
                    type="button"
                    onClick={() => onSelectService(srv.id)}
                    className={`row-interactive group flex w-full items-center justify-between py-3 text-left ${
                      active ? 'text-[#f3efe6]' : 'text-[#9a948a] hover:text-[#f3efe6]'
                    }`}
                  >
                    <span className="flex items-baseline gap-3.5">
                      <span className="text-[11px] font-semibold tabular-nums text-[#d9a466]">
                        {srv.index}
                      </span>
                      <span className="text-[14px] font-medium">{srv.title}</span>
                    </span>
                    <span
                      className={`h-[2px] bg-[#d9a466] transition-all duration-300 ${
                        active ? 'w-7 opacity-100' : 'w-0 opacity-0 group-hover:w-5 group-hover:opacity-75'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>

            <div className="mt-5">
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#d9a466]">
                {selectedService.zoneLabel}
              </div>
              <p className="mt-1.5 text-[15px] font-semibold text-[#f3efe6]">
                {selectedService.tagline}
              </p>
              <p className="mt-2 text-[13.5px] font-light leading-[1.7] text-[#cfcac0]">
                {selectedService.description}
              </p>
              <ul className="mt-4 space-y-1.5">
                {selectedService.capabilities.map((cap) => (
                  <li key={cap} className="flex items-center gap-2.5 text-[12.5px] text-[#ded9cf]">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#c48b4b]" aria-hidden="true" />
                    <span>{cap}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="relative grid lg:grid-cols-12">
        <div className="bg-[#f3efe6] px-6 py-16 text-[#141513] sm:px-10 lg:col-span-5 lg:px-14 lg:py-24">
          <div className="mx-auto max-w-md lg:ml-auto lg:mr-0">
            <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#945c1e]">
              Commission
            </div>
            <h2 className="font-editorial mt-3 text-4xl font-medium leading-[1.06] tracking-[-0.015em] text-[#141512] sm:text-[44px]">
              Initiate structural feasibility & delivery.
            </h2>
            <p className="mt-4 text-[14.5px] font-normal leading-[1.75] text-[#3f3d38]">
              Collaborate with our principal architects and civil directors for early-stage
              massing, structural value engineering, and turnkey high-rise delivery.
            </p>

            <div className="mt-9 space-y-5 border-t border-[#141513]/14 pt-6 text-xs">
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

        <div className="bg-[#121311] px-6 py-16 text-[#f3efe6] sm:px-10 lg:col-span-7 lg:px-16 lg:py-24 lg:pr-24">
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
                    onClick={() => onNavigateChapter('arrival')}
                    className="btn-primary rounded-full px-6 py-2.5 text-[12.5px] font-medium"
                  >
                    Replay Walkthrough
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
                    className="btn-primary px-7 py-3 text-[12px] font-semibold uppercase tracking-[0.14em]"
                  >
                    Send Inquiry
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      <footer className="border-t border-[#f3efe6]/10 bg-[#0d0e0c] px-5 py-7 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-[1480px] flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-4 text-[11px] font-medium uppercase tracking-[0.16em] text-[#9b968c]">
            <span className="text-[#f3efe6]">STRATA</span>
            <span>Zurich, New York, Singapore</span>
          </div>
          <div className="flex items-center gap-5 text-[11px] uppercase tracking-[0.12em] text-[#7d786e]">
            <button
              type="button"
              onClick={() => onNavigateChapter('arrival')}
              className="link-underline text-[#cfcac0] hover:text-[#f3efe6]"
            >
              Restart 3D Journey ↑
            </button>
            <span>© {new Date().getFullYear()} STRATA Structural Practice</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
