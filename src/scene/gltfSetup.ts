import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

export const DRACO_PATH = '/draco/';

// Configure global Draco decoder path for offline zero-CDN WASM decoding
useGLTF.setDecoderPath(DRACO_PATH);

export interface DeviceQualityProfile {
  tier: 'high' | 'medium' | 'low';
  maxDpr: number;
  shadowMapSize: number;
  maxAnisotropy: number;
  enableShadows: boolean;
}

export function detectDeviceQuality(): DeviceQualityProfile {
  if (typeof window === 'undefined') {
    return { tier: 'high', maxDpr: 1.75, shadowMapSize: 2048, maxAnisotropy: 8, enableShadows: true };
  }
  const isMobile =
    /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || window.innerWidth < 768;
  const cores = navigator.hardwareConcurrency || 4;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory || 8;

  if (isMobile || cores <= 2 || mem <= 2) {
    return {
      tier: 'low',
      maxDpr: 1.25,
      shadowMapSize: 1024,
      maxAnisotropy: 2,
      enableShadows: true,
    };
  }
  if (cores <= 4 || mem <= 4) {
    return {
      tier: 'medium',
      maxDpr: 1.5,
      shadowMapSize: 1024,
      maxAnisotropy: 4,
      enableShadows: true,
    };
  }
  return {
    tier: 'high',
    maxDpr: 1.75,
    shadowMapSize: 2048,
    maxAnisotropy: 8,
    enableShadows: true,
  };
}

/**
 * Clone a loaded glTF scene and tune PBR material response, texture anisotropy, and shadow flags.
 */
export function prepareArchitecturalClone(
  src: THREE.Object3D,
  maxAnisotropy = 8,
  castShadow = true,
): THREE.Object3D {
  const root = src.clone(true);
  root.traverse((obj) => {
    if (!(obj as THREE.Mesh).isMesh) return;
    const mesh = obj as THREE.Mesh;
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;

    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const clonedMats = mats.map((orig) => {
      const mat = orig.clone() as THREE.MeshStandardMaterial;
      tuneMaterial(mat, maxAnisotropy);
      return mat;
    });
    mesh.material = Array.isArray(mesh.material) ? clonedMats : clonedMats[0];
  });
  return root;
}

export function tuneMaterial(mat: THREE.MeshStandardMaterial, maxAnisotropy = 8): void {
  const maps = [mat.map, mat.normalMap, mat.roughnessMap, mat.metalnessMap, mat.aoMap];
  for (const tex of maps) {
    if (tex) {
      tex.anisotropy = Math.min(maxAnisotropy, 8);
      tex.needsUpdate = true;
    }
  }

  if (mat.name === 'GlassCurtain') {
    mat.envMapIntensity = 2.1;
    mat.roughness = 0.08;
    mat.metalness = 0.32;
    mat.opacity = 0.72;
    mat.transparent = true;
    mat.depthWrite = false;
  } else if (mat.name === 'GlassCab') {
    mat.envMapIntensity = 2.0;
    mat.roughness = 0.07;
    mat.metalness = 0.25;
    mat.opacity = 0.76;
    mat.transparent = true;
  } else if (mat.name === 'GlassSpandrel') {
    mat.envMapIntensity = 1.65;
    mat.roughness = 0.14;
    mat.metalness = 0.38;
  } else if (mat.name === 'BronzeArchitectural' || mat.name === 'SteelBright') {
    mat.envMapIntensity = 1.45;
  } else if (mat.name === 'SteelDark' || mat.name === 'SteelCorten') {
    mat.envMapIntensity = 1.15;
  } else if (mat.name === 'InteriorWarmGlow') {
    mat.emissiveIntensity = 1.35;
  } else if (mat.name === 'LedFloodlight') {
    mat.emissiveIntensity = 1.65;
  } else if (mat.name === 'BeaconRed') {
    mat.emissiveIntensity = 2.2;
  } else if (mat.name === 'ConcreteLight' || mat.name === 'ConcreteDark') {
    mat.envMapIntensity = 0.75;
  }
}

/**
 * Dispose cloned materials when unmounting to prevent GPU memory leaks.
 * Geometries and source textures stay cached in drei's GLTF cache.
 */
export function disposeClonedMaterials(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if (!(obj as THREE.Mesh).isMesh) return;
    const mesh = obj as THREE.Mesh;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const m of mats) {
      m.dispose();
    }
  });
}
