import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  PROJECTS,
  SERVICES,
  type CameraShot,
  type HotspotSpec,
  type LightingMood,
  type ProjectSpec,
  type ServiceDiscipline,
} from './data/siteData';
import {
  ARCHITECTURAL_FEATURES,
  getChapterForProgress,
  JOURNEY_CHAPTERS,
  NAV_CHAPTERS,
  type ArchitecturalFeatureSpec,
  type JourneyChapterId,
} from './scene/cameraJourney';
import { architecturalAudio } from './audio/architecturalAudio';
import { ConstructionScene } from './scene/ConstructionScene';
import { Navbar } from './components/Navbar';
import { CinematicJourneyOverlay } from './components/CinematicJourneyOverlay';
import { CommissionFooterSection } from './components/CommissionFooterSection';
import { ExploreHud } from './components/ExploreHud';
import { LoadingOverlay } from './components/LoadingOverlay';
import { SpatialNavRail } from './components/SpatialNavRail';
import { ViewCubeGizmo } from './components/ViewCubeGizmo';
import { ProjectExplorerModal } from './components/ProjectExplorerModal';
import { BuildingDirectoryDrawer } from './components/BuildingDirectoryDrawer';
import {
  isWebGLAvailable,
  SceneErrorBoundary,
} from './components/SceneErrorBoundary';

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const [webglSupported] = useState<boolean>(() => isWebGLAvailable());
  const [lightingMood, setLightingMood] = useState<LightingMood>('golden');
  const [exploreMode, setExploreMode] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [motionPaused, setMotionPaused] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  // High-frequency scroll progress ref (read inside R3F useFrame with zero React re-renders)
  const scrollProgressRef = useRef(0);
  // Throttled UI state for synchronized floor exhibitions & progress hairline
  const [scrollProgress, setScrollProgress] = useState(0);
  const [scrollTick, setScrollTick] = useState(0);
  const [inCommissionSection, setInCommissionSection] = useState(false);

  // In-journey architectural inspection state (preserves user scroll position!)
  const [inspectFeature, setInspectFeature] =
    useState<ArchitecturalFeatureSpec | null>(null);
  const [hoveredFeatureId, setHoveredFeatureId] = useState<string | null>(null);
  const inspectStartProgressRef = useRef<number | null>(null);

  // Spatial exhibition interactive states (Projects Gallery, Level 01 Services, Level 02 Cutaway)
  const [selectedProjectId, setSelectedProjectId] =
    useState<ProjectSpec['id']>('meridian');
  const [activeProjectModalId, setActiveProjectModalId] =
    useState<ProjectSpec['id'] | null>(null);
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const [selectedServiceId, setSelectedServiceId] =
    useState<ServiceDiscipline['id']>('construction');
  const [processStage, setProcessStage] = useState<number>(5);
  const [autoBuildRunning, setAutoBuildRunning] = useState<boolean>(false);

  const [activeHotspot, setActiveHotspot] = useState<HotspotSpec | null>(null);
  const [exploreShot, setExploreShot] = useState<CameraShot | null>(null);

  const pinStageRef = useRef<HTMLElement>(null);
  const commissionAnchorRef = useRef<HTMLDivElement>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const scrollTweenRef = useRef<gsap.core.Tween | null>(null);
  const viewCubeRef = useRef<HTMLDivElement>(null);

  const selectedProject = useMemo(
    () => PROJECTS.find((p) => p.id === selectedProjectId) ?? PROJECTS[0],
    [selectedProjectId],
  );
  const activeModalProject = useMemo(
    () =>
      activeProjectModalId
        ? PROJECTS.find((p) => p.id === activeProjectModalId) ?? null
        : null,
    [activeProjectModalId],
  );
  const selectedService = useMemo(
    () => SERVICES.find((s) => s.id === selectedServiceId) ?? SERVICES[0],
    [selectedServiceId],
  );

  // Respect live OS reduced-motion preference changes
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setMotionPaused(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Level 02 5-Phase Structural Cutaway Auto-Build Sequence interval
  useEffect(() => {
    if (!autoBuildRunning) return;
    const timer = window.setInterval(() => {
      setProcessStage((prev) => (prev >= 5 ? 1 : prev + 1));
    }, 1800);
    return () => window.clearInterval(timer);
  }, [autoBuildRunning]);

  // Sync opt-in soundscape and suspend cleanly when tab is backgrounded
  useEffect(() => {
    architecturalAudio.setEnabled(soundEnabled && !motionPaused, scrollProgressRef.current);
  }, [soundEnabled, motionPaused]);

  useEffect(() => {
    const onVis = () =>
      architecturalAudio.setPausedForTab(document.visibilityState === 'hidden');
    document.addEventListener('visibilitychange', onVis);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      architecturalAudio.dispose();
    };
  }, []);

  // Lock page scroll while in Free 3D Explore Mode so wheel zooms OrbitControls cleanly
  useEffect(() => {
    if (exploreMode) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prev;
      };
    }
    return undefined;
  }, [exploreMode]);

  // Cancel any programmatic chapter scroll tween immediately when user manually scrolls or touches
  useEffect(() => {
    const cancelScrollTween = () => {
      if (scrollTweenRef.current) {
        scrollTweenRef.current.kill();
        scrollTweenRef.current = null;
      }
    };
    window.addEventListener('wheel', cancelScrollTween, { passive: true });
    window.addEventListener('touchstart', cancelScrollTween, { passive: true });
    return () => {
      window.removeEventListener('wheel', cancelScrollTween);
      window.removeEventListener('touchstart', cancelScrollTween);
    };
  }, []);

  // Core GSAP ScrollTrigger pinning the spatial building stage & mapping scroll -> floor walkthrough
  useEffect(() => {
    const pinEl = pinStageRef.current;
    if (!pinEl) return;

    let rafId = 0;
    let lastUiVal = -1;

    const st = ScrollTrigger.create({
      trigger: pinEl,
      start: 'top top',
      end: () => {
        const isMobile = window.innerWidth < 768;
        const multiplier = isMobile ? 5.2 : 7.4;
        return `+=${Math.round(window.innerHeight * multiplier)}`;
      },
      pin: true,
      anticipatePin: 1,
      scrub: motionPaused ? 0 : 0.85,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        scrollProgressRef.current = self.progress;
        architecturalAudio.updateProgress(self.progress);

        // Automatically release in-place inspection if the user scrolls forward/back
        if (
          inspectStartProgressRef.current !== null &&
          Math.abs(self.progress - inspectStartProgressRef.current) > 0.022
        ) {
          inspectStartProgressRef.current = null;
          setInspectFeature(null);
        }

        if (!rafId) {
          rafId = window.requestAnimationFrame(() => {
            rafId = 0;
            const p = scrollProgressRef.current;
            if (Math.abs(p - lastUiVal) > 0.0012 || p === 0 || p === 1) {
              lastUiVal = p;
              setScrollProgress(p);
            }
            if (motionPaused) {
              setScrollTick((prev) => prev + 1);
            }
          });
        }
      },
    });

    scrollTriggerRef.current = st;

    const onWindowScroll = () => {
      const commEl = commissionAnchorRef.current;
      if (!commEl) return;
      const rect = commEl.getBoundingClientRect();
      setInCommissionSection(rect.top < window.innerHeight * 0.55);
    };
    window.addEventListener('scroll', onWindowScroll, { passive: true });
    onWindowScroll();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onWindowScroll);
      st.kill();
      scrollTriggerRef.current = null;
    };
  }, [motionPaused]);

  // Smoothly scrub along the 3D building journey to any floor or exhibition chapter
  const handleNavigateChapter = useCallback(
    (id: JourneyChapterId) => {
      setExploreMode(false);
      setActiveHotspot(null);
      setInspectFeature(null);
      setDirectoryOpen(false);
      inspectStartProgressRef.current = null;
      setExploreShot(null);

      window.requestAnimationFrame(() => {
        const st = scrollTriggerRef.current;
        let targetY = 0;

        if (id === 'commission') {
          if (commissionAnchorRef.current) {
            targetY =
              commissionAnchorRef.current.getBoundingClientRect().top +
              window.scrollY;
          } else if (st) {
            targetY = st.end + 80;
          }
        } else {
          const ch = JOURNEY_CHAPTERS.find((c) => c.id === id) ?? JOURNEY_CHAPTERS[0];
          if (st) {
            targetY = st.start + (st.end - st.start) * ch.anchorProgress;
          }
        }

        if (scrollTweenRef.current) {
          scrollTweenRef.current.kill();
          scrollTweenRef.current = null;
        }

        if (motionPaused) {
          window.scrollTo(0, targetY);
          return;
        }

        const dist = Math.abs(targetY - window.scrollY);
        const duration = Math.min(2.35, Math.max(0.75, dist / 2400));
        const proxy = { y: window.scrollY };
        scrollTweenRef.current = gsap.to(proxy, {
          y: targetY,
          duration,
          ease: 'power2.inOut',
          onUpdate: () => window.scrollTo(0, proxy.y),
          onComplete: () => {
            scrollTweenRef.current = null;
          },
        });
      });
    },
    [motionPaused],
  );

  // Inspect an architectural component in place without losing scroll position
  const handleInspectFeature = useCallback((feat: ArchitecturalFeatureSpec) => {
    setInspectFeature((prev) => {
      if (prev?.id === feat.id) {
        inspectStartProgressRef.current = null;
        return null;
      }
      inspectStartProgressRef.current = scrollProgressRef.current;
      return feat;
    });
  }, []);

  const handleInspectFeatureById = useCallback(
    (featureId: string) => {
      if (exploreMode) return;
      const feat = ARCHITECTURAL_FEATURES.find((f) => f.id === featureId);
      if (!feat) return;
      handleInspectFeature(feat);
    },
    [exploreMode, handleInspectFeature],
  );

  const handleCloseInspect = useCallback(() => {
    inspectStartProgressRef.current = null;
    setInspectFeature(null);
  }, []);

  const handleSelectProject = useCallback(
    (id: ProjectSpec['id']) => {
      setSelectedProjectId(id);
      setActiveHotspot(null);
      const prj = PROJECTS.find((p) => p.id === id);
      if (exploreMode && prj) {
        setExploreShot({ ...prj.camera });
      }
    },
    [exploreMode],
  );

  const handleOpenProjectModal = useCallback((id: ProjectSpec['id']) => {
    setSelectedProjectId(id);
    setActiveProjectModalId(id);
  }, []);

  const handleInspectProjectOnSite = useCallback((project: ProjectSpec) => {
    setActiveProjectModalId(null);
    setSelectedProjectId(project.id);
    setActiveHotspot(null);
    setInspectFeature(null);
    inspectStartProgressRef.current = null;
    setExploreMode(true);
    setExploreShot({ ...project.camera });
  }, []);

  const handleChangeProcessStage = useCallback((stage: number) => {
    setAutoBuildRunning(false);
    setProcessStage(stage);
  }, []);

  const handleToggleAutoBuild = useCallback(() => {
    setAutoBuildRunning((prev) => {
      const next = !prev;
      if (next) {
        setProcessStage((cur) => (cur >= 5 ? 1 : cur + 1));
      }
      return next;
    });
  }, []);

  const handleSelectHotspot = useCallback((spot: HotspotSpec | null) => {
    setActiveHotspot(spot);
    if (spot) {
      setExploreShot({ ...spot.camera });
    }
  }, []);

  const handleToggleExplore = useCallback(() => {
    setExploreMode((prev) => {
      const next = !prev;
      setExploreShot(null);
      setInspectFeature(null);
      setDirectoryOpen(false);
      inspectStartProgressRef.current = null;
      if (!next) {
        setActiveHotspot(null);
      }
      return next;
    });
  }, []);

  const handleSnapView = useCallback((shot: CameraShot) => {
    setActiveHotspot(null);
    setInspectFeature(null);
    inspectStartProgressRef.current = null;
    setExploreMode(true);
    setExploreShot({ ...shot });
  }, []);

  const activeChapterId: JourneyChapterId = useMemo(() => {
    if (inCommissionSection) return 'commission';
    return getChapterForProgress(scrollProgress).id;
  }, [inCommissionSection, scrollProgress]);

  // Full Keyboard Navigation: 1-7 floors, D directory, Left/Right/Page keys, O explore, M audio, P pause, Esc exit
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (activeProjectModalId) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'Escape') {
        if (directoryOpen) {
          setDirectoryOpen(false);
        } else if (inspectFeature) {
          handleCloseInspect();
        } else if (activeHotspot) {
          setActiveHotspot(null);
        } else if (exploreMode) {
          setExploreMode(false);
          setExploreShot(null);
        }
        return;
      }

      if (e.key === 'd' || e.key === 'D') {
        setDirectoryOpen((prev) => !prev);
        return;
      }

      if (e.key === 'p' || e.key === 'P') {
        setMotionPaused((prev) => !prev);
        return;
      }

      if (e.key === 'm' || e.key === 'M') {
        setSoundEnabled((prev) => !prev);
        return;
      }

      if (e.key === 'o' || e.key === 'O') {
        handleToggleExplore();
        return;
      }

      const num = Number(e.key);
      if (num >= 1 && num <= NAV_CHAPTERS.length) {
        handleNavigateChapter(NAV_CHAPTERS[num - 1].id);
        return;
      }

      if (!exploreMode && (e.key === 'ArrowRight' || e.key === 'PageDown')) {
        e.preventDefault();
        const curIdx = NAV_CHAPTERS.findIndex((c) => c.id === activeChapterId);
        const nextIdx = Math.min(NAV_CHAPTERS.length - 1, curIdx + 1);
        handleNavigateChapter(NAV_CHAPTERS[nextIdx].id);
      } else if (!exploreMode && (e.key === 'ArrowLeft' || e.key === 'PageUp')) {
        e.preventDefault();
        const curIdx = NAV_CHAPTERS.findIndex((c) => c.id === activeChapterId);
        const prevIdx = Math.max(0, curIdx - 1);
        handleNavigateChapter(NAV_CHAPTERS[prevIdx].id);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeChapterId,
    activeHotspot,
    activeProjectModalId,
    directoryOpen,
    exploreMode,
    handleCloseInspect,
    handleNavigateChapter,
    handleToggleExplore,
    inspectFeature,
  ]);

  const { highlightCenter, highlightRadius } = useMemo(() => {
    if (exploreMode && selectedProject) {
      return {
        highlightCenter: selectedProject.worldCenter,
        highlightRadius: selectedProject.highlightRadius,
      };
    }
    return { highlightCenter: null, highlightRadius: 10 };
  }, [exploreMode, selectedProject]);

  return (
    <div className="relative min-h-screen bg-[#111210] text-[#f2ede4]">
      {/* Persistent Full-Viewport Interactive 3D Building World */}
      {webglSupported ? (
        <SceneErrorBoundary>
          <ConstructionScene
            scrollProgressRef={scrollProgressRef}
            scrollProgress={scrollProgress}
            scrollTick={scrollTick}
            exploreShot={exploreShot}
            inspectFeature={inspectFeature}
            hoveredFeatureId={hoveredFeatureId}
            lightingMood={lightingMood}
            exploreMode={exploreMode}
            motionPaused={motionPaused}
            pausedByModal={Boolean(activeModalProject)}
            selectedProjectId={selectedProjectId}
            selectedServiceId={selectedServiceId}
            processStage={processStage}
            autoBuildRunning={autoBuildRunning}
            highlightCenter={highlightCenter}
            highlightRadius={highlightRadius}
            activeHotspotId={activeHotspot?.id ?? null}
            viewCubeRef={viewCubeRef}
            onNavigateChapter={handleNavigateChapter}
            onSelectProject={handleSelectProject}
            onOpenProjectModal={handleOpenProjectModal}
            onSelectService={setSelectedServiceId}
            onChangeProcessStage={handleChangeProcessStage}
            onToggleAutoBuild={handleToggleAutoBuild}
            onEnterExplore={handleToggleExplore}
            onSelectHotspot={handleSelectHotspot}
            onHoverFeature={setHoveredFeatureId}
            onInspectFeature={handleInspectFeature}
            onInspectFeatureById={handleInspectFeatureById}
          />
          <LoadingOverlay />
        </SceneErrorBoundary>
      ) : (
        <div className="fixed inset-0 z-0 bg-[#111210]" />
      )}

      {/* Subtle top-edge gradient so the header stays legible without dulling the 3D architecture */}
      {!exploreMode && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 z-[5] h-28 bg-gradient-to-b from-[#111210]/55 to-transparent"
        />
      )}

      <Navbar
        lightingMood={lightingMood}
        exploreMode={exploreMode}
        soundEnabled={soundEnabled}
        onNavigateChapter={handleNavigateChapter}
        onOpenDirectory={() => setDirectoryOpen(true)}
        onChangeMood={setLightingMood}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
        onToggleExplore={handleToggleExplore}
      />

      {!exploreMode && !activeModalProject && (
        <SpatialNavRail
          activeChapter={activeChapterId}
          onNavigate={handleNavigateChapter}
        />
      )}

      {!activeModalProject && (
        <ViewCubeGizmo
          cubeRef={viewCubeRef}
          exploreMode={exploreMode}
          onSnapView={handleSnapView}
        />
      )}

      {exploreMode && (
        <ExploreHud
          activeHotspot={activeHotspot}
          onSelectHotspot={handleSelectHotspot}
          onJumpCamera={(shot) => setExploreShot({ ...shot })}
        />
      )}

      {/* Architectural Building Directory Quick-Jump Drawer */}
      <BuildingDirectoryDrawer
        open={directoryOpen}
        activeChapter={activeChapterId}
        onClose={() => setDirectoryOpen(false)}
        onNavigateChapter={handleNavigateChapter}
        onOpenProject={handleOpenProjectModal}
        onEnterExplore={handleToggleExplore}
      />

      {/* Interactive 3D Project Exploration Studio Modal */}
      {activeModalProject && (
        <ProjectExplorerModal
          project={activeModalProject}
          onSelectProject={(id) => {
            setSelectedProjectId(id);
            setActiveProjectModalId(id);
          }}
          onInspectOnSite={handleInspectProjectOnSite}
          onClose={() => setActiveProjectModalId(null)}
        />
      )}

      {/* =================================================================
          PINNED SPATIAL 3D BUILDING JOURNEY STAGE (GSAP ScrollTrigger)
          Every floor inside the building acts as a chapter of the website.
         ================================================================= */}
      <main className="relative z-10">
        <section
          ref={pinStageRef}
          aria-label="Interactive 3D Architectural Building Website"
          className={`pointer-events-none relative h-[100dvh] w-full overflow-hidden ${
            exploreMode ? 'invisible' : 'visible'
          }`}
        >
          <CinematicJourneyOverlay
            scrollProgress={scrollProgress}
            selectedProject={selectedProject}
            inspectFeature={inspectFeature}
            hoveredFeatureId={hoveredFeatureId}
            onOpenProjectModal={handleOpenProjectModal}
            onOpenDirectory={() => setDirectoryOpen(true)}
            onCloseInspect={handleCloseInspect}
            onNavigateChapter={handleNavigateChapter}
            onEnterExplore={handleToggleExplore}
          />
        </section>

        {/* Natural Transition into Final Portfolio & Commission Brief Section */}
        <div ref={commissionAnchorRef}>
          <CommissionFooterSection
            selectedProject={selectedProject}
            selectedService={selectedService}
            onSelectProject={handleSelectProject}
            onOpenProjectModal={handleOpenProjectModal}
            onSelectService={setSelectedServiceId}
            onEnterExplore={handleToggleExplore}
            onNavigateChapter={handleNavigateChapter}
          />
        </div>
      </main>
    </div>
  );
}

export default App;
