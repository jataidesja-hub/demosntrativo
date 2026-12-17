import React, { Suspense, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';

export interface Character3DProps {
  scrollProgressRef: React.MutableRefObject<number>;
}

/**
 * Exact world path along the 64-meter dark architectural gallery.
 */
export function getCharacterPathState(progress: number): {
  x: number;
  z: number;
  presentSide: -1 | 0 | 1;
} {
  const p = THREE.MathUtils.clamp(progress, 0, 1);

  const waypoints: Array<{
    p: number;
    x: number;
    z: number;
    side: -1 | 0 | 1;
  }> = [
    { p: 0.0, x: 0.46, z: 0.0, side: 0 },      // Hero: close-up on real face
    { p: 0.065, x: 0.42, z: -0.6, side: 0 },   // Pull-back beat before stepping out
    { p: 0.167, x: -0.45, z: -11.0, side: 1 }, // Biblioteca on Right
    { p: 0.333, x: 0.48, z: -22.0, side: -1 }, // Música on Left
    { p: 0.5, x: -0.48, z: -33.0, side: 1 },   // Moda on Right
    { p: 0.667, x: 0.48, z: -44.0, side: -1 }, // Sistemas on Left
    { p: 0.833, x: -0.58, z: -55.0, side: 1 }, // Cinema IPTV on Right
    { p: 1.0, x: 0.0, z: -64.0, side: 0 },     // Finale center plinth
  ];

  let segIdx = 0;
  for (let i = 0; i < waypoints.length - 1; i++) {
    if (p >= waypoints[i].p && p <= waypoints[i + 1].p) {
      segIdx = i;
      break;
    }
  }

  const a = waypoints[segIdx];
  const b = waypoints[Math.min(waypoints.length - 1, segIdx + 1)];
  const span = Math.max(0.0001, b.p - a.p);
  const t = THREE.MathUtils.clamp((p - a.p) / span, 0, 1);
  const smooth = t * t * (3 - 2 * t);

  return {
    x: THREE.MathUtils.lerp(a.x, b.x, smooth),
    z: THREE.MathUtils.lerp(a.z, b.z, smooth),
    presentSide: t > 0.5 ? b.side : a.side,
  };
}

/** Soft realistic radial ground contact shadow directly under sneakers */
function useContactShadowTexture(): THREE.CanvasTexture {
  return useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createRadialGradient(128, 128, 14, 128, 128, 120);
    grad.addColorStop(0, 'rgba(0,0,0,0.82)');
    grad.addColorStop(0.5, 'rgba(0,0,0,0.42)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(canvas);
    return tex;
  }, []);
}

