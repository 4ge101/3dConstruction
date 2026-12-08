import { memo, useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import {
  COMPANY_INFO,
  CONSTRUCTION_STAGES,
  MATERIAL_SAMPLES,
  PROJECTS,
  SERVICES,
  type LightingMood,
  type ProjectSpec,
  type ServiceDiscipline,
} from '../data/siteData';
import {
  computeJourneySync,
  NAV_CHAPTERS,
  type JourneyChapterId,
} from './cameraJourney';
import {
  createBlueprintTableTexture,
  createCanopySignTexture,
  createContactMonolithTexture,
  createFloorSignageTexture,
  createProjectPlateTexture,
  createReceptionIdentityTexture,
  createTechnologyScreenTexture,
} from './architecturalDisplays';
import {
  disposeClonedMaterials,
  DRACO_PATH,
  prepareArchitecturalClone,
} from './gltfSetup';

interface SpatialBuildingDisplaysProps {
  scrollProgressRef: MutableRefObject<number>;
  scrollProgress: number;
  lightingMood: LightingMood;
  exploreMode: boolean;
  motionPaused: boolean;
  maxAnisotropy: number;
  selectedProjectId: ProjectSpec['id'];
  selectedServiceId: ServiceDiscipline['id'];
  processStage: number;
  autoBuildRunning: boolean;
  onNavigateChapter: (id: JourneyChapterId) => void;
  onOpenProjectModal: (id: ProjectSpec['id']) => void;
  onSelectService: (id: ServiceDiscipline['id']) => void;
  onChangeProcessStage: (stage: number) => void;
  onToggleAutoBuild: () => void;
  onEnterExplore: () => void;
}

const STAGE_NAMES = [
  'Stage1_Foundation',
  'Stage2_CoreAndPodium',
  'Stage3_Superstructure',
  'Stage4_Envelope',
  'Stage5_CrownAndLights',
] as const;

/**
 * Interactive 5-Stage Cutaway Architectural Model mounted on the Level 02 Exhibition Table.
 * Smoothly assembles or retracts real structural phases on demand.
 */
function CutawayTowerTableModel({
  visibleStage,
  maxAnisotropy,
  motionPaused,
}: {
  visibleStage: number;
  maxAnisotropy: number;
  motionPaused: boolean;
}) {
  const { scene } = useGLTF('/models/hero_tower_stages.glb', DRACO_PATH);
  const { invalidate } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const stageRefs = useRef<(THREE.Object3D | null)[]>([]);
  const progressRef = useRef<number[]>([1, 1, 1, 1, 1]);

  const cloned = useMemo(
    () => prepareArchitecturalClone(scene, Math.min(maxAnisotropy, 4), false),
    [scene, maxAnisotropy],
  );

  useEffect(() => {
    stageRefs.current = STAGE_NAMES.map((name) => cloned.getObjectByName(name) || null);
    return () => disposeClonedMaterials(cloned);
  }, [cloned]);

  useEffect(() => {
    invalidate();
  }, [visibleStage, invalidate]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const step = Math.min(1, dt * 5.8);
    let animating = false;

    for (let i = 0; i < STAGE_NAMES.length; i++) {
      const node = stageRefs.current[i];
      if (!node) continue;
      const target = i + 1 <= visibleStage ? 1 : 0;
      const prev = progressRef.current[i];
      if (Math.abs(prev - target) > 0.002) {
        progressRef.current[i] = THREE.MathUtils.lerp(prev, target, step);
        animating = true;
      } else {
        progressRef.current[i] = target;
      }
      const p = progressRef.current[i];
      node.visible = p > 0.015;
      const eased = 1 - Math.pow(1 - p, 3);
      node.scale.set(1, Math.max(0.001, eased), 1);
      node.position.y = (1 - eased) * -1.4;
    }

    if (!motionPaused && groupRef.current) {
      groupRef.current.rotation.y += dt * 0.14;
    }
    if (animating) invalidate();
  });

  return (
    <group ref={groupRef} position={[0, 1.04, 0]} scale={[0.044, 0.044, 0.044]}>
      <primitive object={cloned} />
    </group>
  );
}

/**
 * Scaled Real GLB Architectural Maquette inside an East Gallery Museum Vitrine.
 */
