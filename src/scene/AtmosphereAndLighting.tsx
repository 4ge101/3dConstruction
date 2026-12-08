import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import type { LightingMood } from '../data/siteData';
import { computeJourneySync } from './cameraJourney';

interface AtmosphereProps {
  mood: LightingMood;
  shadowMapSize: number;
  scrollProgressRef: MutableRefObject<number>;
}

const SKY_PRESETS: Record<
  LightingMood,
  {
    zenith: THREE.Color;
    mid: THREE.Color;
    horizon: THREE.Color;
    ground: THREE.Color;
    sunColor: THREE.Color;
    sunDir: THREE.Vector3;
    fogColor: string;
    fogNear: number;
    fogFar: number;
    sunIntensity: number;
    fillIntensity: number;
    fillColor: string;
    hemiSky: string;
    hemiGround: string;
    hemiIntensity: number;
  }
> = {
  // Architectural late-afternoon golden light: sculpted shadows across limestone concrete
  golden: {
    zenith: new THREE.Color('#203148'),
    mid: new THREE.Color('#5a6f86'),
    horizon: new THREE.Color('#dba06d'),
    ground: new THREE.Color('#292623'),
    sunColor: new THREE.Color('#ffd3a1'),
    sunDir: new THREE.Vector3(-0.76, 0.36, 0.54).normalize(),
    fogColor: '#696666',
    fogNear: 95,
    fogFar: 265,
    sunIntensity: 3.45,
    fillIntensity: 0.95,
    fillColor: '#a6c0db',
    hemiSky: '#9db6cf',
    hemiGround: '#635344',
    hemiIntensity: 1.0,
  },
  // Crisp European overcast architectural studio daylight
  blueprint: {
    zenith: new THREE.Color('#4a5f75'),
    mid: new THREE.Color('#8699aa'),
    horizon: new THREE.Color('#c8d2d9'),
    ground: new THREE.Color('#3b4046'),
    sunColor: new THREE.Color('#f5f7fa'),
    sunDir: new THREE.Vector3(-0.46, 0.74, 0.49).normalize(),
    fogColor: '#98a4af',
    fogNear: 92,
    fogFar: 255,
    sunIntensity: 2.35,
    fillIntensity: 1.05,
    fillColor: '#c9d7e3',
    hemiSky: '#c7d4e0',
    hemiGround: '#54524e',
    hemiIntensity: 1.18,
  },
  // Architectural blue-hour twilight: warm interiors & site work-lights against luminous slate sky
  night: {
    zenith: new THREE.Color('#0e1626'),
    mid: new THREE.Color('#1d2c45'),
    horizon: new THREE.Color('#394c69'),
    ground: new THREE.Color('#11141a'),
    sunColor: new THREE.Color('#9ab6db'),
    sunDir: new THREE.Vector3(-0.62, 0.46, 0.63).normalize(),
    fogColor: '#1b2638',
    fogNear: 82,
    fogFar: 225,
    sunIntensity: 1.15,
    fillIntensity: 0.58,
    fillColor: '#6684ab',
    hemiSky: '#344c70',
    hemiGround: '#241f1a',
    hemiIntensity: 0.72,
  },
};

