import React, { Component, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { Character3D, getCharacterPathState } from './three/Character3D';
import { ShowcaseStations3D } from './three/ShowcaseStations3D';
import type { GarmentType, SystemStyleId } from '../data/showcaseData';

export interface StudioScene3DProps {
  scrollProgressRef: React.MutableRefObject<number>;
  activeBookIndex: number;
  bookFlipTrigger: number;
  activeAlbumIndex: number;
  activeGarmentType: GarmentType;
  activeGarmentColorIndex: number;
  activeSystemId: SystemStyleId;
}

interface CameraKeyframe {
  p: number;
  pos: [number, number, number];
  lookAt: [number, number, number];
  accent: string;
}

const CAMERA_KEYFRAMES: CameraKeyframe[] = [
  // 0.00: Dramatic close-up on the 3D character's face (framed right-of-center)
  { p: 0.0, pos: [0.22, 1.72, 1.28], lookAt: [0.36, 1.67, 0.02], accent: '#22d3ee' },
  // 0.06: Smooth pull-back revealing full 3D body as he turns & starts walking
  { p: 0.06, pos: [0.25, 1.92, 3.65], lookAt: [0.35, 1.25, -1.2], accent: '#22d3ee' },
  // 0.167: Biblioteca 3D (Bookshelf + Flipping Book on Right, Card on Left)
  { p: 0.167, pos: [-1.45, 1.98, -7.15], lookAt: [0.95, 1.42, -11.0], accent: '#f59e0b' },
  // 0.333: Música 3D (Spinning Vinyl & Albums on Left, Card on Right)
  { p: 0.333, pos: [1.75, 2.02, -18.05], lookAt: [-0.85, 1.48, -22.0], accent: '#ec4899' },
  // 0.500: Loja de Roupas 3D (Rotating 3D Garment & Rack on Right, Card on Left)
  { p: 0.5, pos: [-1.55, 1.98, -29.05], lookAt: [0.95, 1.48, -33.0], accent: '#38bdf8' },
  // 0.667: Sistemas 3D (Command Desk & KPI Pillars on Left, Card on Right)
  { p: 0.667, pos: [1.78, 2.15, -40.0], lookAt: [-0.85, 1.52, -44.0], accent: '#8b5cf6' },
  // 0.833: Arena IPTV 4K (Curved Cinema Wall on Right, UI on Left/Bottom)
  { p: 0.833, pos: [-1.58, 2.1, -50.8], lookAt: [0.92, 1.72, -55.0], accent: '#10b981' },
  // 1.000: Finale circular stage facing the camera
  { p: 1.0, pos: [-0.85, 1.88, -60.15], lookAt: [0.35, 1.38, -64.0], accent: '#22d3ee' },
];

class WebGLErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_#0e1b33_0%,_#05070e_65%)]" />
      );
    }
    return this.props.children;
  }
}

