import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import {
  CONSTRUCTION_STAGES,
  PROJECT_MODELS,
  PROJECTS,
  type ProjectSpec,
} from '../data/siteData';
import {
  disposeClonedMaterials,
  DRACO_PATH,
  prepareArchitecturalClone,
} from '../scene/gltfSetup';

interface ProjectExplorerModalProps {
  project: ProjectSpec;
  onSelectProject: (id: ProjectSpec['id']) => void;
  onInspectOnSite: (project: ProjectSpec) => void;
  onClose: () => void;
}

const MERIDIAN_STAGES = [
  'Stage1_Foundation',
  'Stage2_CoreAndPodium',
  'Stage3_Superstructure',
  'Stage4_Envelope',
  'Stage5_CrownAndLights',
] as const;

function ProjectTurntableModel({
  projectId,
  meridianStage,
}: {
  projectId: ProjectSpec['id'];
  meridianStage: number;
}) {
  const spec = PROJECT_MODELS[projectId];
  const { scene } = useGLTF(spec.url, DRACO_PATH);
  const stageRefs = useRef<(THREE.Object3D | null)[]>([]);
  const progressRef = useRef<number[]>([1, 1, 1, 1, 1]);

  const cloned = useMemo(() => prepareArchitecturalClone(scene, 8, true), [scene]);

  useEffect(() => {
    if (projectId === 'meridian') {
      stageRefs.current = MERIDIAN_STAGES.map((name) => cloned.getObjectByName(name) || null);
    } else {
      stageRefs.current = [];
    }
    return () => disposeClonedMaterials(cloned);
  }, [cloned, projectId]);

  useFrame((_, delta) => {
    if (projectId !== 'meridian') return;
    const step = Math.min(1, delta * 6.5);
    for (let i = 0; i < MERIDIAN_STAGES.length; i++) {
      const node = stageRefs.current[i];
      if (!node) continue;
      const target = i + 1 <= meridianStage ? 1 : 0;
      progressRef.current[i] = THREE.MathUtils.lerp(progressRef.current[i], target, step);
      const p = progressRef.current[i];
      node.visible = p > 0.015;
      const eased = 1 - Math.pow(1 - p, 3);
      node.scale.set(1, Math.max(0.001, eased), 1);
      node.position.y = (1 - eased) * -1.4;
    }
  });

  return (
    <group position={[0, spec.yOffset, 0]}>
      {/* Museum Studio Turntable Base */}
      <mesh position={[0, -0.06, 0]} receiveShadow>
        <cylinderGeometry args={[2.1, 2.25, 0.12, 48]} />
        <meshStandardMaterial color="#1a1b18" roughness={0.65} metalness={0.25} />
      </mesh>
      <mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.92, 2.02, 64]} />
        <meshBasicMaterial color="#d49f63" transparent opacity={0.65} side={THREE.DoubleSide} />
      </mesh>
      <group scale={[spec.defaultScale, spec.defaultScale, spec.defaultScale]}>
        <primitive object={cloned} />
      </group>
    </group>
  );
}

