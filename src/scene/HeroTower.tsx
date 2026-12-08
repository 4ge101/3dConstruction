import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import {
  disposeClonedMaterials,
  DRACO_PATH,
  prepareArchitecturalClone,
} from './gltfSetup';

interface HeroTowerProps {
  visibleStage: number; // 1..5
  maxAnisotropy: number;
  onSelectProject: () => void;
}

const STAGE_NAMES = [
  'Stage1_Foundation',
  'Stage2_CoreAndPodium',
  'Stage3_Superstructure',
  'Stage4_Envelope',
  'Stage5_CrownAndLights',
] as const;

export function HeroTower({ visibleStage, maxAnisotropy, onSelectProject }: HeroTowerProps) {
  const { scene } = useGLTF('/models/hero_tower_stages.glb', DRACO_PATH);
  const { invalidate } = useThree();
  const stageRefs = useRef<(THREE.Object3D | null)[]>([]);
  const progressRef = useRef<number[]>([1, 1, 1, 1, 1]);

  const cloned = useMemo(
    () => prepareArchitecturalClone(scene, maxAnisotropy, true),
    [scene, maxAnisotropy],
  );

  useEffect(() => {
    stageRefs.current = STAGE_NAMES.map((name) => cloned.getObjectByName(name) || null);
    return () => disposeClonedMaterials(cloned);
  }, [cloned]);

  useEffect(() => {
    invalidate();
  }, [visibleStage, invalidate]);

  // Smoothly animate construction stages assembling or retracting in 3D
  useFrame((_, delta) => {
    const step = Math.min(1, delta * 5.2);
    let animating = false;

    for (let i = 0; i < STAGE_NAMES.length; i++) {
      const node = stageRefs.current[i];
      if (!node) continue;
      const target = i + 1 <= visibleStage ? 1 : 0;
      const prev = progressRef.current[i];
      if (Math.abs(prev - target) > 0.0015) {
        progressRef.current[i] = THREE.MathUtils.lerp(prev, target, step);
        animating = true;
      } else {
        progressRef.current[i] = target;
      }

      const p = progressRef.current[i];
      node.visible = p > 0.015;
      const eased = 1 - Math.pow(1 - p, 3);
      node.scale.set(1, Math.max(0.001, eased), 1);
      node.position.y = (1 - eased) * -1.8;
    }

    if (animating) invalidate();
  });

  return (
    <group
      position={[0, 0.25, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelectProject();
      }}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      <primitive object={cloned} />
    </group>
  );
}

useGLTF.preload('/models/hero_tower_stages.glb', DRACO_PATH);