/** Smooth scroll-tracked camera + character-following studio rim lights */
function CameraAndLightingRig({
  scrollProgressRef,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
}) {
  const { camera } = useThree();
  const currentPos = useRef(new THREE.Vector3(...CAMERA_KEYFRAMES[0].pos));
  const currentLook = useRef(new THREE.Vector3(...CAMERA_KEYFRAMES[0].lookAt));

  const keyLightRef = useRef<THREE.PointLight>(null);
  const rimCyanRef = useRef<THREE.PointLight>(null);
  const rimAccentRef = useRef<THREE.PointLight>(null);
  const targetColor = useMemo(() => new THREE.Color('#22d3ee'), []);

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    const p = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);

    // Find segment in CAMERA_KEYFRAMES
    let segIdx = 0;
    for (let i = 0; i < CAMERA_KEYFRAMES.length - 1; i++) {
      if (p >= CAMERA_KEYFRAMES[i].p && p <= CAMERA_KEYFRAMES[i + 1].p) {
        segIdx = i;
        break;
      }
    }

    const a = CAMERA_KEYFRAMES[segIdx];
    const b = CAMERA_KEYFRAMES[Math.min(CAMERA_KEYFRAMES.length - 1, segIdx + 1)];
    const span = Math.max(0.0001, b.p - a.p);
    const frac = THREE.MathUtils.clamp((p - a.p) / span, 0, 1);
    const ease = frac * frac * (3 - 2 * frac);

    // Subtle pointer parallax (gentler during face close-up so it stays razor crisp)
    const parallaxScale = p < 0.04 ? 0.14 : 0.32;
    const tx = THREE.MathUtils.lerp(a.pos[0], b.pos[0], ease) + state.pointer.x * parallaxScale;
    const ty = THREE.MathUtils.lerp(a.pos[1], b.pos[1], ease) + state.pointer.y * (parallaxScale * 0.55);
    const tz = THREE.MathUtils.lerp(a.pos[2], b.pos[2], ease);

    const lx = THREE.MathUtils.lerp(a.lookAt[0], b.lookAt[0], ease);
    const ly = THREE.MathUtils.lerp(a.lookAt[1], b.lookAt[1], ease);
    const lz = THREE.MathUtils.lerp(a.lookAt[2], b.lookAt[2], ease);

    const damp = Math.min(1, dt * 4.6);
    currentPos.current.lerp(new THREE.Vector3(tx, ty, tz), damp);
    currentLook.current.lerp(new THREE.Vector3(lx, ly, lz), damp);

    camera.position.copy(currentPos.current);
    camera.lookAt(currentLook.current);

    // Follow character with warm face key light + dark-mode cyan/accent rim lights!
    const charPos = getCharacterPathState(p);
    if (keyLightRef.current) {
      keyLightRef.current.position.set(charPos.x - 0.6, 2.55, charPos.z + 2.2);
    }
    if (rimCyanRef.current) {
      rimCyanRef.current.position.set(charPos.x - 2.6, 2.2, charPos.z - 0.8);
    }
    if (rimAccentRef.current) {
      rimAccentRef.current.position.set(charPos.x + 2.8, 2.4, charPos.z - 1.2);
      targetColor.set(ease > 0.5 ? b.accent : a.accent);
      rimAccentRef.current.color.lerp(targetColor, damp);
    }
  });

  return (
    <>
      <ambientLight intensity={0.55} color="#dbeafe" />
      <directionalLight position={[4, 10, 6]} intensity={0.95} color="#f8fafc" />
      {/* Character-tracking warm studio key light */}
      <pointLight
        ref={keyLightRef}
        position={[0, 2.55, 2.2]}
        intensity={16}
        distance={14}
        color="#fff1e6"
      />
      {/* Left cyan rim light */}
      <pointLight
        ref={rimCyanRef}
        position={[-2.4, 2.2, -0.8]}
        intensity={20}
        distance={18}
        color="#22d3ee"
      />
      {/* Right station-reactive accent rim light */}
      <pointLight
        ref={rimAccentRef}
        position={[2.8, 2.4, -1.2]}
        intensity={22}
        distance={20}
        color="#8b5cf6"
      />
    </>
  );
}

export function StudioScene3D({
  scrollProgressRef,
  activeBookIndex,
  bookFlipTrigger,
  activeAlbumIndex,
  activeGarmentType,
  activeGarmentColorIndex,
  activeSystemId,
}: StudioScene3DProps) {
  return (
    <WebGLErrorBoundary>
      <div className="fixed inset-0 z-0 pointer-events-none">
        <Canvas
          dpr={[1, 1.75]}
          camera={{ position: CAMERA_KEYFRAMES[0].pos, fov: 42, near: 0.1, far: 110 }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            alpha: false,
          }}
        >
          <color attach="background" args={['#05070e']} />
          <fog attach="fog" args={['#05070e', 11, 32]} />

          <CameraAndLightingRig scrollProgressRef={scrollProgressRef} />

          {/* TRUE Articulated 3D Character Walking Along the Corridor */}
          <Character3D scrollProgressRef={scrollProgressRef} />

          {/* All 5 Interactive 3D Showcase Stations + Illuminated Dark Catwalk */}
          <ShowcaseStations3D
            activeBookIndex={activeBookIndex}
            bookFlipTrigger={bookFlipTrigger}
            activeAlbumIndex={activeAlbumIndex}
            activeGarmentType={activeGarmentType}
            activeGarmentColorIndex={activeGarmentColorIndex}
            activeSystemId={activeSystemId}
          />

          {/* Ambient Floating Dark-Studio Particles Along Entire Corridor */}
          <Sparkles
            count={220}
            scale={[16, 7, 76]}
            position={[0, 2.6, -32]}
            size={2.0}
            speed={0.28}
            opacity={0.42}
            color="#38bdf8"
          />
          <Sparkles
            count={120}
            scale={[14, 6, 74]}
            position={[0, 2.2, -32]}
            size={1.6}
            speed={0.22}
            opacity={0.34}
            color="#a855f7"
          />
        </Canvas>

        {/* Subtle side-edge dark vignette keeping 3D center razor clear */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 80% 78% at 50% 48%, rgba(5,7,14,0) 45%, rgba(5,7,14,0.62) 100%)',
          }}
        />
      </div>
    </WebGLErrorBoundary>
  );
}
