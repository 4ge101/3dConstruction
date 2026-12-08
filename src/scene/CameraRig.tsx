import { useEffect, useRef, type MutableRefObject, type RefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import gsap from 'gsap';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { CameraShot } from '../data/siteData';
import {
  CAMERA_JOURNEY,
  computeJourneySync,
  type ArchitecturalFeatureSpec,
  type CameraSampleMeta,
} from './cameraJourney';

interface CameraRigProps {
  scrollProgressRef: MutableRefObject<number>;
  exploreShot: CameraShot | null;
  inspectFeature: ArchitecturalFeatureSpec | null;
  exploreMode: boolean;
  motionPaused: boolean;
  viewCubeRef?: RefObject<HTMLDivElement>;
}

function syncViewCube(camera: THREE.Camera, el: HTMLDivElement | null) {
  if (!el) return;
  camera.updateMatrixWorld();
  const e = camera.matrixWorldInverse.elements;
  const n = (v: number) => (Math.abs(v) < 1e-4 ? '0' : v.toFixed(4));
  el.style.transform = `matrix3d(${n(e[0])},${n(-e[1])},${n(e[2])},0,${n(-e[4])},${n(e[5])},${n(-e[6])},0,${n(e[8])},${n(-e[9])},${n(e[10])},0,0,0,0,1)`;
}

export function CameraRig({
  scrollProgressRef,
  exploreShot,
  inspectFeature,
  exploreMode,
  motionPaused,
  viewCubeRef,
}: CameraRigProps) {
  const { camera, invalidate } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const pointerRef = useRef({ x: 0, y: 0 });

  // Zero-allocation reusable math objects for per-frame cinema camera updates
  const desiredPosRef = useRef(new THREE.Vector3(28, 15.2, 52));
  const desiredLookRef = useRef(new THREE.Vector3(-0.5, 20.5, 0));
  const currentLookRef = useRef(new THREE.Vector3(-0.5, 20.5, 0));
  const inspectLookVecRef = useRef(new THREE.Vector3());
  const rightVecRef = useRef(new THREE.Vector3());
  const forwardVecRef = useRef(new THREE.Vector3());
  const worldUpRef = useRef(new THREE.Vector3(0, 1, 0));
  const sampleMetaRef = useRef<CameraSampleMeta>({ fov: 40, roll: 0 });

  const smoothedProgressRef = useRef(scrollProgressRef.current);
  const currentRollRef = useRef(0);
  const inspectBlendRef = useRef(0);
  const breathClockRef = useRef(0);
  const initializedRef = useRef(false);

  // Subtle architectural pointer parallax (strictly bounded indoors to preserve 0-clipping)
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = (e.clientY / window.innerHeight) * 2 - 1;
      if (!exploreMode && !motionPaused) {
        invalidate();
      }
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [exploreMode, motionPaused, invalidate]);

  // Trigger frame invalidation when inspecting a feature in demand/reduced-motion mode
  useEffect(() => {
    invalidate();
  }, [inspectFeature, invalidate]);

  // Smooth GSAP fly-to inside Free Explore Mode
  useEffect(() => {
    if (!exploreMode || !exploreShot || !controlsRef.current) return;

    const duration = motionPaused ? 0.35 : 1.25;
    const ease = 'power3.inOut';

    gsap.killTweensOf(camera.position);
    gsap.killTweensOf(controlsRef.current.target);

    gsap.to(camera.position, {
      x: exploreShot.position[0],
      y: exploreShot.position[1],
      z: exploreShot.position[2],
      duration,
      ease,
      onUpdate: () => invalidate(),
    });
    gsap.to(controlsRef.current.target, {
      x: exploreShot.target[0],
      y: exploreShot.target[1],
      z: exploreShot.target[2],
      duration,
      ease,
      onUpdate: () => {
        controlsRef.current?.update();
        invalidate();
      },
    });
    if (exploreShot.fov && camera instanceof THREE.PerspectiveCamera) {
      gsap.to(camera, {
        fov: exploreShot.fov,
        duration,
        ease,
        onUpdate: () => {
          camera.updateProjectionMatrix();
          invalidate();
        },
      });
    }
  }, [exploreMode, exploreShot, camera, motionPaused, invalidate]);

  // Initialize camera immediately to the exact starting spline keyframe on mount
  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    const t0 = scrollProgressRef.current;
    smoothedProgressRef.current = t0;
    CAMERA_JOURNEY.sample(
      t0,
      desiredPosRef.current,
      desiredLookRef.current,
      sampleMetaRef.current,
    );
    camera.position.copy(desiredPosRef.current);
    currentLookRef.current.copy(desiredLookRef.current);
    camera.lookAt(currentLookRef.current);
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = sampleMetaRef.current.fov;
      camera.updateProjectionMatrix();
    }
    invalidate();
  }, [camera, invalidate, scrollProgressRef]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    if (exploreMode) {
      camera.up.set(0, 1, 0);
      if (controlsRef.current) {
        controlsRef.current.update();
        currentLookRef.current.copy(controlsRef.current.target);
      }
      syncViewCube(camera, viewCubeRef?.current ?? null);
      return;
    }

    // Smoothly track scroll-driven progress (instant when reduced-motion is active)
    const targetProgress = scrollProgressRef.current;
    if (motionPaused) {
      smoothedProgressRef.current = targetProgress;
    } else {
      const progressAlpha = 1 - Math.exp(-dt * 9.5);
      smoothedProgressRef.current = THREE.MathUtils.lerp(
        smoothedProgressRef.current,
        targetProgress,
        progressAlpha,
      );
      if (Math.abs(smoothedProgressRef.current - targetProgress) < 0.00004) {
        smoothedProgressRef.current = targetProgress;
      }
    }

    const p = smoothedProgressRef.current;
    CAMERA_JOURNEY.sample(
      p,
      desiredPosRef.current,
      desiredLookRef.current,
      sampleMetaRef.current,
    );
    const sync = computeJourneySync(p);

    // Smoothly blend toward selected in-journey architectural feature without losing scroll position
    const targetInspect = inspectFeature ? 1 : 0;
    const inspectAlpha = motionPaused ? 1 : 1 - Math.exp(-dt * 6.5);
    inspectBlendRef.current = THREE.MathUtils.lerp(
      inspectBlendRef.current,
      targetInspect,
      inspectAlpha,
    );
    if (Math.abs(inspectBlendRef.current - targetInspect) < 0.001) {
      inspectBlendRef.current = targetInspect;
    }

    let targetFov = sampleMetaRef.current.fov;
    let targetRoll = motionPaused ? 0 : sampleMetaRef.current.roll;

    if (inspectFeature && inspectBlendRef.current > 0.002) {
      const b = inspectBlendRef.current;
      inspectLookVecRef.current.set(...inspectFeature.inspectLookAt);
      desiredLookRef.current.lerp(inspectLookVecRef.current, b * 0.88);
      desiredPosRef.current.x += inspectFeature.inspectOffset[0] * b;
      desiredPosRef.current.y += inspectFeature.inspectOffset[1] * b;
      desiredPosRef.current.z += inspectFeature.inspectOffset[2] * b;
      targetFov = THREE.MathUtils.lerp(targetFov, Math.max(36, targetFov - 6), b);
      targetRoll *= 1 - b;
    }

    // Subtle organic cinematographic breathing + bounded pointer parallax
    if (!motionPaused) {
      breathClockRef.current += dt;
      const bt = breathClockRef.current;
      const parallaxMag = THREE.MathUtils.lerp(0.58, 0.14, sync.interiorFactor);

      forwardVecRef.current
        .copy(desiredLookRef.current)
        .sub(desiredPosRef.current)
        .normalize();
      rightVecRef.current
        .crossVectors(forwardVecRef.current, worldUpRef.current)
        .normalize();

      desiredPosRef.current.addScaledVector(
        rightVecRef.current,
        pointerRef.current.x * parallaxMag + Math.sin(bt * 0.45) * 0.025,
      );
      desiredPosRef.current.y +=
        -pointerRef.current.y * parallaxMag * 0.32 + Math.cos(bt * 0.62) * 0.02;
    }

    // Weighted Steadicam damping
    const posAlpha = motionPaused ? 1 : 1 - Math.exp(-dt * 9.5);
    const lookAlpha = motionPaused ? 1 : 1 - Math.exp(-dt * 8.5);

    const posDelta = camera.position.distanceTo(desiredPosRef.current);
    const lookDelta = currentLookRef.current.distanceTo(desiredLookRef.current);

    if (posDelta > 0.0012 || lookDelta > 0.0012 || inspectBlendRef.current > 0.002) {
      camera.position.lerp(desiredPosRef.current, posAlpha);
      currentLookRef.current.lerp(desiredLookRef.current, lookAlpha);
      invalidate();
    } else {
      camera.position.copy(desiredPosRef.current);
      currentLookRef.current.copy(desiredLookRef.current);
    }

    // Apply subtle cinematographic banking roll via camera.up vector
    currentRollRef.current = THREE.MathUtils.lerp(
      currentRollRef.current,
      targetRoll,
      lookAlpha,
    );
    const sinR = Math.sin(currentRollRef.current);
    const cosR = Math.cos(currentRollRef.current);
    camera.up.set(sinR, cosR, 0);
    camera.lookAt(currentLookRef.current);

    if (camera instanceof THREE.PerspectiveCamera) {
      const fovDiff = Math.abs(camera.fov - targetFov);
      if (fovDiff > 0.02) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, posAlpha);
        camera.updateProjectionMatrix();
        invalidate();
      }
    }

    syncViewCube(camera, viewCubeRef?.current ?? null);
  });

  if (!exploreMode) return null;

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.055}
      rotateSpeed={0.62}
      zoomSpeed={0.85}
      panSpeed={0.7}
      minDistance={6}
      maxDistance={108}
      minPolarAngle={0.18}
      maxPolarAngle={Math.PI / 2 - 0.04}
      onChange={() => invalidate()}
      target={[
        currentLookRef.current.x,
        currentLookRef.current.y,
        currentLookRef.current.z,
      ]}
    />
  );
}
