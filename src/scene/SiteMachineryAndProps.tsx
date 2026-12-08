import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import type { ProjectSpec } from '../data/siteData';
import {
  disposeClonedMaterials,
  DRACO_PATH,
  prepareArchitecturalClone,
} from './gltfSetup';
import { InstancedGLB, type InstanceTransform } from './InstancedGLB';

interface SiteMachineryAndPropsProps {
  motionPaused: boolean;
  maxAnisotropy: number;
  onSelectProject: (id: ProjectSpec['id']) => void;
}

const BEAM_STACK_INSTANCES: InstanceTransform[] = [
  { position: [14.5, 0.25, -6.5], rotation: [0, 0.12, 0] },
  { position: [-14.5, 0.25, 9.5], rotation: [0, 1.52, 0] },
  { position: [12.4, 0.25, 3.8], rotation: [0, 1.48, 0] },
];

const LIGHT_TOWER_INSTANCES: InstanceTransform[] = [
  { position: [17.8, 0.25, 4.5], rotation: [0, -2.2, 0] },
  { position: [-11.5, 0.25, 17.5], rotation: [0, 0.6, 0] },
];

// Wide ceremonial entrance opening (X in [-6.0, +6.0]) framed symmetrically by perimeter barriers
const BARRIER_INSTANCES: InstanceTransform[] = [
  ...[-12.4, -9.2, -6.4, 17.6, 20.8, 24.0].map((x) => ({
    position: [x, 0.24, 21.3] as [number, number, number],
    rotation: [0, 0, 0] as [number, number, number],
  })),
  ...[17.5, 14.3, 11.1, 7.9, 4.7, 1.5, -1.7].map((z) => ({
    position: [22.8, 0.24, z] as [number, number, number],
    rotation: [0, Math.PI * 0.5, 0] as [number, number, number],
  })),
];

const STREET_LAMP_INSTANCES: InstanceTransform[] = [
  { position: [-34, 0.24, 22.8], rotation: [0, -Math.PI * 0.5, 0] },
  { position: [-18, 0.24, 22.8], rotation: [0, -Math.PI * 0.5, 0] },
  { position: [-8.2, 0.24, 22.8], rotation: [0, -Math.PI * 0.5, 0] },
  { position: [8.2, 0.24, 22.8], rotation: [0, -Math.PI * 0.5, 0] },
  { position: [20, 0.24, 22.8], rotation: [0, -Math.PI * 0.5, 0] },
  { position: [34, 0.24, 22.8], rotation: [0, -Math.PI * 0.5, 0] },
  { position: [36.8, 0.24, 10], rotation: [0, 0, 0] },
  { position: [36.8, 0.24, -10], rotation: [0, 0, 0] },
  { position: [36.8, 0.24, -30], rotation: [0, 0, 0] },
];

