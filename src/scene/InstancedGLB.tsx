import { useEffect, useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { DRACO_PATH, tuneMaterial } from './gltfSetup';

export interface InstanceTransform {
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: [number, number, number] | number;
}

interface InstancedGLBProps {
  url: string;
  instances: InstanceTransform[];
  castShadow?: boolean;
  receiveShadow?: boolean;
  maxAnisotropy?: number;
}

interface SubMeshData {
  geometry: THREE.BufferGeometry;
  material: THREE.MeshStandardMaterial;
  localMatrix: THREE.Matrix4;
}

/**
 * Renders an arbitrary multi-material glTF asset N times using GPU InstancedMesh
 * (1 draw call per material primitive instead of N * M draw calls).
 */
export function InstancedGLB({
  url,
  instances,
  castShadow = true,
  receiveShadow = true,
  maxAnisotropy = 8,
}: InstancedGLBProps) {
  const { scene } = useGLTF(url, DRACO_PATH);
  const meshRefs = useRef<(THREE.InstancedMesh | null)[]>([]);

  const subMeshes = useMemo<SubMeshData[]>(() => {
    scene.updateMatrixWorld(true);
    const list: SubMeshData[] = [];
    scene.traverse((obj) => {
      if (!(obj as THREE.Mesh).isMesh) return;
      const m = obj as THREE.Mesh;
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      const mat = mats[0].clone() as THREE.MeshStandardMaterial;
      tuneMaterial(mat, maxAnisotropy);
      list.push({
        geometry: m.geometry,
        material: mat,
        localMatrix: m.matrixWorld.clone(),
      });
    });
    return list;
  }, [scene, maxAnisotropy]);

  // Clean up cloned materials on unmount
  useEffect(() => {
    return () => {
      for (const sm of subMeshes) {
        sm.material.dispose();
      }
    };
  }, [subMeshes]);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    const combined = new THREE.Matrix4();

    subMeshes.forEach((sm, smIdx) => {
      const instMesh = meshRefs.current[smIdx];
      if (!instMesh) return;

      for (let i = 0; i < instances.length; i++) {
        const t = instances[i];
        dummy.position.set(t.position[0], t.position[1], t.position[2]);
        if (t.rotation) {
          dummy.rotation.set(t.rotation[0], t.rotation[1], t.rotation[2]);
        } else {
          dummy.rotation.set(0, 0, 0);
        }
        if (typeof t.scale === 'number') {
          dummy.scale.setScalar(t.scale);
        } else if (t.scale) {
          dummy.scale.set(t.scale[0], t.scale[1], t.scale[2]);
        } else {
          dummy.scale.set(1, 1, 1);
        }
        dummy.updateMatrix();
        combined.multiplyMatrices(dummy.matrix, sm.localMatrix);
        instMesh.setMatrixAt(i, combined);
      }
      instMesh.instanceMatrix.needsUpdate = true;
      instMesh.computeBoundingSphere();
    });
  }, [instances, subMeshes]);

  if (instances.length === 0) return null;

  return (
    <group>
      {subMeshes.map((sm, idx) => (
        <instancedMesh
          key={`${url}-${idx}`}
          ref={(el) => {
            meshRefs.current[idx] = el;
          }}
          args={[sm.geometry, sm.material, instances.length]}
          castShadow={castShadow}
          receiveShadow={receiveShadow}
          frustumCulled={false}
        />
      ))}
    </group>
  );
}