const SKY_VERTEX = /* glsl */ `
  varying vec3 vWorldDirection;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldDirection = normalize(wp.xyz);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SKY_FRAGMENT = /* glsl */ `
  uniform vec3 uZenith;
  uniform vec3 uMid;
  uniform vec3 uHorizon;
  uniform vec3 uGround;
  uniform vec3 uSunColor;
  uniform vec3 uSunDir;
  varying vec3 vWorldDirection;

  void main() {
    vec3 dir = normalize(vWorldDirection);
    float y = dir.y;

    vec3 col;
    if (y >= 0.0) {
      float t1 = smoothstep(0.0, 0.22, y);
      float t2 = smoothstep(0.16, 0.84, y);
      col = mix(uHorizon, uMid, t1);
      col = mix(col, uZenith, t2);
    } else {
      col = mix(uHorizon, uGround, smoothstep(0.0, -0.22, y));
    }

    // Physically plausible Rayleigh/Mie atmospheric solar scattering
    vec3 sDir = normalize(uSunDir);
    float sunDot = max(dot(dir, sDir), 0.0);
    float mieHalo = pow(sunDot, 10.0) * 0.28;
    float solarDisc = pow(sunDot, 260.0) * 0.85;
    float horizonMist = pow(1.0 - abs(y), 5.0) * 0.22;
    col += uSunColor * (mieHalo + solarDisc + horizonMist);

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function AtmosphereAndLighting({
  mood,
  shadowMapSize,
  scrollProgressRef,
}: AtmosphereProps) {
  const preset = SKY_PRESETS[mood];
  const shaderRef = useRef<THREE.ShaderMaterial>(null);
  const sunLightRef = useRef<THREE.DirectionalLight>(null);
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const dynamicSunDirRef = useRef(preset.sunDir.clone());
  const { gl, invalidate } = useThree();

  const uniforms = useMemo(
    () => ({
      uZenith: { value: preset.zenith.clone() },
      uMid: { value: preset.mid.clone() },
      uHorizon: { value: preset.horizon.clone() },
      uGround: { value: preset.ground.clone() },
      uSunColor: { value: preset.sunColor.clone() },
      uSunDir: { value: preset.sunDir.clone() },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  // Trigger render invalidation when mood changes (for demand-based rendering)
  useEffect(() => {
    invalidate();
  }, [mood, invalidate]);

  useFrame((_, delta) => {
    // Synchronize camera exposure, ambient fill & gentle solar arc across the walkthrough
    const sync = computeJourneySync(scrollProgressRef.current);
    const baseExposure = mood === 'night' ? 1.08 : mood === 'blueprint' ? 1.02 : 1.04;
    const targetExposure = baseExposure + sync.interiorFactor * 0.14;
    gl.toneMappingExposure = THREE.MathUtils.lerp(
      gl.toneMappingExposure,
      targetExposure,
      Math.min(1, delta * 5.0),
    );
    if (hemiRef.current) {
      hemiRef.current.intensity = preset.hemiIntensity + sync.interiorFactor * 0.38;
    }

    // Gentle, believable solar arc rotation (sweeping architectural shadows across lobby & facades)
    const arcAngle = (sync.sunArcProgress - 0.35) * 0.28;
    const cosA = Math.cos(arcAngle);
    const sinA = Math.sin(arcAngle);
    const baseDir = preset.sunDir;
    dynamicSunDirRef.current
      .set(
        baseDir.x * cosA - baseDir.z * sinA,
        THREE.MathUtils.clamp(baseDir.y + Math.sin(sync.sunArcProgress * Math.PI) * 0.08, 0.22, 0.85),
        baseDir.x * sinA + baseDir.z * cosA,
      )
      .normalize();

    if (sunLightRef.current) {
      sunLightRef.current.position.set(
        dynamicSunDirRef.current.x * 92,
        dynamicSunDirRef.current.y * 92,
        dynamicSunDirRef.current.z * 92,
      );
    }

    if (!shaderRef.current) return;
    const u = shaderRef.current.uniforms;
    const lerpSpeed = Math.min(1, delta * 3.8);

    u.uSunDir.value.lerp(dynamicSunDirRef.current, lerpSpeed).normalize();

    const diff =
      Math.abs(u.uHorizon.value.r - preset.horizon.r) +
      Math.abs(u.uZenith.value.r - preset.zenith.r);

    if (diff > 0.002) {
      u.uZenith.value.lerp(preset.zenith, lerpSpeed);
      u.uMid.value.lerp(preset.mid, lerpSpeed);
      u.uHorizon.value.lerp(preset.horizon, lerpSpeed);
      u.uGround.value.lerp(preset.ground, lerpSpeed);
      u.uSunColor.value.lerp(preset.sunColor, lerpSpeed);
      invalidate();
    }
  });

  const sunPos: [number, number, number] = [
    preset.sunDir.x * 92,
    preset.sunDir.y * 92,
    preset.sunDir.z * 92,
  ];

  return (
    <>
      <color attach="background" args={[preset.fogColor]} />
      <fog attach="fog" args={[preset.fogColor, preset.fogNear, preset.fogFar]} />

      {/* Physical Atmospheric Sky Dome */}
      <mesh scale={[245, 245, 245]} frustumCulled={false}>
        <sphereGeometry args={[1, 28, 20]} />
        <shaderMaterial
          ref={shaderRef}
          vertexShader={SKY_VERTEX}
          fragmentShader={SKY_FRAGMENT}
          uniforms={uniforms}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      {/* Calibrated Procedural Studio/Sky HDR Environment for authentic glass & bronze reflections */}
      <Environment key={mood} resolution={256} frames={1}>
        <Lightformer
          form="ring"
          intensity={mood === 'night' ? 0.65 : mood === 'blueprint' ? 2.4 : 1.9}
          color={mood === 'golden' ? '#b8cde3' : mood === 'blueprint' ? '#dce7f2' : '#3a4f70'}
          position={[0, 28, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={44}
        />
        <Lightformer
          form="rect"
          intensity={mood === 'golden' ? 4.4 : mood === 'blueprint' ? 2.6 : 0.9}
          color={mood === 'golden' ? '#ffc484' : '#edf2f7'}
          position={[-38, 16, 26]}
          rotation={[0, -Math.PI / 3.2, 0]}
          scale={[56, 20, 1]}
        />
        <Lightformer
          form="rect"
          intensity={mood === 'golden' ? 2.2 : mood === 'blueprint' ? 2.2 : 0.75}
          color={mood === 'golden' ? '#e5b384' : '#c0d4e8'}
          position={[34, 18, 30]}
          rotation={[0, Math.PI * 0.75, 0]}
          scale={[46, 18, 1]}
        />
        <Lightformer
          form="rect"
          intensity={mood === 'night' ? 0.45 : 1.3}
          color={mood === 'golden' ? '#d4986a' : '#a8bdd1'}
          position={[0, 10, -38]}
          rotation={[0, 0, 0]}
          scale={[60, 18, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.65}
          color="#5c554c"
          position={[0, -12, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[60, 60, 1]}
        />
      </Environment>

      {/* Primary Solar Key Light with tightly fitted shadow frustum */}
      <directionalLight
        ref={sunLightRef}
        castShadow
        position={sunPos}
        intensity={preset.sunIntensity}
        color={preset.sunColor}
        shadow-mapSize-width={shadowMapSize}
        shadow-mapSize-height={shadowMapSize}
        shadow-camera-left={-54}
        shadow-camera-right={54}
        shadow-camera-top={58}
        shadow-camera-bottom={-44}
        shadow-camera-near={12}
        shadow-camera-far={210}
        shadow-bias={-0.00028}
        shadow-normalBias={0.036}
      />

      {/* Cool Opposite Skylight Fill (no shadow cost) */}
      <directionalLight
        position={[48, 34, 52]}
        intensity={preset.fillIntensity}
        color={preset.fillColor}
      />

      {/* Natural Sky-to-Limestone Hemisphere Bounce */}
      <hemisphereLight
        ref={hemiRef}
        args={[preset.hemiSky, preset.hemiGround, preset.hemiIntensity]}
      />

      {/* Localized Architectural Site Work-Lights — active ONLY in Blue-Hour Dusk mode (0 point lights in daylight!) */}
      {mood === 'night' && (
        <>
          <pointLight
            position={[13, 10, 11]}
            intensity={46}
            distance={36}
            decay={2}
            color="#ffd194"
          />
          <pointLight
            position={[-24, 11, 10]}
            intensity={34}
            distance={34}
            decay={2}
            color="#ffcb8a"
          />
        </>
      )}
    </>
  );
}
