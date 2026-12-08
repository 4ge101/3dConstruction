import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useGLTF, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { DRACO_PATH } from './gltfSetup';
import { InstancedGLB, type InstanceTransform } from './InstancedGLB';

interface UrbanSiteGroundProps {
  highlightCenter: [number, number, number] | null;
  highlightRadius: number;
  motionPaused: boolean;
  maxAnisotropy: number;
}

const CONTEXT_TOWER_A_INSTANCES: InstanceTransform[] = [
  { position: [-72, 0, -88], scale: [1.1, 1.25, 1.1] },
  { position: [-18, 0, -104], scale: [1.15, 0.82, 1.05], rotation: [0, Math.PI * 0.5, 0] },
  { position: [48, 0, -92], scale: [1.12, 1.22, 1.08] },
  { position: [-84, 0, -14], scale: [1.08, 1.24, 1.15], rotation: [0, Math.PI * 0.5, 0] },
  { position: [-72, 0, 56], scale: [1.0, 0.72, 0.96] },
  { position: [82, 0, -8], scale: [1.08, 1.32, 1.12], rotation: [0, -Math.PI * 0.5, 0] },
  { position: [68, 0, 58], scale: [0.98, 0.74, 0.96] },
  { position: [-10, 0, 90], scale: [1.2, 0.72, 0.96] },
];

const CONTEXT_TOWER_B_INSTANCES: InstanceTransform[] = [
  { position: [-46, 0, -96], scale: [1.04, 1.02, 1.06] },
  { position: [18, 0, -98], scale: [1.1, 0.98, 1.08], rotation: [0, Math.PI, 0] },
  { position: [74, 0, -82], scale: [1.06, 1.38, 1.06] },
  { position: [-82, 0, -48], scale: [1.04, 0.96, 1.04], rotation: [0, Math.PI * 0.5, 0] },
  { position: [-80, 0, 22], scale: [1.04, 0.88, 1.02] },
  { position: [78, 0, -44], scale: [1.06, 1.08, 1.06], rotation: [0, -Math.PI * 0.5, 0] },
  { position: [78, 0, 26], scale: [1.02, 0.92, 1.04] },
  { position: [-44, 0, 84], scale: [1.1, 0.64, 0.96] },
  { position: [30, 0, 86], scale: [1.08, 0.68, 0.96], rotation: [0, Math.PI, 0] },
];

const BOULEVARD_TREES: InstanceTransform[] = [
  { position: [-38, 0.24, 21.6], scale: 0.95, rotation: [0, 0.4, 0] },
  { position: [-26, 0.24, 21.6], scale: 1.04, rotation: [0, 1.9, 0] },
  { position: [-38, 0.24, 12.0], scale: 0.92, rotation: [0, 2.7, 0] },
  { position: [-38, 0.24, -4.0], scale: 1.02, rotation: [0, 0.9, 0] },
  { position: [-22, 0.24, -10.5], scale: 0.88, rotation: [0, 4.1, 0] },
  { position: [29.5, 0.24, 21.6], scale: 0.98, rotation: [0, 1.2, 0] },
  { position: [35.2, 0.24, 16.0], scale: 0.94, rotation: [0, 3.2, 0] },
  { position: [35.2, 0.24, 2.0], scale: 1.05, rotation: [0, 5.0, 0] },
  { position: [35.2, 0.24, -14.0], scale: 0.96, rotation: [0, 2.1, 0] },
  { position: [14.0, 0.24, -22.5], scale: 0.9, rotation: [0, 0.6, 0] },
];