function GalleryVitrineMaquette({
  project,
  position,
  maxAnisotropy,
  motionPaused,
  isSelected,
  isHovered,
  showInteractivePlaque,
  onHover,
  onOpenProject,
}: {
  project: ProjectSpec;
  position: [number, number, number];
  maxAnisotropy: number;
  motionPaused: boolean;
  isSelected: boolean;
  isHovered: boolean;
  showInteractivePlaque: boolean;
  onHover: (hovered: boolean) => void;
  onOpenProject: () => void;
}) {
  const modelUrl =
    project.id === 'meridian'
      ? '/models/hero_tower_stages.glb'
      : project.id === 'aurelia'
        ? '/models/aurelia_pavilion.glb'
        : '/models/vanguard_hub.glb';

  const { scene } = useGLTF(modelUrl, DRACO_PATH);
  const turntableRef = useRef<THREE.Group>(null);
  const rimMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const cloned = useMemo(
    () => prepareArchitecturalClone(scene, Math.min(maxAnisotropy, 4), false),
    [scene, maxAnisotropy],
  );

  useEffect(() => {
    return () => disposeClonedMaterials(cloned);
  }, [cloned]);

  const modelScale =
    project.id === 'meridian' ? 0.025 : project.id === 'aurelia' ? 0.042 : 0.036;

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!motionPaused && turntableRef.current) {
      const speed = isHovered ? 0.52 : 0.16;
      turntableRef.current.rotation.y += dt * speed;
    }
    if (rimMatRef.current) {
      const targetIntensity = isHovered ? 2.4 : isSelected ? 1.65 : 0.95;
      rimMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        rimMatRef.current.emissiveIntensity,
        targetIntensity,
        Math.min(1, dt * 7),
      );
    }
  });

  return (
    <group
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
        onHover(true);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'auto';
        onHover(false);
      }}
      onClick={(e) => {
        e.stopPropagation();
        onOpenProject();
      }}
    >
      {/* Grounded contact shadow */}
      <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.55, 1.85]} />
        <meshBasicMaterial color="#090908" transparent opacity={0.34} depthWrite={false} />
      </mesh>

      {/* Architectural Dark Basalt Museum Plinth */}
      <mesh position={[0, 0.56, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.18, 1.12, 1.48]} />
        <meshStandardMaterial color="#232422" roughness={0.74} metalness={0.08} />
      </mesh>

      {/* Illuminated Bronze Top Trim */}
      <mesh position={[0, 1.14, 0]}>
        <boxGeometry args={[1.22, 0.045, 1.52]} />
        <meshStandardMaterial
          ref={rimMatRef}
          color="#e3b679"
          emissive="#d49f63"
          emissiveIntensity={1.1}
          roughness={0.3}
          metalness={0.65}
        />
      </mesh>

      {/* Motorized Turntable Pad */}
      <mesh position={[0, 1.175, 0]}>
        <cylinderGeometry args={[0.46, 0.5, 0.035, 32]} />
        <meshStandardMaterial color="#161715" roughness={0.42} metalness={0.75} />
      </mesh>

      {/* Real Scaled 3D Project Model */}
      <group ref={turntableRef} position={[0, 1.2, 0]} scale={[modelScale, modelScale, modelScale]}>
        <primitive object={cloned} />
      </group>

      {/* Ultra-Clear Museum Glass Vitrine Hood */}
      <mesh position={[0, 1.92, 0]}>
        <boxGeometry args={[1.14, 1.5, 1.44]} />
        <meshPhysicalMaterial
          color="#c5dce8"
          roughness={0.05}
          metalness={0.08}
          transparent
          opacity={isHovered ? 0.14 : 0.2}
          depthWrite={false}
        />
      </mesh>

      {/* Top Bronze Vitrine Cap Frame */}
      <mesh position={[0, 2.68, 0]}>
        <boxGeometry args={[1.16, 0.035, 1.46]} />
        <meshStandardMaterial color="#b08049" roughness={0.32} metalness={0.86} />
      </mesh>

      {/* Room-Scoped Interactive HTML Museum Plaque (crisp text, zero distant clutter) */}
      {showInteractivePlaque && (
        <Html position={[-0.64, 1.58, 0]} center zIndexRange={[18, 0]}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenProject();
            }}
            onMouseEnter={() => onHover(true)}
            onMouseLeave={() => onHover(false)}
            className={`group flex flex-col items-start border px-3 py-2 text-left transition-all duration-200 focus:outline-none ${
              isHovered || isSelected
                ? 'scale-[1.03] border-[#d49f63] bg-[#111210]/95 shadow-[0_14px_30px_-10px_rgba(0,0,0,0.85)]'
                : 'border-[#f2ede4]/25 bg-[#111210]/86 hover:border-[#d49f63]'
            }`}
          >
            <span className="font-tech flex items-center gap-2 text-[8.5px] uppercase tracking-[0.16em] text-[#d49f63]">
              <span>{project.code}</span>
              <span className="text-[#8e897f]">{project.year}</span>
            </span>
            <span className="font-editorial mt-0.5 whitespace-nowrap text-[16px] font-medium leading-tight text-[#f2ede4]">
              {project.name}
            </span>
            <span className="font-tech mt-1 flex items-center gap-2 text-[9px] uppercase tracking-[0.14em] text-[#cfcac0] group-hover:text-[#d49f63]">
              <span>{project.metrics[0]?.value}</span>
              <span>·</span>
              <span className="text-[#d49f63]">Inspect 3D →</span>
            </span>
          </button>
        </Html>
      )}
    </group>
  );
}