export function SiteMachineryAndProps({
  motionPaused,
  maxAnisotropy,
  onSelectProject,
}: SiteMachineryAndPropsProps) {
  const excavatorGltf = useGLTF('/models/excavator.glb', DRACO_PATH);
  const mixerGltf = useGLTF('/models/concrete_mixer.glb', DRACO_PATH);
  const aureliaGltf = useGLTF('/models/aurelia_pavilion.glb', DRACO_PATH);
  const vanguardGltf = useGLTF('/models/vanguard_hub.glb', DRACO_PATH);
  const officeGltf = useGLTF('/models/site_office.glb', DRACO_PATH);

  const excavatorUpperRef = useRef<THREE.Object3D | null>(null);
  const mixerDrumRef = useRef<THREE.Group>(null);
  const clockRef = useRef(0);

  const excavatorParts = useMemo(() => {
    const root = prepareArchitecturalClone(excavatorGltf.scene, maxAnisotropy, true);
    excavatorUpperRef.current = root.getObjectByName('Excavator_Body') || null;
    return root;
  }, [excavatorGltf.scene, maxAnisotropy]);

  const mixerParts = useMemo(() => {
    const root = prepareArchitecturalClone(mixerGltf.scene, maxAnisotropy, true);
    const truck = root.getObjectByName('Mixer_Truck') || null;
    const drum = root.getObjectByName('Mixer_Drum') || null;
    return { root, truck, drum };
  }, [mixerGltf.scene, maxAnisotropy]);

  const aureliaScene = useMemo(
    () => prepareArchitecturalClone(aureliaGltf.scene, maxAnisotropy, true),
    [aureliaGltf.scene, maxAnisotropy],
  );
  const vanguardScene = useMemo(
    () => prepareArchitecturalClone(vanguardGltf.scene, maxAnisotropy, true),
    [vanguardGltf.scene, maxAnisotropy],
  );
  const officeScene = useMemo(
    () => prepareArchitecturalClone(officeGltf.scene, maxAnisotropy, true),
    [officeGltf.scene, maxAnisotropy],
  );

  // Dispose cloned materials cleanly on unmount
  useEffect(() => {
    return () => {
      disposeClonedMaterials(excavatorParts);
      disposeClonedMaterials(mixerParts.root);
      disposeClonedMaterials(aureliaScene);
      disposeClonedMaterials(vanguardScene);
      disposeClonedMaterials(officeScene);
    };
  }, [excavatorParts, mixerParts, aureliaScene, vanguardScene, officeScene]);

  useFrame((_, delta) => {
    if (motionPaused) return;
    const dt = Math.min(delta, 0.05);
    clockRef.current += dt;
    const t = clockRef.current;

    // Measured hydraulic excavator slewing
    if (excavatorUpperRef.current) {
      excavatorUpperRef.current.rotation.y = Math.sin(t * 0.24) * 0.36;
    }
    // Realistic slow concrete transit mixer drum rotation
    if (mixerDrumRef.current) {
      mixerDrumRef.current.rotation.x += dt * 0.85;
    }
  });

  return (
    <group>
      {/* Tracked 30t Hydraulic Excavator on East Excavation Apron */}
      <group position={[14.2, 0.25, 11.2]} rotation={[0, -2.35, 0]}>
        <primitive object={excavatorParts} />
      </group>

      {/* Heavy 6x4 Concrete Transit Mixer parked on concrete delivery apron */}
      <group position={[11.4, 0.25, 17.6]} rotation={[0, -0.22, 0]}>
        {mixerParts.truck && <primitive object={mixerParts.truck} />}
        {mixerParts.drum && (
          <group position={[-1.05, 2.38, 0]} rotation={[0, 0, -0.24]}>
            <group ref={mixerDrumRef}>
              <primitive object={mixerParts.drum} />
            </group>
          </group>
        )}
      </group>

      {/* Signature Showcase #2: Aurelia Cultural Pavilion (West Plaza) */}
      <group
        position={[-30, 0.25, 4]}
        rotation={[0, 0.08, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectProject('aurelia');
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <primitive object={aureliaScene} />
      </group>

      {/* Signature Showcase #3: Vanguard Diagrid Hub (Northeast Transit Corridor) */}
      <group
        position={[26, 0.25, -24]}
        rotation={[0, -0.14, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectProject('vanguard');
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <primitive object={vanguardScene} />
      </group>

      {/* Two-Story Corrugated Steel BIM Field Command Office */}
      <group position={[-16.5, 0.25, 19.2]} rotation={[0, 0.06, 0]}>
        <primitive object={officeScene} />
      </group>

      {/* GPU-Instanced Site Staging Props & Street Infrastructure */}
      <InstancedGLB
        url="/models/beam_stack.glb"
        instances={BEAM_STACK_INSTANCES}
        maxAnisotropy={maxAnisotropy}
      />
      <InstancedGLB
        url="/models/light_tower.glb"
        instances={LIGHT_TOWER_INSTANCES}
        maxAnisotropy={maxAnisotropy}
      />
      <InstancedGLB
        url="/models/jersey_barrier.glb"
        instances={BARRIER_INSTANCES}
        maxAnisotropy={Math.min(maxAnisotropy, 4)}
      />
      <InstancedGLB
        url="/models/street_lamp.glb"
        instances={STREET_LAMP_INSTANCES}
        maxAnisotropy={Math.min(maxAnisotropy, 4)}
      />
    </group>
  );
}

useGLTF.preload('/models/excavator.glb', DRACO_PATH);
useGLTF.preload('/models/concrete_mixer.glb', DRACO_PATH);
useGLTF.preload('/models/aurelia_pavilion.glb', DRACO_PATH);
useGLTF.preload('/models/vanguard_hub.glb', DRACO_PATH);
useGLTF.preload('/models/site_office.glb', DRACO_PATH);
useGLTF.preload('/models/beam_stack.glb', DRACO_PATH);
useGLTF.preload('/models/jersey_barrier.glb', DRACO_PATH);
useGLTF.preload('/models/light_tower.glb', DRACO_PATH);
useGLTF.preload('/models/street_lamp.glb', DRACO_PATH);
