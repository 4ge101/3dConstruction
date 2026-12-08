import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import {
  disposeClonedMaterials,
  DRACO_PATH,
  prepareArchitecturalClone,
} from './gltfSetup';

interface TowerCraneProps {
  position: [number, number, number];
  scale?: number;
  baseYaw?: number;
  slewRange?: number;
  slewSpeed?: number;
  phaseOffset?: number;
  motionPaused: boolean;
  maxAnisotropy: number;
}

export function TowerCrane({
  position,
  scale = 1,
  baseYaw = 0.4,
  slewRange = 0.42,
  slewSpeed = 0.1,
  phaseOffset = 0,
  motionPaused,
  maxAnisotropy,
}: TowerCraneProps) {
  const mastGltf = useGLTF('/models/tower_crane_mast.glb', DRACO_PATH);
  const jibGltf = useGLTF('/models/tower_crane_jib.glb', DRACO_PATH);
  const trolleyGltf = useGLTF('/models/tower_crane_trolley.glb', DRACO_PATH);

  const jibGroupRef = useRef<THREE.Group>(null);
  const trolleyGroupRef = useRef<THREE.Group>(null);
  const clockRef = useRef(phaseOffset);

  const [mastScene, jibScene, trolleyScene] = useMemo(
    () => [
      prepareArchitecturalClone(mastGltf.scene, maxAnisotropy, true),
      prepareArchitecturalClone(jibGltf.scene, maxAnisotropy, true),
      prepareArchitecturalClone(trolleyGltf.scene, maxAnisotropy, true),
    ],
    [mastGltf.scene, jibGltf.scene, trolleyGltf.scene, maxAnisotropy],
  );

  useEffect(() => {
    return () => {
      disposeClonedMaterials(mastScene);
      disposeClonedMaterials(jibScene);
      disposeClonedMaterials(trolleyScene);
    };
  }, [mastScene, jibScene, trolleyScene]);

  useFrame((_, delta) => {
    if (!motionPaused) {
      clockRef.current += Math.min(delta, 0.05);
    }
    const t = clockRef.current;

    if (jibGroupRef.current) {
      jibGroupRef.current.rotation.y = baseYaw + Math.sin(t * slewSpeed) * slewRange;
    }
    if (trolleyGroupRef.current) {
      // Smooth, measured industrial trolley traverse along jib
      const trolleyX = 14.0 + Math.sin(t * slewSpeed * 1.35 + 0.9) * 5.2;
      const hoistLift = Math.sin(t * slewSpeed * 1.65) * 1.1;
      trolleyGroupRef.current.position.set(trolleyX, 0.72 + hoistLift, 0);
      trolleyGroupRef.current.rotation.z = Math.cos(t * slewSpeed * 1.35 + 0.9) * 0.015;
    }
  });

  return (
    <group position={position} scale={scale}>
      <primitive object={mastScene} />
      <group ref={jibGroupRef} position={[0, 44.0, 0]}>
        <primitive object={jibScene} />
        <group ref={trolleyGroupRef} position={[14, 0.72, 0]}>
          <primitive object={trolleyScene} />
        </group>
      </group>
    </group>
  );
}

useGLTF.preload('/models/tower_crane_mast.glb', DRACO_PATH);
useGLTF.preload('/models/tower_crane_jib.glb', DRACO_PATH);
useGLTF.preload('/models/tower_crane_trolley.glb', DRACO_PATH);
