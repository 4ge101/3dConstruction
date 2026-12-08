import { memo, useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { LightingMood } from '../data/siteData';
import { computeJourneySync } from './cameraJourney';

interface ArchitecturalLifeProps {
  scrollProgressRef: MutableRefObject<number>;
  lightingMood: LightingMood;
  motionPaused: boolean;
  isLowTier: boolean;
}

interface FigurePlacement {
  pos: [number, number, number];
  yaw: number;
  scale: number;
}

/**
 * Curated architectural scale entourage placements (1.74 m human height).
 * Strictly positioned clear of the 3D camera spline to provide instant
 * human scale reference across arrival plaza, lobby, gallery, mezzanine, and sky terrace.
 */
const ENTOURAGE_FIGURES: FigurePlacement[] = [
  // Arrival Plaza (flanking approach steps)
  { pos: [-3.9, 0.26, 13.8], yaw: 0.72, scale: 1.0 },
  { pos: [4.2, 0.26, 16.4], yaw: -0.95, scale: 0.96 },
  // Concierge standing behind Travertine Reception Monolith
  { pos: [-6.7, 1.2, 1.85], yaw: 1.52, scale: 0.98 },
  // Visitors examining East Gallery Maquette Pedestals (generous >= 1.3m clearance from spline)
  { pos: [6.85, 1.2, 3.75], yaw: 1.95, scale: 1.02 },
  { pos: [4.05, 1.2, 4.55], yaw: -0.65, scale: 0.95 },
  // Architect on Level 01 South Mezzanine overlooking the 3-story atrium
  { pos: [-2.6, 7.52, 0.45], yaw: 3.05, scale: 1.0 },
  // Visitor on Level 02 Cantilevered Sky Terrace enjoying the skyline
  { pos: [10.4, 12.52, 4.75], yaw: 1.35, scale: 0.98 },
];

const SUNBEAM_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SUNBEAM_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    // Soft horizontal bell-curve feathering + top-to-bottom light falloff
    float horiz = sin(vUv.x * 3.14159265);
    horiz = pow(max(horiz, 0.0), 1.9);
    float vert = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.12, vUv.y);
    float alpha = horiz * vert * uOpacity;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

