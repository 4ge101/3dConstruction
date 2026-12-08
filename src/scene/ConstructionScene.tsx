import {
  memo,
  Suspense,
  useEffect,
  useMemo,
  useState,
  type MutableRefObject,
  type RefObject,
} from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import * as THREE from 'three';
import { AtmosphereAndLighting } from './AtmosphereAndLighting';
import { UrbanSiteGround } from './UrbanSiteGround';
import { MeridianWalkthroughTower } from './MeridianWalkthroughTower';
import { SpatialBuildingDisplays } from './SpatialBuildingDisplays';
import { ArchitecturalLife } from './ArchitecturalLife';
import { TowerCrane } from './TowerCrane';
import { SiteMachineryAndProps } from './SiteMachineryAndProps';
import { CameraRig } from './CameraRig';
import { HotspotPins } from './HotspotPins';
import { JourneyFeaturePins } from './JourneyFeaturePins';
import { detectDeviceQuality } from './gltfSetup';
import type { ArchitecturalFeatureSpec, JourneyChapterId } from './cameraJourney';
import {
  SITE_HOTSPOTS,
  type CameraShot,
  type HotspotSpec,
  type LightingMood,
  type ProjectSpec,
  type ServiceDiscipline,
} from '../data/siteData';

/**
 * Exposes a clean invalidation trigger whenever scroll updates in demand-rendering (reduced motion) mode.
 */
function ScrollInvalidator({ scrollTick }: { scrollTick: number }) {
  const { invalidate } = useThree();
  useEffect(() => {
    invalidate();
  }, [scrollTick, invalidate]);
  return null;
}

interface ConstructionSceneProps {
  scrollProgressRef: MutableRefObject<number>;
  scrollProgress: number;
  scrollTick: number;
  exploreShot: CameraShot | null;
  inspectFeature: ArchitecturalFeatureSpec | null;
  hoveredFeatureId: string | null;
  lightingMood: LightingMood;
  exploreMode: boolean;
  motionPaused: boolean;
  pausedByModal: boolean;
  selectedProjectId: ProjectSpec['id'];
  selectedServiceId: ServiceDiscipline['id'];
  processStage: number;
  autoBuildRunning: boolean;
  highlightCenter: [number, number, number] | null;
  highlightRadius: number;
  activeHotspotId: string | null;
  viewCubeRef?: RefObject<HTMLDivElement>;
  onNavigateChapter: (id: JourneyChapterId) => void;
  onSelectProject: (id: ProjectSpec['id']) => void;
  onOpenProjectModal: (id: ProjectSpec['id']) => void;
  onSelectService: (id: ServiceDiscipline['id']) => void;
  onChangeProcessStage: (stage: number) => void;
  onToggleAutoBuild: () => void;
  onEnterExplore: () => void;
  onSelectHotspot: (hotspot: HotspotSpec) => void;
  onHoverFeature: (id: string | null) => void;
  onInspectFeature: (feature: ArchitecturalFeatureSpec) => void;
  onInspectFeatureById: (featureId: string) => void;
}