export function UrbanSiteGround({
  highlightCenter,
  highlightRadius,
  motionPaused,
  maxAnisotropy,
}: UrbanSiteGroundProps) {
  const ringRef = useRef<THREE.Mesh>(null);
  const treeGroupRef = useRef<THREE.Group>(null);
  const dashMeshRef = useRef<THREE.InstancedMesh>(null);
  const zebraMeshRef = useRef<THREE.InstancedMesh>(null);
  const targetPos = useRef(new THREE.Vector3(0, 0.29, 0));
  const { invalidate } = useThree();

  // Load real high-resolution WebP PBR texture sets (BaseColor + Normal + Roughness)
  const textures = useTexture({
    asphaltMap: '/textures/asphalt_urban_base.webp',
    asphaltNormal: '/textures/asphalt_urban_normal.webp',
    asphaltRoughness: '/textures/asphalt_urban_roughness.webp',
    gravelMap: '/textures/site_gravel_base.webp',
    gravelNormal: '/textures/site_gravel_normal.webp',
    gravelRoughness: '/textures/site_gravel_roughness.webp',
    paverMap: '/textures/sidewalk_paver_base.webp',
    paverNormal: '/textures/sidewalk_paver_normal.webp',
    paverRoughness: '/textures/sidewalk_paver_roughness.webp',
  });

  useEffect(() => {
    const configure = (tex: THREE.Texture, repeatX: number, repeatY: number, isColor: boolean) => {
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repeatX, repeatY);
      tex.anisotropy = Math.min(maxAnisotropy, 8);
      tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      tex.needsUpdate = true;
    };

    configure(textures.asphaltMap, 14, 14, true);
    configure(textures.asphaltNormal, 14, 14, false);
    configure(textures.asphaltRoughness, 14, 14, false);

    configure(textures.gravelMap, 6, 6, true);
    configure(textures.gravelNormal, 6, 6, false);
    configure(textures.gravelRoughness, 6, 6, false);

    configure(textures.paverMap, 14, 10, true);
    configure(textures.paverNormal, 14, 10, false);
    configure(textures.paverRoughness, 14, 10, false);
  }, [textures, maxAnisotropy]);

  // Single instanced draw call for all 34 road lane markings
  const dashGeo = useMemo(() => new THREE.PlaneGeometry(3.4, 0.18), []);
  const dashMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#cec4aa', roughness: 0.82, metalness: 0.02 }),
    [],
  );
  const zebraGeo = useMemo(() => new THREE.PlaneGeometry(3.2, 0.62), []);
  const zebraMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#c6c9cc', roughness: 0.84, metalness: 0.02 }),
    [],
  );

  useEffect(() => {
    return () => {
      dashGeo.dispose();
      dashMat.dispose();
      zebraGeo.dispose();
      zebraMat.dispose();
    };
  }, [dashGeo, dashMat, zebraGeo, zebraMat]);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    if (dashMeshRef.current) {
      let idx = 0;
      for (let i = 0; i < 18; i++) {
        dummy.position.set(-68 + i * 8, 0.028, 29);
        dummy.rotation.set(-Math.PI / 2, 0, 0);
        dummy.updateMatrix();
        dashMeshRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      for (let i = 0; i < 16; i++) {
        dummy.position.set(43, 0.028, -64 + i * 8);
        dummy.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
        dummy.updateMatrix();
        dashMeshRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      dashMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    if (zebraMeshRef.current) {
      for (let i = 0; i < 6; i++) {
        dummy.position.set(31, 0.03, 24.4 + i * 1.85);
        dummy.rotation.set(-Math.PI / 2, 0, 0);
        dummy.updateMatrix();
        zebraMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      zebraMeshRef.current.instanceMatrix.needsUpdate = true;
    }
  }, []);

  useFrame((state, delta) => {
    // Subtle organic urban breeze swaying boulevard tree canopies
    if (treeGroupRef.current && !motionPaused) {
      const t = state.clock.elapsedTime;
      treeGroupRef.current.rotation.z = Math.sin(t * 0.72) * 0.0045;
      treeGroupRef.current.rotation.x = Math.cos(t * 0.56) * 0.003;
    }

    if (!ringRef.current) return;
    if (highlightCenter) {
      targetPos.current.set(highlightCenter[0], 0.285, highlightCenter[2]);
      const prevDist = ringRef.current.position.distanceTo(targetPos.current);
      ringRef.current.position.lerp(targetPos.current, Math.min(1, delta * 5.0));
      const pulse = motionPaused ? 1 : 1 + Math.sin(state.clock.elapsedTime * 1.6) * 0.014;
      ringRef.current.scale.setScalar(highlightRadius * pulse);
      ringRef.current.visible = true;
      if (prevDist > 0.02) invalidate();
    } else if (ringRef.current.visible) {
      ringRef.current.visible = false;
      invalidate();
    }
  });

  return (
    <group>
      {/* Extended urban limestone/slate earth plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 0]} receiveShadow>
        <planeGeometry args={[340, 340]} />
        <meshStandardMaterial color="#25272b" roughness={0.95} metalness={0.02} />
      </mesh>

      {/* Main Urban Asphalt Boulevard (East-West along Z = +29) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 29]} receiveShadow>
        <planeGeometry args={[180, 12.6]} />
        <meshStandardMaterial
          map={textures.asphaltMap}
          normalMap={textures.asphaltNormal}
          normalScale={new THREE.Vector2(0.75, 0.75)}
          roughnessMap={textures.asphaltRoughness}
          roughness={1.0}
          metalness={0.03}
        />
      </mesh>

      {/* Cross Avenue (North-South along X = +43) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[43, 0.014, -4]} receiveShadow>
        <planeGeometry args={[11.6, 170]} />
        <meshStandardMaterial
          map={textures.asphaltMap}
          normalMap={textures.asphaltNormal}
          normalScale={new THREE.Vector2(0.75, 0.75)}
          roughnessMap={textures.asphaltRoughness}
          roughness={1.0}
          metalness={0.03}
        />
      </mesh>

      {/* West Service Avenue (North-South along X = -47) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-47, 0.014, -4]} receiveShadow>
        <planeGeometry args={[10.6, 170]} />
        <meshStandardMaterial
          map={textures.asphaltMap}
          normalMap={textures.asphaltNormal}
          normalScale={new THREE.Vector2(0.75, 0.75)}
          roughnessMap={textures.asphaltRoughness}
          roughness={1.0}
          metalness={0.03}
        />
      </mesh>

      {/* GPU-Instanced Road Markings & Zebra Crosswalk (2 draw calls total) */}
      <instancedMesh ref={dashMeshRef} args={[dashGeo, dashMat, 34]} receiveShadow />
      <instancedMesh ref={zebraMeshRef} args={[zebraGeo, zebraMat, 6]} receiveShadow />

      {/* Raised Granite-Paver Architectural Urban Block Sidewalk & Curbs */}
      <mesh position={[-2, 0.12, -2]} receiveShadow>
        <boxGeometry args={[78, 0.24, 48]} />
        <meshStandardMaterial
          map={textures.paverMap}
          normalMap={textures.paverNormal}
          normalScale={new THREE.Vector2(0.65, 0.65)}
          roughnessMap={textures.paverRoughness}
          roughness={1.0}
          metalness={0.03}
        />
      </mesh>

      {/* Active Construction Compacted Gravel Work Pad around Meridian Tower */}
      <mesh position={[3, 0.246, 2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[38, 34]} />
        <meshStandardMaterial
          map={textures.gravelMap}
          normalMap={textures.gravelNormal}
          normalScale={new THREE.Vector2(0.95, 0.95)}
          roughnessMap={textures.gravelRoughness}
          roughness={1.0}
          metalness={0.02}
        />
      </mesh>

      {/* Ceremonial Honed Limestone Arrival Promenade leading straight into Meridian Tower */}
      <mesh position={[0, 0.258, 15.8]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[10.8, 14.8]} />
        <meshStandardMaterial
          map={textures.paverMap}
          normalMap={textures.paverNormal}
          normalScale={new THREE.Vector2(0.42, 0.42)}
          roughnessMap={textures.paverRoughness}
          color="#dbd4c7"
          roughness={0.82}
          metalness={0.03}
        />
      </mesh>
      {/* Subtle bronze promenade edge inlays framing the approach axis */}
      {[-5.32, 5.32].map((px) => (
        <mesh key={px} position={[px, 0.264, 15.8]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.1, 14.8]} />
          <meshStandardMaterial color="#b08049" roughness={0.32} metalness={0.85} />
        </mesh>
      ))}

      {/* Architectural Limestone Plaza surrounding Aurelia Pavilion (West Sector) */}
      <mesh position={[-30, 0.25, 4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[24, 24]} />
        <meshStandardMaterial
          map={textures.paverMap}
          normalMap={textures.paverNormal}
          normalScale={new THREE.Vector2(0.55, 0.55)}
          roughnessMap={textures.paverRoughness}
          color="#cfc9be"
          roughness={0.95}
          metalness={0.03}
        />
      </mesh>

      {/* Engineered Transit Apron beneath Vanguard Diagrid Hub (Northeast Sector) */}
      <mesh position={[25, 0.25, -24]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[26, 16]} />
        <meshStandardMaterial
          map={textures.paverMap}
          normalMap={textures.paverNormal}
          normalScale={new THREE.Vector2(0.55, 0.55)}
          roughnessMap={textures.paverRoughness}
          color="#94969a"
          roughness={0.92}
          metalness={0.05}
        />
      </mesh>

      {/* Restrained Hairline Architectural Bronze Datum Ring when inspecting a showcase */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.285, 0]} visible={false}>
        <ringGeometry args={[0.985, 1.0, 72]} />
        <meshBasicMaterial color="#c48b4b" transparent opacity={0.55} side={THREE.DoubleSide} />
      </mesh>

      {/* GPU-Instanced Blender Architectural Metropolitan Skyline Context (4 draw calls total!) */}
      <InstancedGLB
        url="/models/context_tower_a.glb"
        instances={CONTEXT_TOWER_A_INSTANCES}
        castShadow={false}
        receiveShadow
        maxAnisotropy={Math.min(maxAnisotropy, 4)}
      />
      <InstancedGLB
        url="/models/context_tower_b.glb"
        instances={CONTEXT_TOWER_B_INSTANCES}
        castShadow={false}
        receiveShadow
        maxAnisotropy={Math.min(maxAnisotropy, 4)}
      />

      {/* GPU-Instanced Sculpted Urban Boulevard Trees with subtle organic breeze sway */}
      <group ref={treeGroupRef}>
        <InstancedGLB
          url="/models/street_tree.glb"
          instances={BOULEVARD_TREES}
          castShadow
          receiveShadow
          maxAnisotropy={Math.min(maxAnisotropy, 4)}
        />
      </group>
    </group>
  );
}

useGLTF.preload('/models/context_tower_a.glb', DRACO_PATH);
useGLTF.preload('/models/context_tower_b.glb', DRACO_PATH);
useGLTF.preload('/models/street_tree.glb', DRACO_PATH);