export const ArchitecturalLife = memo(function ArchitecturalLife({
  scrollProgressRef,
  lightingMood,
  motionPaused,
  isLowTier,
}: ArchitecturalLifeProps) {
  const bodyMeshRef = useRef<THREE.InstancedMesh>(null);
  const headMeshRef = useRef<THREE.InstancedMesh>(null);
  const shadowMeshRef = useRef<THREE.InstancedMesh>(null);
  const dustPointsRef = useRef<THREE.Points>(null);

  // Subtle sculpted matte charcoal architectural scale figures (like MIR / Zumthor monographs)
  const { bodyGeo, headGeo, shadowGeo, figureMat, shadowMat } = useMemo(() => {
    const bGeo = new THREE.CylinderGeometry(0.145, 0.195, 1.38, 12);
    const hGeo = new THREE.SphereGeometry(0.115, 12, 10);
    const sGeo = new THREE.CircleGeometry(0.42, 16);
    const fMat = new THREE.MeshStandardMaterial({
      color: '#20211e',
      roughness: 0.86,
      metalness: 0.04,
      envMapIntensity: 0.45,
    });
    const shMat = new THREE.MeshBasicMaterial({
      color: '#0b0b09',
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    });
    return {
      bodyGeo: bGeo,
      headGeo: hGeo,
      shadowGeo: sGeo,
      figureMat: fMat,
      shadowMat: shMat,
    };
  }, []);

  // Feathered volumetric sunlight shafts (atrium skylight & lobby daylight)
  const sunbeamMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SUNBEAM_VERTEX,
        fragmentShader: SUNBEAM_FRAGMENT,
        uniforms: {
          uColor: { value: new THREE.Color('#ffd9a6') },
          uOpacity: { value: 0.08 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    [],
  );

  // Restrained interior sunlit dust motes inside the 3-story atrium & lobby
  const dustCount = isLowTier ? 48 : 96;
  const { dustGeo, dustMat, dustSeeds } = useMemo(() => {
    const positions = new Float32Array(dustCount * 3);
    const seeds = new Float32Array(dustCount * 4);
    let s = 1337;
    const rand = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };

    for (let i = 0; i < dustCount; i++) {
      // Confined strictly inside the sunlit atrium lightwell & lobby sunbeam zones
      const inAtrium = i < dustCount * 0.65;
      const x = inAtrium ? -4.2 + rand() * 7.2 : -3.5 + rand() * 9.5;
      const y = inAtrium ? 2.0 + rand() * 14.5 : 1.6 + rand() * 4.8;
      const z = inAtrium ? -5.0 + rand() * 4.2 : -0.2 + rand() * 5.2;

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      seeds[i * 4] = x;
      seeds[i * 4 + 1] = y;
      seeds[i * 4 + 2] = z;
      seeds[i * 4 + 3] = rand() * Math.PI * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: '#ffe5bd',
      size: 0.055,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { dustGeo: geo, dustMat: mat, dustSeeds: seeds };
  }, [dustCount]);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    ENTOURAGE_FIGURES.forEach((fig, idx) => {
      const s = fig.scale;
      if (bodyMeshRef.current) {
        dummy.position.set(fig.pos[0], fig.pos[1] + 0.72 * s, fig.pos[2]);
        dummy.rotation.set(0, fig.yaw, 0);
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        bodyMeshRef.current.setMatrixAt(idx, dummy.matrix);
      }
      if (headMeshRef.current) {
        dummy.position.set(fig.pos[0], fig.pos[1] + 1.56 * s, fig.pos[2]);
        dummy.rotation.set(0, fig.yaw, 0);
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        headMeshRef.current.setMatrixAt(idx, dummy.matrix);
      }
      if (shadowMeshRef.current) {
        dummy.position.set(fig.pos[0], fig.pos[1] + 0.015, fig.pos[2]);
        dummy.rotation.set(-Math.PI / 2, 0, 0);
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        shadowMeshRef.current.setMatrixAt(idx, dummy.matrix);
      }
    });
    if (bodyMeshRef.current) bodyMeshRef.current.instanceMatrix.needsUpdate = true;
    if (headMeshRef.current) headMeshRef.current.instanceMatrix.needsUpdate = true;
    if (shadowMeshRef.current) shadowMeshRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  useEffect(() => {
    return () => {
      bodyGeo.dispose();
      headGeo.dispose();
      shadowGeo.dispose();
      figureMat.dispose();
      shadowMat.dispose();
      sunbeamMat.dispose();
      dustGeo.dispose();
      dustMat.dispose();
    };
  }, [bodyGeo, headGeo, shadowGeo, figureMat, shadowMat, sunbeamMat, dustGeo, dustMat]);

  useFrame((state) => {
    const sync = computeJourneySync(scrollProgressRef.current);

    // Modulate sunbeam warmth & presence smoothly with mood and interior proximity
    const moodBeam =
      lightingMood === 'golden' ? 0.078 : lightingMood === 'blueprint' ? 0.042 : 0.022;
    sunbeamMat.uniforms.uOpacity.value = moodBeam * (0.35 + sync.interiorFactor * 0.85);
    sunbeamMat.uniforms.uColor.value.set(
      lightingMood === 'golden'
        ? '#ffd69e'
        : lightingMood === 'blueprint'
          ? '#e8f1fa'
          : '#ffcb8a',
    );

    // Subtle sunlit dust drift (only when indoors and motion is active)
    dustMat.opacity = (lightingMood === 'night' ? 0.12 : 0.34) * sync.interiorFactor;
    if (!motionPaused && dustPointsRef.current && sync.interiorFactor > 0.05) {
      const attr = dustGeo.getAttribute('position') as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      const t = state.clock.elapsedTime;
      for (let i = 0; i < dustCount; i++) {
        const phase = dustSeeds[i * 4 + 3];
        arr[i * 3] = dustSeeds[i * 4] + Math.sin(t * 0.22 + phase) * 0.16;
        arr[i * 3 + 1] = dustSeeds[i * 4 + 1] + Math.cos(t * 0.17 + phase * 1.3) * 0.22;
        arr[i * 3 + 2] = dustSeeds[i * 4 + 2] + Math.sin(t * 0.19 + phase * 0.7) * 0.14;
      }
      attr.needsUpdate = true;
    }
  });

  return (
    <group name="Architectural_Life">
      {/* GPU-Instanced Architectural Scale Entourage Figures + Grounded Contact Shadows */}
      <instancedMesh
        ref={bodyMeshRef}
        args={[bodyGeo, figureMat, ENTOURAGE_FIGURES.length]}
        castShadow
        receiveShadow
      />
      <instancedMesh
        ref={headMeshRef}
        args={[headGeo, figureMat, ENTOURAGE_FIGURES.length]}
        castShadow
      />
      <instancedMesh
        ref={shadowMeshRef}
        args={[shadowGeo, shadowMat, ENTOURAGE_FIGURES.length]}
      />

      {/* Volumetric Sunlit Atrium Skylight Shafts (subtle photographic god-rays) */}
      <mesh
        position={[-1.4, 10.6, -3.1]}
        rotation={[0.08, 0.38, -0.24]}
        material={sunbeamMat}
      >
        <planeGeometry args={[5.8, 13.8]} />
      </mesh>
      <mesh
        position={[0.6, 10.4, -2.9]}
        rotation={[-0.06, -0.45, -0.22]}
        material={sunbeamMat}
      >
        <planeGeometry args={[5.2, 13.4]} />
      </mesh>
      {/* South Lobby Morning/Golden Raking Sun Shaft */}
      <mesh
        position={[-1.6, 4.1, 2.9]}
        rotation={[0.18, 0.28, -0.35]}
        material={sunbeamMat}
      >
        <planeGeometry args={[5.2, 5.8]} />
      </mesh>

      {/* Restrained Sunlit Interior Atmospheric Dust Motes */}
      <points ref={dustPointsRef} geometry={dustGeo} material={dustMat} frustumCulled={false} />
    </group>
  );
});