export const ConstructionScene = memo(function ConstructionScene({
  scrollProgressRef,
  scrollProgress,
  scrollTick,
  exploreShot,
  inspectFeature,
  hoveredFeatureId,
  lightingMood,
  exploreMode,
  motionPaused,
  pausedByModal,
  selectedProjectId,
  selectedServiceId,
  processStage,
  autoBuildRunning,
  highlightCenter,
  highlightRadius,
  activeHotspotId,
  viewCubeRef,
  onNavigateChapter,
  onSelectProject,
  onOpenProjectModal,
  onSelectService,
  onChangeProcessStage,
  onToggleAutoBuild,
  onEnterExplore,
  onSelectHotspot,
  onHoverFeature,
  onInspectFeature,
  onInspectFeatureById,
}: ConstructionSceneProps) {
  const quality = useMemo(() => detectDeviceQuality(), []);
  const [dpr, setDpr] = useState<number>(() =>
    Math.min(window.devicePixelRatio || 1, quality.maxDpr),
  );
  const [pageHidden, setPageHidden] = useState(false);

  // Conserve GPU/battery completely whenever the browser tab is backgrounded
  useEffect(() => {
    const onVis = () => setPageHidden(document.visibilityState === 'hidden');
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Pause background loop cleanly when a 3D Project Studio modal is active so GPU stays 100% dedicated
  const frameloop: 'always' | 'demand' | 'never' =
    pageHidden || pausedByModal ? 'demand' : motionPaused ? 'demand' : 'always';

  return (
    <div className="fixed inset-0 z-0 h-full w-full">
      <Canvas
        shadows="percentage"
        dpr={dpr}
        frameloop={frameloop}
        camera={{ position: [28, 15.2, 52], fov: 40, near: 0.25, far: 440 }}
        gl={{
          antialias: quality.tier !== 'low',
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.04,
        }}
      >
        <ScrollInvalidator scrollTick={scrollTick} />

        {/* Dynamic frame-rate monitor scales rendering resolution gracefully on ordinary laptops & mobile */}
        <PerformanceMonitor
          onDecline={() =>
            setDpr((prev) => Math.max(0.85, Number((prev - 0.25).toFixed(2))))
          }
          onIncline={() =>
            setDpr((prev) =>
              Math.min(quality.maxDpr, Number((prev + 0.15).toFixed(2))),
            )
          }
        />

        <AtmosphereAndLighting
          mood={lightingMood}
          shadowMapSize={quality.shadowMapSize}
          scrollProgressRef={scrollProgressRef}
        />

        {/* Priority Hero Group: Ground, Walkable Meridian Tower, Spatial Exhibitions & Twin Active Cranes */}
        <Suspense fallback={null}>
          <UrbanSiteGround
            highlightCenter={highlightCenter}
            highlightRadius={highlightRadius}
            motionPaused={motionPaused}
            maxAnisotropy={quality.maxAnisotropy}
          />

          <MeridianWalkthroughTower
            scrollProgressRef={scrollProgressRef}
            lightingMood={lightingMood}
            maxAnisotropy={quality.maxAnisotropy}
            enableInteriorLights={quality.tier !== 'low'}
            inspectedFeatureId={inspectFeature?.id ?? null}
            onHoverFeature={onHoverFeature}
            onInspectFeature={onInspectFeatureById}
            onSelectProject={() => onSelectProject('meridian')}
          />

          {/* Physically Integrated Floor-by-Floor Architectural Displays & Interactive Exhibits */}
          <SpatialBuildingDisplays
            scrollProgressRef={scrollProgressRef}
            scrollProgress={scrollProgress}
            lightingMood={lightingMood}
            exploreMode={exploreMode}
            motionPaused={motionPaused}
            maxAnisotropy={quality.maxAnisotropy}
            selectedProjectId={selectedProjectId}
            selectedServiceId={selectedServiceId}
            processStage={processStage}
            autoBuildRunning={autoBuildRunning}
            onNavigateChapter={onNavigateChapter}
            onOpenProjectModal={onOpenProjectModal}
            onSelectService={onSelectService}
            onChangeProcessStage={onChangeProcessStage}
            onToggleAutoBuild={onToggleAutoBuild}
            onEnterExplore={onEnterExplore}
          />

          <ArchitecturalLife
            scrollProgressRef={scrollProgressRef}
            lightingMood={lightingMood}
            motionPaused={motionPaused}
            isLowTier={quality.tier === 'low'}
          />

          <TowerCrane
            position={[-14.5, 0.25, -9.5]}
            scale={1.08}
            baseYaw={-0.62}
            slewRange={0.38}
            slewSpeed={0.09}
            phaseOffset={0.5}
            motionPaused={motionPaused}
            maxAnisotropy={quality.maxAnisotropy}
          />

          <TowerCrane
            position={[15.2, 0.25, -13.5]}
            scale={0.86}
            baseYaw={2.45}
            slewRange={0.32}
            slewSpeed={0.11}
            phaseOffset={2.2}
            motionPaused={motionPaused}
            maxAnisotropy={quality.maxAnisotropy}
          />
        </Suspense>

        {/* Secondary Lazy-Loaded Group: Heavy Fleet, Completed Showcases & Instanced Props */}
        <Suspense fallback={null}>
          <SiteMachineryAndProps
            motionPaused={motionPaused}
            maxAnisotropy={quality.maxAnisotropy}
            onSelectProject={onSelectProject}
          />
        </Suspense>

        {/* Scene-Scoped Interactive Building Hotspots during the Walkthrough */}
        <JourneyFeaturePins
          scrollProgress={scrollProgress}
          visible={!exploreMode && !pausedByModal}
          hoveredFeatureId={hoveredFeatureId}
          inspectedFeatureId={inspectFeature?.id ?? null}
          onHoverFeature={onHoverFeature}
          onInspectFeature={onInspectFeature}
        />

        {/* Site-Wide Hotspots inside Free 3D Explore Mode */}
        <HotspotPins
          hotspots={SITE_HOTSPOTS}
          activeHotspotId={activeHotspotId}
          visible={exploreMode && !pausedByModal}
          onSelect={onSelectHotspot}
        />

        <CameraRig
          scrollProgressRef={scrollProgressRef}
          exploreShot={exploreShot}
          inspectFeature={inspectFeature}
          exploreMode={exploreMode}
          motionPaused={motionPaused}
          viewCubeRef={viewCubeRef}
        />
      </Canvas>
    </div>
  );
});
