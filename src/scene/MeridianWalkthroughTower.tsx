import { memo, useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { computeJourneySync, TOWER_SPEC } from './cameraJourney';
import type { LightingMood } from '../data/siteData';

interface MeridianWalkthroughTowerProps {
  scrollProgressRef: MutableRefObject<number>;
  lightingMood: LightingMood;
  maxAnisotropy: number;
  enableInteriorLights: boolean;
  inspectedFeatureId: string | null;
  onHoverFeature?: (featureId: string | null) => void;
  onInspectFeature?: (featureId: string) => void;
  onSelectProject?: () => void;
}

/**
 * Helper to create an InstancedMesh transform array cleanly once in useMemo.
 */
interface BoxItem {
  pos: [number, number, number];
  scale: [number, number, number];
  rot?: [number, number, number];
}

function InstancedBoxes({
  items,
  material,
  castShadow = true,
  receiveShadow = true,
}: {
  items: BoxItem[];
  material: THREE.Material;
  castShadow?: boolean;
  receiveShadow?: boolean;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);

  useEffect(() => {
    return () => geo.dispose();
  }, [geo]);

  useEffect(() => {
    if (!ref.current) return;
    const dummy = new THREE.Object3D();
    items.forEach((it, idx) => {
      dummy.position.set(...it.pos);
      dummy.scale.set(...it.scale);
      if (it.rot) {
        dummy.rotation.set(...it.rot);
      } else {
        dummy.rotation.set(0, 0, 0);
      }
      dummy.updateMatrix();
      ref.current!.setMatrixAt(idx, dummy.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  }, [items]);

  if (items.length === 0) return null;

  return (
    <instancedMesh
      ref={ref}
      args={[geo, material, items.length]}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
    />
  );
}

/**
 * Diagonal structural strut helper between two 3D endpoints.
 */
function Strut({
  a,
  b,
  thickness,
  material,
}: {
  a: [number, number, number];
  b: [number, number, number];
  thickness: number;
  material: THREE.Material;
}) {
  const { mid, len, quat } = useMemo(() => {
    const va = new THREE.Vector3(...a);
    const vb = new THREE.Vector3(...b);
    const dir = vb.clone().sub(va);
    const length = dir.length();
    const m = va.clone().add(vb).multiplyScalar(0.5);
    const q = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.normalize(),
    );
    return { mid: m, len: length, quat: q };
  }, [a, b]);

  return (
    <mesh position={mid} quaternion={quat} material={material} castShadow receiveShadow>
      <boxGeometry args={[thickness, len, thickness]} />
    </mesh>
  );
}

export const MeridianWalkthroughTower = memo(function MeridianWalkthroughTower({
  scrollProgressRef,
  lightingMood,
  maxAnisotropy,
  enableInteriorLights,
  inspectedFeatureId,
  onHoverFeature,
  onInspectFeature,
  onSelectProject,
}: MeridianWalkthroughTowerProps) {
  // Animated architectural refs (updated in useFrame with zero React re-renders)
  const entranceLeftRef = useRef<THREE.Group>(null);
  const entranceRightRef = useRef<THREE.Group>(null);
  const terraceLeftRef = useRef<THREE.Group>(null);
  const terraceRightRef = useRef<THREE.Group>(null);
  const elevatorCabRef = useRef<THREE.Group>(null);

  const lobbyLightRef = useRef<THREE.PointLight>(null);
  const galleryLightRef = useRef<THREE.PointLight>(null);
  const atriumLightRef = useRef<THREE.PointLight>(null);
  const trussLightRef = useRef<THREE.PointLight>(null);

  // Load real PBR WebP architectural textures
  const tex = useTexture({
    concLightMap: '/textures/concrete_architectural_base.webp',
    concLightNrm: '/textures/concrete_architectural_normal.webp',
    concLightRgh: '/textures/concrete_architectural_roughness.webp',
    concDarkMap: '/textures/concrete_cast_dark_base.webp',
    concDarkNrm: '/textures/concrete_cast_dark_normal.webp',
    concDarkRgh: '/textures/concrete_cast_dark_roughness.webp',
    timberMap: '/textures/timber_douglas_fir_base.webp',
    timberNrm: '/textures/timber_douglas_fir_normal.webp',
    timberRgh: '/textures/timber_douglas_fir_roughness.webp',
    steelMap: '/textures/steel_structural_base.webp',
    steelNrm: '/textures/steel_structural_normal.webp',
    steelRgh: '/textures/steel_structural_roughness.webp',
    cortenMap: '/textures/steel_corten_base.webp',
    cortenNrm: '/textures/steel_corten_normal.webp',
    cortenRgh: '/textures/steel_corten_roughness.webp',
    paverMap: '/textures/sidewalk_paver_base.webp',
    paverNrm: '/textures/sidewalk_paver_normal.webp',
    paverRgh: '/textures/sidewalk_paver_roughness.webp',
  });

  useEffect(() => {
    const cfg = (t: THREE.Texture, rx: number, ry: number, color: boolean) => {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(rx, ry);
      t.anisotropy = Math.min(maxAnisotropy, 8);
      t.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      t.needsUpdate = true;
    };
    cfg(tex.concLightMap, 2.5, 2.5, true);
    cfg(tex.concLightNrm, 2.5, 2.5, false);
    cfg(tex.concLightRgh, 2.5, 2.5, false);

    cfg(tex.concDarkMap, 2.5, 2.5, true);
    cfg(tex.concDarkNrm, 2.5, 2.5, false);
    cfg(tex.concDarkRgh, 2.5, 2.5, false);

    cfg(tex.timberMap, 2.0, 2.0, true);
    cfg(tex.timberNrm, 2.0, 2.0, false);
    cfg(tex.timberRgh, 2.0, 2.0, false);

    cfg(tex.steelMap, 2.0, 2.0, true);
    cfg(tex.steelNrm, 2.0, 2.0, false);
    cfg(tex.steelRgh, 2.0, 2.0, false);

    cfg(tex.cortenMap, 2.0, 2.0, true);
    cfg(tex.cortenNrm, 2.0, 2.0, false);
    cfg(tex.cortenRgh, 2.0, 2.0, false);

    cfg(tex.paverMap, 5.0, 4.0, true);
    cfg(tex.paverNrm, 5.0, 4.0, false);
    cfg(tex.paverRgh, 5.0, 4.0, false);
  }, [tex, maxAnisotropy]);

  // Curated architectural PBR material palette
  const mats = useMemo(() => {
    const concreteLight = new THREE.MeshStandardMaterial({
      map: tex.concLightMap,
      normalMap: tex.concLightNrm,
      normalScale: new THREE.Vector2(0.7, 0.7),
      roughnessMap: tex.concLightRgh,
      color: '#ded8ce',
      roughness: 0.85,
      metalness: 0.02,
      envMapIntensity: 0.75,
    });
    const concreteDark = new THREE.MeshStandardMaterial({
      map: tex.concDarkMap,
      normalMap: tex.concDarkNrm,
      normalScale: new THREE.Vector2(0.8, 0.8),
      roughnessMap: tex.concDarkRgh,
      color: '#5a5b5d',
      roughness: 0.88,
      metalness: 0.04,
      envMapIntensity: 0.7,
    });
    const travertine = new THREE.MeshStandardMaterial({
      map: tex.paverMap,
      normalMap: tex.paverNrm,
      normalScale: new THREE.Vector2(0.32, 0.32),
      roughnessMap: tex.paverRgh,
      color: '#e3dacb',
      roughness: 0.42,
      metalness: 0.04,
      envMapIntensity: 1.05,
    });
    const timber = new THREE.MeshStandardMaterial({
      map: tex.timberMap,
      normalMap: tex.timberNrm,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughnessMap: tex.timberRgh,
      color: '#c99360',
      roughness: 0.68,
      metalness: 0.02,
      envMapIntensity: 0.85,
    });
    const steelDark = new THREE.MeshStandardMaterial({
      map: tex.steelMap,
      normalMap: tex.steelNrm,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughnessMap: tex.steelRgh,
      color: '#2d3136',
      roughness: 0.38,
      metalness: 0.84,
      envMapIntensity: 1.2,
    });
    const steelCorten = new THREE.MeshStandardMaterial({
      map: tex.cortenMap,
      normalMap: tex.cortenNrm,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: tex.cortenRgh,
      color: '#9e5332',
      roughness: 0.62,
      metalness: 0.56,
      envMapIntensity: 1.1,
    });
    const bronze = new THREE.MeshStandardMaterial({
      color: '#b08049',
      roughness: 0.3,
      metalness: 0.88,
      envMapIntensity: 1.55,
    });
    const glassFacade = new THREE.MeshPhysicalMaterial({
      color: '#5a7a8d',
      roughness: 0.055,
      metalness: 0.16,
      ior: 1.52,
      reflectivity: 0.92,
      clearcoat: 0.85,
      clearcoatRoughness: 0.06,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
      side: THREE.DoubleSide,
      envMapIntensity: 2.15,
    });
    const glassClear = new THREE.MeshPhysicalMaterial({
      color: '#b2cedc',
      roughness: 0.045,
      metalness: 0.12,
      ior: 1.5,
      reflectivity: 0.88,
      clearcoat: 0.75,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
      side: THREE.DoubleSide,
      envMapIntensity: 1.85,
    });
    const contactShadowMat = new THREE.MeshBasicMaterial({
      color: '#090908',
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    });
    const foliageMat = new THREE.MeshStandardMaterial({
      color: '#485942',
      roughness: 0.84,
      metalness: 0.02,
      envMapIntensity: 0.55,
    });
    const warmGlow = new THREE.MeshStandardMaterial({
      color: '#ffebd0',
      emissive: new THREE.Color('#ffbe73'),
      emissiveIntensity: 1.4,
      roughness: 0.35,
      metalness: 0.0,
    });
    const skylightGlow = new THREE.MeshStandardMaterial({
      color: '#fff5e6',
      emissive: new THREE.Color('#ffdca8'),
      emissiveIntensity: 1.35,
      roughness: 0.2,
      metalness: 0.0,
    });
    const safetyOrange = new THREE.MeshStandardMaterial({
      color: '#c24d24',
      roughness: 0.48,
      metalness: 0.15,
    });
    const beaconRed = new THREE.MeshStandardMaterial({
      color: '#d9261c',
      emissive: new THREE.Color('#ff2b1f'),
      emissiveIntensity: 2.4,
      roughness: 0.25,
    });

    return {
      concreteLight,
      concreteDark,
      travertine,
      timber,
      steelDark,
      steelCorten,
      bronze,
      glassFacade,
      glassClear,
      contactShadowMat,
      foliageMat,
      warmGlow,
      skylightGlow,
      safetyOrange,
      beaconRed,
    };
  }, [tex]);

  useEffect(() => {
    return () => {
      Object.values(mats).forEach((m) => m.dispose());
    };
  }, [mats]);

  // Synchronize doors, glass elevator, and interior lighting directly to scroll progress (0 GC)
  useFrame(() => {
    const t = scrollProgressRef.current;
    const sync = computeJourneySync(t);

    // 1. Automatic South Entrance Sliding Glass Doors (parting cleanly from X=±1.6 to X=±4.3)
    const doorSlide = sync.entranceDoorsOpen * 2.75;
    if (entranceLeftRef.current) {
      entranceLeftRef.current.position.x = -1.6 - doorSlide;
    }
    if (entranceRightRef.current) {
      entranceRightRef.current.position.x = 1.6 + doorSlide;
    }

    // 2. Level 2 Sky Terrace Sliding Glass Doors (parting along Z before camera exits X=+9.0)
    const terraceSlide = sync.terraceDoorsOpen * 2.6;
    if (terraceLeftRef.current) {
      terraceLeftRef.current.position.z = 0.9 - terraceSlide;
    }
    if (terraceRightRef.current) {
      terraceRightRef.current.position.z = 3.8 + terraceSlide;
    }

    // 3. Panoramic Glass Architectural Elevator ascending through atrium shaft
    if (elevatorCabRef.current) {
      elevatorCabRef.current.position.y = sync.elevatorY;
    }

    // 4. Synchronized interior architectural lighting warmth
    const moodMul = lightingMood === 'night' ? 1.55 : lightingMood === 'blueprint' ? 0.9 : 1.1;
    mats.warmGlow.emissiveIntensity = 1.15 * sync.interiorLightBoost * moodMul;
    mats.skylightGlow.emissiveIntensity = lightingMood === 'night' ? 0.65 : 1.35;

    if (lobbyLightRef.current) {
      lobbyLightRef.current.intensity = 22 * sync.interiorLightBoost * moodMul;
    }
    if (galleryLightRef.current) {
      galleryLightRef.current.intensity = 18 * sync.interiorLightBoost * moodMul;
    }
    if (atriumLightRef.current) {
      atriumLightRef.current.intensity = 26 * sync.interiorLightBoost * moodMul;
    }
    if (trussLightRef.current) {
      trussLightRef.current.intensity = 24 * sync.interiorLightBoost * moodMul;
    }
  });

  // =========================================================================
  // PRECOMPUTED INSTANCED ARCHITECTURAL GEOMETRY (LOW DRAW CALLS!)
  // =========================================================================
  const {
    timberBaffles,
    bronzeInlays,
    mullions,
    stairTreads,
    stairSoffits,
    crownFins,
    upperCurtainMullions,
    upperCeilingStrips,
  } = useMemo(() => {
    const baffles: BoxItem[] = [];
    const inlays: BoxItem[] = [];
    const mulls: BoxItem[] = [];
    const treads: BoxItem[] = [];
    const soffits: BoxItem[] = [];
    const fins: BoxItem[] = [];
    const upMulls: BoxItem[] = [];
    const upStrips: BoxItem[] = [];

    // Lobby acoustic Douglas-fir ceiling baffles (Y = 6.82, South & Center Lobby Z in [-0.2..+6.0])
    for (let i = 0; i < 16; i++) {
      const z = -0.1 + i * 0.4;
      baffles.push({ pos: [-2.8, 6.84, z], scale: [10.4, 0.24, 0.09] });
    }
    // East Gallery ceiling baffles (X in [+3.4..+8.4], Z in [-5.6..+5.6])
    for (let i = 0; i < 18; i++) {
      const z = -5.4 + i * 0.64;
      baffles.push({ pos: [5.9, 6.84, z], scale: [4.8, 0.22, 0.1] });
    }
    // Entrance canopy warm timber soffit ribs
    for (let i = 0; i < 11; i++) {
      const x = -3.4 + i * 0.68;
      baffles.push({ pos: [x, 6.22, 8.35], scale: [0.18, 0.08, 3.4] });
    }

    // Lobby floor inlaid bronze expansion grid lines (Y = 1.21)
    for (const x of [-6.0, -3.0, 0.0, 3.0, 6.0]) {
      inlays.push({ pos: [x, 1.206, 0.0], scale: [0.05, 0.012, 12.2] });
    }
    for (const z of [-4.0, -1.0, 2.0, 5.0]) {
      inlays.push({ pos: [0.0, 1.206, z], scale: [17.2, 0.012, 0.05] });
    }
    // Level 2 floor bronze grid lines (Y = 12.506)
    for (const x of [-6.0, -3.0, 0.0, 3.0, 6.0]) {
      inlays.push({ pos: [x, 12.506, 2.9], scale: [0.05, 0.012, 6.2] });
    }

    // Ground & Level 1–2 exterior curtain wall vertical mullions (avoiding open portals!)
    // South face (Z = +6.48): West wing X in [-8.7..-3.3] and East wing X in [+3.3..+8.7]
    for (const x of [-8.7, -7.35, -6.0, -4.65, -3.3, 3.3, 4.65, 6.0, 7.35, 8.7]) {
      mulls.push({ pos: [x, 4.15, 6.46], scale: [0.12, 5.9, 0.24] });
    }
    // South face Levels 1 & 2 full span
    for (let i = 0; i <= 10; i++) {
      const x = -8.7 + i * 1.74;
      mulls.push({ pos: [x, 9.8, 6.46], scale: [0.12, 4.6, 0.24] });
      mulls.push({ pos: [x, 15.1, 6.46], scale: [0.12, 5.2, 0.24] });
    }
    // East face (X = +8.96): Levels 0 & 1 full span; Level 2 only North of terrace portal (Z < -0.5)
    for (let i = 0; i <= 8; i++) {
      const z = -6.2 + i * 1.55;
      mulls.push({ pos: [8.96, 4.15, z], scale: [0.24, 5.9, 0.12] });
      mulls.push({ pos: [8.96, 9.8, z], scale: [0.24, 4.6, 0.12] });
      if (z <= -0.5 || z >= 5.3) {
        mulls.push({ pos: [8.96, 15.1, z], scale: [0.24, 5.2, 0.12] });
      }
    }
    // North face (Z = -6.46) across levels 0, 1, 2
    for (let i = 0; i <= 10; i++) {
      const x = -8.7 + i * 1.74;
      mulls.push({ pos: [x, 9.5, -6.46], scale: [0.12, 16.5, 0.24] });
    }

    // FLOATING CANTILEVERED ARCHITECTURAL STAIRCASE (hugging North & West atrium walls!)
    // Flight 1: Level 0 (X=+1.4, Y=1.25) -> West Mid-Landing (X=-4.4, Y=4.35) along Z = -5.45
    const n1 = 15;
    for (let i = 0; i < n1; i++) {
      const f = (i + 0.5) / n1;
      const sx = THREE.MathUtils.lerp(1.4, -4.4, f);
      const sy = THREE.MathUtils.lerp(1.3, 4.3, f);
      treads.push({ pos: [sx, sy, -5.45], scale: [0.42, 0.1, 1.38] });
      soffits.push({ pos: [sx, sy - 0.08, -5.45], scale: [0.36, 0.06, 1.24] });
    }
    // Flight 2: Mid-Landing (Z=-4.1, Y=4.45) -> Level 1 Mezzanine (Z=-0.5, Y=7.5) along X = -5.45
    const n2 = 15;
    for (let i = 0; i < n2; i++) {
      const f = (i + 0.5) / n2;
      const sz = THREE.MathUtils.lerp(-4.0, -0.6, f);
      const sy = THREE.MathUtils.lerp(4.5, 7.45, f);
      treads.push({ pos: [-5.45, sy, sz], scale: [1.38, 0.1, 0.34] });
      soffits.push({ pos: [-5.45, sy - 0.08, sz], scale: [1.24, 0.06, 0.28] });
    }
    // Flight 3: Level 1 West (Z=-0.8, Y=7.6) -> Level 1.5 Landing (Z=-4.3, Y=10.0) along X = -5.45
    const n3 = 12;
    for (let i = 0; i < n3; i++) {
      const f = (i + 0.5) / n3;
      const sz = THREE.MathUtils.lerp(-0.9, -4.2, f);
      const sy = THREE.MathUtils.lerp(7.65, 9.95, f);
      treads.push({ pos: [-5.45, sy, sz], scale: [1.38, 0.1, 0.34] });
      soffits.push({ pos: [-5.45, sy - 0.08, sz], scale: [1.24, 0.06, 0.28] });
    }
    // Flight 4: Level 1.5 Landing (X=-4.4, Y=10.1) -> Level 2 Hall (X=+1.2, Y=12.5) along Z = -5.45
    const n4 = 14;
    for (let i = 0; i < n4; i++) {
      const f = (i + 0.5) / n4;
      const sx = THREE.MathUtils.lerp(-4.3, 1.1, f);
      const sy = THREE.MathUtils.lerp(10.1, 12.45, f);
      treads.push({ pos: [sx, sy, -5.45], scale: [0.42, 0.1, 1.38] });
      soffits.push({ pos: [sx, sy - 0.08, -5.45], scale: [0.36, 0.06, 1.24] });
    }

    // Upper tower curtain wall vertical mullions (Levels 3..7, Y = 18.2..33.2)
    for (let i = 0; i <= 10; i++) {
      const x = -8.7 + i * 1.74;
      upMulls.push({ pos: [x, 25.7, 6.46], scale: [0.13, 15.0, 0.28] });
      upMulls.push({ pos: [x, 25.7, -6.46], scale: [0.13, 15.0, 0.28] });
    }
    for (let i = 0; i <= 7; i++) {
      const z = -6.1 + i * 1.74;
      upMulls.push({ pos: [-8.96, 25.7, z], scale: [0.28, 15.0, 0.13] });
      upMulls.push({ pos: [8.96, 25.7, z], scale: [0.28, 15.0, 0.13] });
    }

    // Warm interior ceiling light strips visible through upper tower glazing
    for (const fl of [3, 4, 6]) {
      const y = 18.2 + (fl - 3) * 3.0 + 2.45;
      upStrips.push({ pos: [0, y, 2.8], scale: [13.5, 0.09, 0.68] });
      upStrips.push({ pos: [0, y, -2.8], scale: [13.5, 0.09, 0.68] });
    }

    // Patinated-bronze vertical architectural crown louver fins at Y = 46.2
    const topW = 14.6;
    const xOff = -0.9;
    for (let i = 0; i < 13; i++) {
      const fx = xOff - topW * 0.48 + i * ((topW * 0.96) / 12);
      fins.push({ pos: [fx, 46.3, 5.55], scale: [0.13, 2.4, 0.38] });
      fins.push({ pos: [fx, 46.3, -5.55], scale: [0.13, 2.4, 0.38] });
    }

    return {
      timberBaffles: baffles,
      bronzeInlays: inlays,
      mullions: mulls,
      stairTreads: treads,
      stairSoffits: soffits,
      crownFins: fins,
      upperCurtainMullions: upMulls,
      upperCeilingStrips: upStrips,
    };
  }, []);

  const W = TOWER_SPEC.width; // 18
  const D = TOWER_SPEC.depth; // 13
  const topW = 14.6;
  const topD = 10.8;
  const topXOff = -0.9;

  // Interactive binding helper for hoverable/clickable architectural components
  const interactiveProps = (featureId: string) => ({
    onPointerOver: (e: { stopPropagation: () => void }) => {
      e.stopPropagation();
      document.body.style.cursor = 'pointer';
      onHoverFeature?.(featureId);
    },
    onPointerOut: (e: { stopPropagation: () => void }) => {
      e.stopPropagation();
      document.body.style.cursor = 'auto';
      onHoverFeature?.(null);
    },
    onClick: (e: { stopPropagation: () => void }) => {
      e.stopPropagation();
      onInspectFeature?.(featureId);
    },
  });

  return (
    <group
      name="Meridian_Walkthrough_Tower"
      onClick={(e) => {
        if (!onSelectProject) return;
        e.stopPropagation();
        onSelectProject();
      }}
    >
      {/* =================================================================
          1. FOUNDATION PLINTH, CEREMONIAL STEPS & CANTILEVERED CANOPY
         ================================================================= */}
      {/* Base concrete plinth (Y = 0.25..1.20) */}
      <mesh position={[0, 0.72, 0]} material={mats.concreteDark} castShadow receiveShadow>
        <boxGeometry args={[W + 1.8, 0.96, D + 1.8]} />
      </mesh>
      {/* Honed Travertine Level 0 Interior Floor Slab (top at Y = 1.20) */}
      <mesh position={[0, 1.14, 0]} material={mats.travertine} receiveShadow>
        <boxGeometry args={[W - 0.1, 0.12, D - 0.1]} />
      </mesh>

      {/* Stepped Grand South Entrance Plinth Stairs (Z = +6.5 .. +9.8) */}
      {[0, 1, 2, 3].map((step) => (
        <group key={step}>
          <mesh
            position={[0, 0.36 + step * 0.22, 9.5 - step * 0.68]}
            material={mats.travertine}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[9.2 - step * 0.15, 0.22, 0.85]} />
          </mesh>
          {/* Recessed bronze step-nosing strip */}
          <mesh
            position={[0, 0.475 + step * 0.22, 9.91 - step * 0.68]}
            material={mats.bronze}
          >
            <boxGeometry args={[9.2 - step * 0.15, 0.025, 0.04]} />
          </mesh>
        </group>
      ))}
      {/* Flanking Limestone Entry Cheeks & Low Architectural Bollards */}
      {[-4.85, 4.85].map((bx) => (
        <group key={bx}>
          <mesh position={[bx, 0.88, 8.2]} material={mats.concreteLight} castShadow receiveShadow>
            <boxGeometry args={[0.55, 1.15, 3.5]} />
          </mesh>
          <mesh position={[bx, 0.85, 12.2]} material={mats.steelDark} castShadow>
            <boxGeometry args={[0.24, 1.15, 0.24]} />
          </mesh>
          <mesh position={[bx, 1.32, 12.2]} material={mats.warmGlow}>
            <boxGeometry args={[0.26, 0.14, 0.26]} />
          </mesh>
        </group>
      ))}

      {/* Cantilevered Blackened-Steel & Douglas-Fir Grand Entrance Canopy (Y = 6.38) */}
      <group {...interactiveProps('canopy')}>
        <mesh position={[0, 6.42, 8.4]} material={mats.steelDark} castShadow receiveShadow>
          <boxGeometry args={[8.4, 0.34, 4.1]} />
        </mesh>
        <mesh position={[0, 6.58, 8.4]} material={mats.bronze}>
          <boxGeometry args={[8.48, 0.06, 4.18]} />
        </mesh>
        {/* Canopy Recessed Warm Entry Downlight Strips */}
        {[-2.2, 2.2].map((cx) => (
          <mesh key={cx} position={[cx, 6.23, 8.3]} material={mats.warmGlow}>
            <boxGeometry args={[0.14, 0.04, 3.2]} />
          </mesh>
        ))}
      </group>

      {/* =================================================================
          2. LEVEL 0 — GRAND DOUBLE-HEIGHT LOBBY & AUTOMATIC PORTAL DOORS
         ================================================================= */}
      {/* South Facade Framing Piers flanking 6.4m wide Entrance Portal (X in [-3.2, +3.2]) */}
      <mesh position={[-3.38, 4.15, 6.48]} material={mats.concreteLight} castShadow receiveShadow>
        <boxGeometry args={[0.48, 5.9, 0.72]} />
      </mesh>
      <mesh position={[3.38, 4.15, 6.48]} material={mats.concreteLight} castShadow receiveShadow>
        <boxGeometry args={[0.48, 5.9, 0.72]} />
      </mesh>
      {/* Monumental Bronze Portal Header Transom at Y = 6.25 */}
      <mesh position={[0, 6.38, 6.48]} material={mats.bronze} castShadow>
        <boxGeometry args={[6.9, 0.38, 0.56]} />
      </mesh>
      <mesh position={[0, 6.82, 6.48]} material={mats.glassFacade}>
        <boxGeometry args={[6.4, 0.65, 0.06]} />
      </mesh>

      {/* South Facade Glazing Wings (Left & Right of open portal) */}
      <mesh position={[-6.1, 4.15, 6.46]} material={mats.glassFacade}>
        <boxGeometry args={[5.4, 5.8, 0.08]} />
      </mesh>
      <mesh position={[6.1, 4.15, 6.46]} material={mats.glassFacade}>
        <boxGeometry args={[5.4, 5.8, 0.08]} />
      </mesh>

      {/* SCROLL-SYNCHRONIZED AUTOMATIC BRONZE-FRAMED SLIDING ENTRANCE DOORS */}
      <group ref={entranceLeftRef} position={[-1.6, 3.7, 6.44]}>
        <mesh material={mats.glassClear}>
          <boxGeometry args={[3.16, 4.95, 0.06]} />
        </mesh>
        {/* Perimeter Bronze Door Stile & Vertical Pull Handle */}
        <mesh position={[1.54, 0, 0]} material={mats.bronze}>
          <boxGeometry args={[0.1, 4.98, 0.12]} />
        </mesh>
        <mesh position={[-1.54, 0, 0]} material={mats.bronze}>
          <boxGeometry args={[0.1, 4.98, 0.12]} />
        </mesh>
        <mesh position={[0, 2.46, 0]} material={mats.bronze}>
          <boxGeometry args={[3.18, 0.1, 0.12]} />
        </mesh>
        <mesh position={[0, -2.44, 0]} material={mats.bronze}>
          <boxGeometry args={[3.18, 0.12, 0.12]} />
        </mesh>
        <mesh position={[1.28, -0.45, 0.1]} material={mats.bronze}>
          <boxGeometry args={[0.05, 1.35, 0.05]} />
        </mesh>
      </group>

      <group ref={entranceRightRef} position={[1.6, 3.7, 6.44]}>
        <mesh material={mats.glassClear}>
          <boxGeometry args={[3.16, 4.95, 0.06]} />
        </mesh>
        <mesh position={[-1.54, 0, 0]} material={mats.bronze}>
          <boxGeometry args={[0.1, 4.98, 0.12]} />
        </mesh>
        <mesh position={[1.54, 0, 0]} material={mats.bronze}>
          <boxGeometry args={[0.1, 4.98, 0.12]} />
        </mesh>
        <mesh position={[0, 2.46, 0]} material={mats.bronze}>
          <boxGeometry args={[3.18, 0.1, 0.12]} />
        </mesh>
        <mesh position={[0, -2.44, 0]} material={mats.bronze}>
          <boxGeometry args={[3.18, 0.12, 0.12]} />
        </mesh>
        <mesh position={[-1.28, -0.45, 0.1]} material={mats.bronze}>
          <boxGeometry args={[0.05, 1.35, 0.05]} />
        </mesh>
      </group>

      {/* West Fluted Architectural Concrete Feature Wall (X = -8.82, Levels 0..2) */}
      <mesh position={[-8.82, 9.45, 0]} material={mats.concreteLight} castShadow receiveShadow>
        <boxGeometry args={[0.38, 16.5, D]} />
      </mesh>
      {/* Sculptural Fluted Timber Wall Ribs framing the backlit STRATA Identity Wall on West Lobby Wall */}
      {[-3.2, -1.8, 5.2].map((rz) => (
        <mesh key={rz} position={[-8.55, 4.15, rz]} material={mats.timber} castShadow>
          <boxGeometry args={[0.16, 5.7, 0.26]} />
        </mesh>
      ))}

      {/* Sculptural Travertine & Bronze Reception Monolith (Left of Center, X = -5.5, Z = +1.7) */}
      <group position={[-5.5, 1.2, 1.7]} {...interactiveProps('reception')}>
        {/* Grounded Architectural Contact Shadow */}
        <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.contactShadowMat}>
          <planeGeometry args={[2.05, 5.15]} />
        </mesh>
        {/* Recessed Warm Under-Glow Plinth */}
        <mesh position={[0, 0.07, 0]} material={mats.warmGlow}>
          <boxGeometry args={[1.25, 0.12, 4.35]} />
        </mesh>
        {/* Honed Travertine Monolith Body */}
        <mesh position={[0, 0.64, 0]} material={mats.travertine} castShadow receiveShadow>
          <boxGeometry args={[1.45, 1.02, 4.6]} />
        </mesh>
        {/* Cantilevered Patinated Bronze Counter Cap */}
        <mesh position={[0.1, 1.18, 0]} material={mats.bronze} castShadow>
          <boxGeometry args={[1.65, 0.08, 4.75]} />
        </mesh>
        {/* Architectural Table Lamp Accent */}
        <mesh position={[0.15, 1.48, -1.45]} material={mats.steelDark}>
          <cylinderGeometry args={[0.16, 0.22, 0.52, 16]} />
        </mesh>
        <mesh position={[0.15, 1.76, -1.45]} material={mats.warmGlow}>
          <cylinderGeometry args={[0.18, 0.18, 0.06, 16]} />
        </mesh>
      </group>

      {/* Architectural Honed Travertine Lobby Lounge Bench (West-South Quiet Niche) */}
      <group position={[-5.6, 1.2, -2.55]}>
        <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.contactShadowMat}>
          <planeGeometry args={[1.25, 3.25]} />
        </mesh>
        <mesh position={[0, 0.24, 0]} material={mats.concreteDark} castShadow receiveShadow>
          <boxGeometry args={[0.72, 0.44, 2.55]} />
        </mesh>
        <mesh position={[0, 0.49, 0]} material={mats.timber} castShadow receiveShadow>
          <boxGeometry args={[0.88, 0.08, 2.95]} />
        </mesh>
      </group>

      {/* Sculptural Indoor Courtyard Planter & Architectural Olive Tree (West-North Lobby) */}
      <group position={[-7.25, 1.2, -4.45]}>
        <mesh position={[0, 0.36, 0]} material={mats.concreteDark} castShadow receiveShadow>
          <boxGeometry args={[1.55, 0.72, 1.55]} />
        </mesh>
        <mesh position={[0, 0.73, 0]} material={mats.bronze}>
          <boxGeometry args={[1.6, 0.04, 1.6]} />
        </mesh>
        <mesh position={[0, 1.42, 0]} rotation={[0.06, 0, -0.05]} material={mats.timber} castShadow>
          <cylinderGeometry args={[0.055, 0.09, 1.45, 8]} />
        </mesh>
        <mesh position={[-0.12, 2.25, 0.08]} material={mats.foliageMat} castShadow>
          <dodecahedronGeometry args={[0.62, 1]} />
        </mesh>
        <mesh position={[0.24, 2.08, -0.14]} material={mats.foliageMat} castShadow>
          <dodecahedronGeometry args={[0.46, 1]} />
        </mesh>
      </group>

      {/* Lobby Recessed Linear Ceiling Light Coves (Y = 6.98) */}
      {[-3.2, 0.0, 5.9].map((lx) => (
        <mesh key={lx} position={[lx, 7.01, 2.6]} material={mats.warmGlow}>
          <boxGeometry args={[0.24, 0.06, 6.2]} />
        </mesh>
      ))}

      {/* =================================================================
          3. COLONNADE & EAST ARCHITECTURAL GALLERY (X in [+2.8 .. +8.8])
         ================================================================= */}
      {/* Rhythmic Structural Concrete & Bronze Colonnade Piers at X = +2.8 */}
      {/* Pier positions leave TWO wide 4.9m portals: Z in [+0.2..+4.9] and Z in [-5.1..-0.6] */}
      {[5.5, -0.15, -5.75].map((pz) => (
        <group key={pz} position={[2.8, 4.15, pz]}>
          <mesh material={mats.concreteLight} castShadow receiveShadow>
            <boxGeometry args={[0.62, 5.9, 0.62]} />
          </mesh>
          {/* Patinated Bronze Base & Capital Collars */}
          <mesh position={[0, -2.78, 0]} material={mats.bronze}>
            <boxGeometry args={[0.68, 0.34, 0.68]} />
          </mesh>
          <mesh position={[0, 2.78, 0]} material={mats.bronze}>
            <boxGeometry args={[0.68, 0.34, 0.68]} />
          </mesh>
        </group>
      ))}

      {/* East Facade Full-Height Low-Iron Glass Curtain Wall (Levels 0 & 1) */}
      <mesh position={[8.94, 4.15, 0]} material={mats.glassFacade}>
        <boxGeometry args={[0.08, 5.8, D - 0.3]} />
      </mesh>
      <mesh position={[8.94, 9.8, 0]} material={mats.glassFacade}>
        <boxGeometry args={[0.08, 4.6, D - 0.3]} />
      </mesh>

      {/* East Gallery Exhibition Track Lighting Rail (Y = 6.95 above the 3 GLB Maquette Vitrines) */}
      <mesh position={[7.45, 6.96, 0.1]} material={mats.steelDark}>
        <boxGeometry args={[0.16, 0.12, 8.6]} />
      </mesh>
      {[3.1, 0.1, -2.9].map((sz) => (
        <mesh key={sz} position={[7.45, 6.84, sz]} material={mats.warmGlow}>
          <cylinderGeometry args={[0.14, 0.18, 0.14, 14]} />
        </mesh>
      ))}

      {/* =================================================================
          4. LEVEL 1 SLAB WITH REAL OPEN ATRIUM CUTOUT (Y = 7.10..7.50)
             Open Void: X in [-4.8, +3.4], Z in [-5.6, -0.4]
         ================================================================= */}
      {/* South Mezzanine Deck (X in [-9.0, +9.0], Z in [-0.4, +6.5]) */}
      <mesh position={[0, 7.3, 3.05]} material={mats.concreteLight} castShadow receiveShadow>
        <boxGeometry args={[W + 0.5, 0.42, 6.9]} />
      </mesh>
      <mesh position={[0, 7.52, 3.05]} material={mats.travertine} receiveShadow>
        <boxGeometry args={[W - 0.15, 0.04, 6.75]} />
      </mesh>
      {/* West Stair Landing Deck (X in [-9.0, -4.8], Z in [-6.5, -0.4]) */}
      <mesh position={[-6.9, 7.3, -3.45]} material={mats.concreteLight} castShadow receiveShadow>
        <boxGeometry args={[4.2, 0.42, 6.1]} />
      </mesh>
      {/* East Elevator Lobby Deck (X in [+3.4, +9.0], Z in [-6.5, -0.4]) */}
      <mesh position={[6.2, 7.3, -3.45]} material={mats.concreteLight} castShadow receiveShadow>
        <boxGeometry args={[5.6, 0.42, 6.1]} />
      </mesh>
      {/* North Rim Beam (X in [-4.8, +3.4], Z in [-6.5, -5.6]) */}
      <mesh position={[-0.7, 7.3, -6.05]} material={mats.concreteLight} castShadow receiveShadow>
        <boxGeometry args={[8.2, 0.42, 0.9]} />
      </mesh>

      {/* Level 1 Atrium Bronze Edge Fascia + Frameless Glass Balustrades (open 3.8m mezzanine portal X in [-1.8, +2.0]) */}
      <mesh position={[-0.7, 7.3, -0.4]} material={mats.bronze}>
        <boxGeometry args={[8.2, 0.44, 0.08]} />
      </mesh>
      <mesh position={[-3.3, 8.05, -0.4]} material={mats.glassClear}>
        <boxGeometry args={[3.0, 1.05, 0.04]} />
      </mesh>
      <mesh position={[-3.3, 8.58, -0.4]} material={mats.bronze}>
        <boxGeometry args={[3.05, 0.05, 0.07]} />
      </mesh>
      <mesh position={[2.7, 8.05, -0.4]} material={mats.glassClear}>
        <boxGeometry args={[1.4, 1.05, 0.04]} />
      </mesh>
      <mesh position={[2.7, 8.58, -0.4]} material={mats.bronze}>
        <boxGeometry args={[1.45, 0.05, 0.07]} />
      </mesh>
      {/* East Atrium Edge Glass Balustrade (X = +3.4) */}
      <mesh position={[3.4, 8.05, -3.0]} material={mats.glassClear}>
        <boxGeometry args={[0.04, 1.05, 5.2]} />
      </mesh>
      <mesh position={[3.4, 8.58, -3.0]} material={mats.bronze}>
        <boxGeometry args={[0.07, 0.05, 5.25]} />
      </mesh>

      {/* =================================================================
          5. LEVEL 2 SLAB WITH REAL OPEN ATRIUM CUTOUT (Y = 12.10..12.50)
             + CANTILEVERED SKY TERRACE BALCONY (X in [+9.0, +11.6])
         ================================================================= */}
      {/* South Truss Hall Deck (X in [-9.0, +9.0], Z in [-0.4, +6.5]) */}
      <mesh position={[0, 12.3, 3.05]} material={mats.concreteLight} castShadow receiveShadow>
        <boxGeometry args={[W + 0.5, 0.42, 6.9]} />
      </mesh>
      <mesh position={[0, 12.52, 3.05]} material={mats.travertine} receiveShadow>
        <boxGeometry args={[W - 0.15, 0.04, 6.75]} />
      </mesh>
      {/* West Upper Landing Deck */}
      <mesh position={[-6.9, 12.3, -3.45]} material={mats.concreteLight} castShadow receiveShadow>
        <boxGeometry args={[4.2, 0.42, 6.1]} />
      </mesh>
      {/* East Elevator Hall Deck */}
      <mesh position={[6.2, 12.3, -3.45]} material={mats.concreteLight} castShadow receiveShadow>
        <boxGeometry args={[5.6, 0.42, 6.1]} />
      </mesh>
      {/* North Rim Beam */}
      <mesh position={[-0.7, 12.3, -6.05]} material={mats.concreteLight} castShadow receiveShadow>
        <boxGeometry args={[8.2, 0.42, 0.9]} />
      </mesh>

      {/* Level 2 Atrium Balustrade (with wide 4m open threshold at X in [-1.5, +2.5] for smooth passage) */}
      <mesh position={[-3.15, 13.05, -0.4]} material={mats.glassClear}>
        <boxGeometry args={[3.3, 1.05, 0.04]} />
      </mesh>
      <mesh position={[-3.15, 13.58, -0.4]} material={mats.bronze}>
        <boxGeometry args={[3.35, 0.05, 0.07]} />
      </mesh>
      <mesh position={[3.4, 13.05, -3.0]} material={mats.glassClear}>
        <boxGeometry args={[0.04, 1.05, 5.2]} />
      </mesh>
      <mesh position={[3.4, 13.58, -3.0]} material={mats.bronze}>
        <boxGeometry args={[0.07, 0.05, 5.25]} />
      </mesh>

      {/* CANTILEVERED LEVEL 2 SKY TERRACE BALCONY (X = +9.0..+11.6, Z = -1.2..+6.0) */}
      <mesh position={[10.3, 12.3, 2.4]} material={mats.travertine} castShadow receiveShadow>
        <boxGeometry args={[2.6, 0.4, 7.2]} />
      </mesh>
      <mesh position={[10.3, 12.12, 2.4]} material={mats.bronze}>
        <boxGeometry args={[2.68, 0.08, 7.28]} />
      </mesh>
      {/* Minimalist Low Glass Terrace Balustrade (Y = 12.5..13.55 — well below camera at Y=14.8!) */}
      <mesh position={[11.56, 13.02, 2.4]} material={mats.glassClear}>
        <boxGeometry args={[0.05, 1.02, 7.1]} />
      </mesh>
      <mesh position={[11.56, 13.54, 2.4]} material={mats.bronze}>
        <boxGeometry args={[0.08, 0.05, 7.15]} />
      </mesh>
      <mesh position={[10.3, 13.02, 5.96]} material={mats.glassClear}>
        <boxGeometry args={[2.55, 1.02, 0.05]} />
      </mesh>
      <mesh position={[10.3, 13.02, -1.16]} material={mats.glassClear}>
        <boxGeometry args={[2.55, 1.02, 0.05]} />
      </mesh>

      {/* LEVEL 2 SKY TERRACE PORTAL (X = +9.0, Z in [-0.5, +5.2]) + SCROLL-SYNCED SLIDING DOORS */}
      {/* Solid glazing North & South of Terrace Portal */}
      <mesh position={[8.94, 15.1, -3.5]} material={mats.glassFacade}>
        <boxGeometry args={[0.08, 5.2, 5.9]} />
      </mesh>
      <mesh position={[8.94, 15.1, 5.85]} material={mats.glassFacade}>
        <boxGeometry args={[0.08, 5.2, 1.25]} />
      </mesh>
      {/* Bronze Portal Header Frame at X = +8.96, Y = 17.5 */}
      <mesh position={[8.96, 17.48, 2.35]} material={mats.bronze}>
        <boxGeometry args={[0.42, 0.36, 5.9]} />
      </mesh>
      {/* Scroll-Synchronized Terrace Glass Doors */}
      <group ref={terraceLeftRef} position={[8.96, 14.95, 0.9]}>
        <mesh material={mats.glassClear}>
          <boxGeometry args={[0.06, 4.85, 2.84]} />
        </mesh>
        <mesh position={[0, 0, 1.4]} material={mats.bronze}>
          <boxGeometry args={[0.1, 4.88, 0.08]} />
        </mesh>
        <mesh position={[0, 0, -1.4]} material={mats.bronze}>
          <boxGeometry args={[0.1, 4.88, 0.08]} />
        </mesh>
      </group>
      <group ref={terraceRightRef} position={[8.96, 14.95, 3.8]}>
        <mesh material={mats.glassClear}>
          <boxGeometry args={[0.06, 4.85, 2.84]} />
        </mesh>
        <mesh position={[0, 0, -1.4]} material={mats.bronze}>
          <boxGeometry args={[0.1, 4.88, 0.08]} />
        </mesh>
        <mesh position={[0, 0, 1.4]} material={mats.bronze}>
          <boxGeometry args={[0.1, 4.88, 0.08]} />
        </mesh>
      </group>

      {/* =================================================================
          6. FLOATING STAIRCASE LANDINGS, PANORAMIC GLASS ELEVATOR & ATRIUM ART
         ================================================================= */}
      {/* Mid-Level Floating Concrete Stair Landings (West-North Corner) */}
      <group {...interactiveProps('staircase')}>
        <mesh position={[-5.45, 4.35, -5.2]} material={mats.concreteLight} castShadow receiveShadow>
          <boxGeometry args={[1.95, 0.24, 2.1]} />
        </mesh>
        <mesh position={[-5.45, 10.0, -5.2]} material={mats.concreteLight} castShadow receiveShadow>
          <boxGeometry args={[1.95, 0.24, 2.1]} />
        </mesh>
        {/* Stair Spine Beams (Bronze Structural Stringers) */}
        <Strut a={[1.4, 1.2, -5.45]} b={[-4.5, 4.3, -5.45]} thickness={0.22} material={mats.bronze} />
        <Strut a={[-5.45, 4.35, -4.1]} b={[-5.45, 7.45, -0.5]} thickness={0.22} material={mats.bronze} />
        <Strut a={[-5.45, 7.55, -0.8]} b={[-5.45, 10.0, -4.3]} thickness={0.22} material={mats.bronze} />
        <Strut a={[-4.5, 10.0, -5.45]} b={[1.2, 12.45, -5.45]} thickness={0.22} material={mats.bronze} />
      </group>

      {/* PANORAMIC GLASS ARCHITECTURAL ELEVATOR SHAFT (X = +5.2, Z = -4.9) */}
      <group position={[5.2, 0, -4.9]} {...interactiveProps('elevator')}>
        {/* 4 Blackened-Steel Vertical Guide Columns (Y = 1.2 .. 17.7) */}
        {[
          [-1.05, -0.95],
          [1.05, -0.95],
          [-1.05, 0.95],
          [1.05, 0.95],
        ].map(([cx, cz], idx) => (
          <mesh key={idx} position={[cx, 9.45, cz]} material={mats.steelDark} castShadow>
            <boxGeometry args={[0.14, 16.5, 0.14]} />
          </mesh>
        ))}
        {/* Glass Shaft Enclosure Panels */}
        <mesh position={[0, 9.45, 0.95]} material={mats.glassClear}>
          <boxGeometry args={[2.05, 16.3, 0.04]} />
        </mesh>
        <mesh position={[-1.05, 9.45, 0]} material={mats.glassClear}>
          <boxGeometry args={[0.04, 16.3, 1.85]} />
        </mesh>
        {/* Scroll-Synced Panoramic Glass Elevator Cab */}
        <group ref={elevatorCabRef} position={[0, 1.4, 0]}>
          {/* Floor & Roof Bronze Decks */}
          <mesh position={[0, 0.08, 0]} material={mats.bronze} castShadow>
            <boxGeometry args={[1.86, 0.16, 1.66]} />
          </mesh>
          <mesh position={[0, 2.58, 0]} material={mats.steelDark} castShadow>
            <boxGeometry args={[1.88, 0.18, 1.68]} />
          </mesh>
          {/* Luminous Interior Cab Ceiling */}
          <mesh position={[0, 2.46, 0]} material={mats.warmGlow}>
            <boxGeometry args={[1.55, 0.06, 1.35]} />
          </mesh>
          {/* Cab Corner Bronze Mullions & Glass Walls */}
          {[
            [-0.86, -0.76],
            [0.86, -0.76],
            [-0.86, 0.76],
            [0.86, 0.76],
          ].map(([ex, ez], idx) => (
            <mesh key={idx} position={[ex, 1.33, ez]} material={mats.bronze}>
              <boxGeometry args={[0.07, 2.45, 0.07]} />
            </mesh>
          ))}
          <mesh position={[0, 1.33, 0.76]} material={mats.glassClear}>
            <boxGeometry args={[1.7, 2.38, 0.04]} />
          </mesh>
          <mesh position={[-0.86, 1.33, 0]} material={mats.glassClear}>
            <boxGeometry args={[0.04, 2.38, 1.5]} />
          </mesh>
        </group>
      </group>

      {/* Suspended Sculptural Vertical Bronze & LED Atrium Pendant Rods (clear of spline!) */}
      {[
        { x: -3.5, z: -4.1, len: 8.6 },
        { x: -2.9, z: -4.4, len: 10.8 },
        { x: 1.9, z: -4.6, len: 9.4 },
      ].map((rod, idx) => (
        <group key={idx} position={[rod.x, 17.6 - rod.len * 0.5, rod.z]}>
          <mesh material={mats.bronze}>
            <cylinderGeometry args={[0.032, 0.032, rod.len, 10]} />
          </mesh>
          <mesh position={[0, -rod.len * 0.5 + 1.1, 0]} material={mats.warmGlow}>
            <cylinderGeometry args={[0.055, 0.055, 2.1, 10]} />
          </mesh>
        </group>
      ))}

      {/* =================================================================
          7. LEVEL 1–2 EXPOSED STRUCTURAL TRUSSES, CORTEN BRACING & SKYLIGHT
         ================================================================= */}
      {/* South Facade Glazing on Levels 1 & 2 */}
      <mesh position={[0, 9.8, 6.46]} material={mats.glassFacade}>
        <boxGeometry args={[W - 0.3, 4.6, 0.08]} />
      </mesh>
      <mesh position={[0, 15.1, 6.46]} material={mats.glassFacade}>
        <boxGeometry args={[W - 0.3, 5.2, 0.08]} />
      </mesh>
      {/* North Facade Full Glazing (Levels 0..2) */}
      <mesh position={[0, 9.45, -6.46]} material={mats.glassFacade}>
        <boxGeometry args={[W - 0.3, 16.5, 0.08]} />
      </mesh>

      {/* Exposed Triangulated Architectural Steel Ceiling Trusses spanning Level 2 Hall (Y = 16.6..17.6) */}
      <group {...interactiveProps('trusses')}>
        {[-3.0, 0.0, 3.0, 6.0].map((tx) => (
          <group key={tx} position={[tx, 17.15, 2.8]}>
            {/* Bottom & Top Steel Chords */}
            <mesh position={[0, -0.45, 0]} material={mats.steelDark} castShadow>
              <boxGeometry args={[0.26, 0.22, 7.2]} />
            </mesh>
            <mesh position={[0, 0.42, 0]} material={mats.steelDark} castShadow>
              <boxGeometry args={[0.28, 0.22, 7.2]} />
            </mesh>
            {/* True Triangulated Pratt-Truss Diagonal Steel Web Members */}
            {[-2.8, -1.4, 0.0, 1.4].map((wz, wi) => (
              <Strut
                key={wi}
                a={[0, wi % 2 === 0 ? -0.4 : 0.38, wz]}
                b={[0, wi % 2 === 0 ? 0.38 : -0.4, wz + 1.4]}
                thickness={0.1}
                material={mats.steelDark}
              />
            ))}
            {/* Warm Linear Architectural Uplight along Truss Chord */}
            <mesh position={[0, -0.57, 0]} material={mats.warmGlow}>
              <boxGeometry args={[0.11, 0.045, 6.4]} />
            </mesh>
          </group>
        ))}
      </group>
      {/* Diagonal Corten Structural Wind Bracing visible inside Level 1 & 2 South Bays */}
      <Strut a={[-8.6, 7.6, 6.1]} b={[-5.2, 12.1, 6.1]} thickness={0.18} material={mats.steelCorten} />
      <Strut a={[-5.2, 7.6, 6.1]} b={[-8.6, 12.1, 6.1]} thickness={0.18} material={mats.steelCorten} />
      <Strut a={[-8.6, 12.6, 6.1]} b={[-5.2, 17.5, 6.1]} thickness={0.18} material={mats.steelCorten} />
      <Strut a={[-5.2, 12.6, 6.1]} b={[-8.6, 17.5, 6.1]} thickness={0.18} material={mats.steelCorten} />

      {/* Level 3 Transfer Slab with Recessed Luminous Atrium Skylight Coffer (Y = 17.7..18.2) */}
      <mesh position={[0, 17.95, 3.05]} material={mats.concreteLight} castShadow receiveShadow>
        <boxGeometry args={[W + 0.7, 0.55, 6.9]} />
      </mesh>
      <mesh position={[-6.9, 17.95, -3.45]} material={mats.concreteLight} castShadow receiveShadow>
        <boxGeometry args={[4.4, 0.55, 6.3]} />
      </mesh>
      <mesh position={[6.2, 17.95, -3.45]} material={mats.concreteLight} castShadow receiveShadow>
        <boxGeometry args={[5.8, 0.55, 6.3]} />
      </mesh>
      <mesh position={[-0.7, 17.95, -6.05]} material={mats.concreteLight} castShadow receiveShadow>
        <boxGeometry args={[8.2, 0.55, 0.95]} />
      </mesh>
      {/* Coffered Atrium Skylight Diffuser Panel + Bronze Grid */}
      <mesh position={[-0.7, 17.95, -3.0]} material={mats.skylightGlow}>
        <boxGeometry args={[8.2, 0.12, 5.2]} />
      </mesh>
      {[-3.2, -0.7, 1.8].map((sx) => (
        <mesh key={sx} position={[sx, 17.8, -3.0]} material={mats.bronze}>
          <boxGeometry args={[0.14, 0.24, 5.2]} />
        </mesh>
      ))}
      {/* Transfer Slab Exterior Bronze Trim Band */}
      <mesh position={[0, 18.26, 0]} material={mats.bronze}>
        <boxGeometry args={[W + 0.78, 0.1, D + 0.78]} />
      </mesh>

      {/* =================================================================
          8. UPPER MERIDIAN TOWER SUPERSTRUCTURE (LEVELS 3..13, Y=18.2..47.8)
         ================================================================= */}
      {/* Levels 3..7 Glazed Structural Floor Slabs (5 floors @ 3.0m = Y 18.2 -> 33.2) */}
      {[1, 2, 3, 4, 5].map((idx) => {
        const ySlab = 18.2 + idx * 3.0;
        return (
          <group key={idx}>
            <mesh position={[0, ySlab, 0]} material={mats.concreteLight} castShadow receiveShadow>
              <boxGeometry args={[W, 0.38, D]} />
            </mesh>
            <mesh position={[0, ySlab - 0.24, 0]} material={mats.concreteDark}>
              <boxGeometry args={[W - 0.22, 0.12, D - 0.22]} />
            </mesh>
          </group>
        );
      })}
      {/* Upper Core Shaft rising through Levels 3..13 */}
      <mesh position={[topXOff, 32.8, -0.8]} material={mats.concreteLight} castShadow receiveShadow>
        <boxGeometry args={[5.8, 29.2, 4.8]} />
      </mesh>
      {/* Levels 3..7 Perimeter Low-Iron Curtain Wall Glass */}
      <mesh position={[0, 25.7, 6.44]} material={mats.glassFacade}>
        <boxGeometry args={[W - 0.2, 14.8, 0.08]} />
      </mesh>
      <mesh position={[0, 25.7, -6.44]} material={mats.glassFacade}>
        <boxGeometry args={[W - 0.2, 14.8, 0.08]} />
      </mesh>
      <mesh position={[-8.94, 25.7, 0]} material={mats.glassFacade}>
        <boxGeometry args={[0.08, 14.8, D - 0.2]} />
      </mesh>
      <mesh position={[8.94, 25.7, 0]} material={mats.glassFacade}>
        <boxGeometry args={[0.08, 14.8, D - 0.2]} />
      </mesh>

      {/* Level 7 Stepped East Sky Terrace Parapet Wall (Y = 33.2) */}
      <mesh position={[W * 0.5 - 0.16, 33.85, 0]} material={mats.concreteLight} castShadow>
        <boxGeometry args={[0.28, 1.05, D - 0.1]} />
      </mesh>
      <mesh position={[W * 0.5 - 0.16, 34.4, 0]} material={mats.bronze}>
        <boxGeometry args={[0.32, 0.08, D - 0.06]} />
      </mesh>

      {/* Levels 8..12 Exposed Composite Steel Superstructure & Corten Bracing (Y = 33.2..45.2) */}
      {[0, 1, 2, 3].map((fi) => {
        const y0 = 33.2 + fi * 3.0;
        const y1 = y0 + 3.0;
        const xs = [topXOff - topW * 0.45, topXOff - topW * 0.15, topXOff + topW * 0.15, topXOff + topW * 0.45];
        const zs = [-topD * 0.45, topD * 0.45];
        return (
          <group key={fi}>
            {/* Steel Perimeter Columns */}
            {xs.map((cx, ci) =>
              zs.map((cz, zi) => (
                <mesh
                  key={`${ci}-${zi}`}
                  position={[cx, y0 + 1.5, cz]}
                  material={mats.steelDark}
                  castShadow
                >
                  <boxGeometry args={[0.38, 3.0, 0.38]} />
                </mesh>
              )),
            )}
            {/* Perimeter Steel Girders */}
            {zs.map((cz, zi) => (
              <mesh
                key={zi}
                position={[topXOff, y1 - 0.16, cz]}
                material={mats.steelDark}
                castShadow
              >
                <boxGeometry args={[topW, 0.36, 0.28]} />
              </mesh>
            ))}
            {[-topW * 0.45, topW * 0.45].map((dx, di) => (
              <mesh
                key={di}
                position={[topXOff + dx, y1 - 0.16, 0]}
                material={mats.steelDark}
                castShadow
              >
                <boxGeometry args={[0.28, 0.36, topD]} />
              </mesh>
            ))}
            {/* Diagonal Corten Wind Bracing */}
            {fi < 3 && (
              <>
                <Strut a={[xs[0], y0 + 0.2, zs[1]]} b={[xs[1], y1 - 0.2, zs[1]]} thickness={0.14} material={mats.steelCorten} />
                <Strut a={[xs[1], y0 + 0.2, zs[1]]} b={[xs[0], y1 - 0.2, zs[1]]} thickness={0.14} material={mats.steelCorten} />
                <Strut a={[xs[2], y0 + 0.2, zs[0]]} b={[xs[3], y1 - 0.2, zs[0]]} thickness={0.14} material={mats.steelCorten} />
                <Strut a={[xs[3], y0 + 0.2, zs[0]]} b={[xs[2], y1 - 0.2, zs[0]]} thickness={0.14} material={mats.steelCorten} />
              </>
            )}
            {/* Concrete Slabs on Levels 8–10, Active Timber Pouring Formwork on Level 11 */}
            {fi <= 2 && (
              <mesh position={[topXOff, y1, 0]} material={mats.concreteLight} castShadow receiveShadow>
                <boxGeometry args={[topW - 0.18, 0.28, topD - 0.18]} />
              </mesh>
            )}
            {fi === 2 && (
              <mesh position={[topXOff, y1 + 0.95, zs[1] + 0.16]} material={mats.safetyOrange}>
                <boxGeometry args={[topW - 0.5, 0.08, 0.08]} />
              </mesh>
            )}
            {fi === 3 && (
              <mesh position={[topXOff, y1, 0]} material={mats.timber} castShadow receiveShadow>
                <boxGeometry args={[topW - 0.3, 0.18, topD - 0.3]} />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Level 13 Patinated-Bronze Crown Frame, MEP Penthouse & Dual Aviation Beacons */}
      <group {...interactiveProps('crown')}>
        <mesh position={[topXOff, 47.45, 5.25]} material={mats.steelDark} castShadow>
          <boxGeometry args={[topW + 0.5, 0.44, 0.34]} />
        </mesh>
        <mesh position={[topXOff, 47.45, -5.25]} material={mats.steelDark} castShadow>
          <boxGeometry args={[topW + 0.5, 0.44, 0.34]} />
        </mesh>
        <mesh position={[topXOff, 47.85, -0.8]} material={mats.concreteDark} castShadow>
          <boxGeometry args={[6.4, 1.4, 5.1]} />
        </mesh>
      </group>
      {/* Subtle Architectural Floor Highlight Ring when inspecting a specific structural feature */}
      {inspectedFeatureId && (
        <mesh
          position={[
            inspectedFeatureId === 'reception'
              ? -5.5
              : inspectedFeatureId === 'maquettes'
                ? 7.7
                : inspectedFeatureId === 'elevator'
                  ? 5.2
                  : inspectedFeatureId === 'staircase'
                    ? -4.6
                    : 0,
            inspectedFeatureId === 'trusses'
              ? 12.56
              : inspectedFeatureId === 'crown'
                ? 33.4
                : 1.24,
            inspectedFeatureId === 'reception'
              ? 1.7
              : inspectedFeatureId === 'maquettes'
                ? 0.1
                : inspectedFeatureId === 'elevator'
                  ? -4.9
                  : inspectedFeatureId === 'staircase'
                    ? -4.6
                    : inspectedFeatureId === 'canopy'
                      ? 8.0
                      : 0,
          ]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <ringGeometry args={[1.65, 1.78, 48]} />
          <meshBasicMaterial color="#d49f63" transparent opacity={0.78} side={THREE.DoubleSide} />
        </mesh>
      )}
      {[-2.8, 2.8].map((bx) => (
        <group key={bx} position={[topXOff + bx, 48.55, -0.8]}>
          <mesh position={[0, 0.9, 0]} material={mats.steelDark}>
            <cylinderGeometry args={[0.04, 0.055, 1.8, 8]} />
          </mesh>
          <mesh position={[0, 1.9, 0]} material={mats.beaconRed}>
            <cylinderGeometry args={[0.12, 0.15, 0.26, 10]} />
          </mesh>
        </group>
      ))}

      {/* =================================================================
          9. GPU-INSTANCED ARCHITECTURAL DETAILS (8 DRAW CALLS TOTAL!)
         ================================================================= */}
      <InstancedBoxes items={timberBaffles} material={mats.timber} castShadow={false} />
      <InstancedBoxes items={bronzeInlays} material={mats.bronze} castShadow={false} receiveShadow={false} />
      <InstancedBoxes items={mullions} material={mats.steelDark} />
      <InstancedBoxes items={stairTreads} material={mats.travertine} />
      <InstancedBoxes items={stairSoffits} material={mats.timber} castShadow={false} />
      <InstancedBoxes items={crownFins} material={mats.bronze} />
      <InstancedBoxes items={upperCurtainMullions} material={mats.steelDark} castShadow={false} />
      <InstancedBoxes items={upperCeilingStrips} material={mats.warmGlow} castShadow={false} receiveShadow={false} />

      {/* =================================================================
          10. INTERIOR ARCHITECTURAL LIGHTING (ADAPTIVE MOBILE / DESKTOP)
         ================================================================= */}
      <pointLight
        ref={lobbyLightRef}
        position={[-1.5, 5.8, 2.2]}
        intensity={24}
        distance={18}
        decay={2}
        color="#ffdcb0"
      />
      <pointLight
        ref={atriumLightRef}
        position={[-0.8, 11.4, -3.2]}
        intensity={26}
        distance={22}
        decay={2}
        color="#ffdfb5"
      />
      {enableInteriorLights && (
        <>
          <pointLight
            ref={galleryLightRef}
            position={[5.8, 5.8, 0.2]}
            intensity={18}
            distance={15}
            decay={2}
            color="#ffe5c4"
          />
          <pointLight
            ref={trussLightRef}
            position={[3.2, 16.2, 2.2]}
            intensity={24}
            distance={18}
            decay={2}
            color="#ffe2bd"
          />
        </>
      )}
    </group>
  );
});