/** Subtle curved 3D volume geometry so the photorealistic figure catches natural studio light */
function useSubtleBodyCurveGeometry(): THREE.PlaneGeometry {
  return useMemo(() => {
    const geo = new THREE.PlaneGeometry(1.48, 1.96, 16, 16);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const nx = x / 0.74;
      // Gentle convex human silhouette depth curve
      pos.setZ(i, (1 - nx * nx) * 0.08);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);
}

function PhotorealCharacterInner({ scrollProgressRef }: Character3DProps) {
  const { camera } = useThree();
  const rootRef = useRef<THREE.Group>(null);
  const figureRef = useRef<THREE.Group>(null);

  const idleMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const walkAMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const walkBMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const presRMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const presLMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const prevPosRef = useRef({ x: 0.46, z: 0 });
  const stridePhaseRef = useRef(0);
  const smoothWalkRef = useRef(0);

  const [idleTex, walkATex, walkBTex, presentRTex, presentLTex] = useTexture([
    '/character/idle.png',
    '/character/walk-a.png',
    '/character/walk-b.png',
    '/character/present-right.png',
    '/character/present-left.png',
  ]);

  useMemo(() => {
    [idleTex, walkATex, walkBTex, presentRTex, presentLTex].forEach((tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
    });
  }, [idleTex, walkATex, walkBTex, presentRTex, presentLTex]);

  const bodyGeo = useSubtleBodyCurveGeometry();
  const shadowTex = useContactShadowTexture();

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    const t = state.clock.getElapsedTime();
    const progress = scrollProgressRef.current;

    const path = getCharacterPathState(progress);

    if (rootRef.current) {
      rootRef.current.position.x = THREE.MathUtils.lerp(rootRef.current.position.x, path.x, dt * 7);
      rootRef.current.position.z = THREE.MathUtils.lerp(rootRef.current.position.z, path.z, dt * 7);

      const dx = rootRef.current.position.x - prevPosRef.current.x;
      const dz = rootRef.current.position.z - prevPosRef.current.z;
      const dist = Math.hypot(dx, dz);
      const speed = dist / Math.max(0.001, dt);

      prevPosRef.current.x = rootRef.current.position.x;
      prevPosRef.current.z = rootRef.current.position.z;

      stridePhaseRef.current += dist * 2.15;

      const targetWalk = THREE.MathUtils.clamp((speed - 0.18) * 0.45, 0, 1);
      smoothWalkRef.current = THREE.MathUtils.lerp(smoothWalkRef.current, targetWalk, dt * 8);

      // Gently billboard yaw toward camera so the photorealistic character always has crisp 3D volume
      const camDx = camera.position.x - rootRef.current.position.x;
      const camDz = camera.position.z - rootRef.current.position.z;
      const faceCamYaw = Math.atan2(camDx, camDz);
      rootRef.current.rotation.y = faceCamYaw;
    }

    const walk = smoothWalkRef.current;
    const phase = stridePhaseRef.current;

    // Realistic vertical footstep cadence + natural subtle breathing & sway
    if (figureRef.current) {
      const stepBob = Math.abs(Math.sin(phase)) * 0.048 * walk;
      const idleBreath = Math.sin(t * 1.9) * 0.007 * (1 - walk);
      figureRef.current.position.y = 0.94 + stepBob + idleBreath;
      figureRef.current.rotation.z = Math.sin(phase) * 0.022 * walk;
      figureRef.current.scale.y = 1 + Math.sin(t * 1.9) * 0.004 * (1 - walk);
    }

    // Compute smooth crossfade weights between Idle, Walk-A, Walk-B, Present-Right, Present-Left
    const isStation = progress > 0.09 && progress < 0.94;
    const walkWave = Math.sin(phase) * 0.5 + 0.5; // 0..1 smooth step cycle

    const wWalkA = walk * walkWave;
    const wWalkB = walk * (1 - walkWave);

    const idleAmount = 1 - walk;
    const wPresR = isStation && path.presentSide === 1 ? idleAmount : 0;
    const wPresL = isStation && path.presentSide === -1 ? idleAmount : 0;
    const wIdle = !isStation || path.presentSide === 0 ? idleAmount : 0;

    const lerpOp = (mat: THREE.MeshStandardMaterial | null, target: number) => {
      if (!mat) return;
      mat.opacity = THREE.MathUtils.lerp(mat.opacity, target, dt * 12);
      mat.visible = mat.opacity > 0.015;
    };

    lerpOp(idleMatRef.current, wIdle);
    lerpOp(walkAMatRef.current, wWalkA);
    lerpOp(walkBMatRef.current, wWalkB);
    lerpOp(presRMatRef.current, wPresR);
    lerpOp(presLMatRef.current, wPresL);
  });

  const sharedMatProps = {
    transparent: true,
    alphaTest: 0.04,
    roughness: 0.62,
    metalness: 0.04,
    depthWrite: false,
  };

  return (
    <group ref={rootRef} position={[0.46, 0, 0]}>
      {/* Realistic Soft Contact Shadow Directly Under Real Sneakers */}
      <mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.92, 0.58]} />
        <meshBasicMaterial map={shadowTex} transparent opacity={0.85} depthWrite={false} />
      </mesh>

      {/* Stacked Crossfading Photorealistic Poses (Zero LEGO!) */}
      <group ref={figureRef} position={[0, 0.94, 0]}>
        <mesh geometry={bodyGeo} position={[0, 0, 0.0]}>
          <meshStandardMaterial ref={idleMatRef} map={idleTex} opacity={1} {...sharedMatProps} />
        </mesh>
        <mesh geometry={bodyGeo} position={[0, 0, 0.003]}>
          <meshStandardMaterial ref={walkAMatRef} map={walkATex} opacity={0} {...sharedMatProps} />
        </mesh>
        <mesh geometry={bodyGeo} position={[0, 0, 0.006]}>
          <meshStandardMaterial ref={walkBMatRef} map={walkBTex} opacity={0} {...sharedMatProps} />
        </mesh>
        <mesh geometry={bodyGeo} position={[0, 0, 0.009]}>
          <meshStandardMaterial ref={presRMatRef} map={presentRTex} opacity={0} {...sharedMatProps} />
        </mesh>
        <mesh geometry={bodyGeo} position={[0, 0, 0.012]}>
          <meshStandardMaterial ref={presLMatRef} map={presentLTex} opacity={0} {...sharedMatProps} />
        </mesh>
      </group>
    </group>
  );
}

export function Character3D({ scrollProgressRef }: Character3DProps) {
  return (
    <Suspense fallback={null}>
      <PhotorealCharacterInner scrollProgressRef={scrollProgressRef} />
    </Suspense>
  );
}