export function ProjectExplorerModal({
  project,
  onSelectProject,
  onInspectOnSite,
  onClose,
}: ProjectExplorerModalProps) {
  const [autoRotate, setAutoRotate] = useState(true);
  const [meridianStage, setMeridianStage] = useState(5);
  const modelMeta = PROJECT_MODELS[project.id];

  // Lock background body scroll while studio modal is open & support Escape to exit
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey, true);
    };
  }, [onClose]);

  const activeMeridianStageObj =
    CONSTRUCTION_STAGES.find((s) => s.stage === meridianStage) ?? CONSTRUCTION_STAGES[4];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Interactive 3D inspection of ${project.name}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c0d0b]/88 p-3 sm:p-6 lg:p-10"
      onClick={onClose}
    >
      <div
        className="relative flex h-full max-h-[880px] w-full max-w-[1380px] flex-col overflow-hidden border border-[#f2ede4]/20 bg-[#131411] shadow-[0_40px_120px_-24px_rgba(0,0,0,0.95)] lg:grid lg:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        {/* LEFT: Interactive 3D Architectural Turntable Studio */}
        <div className="relative flex min-h-[320px] flex-1 flex-col bg-[#0e0f0d] lg:col-span-7 lg:min-h-0">
          {/* Top Studio Switcher Strip */}
          <div className="absolute inset-x-0 top-0 z-10 flex flex-wrap items-center justify-between gap-2 border-b border-[#f2ede4]/12 bg-[#111210]/88 px-4 py-3">
            <div className="flex items-center gap-1.5">
              {PROJECTS.map((prj, idx) => {
                const active = prj.id === project.id;
                return (
                  <button
                    key={prj.id}
                    type="button"
                    onClick={() => onSelectProject(prj.id)}
                    className={`font-tech px-3 py-1.5 text-[10px] uppercase tracking-[0.14em] transition-colors ${
                      active
                        ? 'bg-[#b8844c] font-semibold text-[#111210]'
                        : 'border border-[#f2ede4]/16 text-[#cfcac0] hover:border-[#d49f63] hover:text-[#f2ede4]'
                    }`}
                  >
                    0{idx + 1} {prj.name.split(' ')[0]}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setAutoRotate((prev) => !prev)}
              className="btn-outline font-tech px-3 py-1 text-[9.5px] uppercase tracking-[0.14em]"
            >
              {autoRotate ? 'Pause Spin' : 'Auto Spin'}
            </button>
          </div>

          {/* Dedicated High-Detail 3D GLB Canvas */}
          <div className="h-full w-full flex-1">
            <Canvas
              shadows
              dpr={[1, 1.75]}
              camera={{ position: [3.2, 2.3, modelMeta.turntableDist], fov: 38 }}
              gl={{
                antialias: true,
                toneMapping: THREE.ACESFilmicToneMapping,
                toneMappingExposure: 1.08,
              }}
            >
              <color attach="background" args={['#101210']} />
              <ambientLight intensity={0.45} />
              <directionalLight
                position={[6, 10, 7]}
                intensity={2.4}
                color="#ffe3be"
                castShadow
              />
              <directionalLight position={[-7, 5, -5]} intensity={1.0} color="#9bb8d4" />
              <Environment resolution={128} frames={1}>
                <Lightformer
                  form="ring"
                  intensity={1.8}
                  color="#d9e4ef"
                  position={[0, 8, 0]}
                  rotation={[Math.PI / 2, 0, 0]}
                  scale={12}
                />
                <Lightformer
                  form="rect"
                  intensity={2.8}
                  color="#ffd4a3"
                  position={[-8, 4, 6]}
                  rotation={[0, -Math.PI / 3, 0]}
                  scale={[10, 6, 1]}
                />
              </Environment>

              <Suspense fallback={null}>
                <ProjectTurntableModel
                  key={project.id}
                  projectId={project.id}
                  meridianStage={meridianStage}
                />
              </Suspense>

              <OrbitControls
                makeDefault
                enablePan={false}
                enableDamping
                dampingFactor={0.06}
                autoRotate={autoRotate}
                autoRotateSpeed={1.1}
                minDistance={2.2}
                maxDistance={9.5}
                maxPolarAngle={Math.PI / 2 - 0.04}
              />
            </Canvas>
          </div>

          {/* Bottom Viewport Controls: Drag hint + Meridian 5-Stage Construction Scrubber */}
          <div className="border-t border-[#f2ede4]/12 bg-[#111210]/94 px-4 py-3">
            {project.id === 'meridian' ? (
              <div>
                <div className="flex items-center justify-between text-[9.5px] uppercase tracking-[0.14em]">
                  <span className="font-tech text-[#d49f63]">
                    Interactive Structural Assembly · {activeMeridianStageObj.code}
                  </span>
                  <span className="font-tech text-[#9a9488]">
                    {activeMeridianStageObj.elevation}
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-5 gap-1.5">
                  {CONSTRUCTION_STAGES.map((st) => {
                    const active = st.stage === meridianStage;
                    const built = st.stage <= meridianStage;
                    return (
                      <button
                        key={st.stage}
                        type="button"
                        onClick={() => setMeridianStage(st.stage)}
                        className={`font-tech px-2 py-1.5 text-left text-[9.5px] uppercase tracking-[0.1em] transition-colors ${
                          active
                            ? 'bg-[#b8844c] font-semibold text-[#111210]'
                            : built
                              ? 'border border-[#f2ede4]/22 bg-[#f2ede4]/8 text-[#f2ede4]'
                              : 'border border-[#f2ede4]/12 text-[#8e897f] hover:text-[#f2ede4]'
                        }`}
                      >
                        0{st.stage} {st.title.split(' ')[0]}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.14em] text-[#9c968b]">
                <span className="font-tech text-[#d49f63]">{modelMeta.elevationNote}</span>
                <span className="font-tech">Drag to Orbit · Scroll to Zoom</span>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: Architectural Monograph & Specifications Dossier */}
        <div className="flex flex-col justify-between overflow-y-auto border-t border-[#f2ede4]/14 bg-[#f2ede4] p-6 text-[#141512] sm:p-8 lg:col-span-5 lg:border-l lg:border-t-0">
          <div>
            <div className="flex items-start justify-between gap-4 border-b border-[#141512]/14 pb-4">
              <div>
                <div className="font-tech text-[10px] uppercase tracking-[0.18em] text-[#8c5720]">
                  {project.code} · {project.year} · {project.location}
                </div>
                <h2 className="font-editorial mt-1.5 text-3xl font-medium leading-[1.06] text-[#141512] sm:text-4xl">
                  {project.name}
                </h2>
                <div className="mt-1.5 text-[12px] font-medium text-[#58544c]">
                  {project.category}
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="font-tech shrink-0 border border-[#141512]/28 px-3 py-1.5 text-[10px] uppercase tracking-[0.14em] text-[#141512] transition-colors hover:bg-[#141512] hover:text-[#f2ede4]"
              >
                Close [ESC]
              </button>
            </div>

            <div className="mt-4 inline-flex items-center gap-2 border-l-2 border-[#8c5720] bg-[#141512]/[0.05] px-3 py-1.5 text-[11px] font-medium text-[#141512]">
              <span className="font-tech text-[9.5px] uppercase tracking-[0.12em] text-[#8c5720]">
                Status
              </span>
              <span>{project.status}</span>
            </div>

            <p className="mt-4 text-[14px] leading-[1.72] text-[#3a3833]">{project.summary}</p>

            {/* Technical Specifications Grid */}
            <div className="mt-6 space-y-3 border-y border-[#141512]/14 py-4 text-[12.5px]">
              <div className="flex justify-between gap-4">
                <span className="font-tech text-[10px] uppercase tracking-[0.14em] text-[#6b675e]">
                  Elevation / Height
                </span>
                <span className="text-right font-medium text-[#141512]">{project.height}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="font-tech text-[10px] uppercase tracking-[0.14em] text-[#6b675e]">
                  Gross Floor Area
                </span>
                <span className="text-right font-medium text-[#141512]">{project.area}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="font-tech text-[10px] uppercase tracking-[0.14em] text-[#6b675e]">
                  Structural System
                </span>
                <span className="max-w-[230px] text-right font-medium text-[#141512]">
                  {project.structuralSystem}
                </span>
              </div>
            </div>

            {/* Key Project Metrics */}
            <div className="mt-5 grid grid-cols-3 gap-4">
              {project.metrics.map((m) => (
                <div key={m.label} className="border-t border-[#141512]/18 pt-2.5">
                  <div className="font-tech text-[9.5px] uppercase tracking-[0.12em] text-[#6b675e]">
                    {m.label}
                  </div>
                  <div className="font-tech mt-1 text-[14px] font-semibold text-[#141512]">
                    {m.value}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Studio Actions */}
          <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[#141512]/14 pt-5">
            <button
              type="button"
              onClick={onClose}
              className="btn-dark font-tech px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em]"
            >
              ← Return to Walkthrough
            </button>
            <button
              type="button"
              onClick={() => onInspectOnSite(project)}
              className="btn-outline-light font-tech px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em]"
            >
              View Full-Scale on Site →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