export const SpatialBuildingDisplays = memo(function SpatialBuildingDisplays({
  scrollProgressRef,
  scrollProgress,
  lightingMood,
  exploreMode,
  motionPaused,
  maxAnisotropy,
  selectedProjectId,
  selectedServiceId,
  processStage,
  autoBuildRunning,
  onNavigateChapter,
  onOpenProjectModal,
  onSelectService,
  onChangeProcessStage,
  onToggleAutoBuild,
  onEnterExplore,
}: SpatialBuildingDisplaysProps) {
  const [hoveredProjectId, setHoveredProjectId] = useState<ProjectSpec['id'] | null>(null);
  const [hoveredMaterialId, setHoveredMaterialId] = useState<string | null>(null);

  // Refs for proximity-synchronized lighting & emissive display prominence (zero React re-renders)
  const identityMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const blueprintMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const techScreenMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const contactMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const l1LightRef = useRef<THREE.PointLight>(null);
  const l2CutawayLightRef = useRef<THREE.PointLight>(null);
  const terraceLightRef = useRef<THREE.PointLight>(null);

  const selectedService = useMemo(
    () => SERVICES.find((s) => s.id === selectedServiceId) ?? SERVICES[0],
    [selectedServiceId],
  );
  const activeStage = useMemo(
    () => CONSTRUCTION_STAGES.find((s) => s.stage === processStage) ?? CONSTRUCTION_STAGES[4],
    [processStage],
  );

  // Static architectural display textures (created once & cleanly disposed on unmount)
  const staticTextures = useMemo(() => {
    return {
      canopySign: createCanopySignTexture(maxAnisotropy),
      receptionIdentity: createReceptionIdentityTexture(maxAnisotropy),
      floor01Sign: createFloorSignageTexture(
        'L01',
        'Integrated Disciplines & Material Studio',
        'Services, Structural Engineering & Material Library',
        'EL +7.50 M',
        maxAnisotropy,
      ),
      floor02Sign: createFloorSignageTexture(
        'L02',
        'Construction Technology & Sequence',
        '5-Phase Structural Cutaway & Transfer Truss Hall',
        'EL +12.50 M',
        maxAnisotropy,
      ),
      meridianPlate: createProjectPlateTexture(PROJECTS[0], maxAnisotropy),
      aureliaPlate: createProjectPlateTexture(PROJECTS[1], maxAnisotropy),
      vanguardPlate: createProjectPlateTexture(PROJECTS[2], maxAnisotropy),
      contactMonolith: createContactMonolithTexture(maxAnisotropy),
    };
  }, [maxAnisotropy]);

  useEffect(() => {
    return () => {
      Object.values(staticTextures).forEach((t) => t.dispose());
    };
  }, [staticTextures]);

  // Dynamic reactive display textures (Blueprint Table & Level 02 OLED Telemetry Screen)
  const blueprintTex = useMemo(
    () => createBlueprintTableTexture(selectedService, maxAnisotropy),
    [selectedService, maxAnisotropy],
  );
  useEffect(() => () => blueprintTex.dispose(), [blueprintTex]);

  const techScreenTex = useMemo(
    () => createTechnologyScreenTexture(activeStage, maxAnisotropy),
    [activeStage, maxAnisotropy],
  );
  useEffect(() => () => techScreenTex.dispose(), [techScreenTex]);

  // Synchronize room lighting & display luminance cleanly to camera proximity (Section 4)
  useFrame(() => {
    const sync = computeJourneySync(scrollProgressRef.current);
    const nightBoost = lightingMood === 'night' ? 1.35 : 1.0;

    if (identityMatRef.current) {
      identityMatRef.current.emissiveIntensity = (0.38 + sync.lobbyProminence * 0.58) * nightBoost;
    }
    if (blueprintMatRef.current) {
      blueprintMatRef.current.emissiveIntensity =
        (0.55 + sync.servicesProminence * 0.72) * nightBoost;
    }
    if (techScreenMatRef.current) {
      techScreenMatRef.current.emissiveIntensity =
        (0.42 + sync.techProminence * 0.68) * nightBoost;
    }
    if (contactMatRef.current) {
      contactMatRef.current.emissiveIntensity =
        (0.35 + sync.terraceProminence * 0.65) * nightBoost;
    }

    if (l1LightRef.current) {
      l1LightRef.current.intensity = (10 + sync.servicesProminence * 22) * nightBoost;
    }
    if (l2CutawayLightRef.current) {
      l2CutawayLightRef.current.intensity = (12 + sync.techProminence * 24) * nightBoost;
    }
    if (terraceLightRef.current) {
      terraceLightRef.current.intensity = (6 + sync.terraceProminence * 18) * nightBoost;
    }
  });

  // Strict room-scoped gates for crisp HTML interactive elements (zero cross-floor clutter!)
  const showLobbyDirectory = !exploreMode && scrollProgress >= 0.16 && scrollProgress <= 0.32;
  const showGalleryPlaques = !exploreMode && scrollProgress >= 0.31 && scrollProgress <= 0.49;
  const showServicesControls = !exploreMode && scrollProgress >= 0.55 && scrollProgress <= 0.67;
  const showTechControls = !exploreMode && scrollProgress >= 0.71 && scrollProgress <= 0.84;
  const showTerraceCta = !exploreMode && scrollProgress >= 0.84 && scrollProgress <= 0.945;

  const hoveredMaterial = useMemo(
    () => MATERIAL_SAMPLES.find((m) => m.id === hoveredMaterialId) ?? null,
    [hoveredMaterialId],
  );

  return (
    <group name="Spatial_Building_Displays">
      {/* =================================================================
          0. EXTERIOR CANOPY MONUMENTAL SIGNAGE (Proud-Mounted Architectural Fascia)
         ================================================================= */}
      <group position={[0, 6.88, 10.42]}>
        {/* Blackened-steel architectural sign beam resting cleanly atop canopy edge */}
        <mesh position={[0, 0, -0.06]} castShadow>
          <boxGeometry args={[5.42, 0.62, 0.14]} />
          <meshStandardMaterial color="#181a1c" roughness={0.38} metalness={0.84} />
        </mesh>
        {/* Top bronze architectural cap */}
        <mesh position={[0, 0.32, -0.06]}>
          <boxGeometry args={[5.48, 0.04, 0.18]} />
          <meshStandardMaterial color="#b08049" roughness={0.3} metalness={0.88} />
        </mesh>
        {/* Illuminated STRATA architectural fascia plate */}
        <mesh position={[0, 0, 0.02]}>
          <planeGeometry args={[5.28, 0.54]} />
          <meshStandardMaterial
            map={staticTextures.canopySign}
            emissiveMap={staticTextures.canopySign}
            emissive="#ffffff"
            emissiveIntensity={lightingMood === 'night' ? 0.92 : 0.38}
            roughness={0.32}
            metalness={0.48}
          />
        </mesh>
      </group>

      {/* =================================================================
          1. LEVEL 00 — GRAND RECEPTION IDENTITY WALL & DIRECTORY STELE
         ================================================================= */}
      {/* Backlit Architectural Identity Monolith Wall on West Lobby Wall (X = -8.52) */}
      <group position={[-8.52, 3.85, 1.7]} rotation={[0, Math.PI / 2, 0]}>
        {/* Recessed Warm Bronze Halo Backing */}
        <mesh position={[0, 0, -0.05]}>
          <boxGeometry args={[5.44, 3.04, 0.06]} />
          <meshStandardMaterial
            color="#ffdfb4"
            emissive="#d49f63"
            emissiveIntensity={1.15}
            roughness={0.4}
          />
        </mesh>
        {/* Solid Blackened-Steel Frame */}
        <mesh position={[0, 0, -0.015]} castShadow>
          <boxGeometry args={[5.3, 2.9, 0.06]} />
          <meshStandardMaterial color="#191a18" roughness={0.4} metalness={0.82} />
        </mesh>
        {/* High-DPI Architectural Identity Surface */}
        <mesh position={[0, 0, 0.02]}>
          <planeGeometry args={[5.16, 2.78]} />
          <meshStandardMaterial
            ref={identityMatRef}
            map={staticTextures.receptionIdentity}
            emissiveMap={staticTextures.receptionIdentity}
            emissive="#fff3e0"
            emissiveIntensity={0.65}
            roughness={0.36}
            metalness={0.18}
          />
        </mesh>
      </group>

      {/* Freestanding Interactive Architectural Building Directory Stele (X = -2.55, Z = -0.15) */}
      <group position={[-2.55, 1.2, -0.15]} rotation={[0, 0.38, 0]}>
        {/* Basalt Base Plinth */}
        <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.18, 0.28, 0.52]} />
          <meshStandardMaterial color="#21221f" roughness={0.78} metalness={0.1} />
        </mesh>
        {/* Architectural Bronze Stele Frame */}
        <mesh position={[0, 1.28, 0]} castShadow>
          <boxGeometry args={[1.06, 2.02, 0.12]} />
          <meshStandardMaterial color="#26282a" roughness={0.38} metalness={0.84} />
        </mesh>
        {/* Bronze Side Trim Rails */}
        {[-0.54, 0.54].map((sx) => (
          <mesh key={sx} position={[sx, 1.28, 0.02]}>
            <boxGeometry args={[0.04, 2.04, 0.14]} />
            <meshStandardMaterial color="#b08049" roughness={0.3} metalness={0.88} />
          </mesh>
        ))}
        {/* Dark Illuminated OLED Backing Glass */}
        <mesh position={[0, 1.28, 0.065]}>
          <planeGeometry args={[0.96, 1.88]} />
          <meshStandardMaterial
            color="#121411"
            emissive="#1e1b16"
            emissiveIntensity={0.6}
            roughness={0.16}
            metalness={0.25}
          />
        </mesh>

        {/* Interactive HTML Building Directory anchored right onto the Lobby Stele */}
        {showLobbyDirectory && (
          <Html position={[0, 1.38, 0.12]} center zIndexRange={[20, 0]}>
            <div className="w-[238px] border border-[#b8844c]/60 bg-[#111210]/94 p-3 shadow-[0_22px_48px_-16px_rgba(0,0,0,0.88)]">
              <div className="flex items-center justify-between border-b border-[#f2ede4]/14 pb-2">
                <span className="font-tech text-[9px] uppercase tracking-[0.18em] text-[#d49f63]">
                  Building Directory
                </span>
                <span className="font-tech text-[8.5px] uppercase tracking-[0.12em] text-[#8e897f]">
                  Select Floor
                </span>
              </div>
              <div className="mt-1.5 flex flex-col divide-y divide-[#f2ede4]/10">
                {NAV_CHAPTERS.filter((c) => c.id !== 'arrival').map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onNavigateChapter(item.id);
                    }}
                    className="group flex items-center justify-between py-1.5 text-left transition-colors hover:text-[#d49f63]"
                  >
                    <span className="flex items-center gap-2">
                      <span className="font-tech w-9 text-[9.5px] font-medium text-[#d49f63]">
                        {item.floorCode}
                      </span>
                      <span className="text-[11.5px] font-medium text-[#f2ede4] group-hover:text-[#d49f63]">
                        {item.label}
                      </span>
                    </span>
                    <span className="font-tech text-[9px] text-[#8e897f] transition-transform group-hover:translate-x-0.5 group-hover:text-[#d49f63]">
                      →
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </Html>
        )}
      </group>

      {/* =================================================================
          2. LEVEL 00 EAST — PROJECTS EXHIBITION GALLERY & REAL GLB VITRINES
         ================================================================= */}
      {/* 3 Interactive Scaled 3D GLB Project Maquettes inside Museum Glass Vitrines */}
      {[
        { project: PROJECTS[0], z: 3.1 },
        { project: PROJECTS[1], z: 0.1 },
        { project: PROJECTS[2], z: -2.9 },
      ].map(({ project, z }) => (
        <GalleryVitrineMaquette
          key={project.id}
          project={project}
          position={[7.45, 1.2, z]}
          maxAnisotropy={maxAnisotropy}
          motionPaused={motionPaused}
          isSelected={selectedProjectId === project.id}
          isHovered={hoveredProjectId === project.id}
          showInteractivePlaque={showGalleryPlaques}
          onHover={(h) => setHoveredProjectId(h ? project.id : null)}
          onOpenProject={() => onOpenProjectModal(project.id)}
        />
      ))}

      {/* Large-Format Architectural Exhibition Plates mounted at North & South Gallery Ends */}
      {[
        {
          tex: staticTextures.meridianPlate,
          pos: [5.75, 3.25, 6.18] as [number, number, number],
          rotY: Math.PI,
          id: 'meridian' as const,
        },
        {
          tex: staticTextures.aureliaPlate,
          pos: [5.75, 3.25, -6.18] as [number, number, number],
          rotY: 0,
          id: 'aurelia' as const,
        },
      ].map((plate) => (
        <group
          key={plate.id}
          position={plate.pos}
          rotation={[0, plate.rotY, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onOpenProjectModal(plate.id);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'auto';
          }}
        >
          <mesh position={[0, 0, -0.04]} castShadow>
            <boxGeometry args={[2.16, 2.86, 0.08]} />
            <meshStandardMaterial color="#181917" roughness={0.42} metalness={0.8} />
          </mesh>
          <mesh position={[0, 0, 0.01]}>
            <planeGeometry args={[2.04, 2.72]} />
            <meshStandardMaterial
              map={plate.tex}
              emissiveMap={plate.tex}
              emissive="#fff6eb"
              emissiveIntensity={0.48}
              roughness={0.35}
            />
          </mesh>
        </group>
      ))}

      {/* =================================================================
          3. LEVEL 01 MEZZANINE — SERVICES, BLUEPRINT TABLE & MATERIAL LIBRARY
         ================================================================= */}
      {/* West Wall Architectural Floor Typography (X = -8.54, Y = 10.65) */}
      <group position={[-8.54, 10.55, 2.75]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 0, -0.03]}>
          <boxGeometry args={[5.35, 1.36, 0.06]} />
          <meshStandardMaterial color="#171815" roughness={0.45} metalness={0.75} />
        </mesh>
        <mesh position={[0, 0, 0.01]}>
          <planeGeometry args={[5.2, 1.24]} />
          <meshStandardMaterial
            map={staticTextures.floor01Sign}
            emissiveMap={staticTextures.floor01Sign}
            emissive="#fff2de"
            emissiveIntensity={0.45}
            roughness={0.38}
          />
        </mesh>
      </group>

      {/* Central Backlit Architectural CAD Blueprint Drafting Table (X = -1.7, Y = 7.52, Z = +2.85) */}
      <group position={[-1.7, 7.52, 2.85]}>
        {/* Sculptural Steel Trestle Legs */}
        {[-1.55, 1.55].map((lx) => (
          <group key={lx} position={[lx, 0.44, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.1, 0.88, 1.85]} />
              <meshStandardMaterial color="#232629" roughness={0.4} metalness={0.84} />
            </mesh>
            <mesh position={[0, -0.42, 0]}>
              <boxGeometry args={[0.16, 0.04, 1.92]} />
              <meshStandardMaterial color="#b08049" roughness={0.3} metalness={0.86} />
            </mesh>
          </group>
        ))}
        {/* Tilted Lightbox Table Frame & Live Blueprint Surface */}
        <group position={[0, 0.96, 0]} rotation={[0.18, 0, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[3.65, 0.14, 2.2]} />
            <meshStandardMaterial color="#1d2023" roughness={0.38} metalness={0.82} />
          </mesh>
          <mesh position={[0, 0.075, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[3.45, 2.02]} />
            <meshStandardMaterial
              ref={blueprintMatRef}
              map={blueprintTex}
              emissiveMap={blueprintTex}
              emissive="#d6edff"
              emissiveIntensity={0.85}
              roughness={0.22}
              metalness={0.12}
            />
          </mesh>
        </group>

        {/* Room-Scoped Interactive Discipline Selector Bar directly above Blueprint Table */}
        {showServicesControls && (
          <Html position={[0, 1.52, -0.85]} center zIndexRange={[20, 0]}>
            <div className="flex flex-col items-center gap-1.5">
              <div className="flex flex-wrap items-center justify-center gap-1 border border-[#b8844c]/55 bg-[#111210]/94 p-1.5 shadow-[0_18px_40px_-14px_rgba(0,0,0,0.88)]">
                {SERVICES.map((srv) => {
                  const active = srv.id === selectedService.id;
                  return (
                    <button
                      key={srv.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectService(srv.id);
                      }}
                      className={`font-tech whitespace-nowrap px-2.5 py-1.5 text-[9.5px] uppercase tracking-[0.12em] transition-colors ${
                        active
                          ? 'bg-[#b8844c] font-semibold text-[#111210]'
                          : 'text-[#cfcac0] hover:bg-[#f2ede4]/10 hover:text-[#f2ede4]'
                      }`}
                    >
                      {srv.index} {srv.title.split(' ')[0]}
                    </button>
                  );
                })}
              </div>
              {hoveredMaterial && (
                <div className="border border-[#d49f63]/60 bg-[#111210]/94 px-3 py-1.5 text-center">
                  <div className="font-tech text-[9px] uppercase tracking-[0.14em] text-[#d49f63]">
                    {hoveredMaterial.code} · {hoveredMaterial.name} · {hoveredMaterial.performance}
                  </div>
                  <div className="mt-0.5 max-w-[280px] text-[10.5px] text-[#e6dfd2]">
                    {hoveredMaterial.specDetail}
                  </div>
                </div>
              )}
            </div>
          </Html>
        )}
      </group>

      {/* 4 Physical Service & Material Sample Plinths along Level 01 South Glazed Wall (Z = +5.15) */}
      {SERVICES.map((srv, idx) => {
        const px = -5.4 + idx * 3.6;
        const matSample = MATERIAL_SAMPLES[idx];
        const isActive = srv.id === selectedService.id;
        return (
          <group
            key={srv.id}
            position={[px, 7.52, 5.15]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectService(srv.id);
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              document.body.style.cursor = 'pointer';
              setHoveredMaterialId(matSample.id);
            }}
            onPointerOut={() => {
              document.body.style.cursor = 'auto';
              setHoveredMaterialId(null);
            }}
          >
            {/* Dark Basalt Pedestal */}
            <mesh position={[0, 0.54, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.3, 1.08, 0.92]} />
              <meshStandardMaterial color="#232422" roughness={0.78} metalness={0.08} />
            </mesh>
            {/* Active Discipline Bronze Highlight Strip */}
            <mesh position={[0, 1.095, 0]}>
              <boxGeometry args={[1.34, 0.04, 0.96]} />
              <meshStandardMaterial
                color="#d49f63"
                emissive="#d49f63"
                emissiveIntensity={isActive ? 2.1 : 0.4}
                roughness={0.32}
                metalness={0.7}
              />
            </mesh>
            {/* Physical Architectural Material Swatch Slab */}
            <mesh position={[-0.28, 1.38, 0]} rotation={[0.12, 0.25, 0]} castShadow>
              <boxGeometry args={[0.38, 0.5, 0.14]} />
              <meshStandardMaterial
                color={matSample.swatchHex}
                roughness={matSample.id === 'glass' ? 0.08 : matSample.id === 'bronze' ? 0.34 : 0.78}
                metalness={matSample.id === 'bronze' ? 0.82 : matSample.id === 'glass' ? 0.2 : 0.05}
                transparent={matSample.id === 'glass'}
                opacity={matSample.id === 'glass' ? 0.55 : 1}
              />
            </mesh>
            {/* Discipline Mini 3D Structural Artifact */}
            {srv.id === 'construction' && (
              <group position={[0.28, 1.12, 0]}>
                <mesh position={[0, 0.36, 0]}>
                  <boxGeometry args={[0.1, 0.72, 0.1]} />
                  <meshStandardMaterial color="#c24d24" roughness={0.45} metalness={0.35} />
                </mesh>
                <mesh position={[0.18, 0.68, 0]}>
                  <boxGeometry args={[0.56, 0.07, 0.07]} />
                  <meshStandardMaterial color="#c24d24" roughness={0.45} metalness={0.35} />
                </mesh>
              </group>
            )}
            {srv.id === 'architecture' && (
              <group position={[0.28, 1.12, 0]}>
                {[-0.14, -0.05, 0.04, 0.13].map((lx) => (
                  <mesh key={lx} position={[lx, 0.3, 0]}>
                    <boxGeometry args={[0.04, 0.56, 0.24]} />
                    <meshStandardMaterial color="#c99360" roughness={0.65} />
                  </mesh>
                ))}
              </group>
            )}
            {srv.id === 'engineering' && (
              <group position={[0.28, 1.12, 0]}>
                <mesh position={[0, 0.32, 0]} rotation={[0, Math.PI / 4, 0]}>
                  <octahedronGeometry args={[0.28, 0]} />
                  <meshStandardMaterial color="#9e5332" roughness={0.45} metalness={0.75} wireframe />
                </mesh>
              </group>
            )}
            {srv.id === 'infrastructure' && (
              <group position={[0.28, 1.12, 0]}>
                <mesh position={[0, 0.34, 0]}>
                  <boxGeometry args={[0.52, 0.12, 0.26]} />
                  <meshStandardMaterial color="#2d3136" roughness={0.35} metalness={0.85} />
                </mesh>
                <mesh position={[-0.14, 0.15, 0]} rotation={[0, 0, -0.25]}>
                  <boxGeometry args={[0.06, 0.32, 0.18]} />
                  <meshStandardMaterial color="#ded8ce" roughness={0.8} />
                </mesh>
                <mesh position={[0.14, 0.15, 0]} rotation={[0, 0, 0.25]}>
                  <boxGeometry args={[0.06, 0.32, 0.18]} />
                  <meshStandardMaterial color="#ded8ce" roughness={0.8} />
                </mesh>
              </group>
            )}
          </group>
        );
      })}

      {/* =================================================================
          4. LEVEL 02 TRUSS HALL — CONSTRUCTION TECHNOLOGY & 5-PHASE CUTAWAY
         ================================================================= */}
      {/* West Wall Floor Typography Header (Y = 16.45) */}
      <group position={[-8.54, 16.45, 2.85]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 0, -0.03]}>
          <boxGeometry args={[5.35, 1.16, 0.06]} />
          <meshStandardMaterial color="#171815" roughness={0.45} metalness={0.75} />
        </mesh>
        <mesh position={[0, 0, 0.01]}>
          <planeGeometry args={[5.2, 1.06]} />
          <meshStandardMaterial
            map={staticTextures.floor02Sign}
            emissiveMap={staticTextures.floor02Sign}
            emissive="#fff2de"
            emissiveIntensity={0.45}
            roughness={0.38}
          />
        </mesh>
      </group>

      {/* West Wall Mounted OLED Structural Systems Telemetry Screen (Y = 14.32) */}
      <group position={[-8.52, 14.32, 2.85]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 0, -0.04]} castShadow>
          <boxGeometry args={[5.12, 2.82, 0.08]} />
          <meshStandardMaterial color="#16181a" roughness={0.35} metalness={0.85} />
        </mesh>
        <mesh position={[0, 0, 0.01]}>
          <planeGeometry args={[4.96, 2.68]} />
          <meshStandardMaterial
            ref={techScreenMatRef}
            map={techScreenTex}
            emissiveMap={techScreenTex}
            emissive="#fff7ec"
            emissiveIntensity={0.75}
            roughness={0.22}
            metalness={0.14}
          />
        </mesh>
      </group>

      {/* Centerpiece Interactive 5-Phase Structural Cutaway Exhibition Table (X = -2.2, Y = 12.52, Z = +2.85) */}
      <group position={[-2.2, 12.52, 2.85]}>
        {/* Sculptural Basalt & Bronze Exhibition Plinth */}
        <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.4, 0.96, 2.3]} />
          <meshStandardMaterial color="#1d1e1b" roughness={0.75} metalness={0.12} />
        </mesh>
        {/* Warm Uplight Table Deck Rim */}
        <mesh position={[0, 0.98, 0]}>
          <boxGeometry args={[3.46, 0.05, 2.36]} />
          <meshStandardMaterial
            color="#d49f63"
            emissive="#d49f63"
            emissiveIntensity={1.45}
            roughness={0.3}
            metalness={0.7}
          />
        </mesh>
        {/* Glowing Architectural Grid Deck beneath Cutaway Model */}
        <mesh position={[0, 1.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.92, 1.02, 48]} />
          <meshBasicMaterial color="#d49f63" transparent opacity={0.68} side={THREE.DoubleSide} />
        </mesh>

        {/* Real Live 5-Stage Animated Structural Cutaway Tower */}
        <CutawayTowerTableModel
          visibleStage={processStage}
          maxAnisotropy={maxAnisotropy}
          motionPaused={motionPaused}
        />

        {/* Room-Scoped Interactive 5-Phase Control Console anchored beside Cutaway Table */}
        {showTechControls && (
          <Html position={[1.95, 1.35, -0.45]} center zIndexRange={[20, 0]}>
            <div className="w-[265px] border border-[#b8844c]/60 bg-[#111210]/94 p-3 shadow-[0_22px_48px_-14px_rgba(0,0,0,0.9)]">
              <div className="flex items-center justify-between border-b border-[#f2ede4]/14 pb-2">
                <span className="font-tech text-[9px] uppercase tracking-[0.16em] text-[#d49f63]">
                  5-Phase Cutaway Model
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleAutoBuild();
                  }}
                  className={`font-tech px-2 py-0.5 text-[8.5px] uppercase tracking-[0.12em] transition-colors ${
                    autoBuildRunning
                      ? 'bg-[#b8844c] font-semibold text-[#111210]'
                      : 'border border-[#f2ede4]/25 text-[#f2ede4] hover:border-[#d49f63]'
                  }`}
                >
                  {autoBuildRunning ? 'Stop' : 'Auto-Build'}
                </button>
              </div>
              <div className="mt-2 flex flex-col gap-1">
                {CONSTRUCTION_STAGES.map((st) => {
                  const active = st.stage === processStage;
                  const built = st.stage <= processStage;
                  return (
                    <button
                      key={st.stage}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onChangeProcessStage(st.stage);
                      }}
                      className={`flex items-center justify-between px-2 py-1.5 text-left transition-colors ${
                        active
                          ? 'bg-[#b8844c] text-[#111210]'
                          : built
                            ? 'bg-[#f2ede4]/8 text-[#f2ede4] hover:bg-[#f2ede4]/14'
                            : 'text-[#9c968b] hover:bg-[#f2ede4]/8 hover:text-[#f2ede4]'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className={`font-tech text-[9px] font-semibold ${
                            active ? 'text-[#111210]' : 'text-[#d49f63]'
                          }`}
                        >
                          0{st.stage}
                        </span>
                        <span className="text-[11px] font-medium">{st.title}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </Html>
        )}
      </group>

      {/* =================================================================
          5. LEVEL 02 EAST SKY TERRACE — CONTACT & COMMISSION MONOLITH
         ================================================================= */}
      <group position={[10.25, 12.52, -0.35]} rotation={[0, -0.58, 0]}>
        {/* Travertine Plinth Base */}
        <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.65, 0.28, 0.58]} />
          <meshStandardMaterial color="#d8cfc0" roughness={0.48} metalness={0.04} />
        </mesh>
        {/* Blackened Steel & Bronze Architectural Monolith Body */}
        <mesh position={[0, 1.24, 0]} castShadow>
          <boxGeometry args={[1.48, 1.98, 0.14]} />
          <meshStandardMaterial color="#1b1c1a" roughness={0.38} metalness={0.82} />
        </mesh>
        {/* Contact Information Architectural Plate */}
        <mesh position={[0, 1.24, 0.08]}>
          <planeGeometry args={[1.38, 1.86]} />
          <meshStandardMaterial
            ref={contactMatRef}
            map={staticTextures.contactMonolith}
            emissiveMap={staticTextures.contactMonolith}
            emissive="#fff5e6"
            emissiveIntensity={0.62}
            roughness={0.3}
            metalness={0.14}
          />
        </mesh>

        {/* Room-Scoped Sky Terrace Interactive Commission Trigger */}
        {showTerraceCta && (
          <Html position={[0, 2.48, 0.12]} center zIndexRange={[20, 0]}>
            <div className="flex items-center gap-2 border border-[#b8844c]/65 bg-[#111210]/94 p-2 shadow-[0_18px_40px_-14px_rgba(0,0,0,0.88)]">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onNavigateChapter('commission');
                }}
                className="btn-primary font-tech whitespace-nowrap px-3.5 py-1.5 text-[9.5px] font-semibold uppercase tracking-[0.14em]"
              >
                Open Commission Brief →
              </button>
              <a
                href={`mailto:${COMPANY_INFO.email}`}
                className="btn-outline font-tech whitespace-nowrap px-3 py-1.5 text-[9.5px] uppercase tracking-[0.12em]"
              >
                Email Desk
              </a>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onEnterExplore();
                }}
                className="btn-outline font-tech whitespace-nowrap px-3 py-1.5 text-[9.5px] uppercase tracking-[0.12em]"
              >
                Free 3D
              </button>
            </div>
          </Html>
        )}
      </group>

      {/* =================================================================
          6. PROXIMITY-SYNCHRONIZED EXHIBITION ACCENT LIGHTING
         ================================================================= */}
      <pointLight
        ref={l1LightRef}
        position={[-1.4, 11.2, 2.8]}
        intensity={18}
        distance={15}
        decay={2}
        color="#e9f2fa"
      />
      <pointLight
        ref={l2CutawayLightRef}
        position={[-2.2, 16.0, 2.8]}
        intensity={20}
        distance={16}
        decay={2}
        color="#ffe2be"
      />
      <pointLight
        ref={terraceLightRef}
        position={[10.4, 15.2, 0.2]}
        intensity={10}
        distance={12}
        decay={2}
        color="#ffd9a8"
      />
    </group>
  );
});
