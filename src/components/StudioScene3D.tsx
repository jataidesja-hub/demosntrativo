import React, { Component, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { Character3D, getCharacterPathState } from './three/Character3D';
import { Bookshelf3DStation } from './three/Bookshelf3DStation';
import { MusicStation3D } from './three/MusicStation3D';
import { FashionStation3D } from './three/FashionStation3D';
import {
  IptvCinemaArenaStation,
  SystemsCommandStation,
  WalkwayCorridor3D,
} from './three/CorridorAndSystems3D';
import type {
  AlbumItem,
  BookItem,
  GarmentItem,
  SystemStyleId,
} from '../data/showcaseData';

export interface StudioScene3DProps {
  scrollProgressRef: React.MutableRefObject<number>;
  books: BookItem[];
  hoveredBookIndex: number;
  bookFlipTrigger: number;
  onHoverBook: (index: number) => void;
  onOpenBook: (book: BookItem) => void;
  albums: AlbumItem[];
  activeAlbumIndex: number;
  isMusicPlaying: boolean;
  onSelectAlbum: (index: number) => void;
  garments: GarmentItem[];
  activeGarmentIndex: number;
  activeGarmentColorIndex: number;
  onSelectGarment: (index: number) => void;
  activeSystemId: SystemStyleId;
}

interface CameraKeyframe {
  p: number;
  pos: [number, number, number];
  lookAt: [number, number, number];
  accent: string;
}

const CAMERA_KEYFRAMES: CameraKeyframe[] = [
  // 0.00: Dramatic tight close-up on the 3D character's face
  { p: 0.0, pos: [0.22, 1.72, 1.24], lookAt: [0.35, 1.67, 0.02], accent: '#22d3ee' },
  // 0.06: Smooth pull-back revealing full 3D body before stepping forward
  { p: 0.06, pos: [0.25, 1.92, 3.65], lookAt: [0.35, 1.25, -1.2], accent: '#22d3ee' },
  // 0.167: Biblioteca 3D (Bookshelf & Hover Preview Book on Right, Controls on Left)
  { p: 0.167, pos: [-1.42, 1.96, -7.15], lookAt: [1.0, 1.44, -11.0], accent: '#f59e0b' },
  // 0.333: Estúdio Musical 3D (Turntable + Iridescent Discs on Left, Player on Right)
  { p: 0.333, pos: [1.75, 2.02, -18.05], lookAt: [-0.88, 1.48, -22.0], accent: '#ec4899' },
  // 0.500: Showroom Moda 3D (Real Image-to-3D Garment & Rack on Right, Picker on Left)
  { p: 0.5, pos: [-1.52, 1.98, -29.05], lookAt: [0.98, 1.5, -33.0], accent: '#38bdf8' },
  // 0.667: Sistemas 3D (Command Console on Left, Telemetry on Right)
  { p: 0.667, pos: [1.78, 2.15, -40.0], lookAt: [-0.85, 1.52, -44.0], accent: '#8b5cf6' },
  // 0.833: Arena IPTV 4K (Curved 4K Screen on Right, Plans below/left)
  { p: 0.833, pos: [-1.58, 2.1, -50.8], lookAt: [0.92, 1.72, -55.0], accent: '#10b981' },
  // 1.000: Finale circular stage facing camera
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

    const parallaxScale = p < 0.04 ? 0.12 : 0.28;
    const tx = THREE.MathUtils.lerp(a.pos[0], b.pos[0], ease) + state.pointer.x * parallaxScale;
    const ty = THREE.MathUtils.lerp(a.pos[1], b.pos[1], ease) + state.pointer.y * (parallaxScale * 0.5);
    const tz = THREE.MathUtils.lerp(a.pos[2], b.pos[2], ease);

    const lx = THREE.MathUtils.lerp(a.lookAt[0], b.lookAt[0], ease);
    const ly = THREE.MathUtils.lerp(a.lookAt[1], b.lookAt[1], ease);
    const lz = THREE.MathUtils.lerp(a.lookAt[2], b.lookAt[2], ease);

    const damp = Math.min(1, dt * 4.6);
    currentPos.current.lerp(new THREE.Vector3(tx, ty, tz), damp);
    currentLook.current.lerp(new THREE.Vector3(lx, ly, lz), damp);

    camera.position.copy(currentPos.current);
    camera.lookAt(currentLook.current);

    const charPos = getCharacterPathState(p);
    if (keyLightRef.current) {
      keyLightRef.current.position.set(charPos.x - 0.5, 2.75, charPos.z + 2.3);
    }
    if (rimCyanRef.current) {
      rimCyanRef.current.position.set(charPos.x - 2.6, 2.3, charPos.z - 0.8);
    }
    if (rimAccentRef.current) {
      rimAccentRef.current.position.set(charPos.x + 2.8, 2.5, charPos.z - 1.0);
      targetColor.set(ease > 0.5 ? b.accent : a.accent);
      rimAccentRef.current.color.lerp(targetColor, damp);
    }
  });

  return (
    <>
      <ambientLight intensity={0.42} color="#dbeafe" />
      <directionalLight
        position={[5, 11, 7]}
        intensity={1.15}
        color="#fff7ed"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <pointLight
        ref={keyLightRef}
        position={[0, 2.75, 2.3]}
        intensity={18}
        distance={16}
        color="#fff3e8"
      />
      <pointLight
        ref={rimCyanRef}
        position={[-2.6, 2.3, -0.8]}
        intensity={20}
        distance={18}
        color="#22d3ee"
      />
      <pointLight
        ref={rimAccentRef}
        position={[2.8, 2.5, -1.0]}
        intensity={22}
        distance={20}
        color="#8b5cf6"
      />
    </>
  );
}

export function StudioScene3D({
  scrollProgressRef,
  books,
  hoveredBookIndex,
  bookFlipTrigger,
  onHoverBook,
  onOpenBook,
  albums,
  activeAlbumIndex,
  isMusicPlaying,
  onSelectAlbum,
  garments,
  activeGarmentIndex,
  activeGarmentColorIndex,
  onSelectGarment,
  activeSystemId,
}: StudioScene3DProps) {
  return (
    <WebGLErrorBoundary>
      {/* pointer-events-auto allows direct 3D hover on Books and direct 3D click on Discs & Clothes! */}
      <div className="fixed inset-0 z-0 pointer-events-auto">
        <Canvas
          shadows
          dpr={[1, 1.75]}
          camera={{ position: CAMERA_KEYFRAMES[0].pos, fov: 42, near: 0.1, far: 115 }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.12,
          }}
        >
          <color attach="background" args={['#05070e']} />
          <fog attach="fog" args={['#05070e', 11, 34]} />

          {/* Procedural Dark-Studio Softbox HDRI Environment (zero external network fetches!) */}
          <Environment resolution={256}>
            <Lightformer
              form="rect"
              intensity={2.4}
              color="#e0f2fe"
              scale={[10, 4, 1]}
              position={[0, 6, 4]}
              rotation={[Math.PI / 2, 0, 0]}
            />
            <Lightformer
              form="rect"
              intensity={2.8}
              color="#22d3ee"
              scale={[6, 8, 1]}
              position={[-8, 3, -6]}
              rotation={[0, Math.PI / 2, 0]}
            />
            <Lightformer
              form="rect"
              intensity={2.6}
              color="#8b5cf6"
              scale={[6, 8, 1]}
              position={[8, 3, -6]}
              rotation={[0, -Math.PI / 2, 0]}
            />
            <Lightformer
              form="ring"
              intensity={1.8}
              color="#fde68a"
              scale={5}
              position={[0, 5, -14]}
              rotation={[Math.PI / 2, 0, 0]}
            />
          </Environment>

          <CameraAndLightingRig scrollProgressRef={scrollProgressRef} />

          {/* Articulated Realistic 3D Walking Character */}
          <Character3D scrollProgressRef={scrollProgressRef} />

          {/* Interactive 3D Corridor & Stations */}
          <WalkwayCorridor3D />

          <Bookshelf3DStation
            books={books}
            hoveredBookIndex={hoveredBookIndex}
            onHoverBook={onHoverBook}
            onOpenBook={onOpenBook}
            flipTrigger={bookFlipTrigger}
          />

          <MusicStation3D
            albums={albums}
            activeAlbumIndex={activeAlbumIndex}
            isPlaying={isMusicPlaying}
            onSelectAlbum={onSelectAlbum}
          />

          <FashionStation3D
            garments={garments}
            activeGarmentIndex={activeGarmentIndex}
            activeColorIndex={activeGarmentColorIndex}
            onSelectGarment={onSelectGarment}
          />

          <SystemsCommandStation activeSystemId={activeSystemId} />
          <IptvCinemaArenaStation />

          {/* Ambient Studio Dust Motes */}
          <Sparkles
            count={190}
            scale={[16, 7, 76]}
            position={[0, 2.6, -32]}
            size={1.8}
            speed={0.22}
            opacity={0.35}
            color="#38bdf8"
          />
          <Sparkles
            count={100}
            scale={[14, 6, 74]}
            position={[0, 2.2, -32]}
            size={1.4}
            speed={0.18}
            opacity={0.28}
            color="#a855f7"
          />
        </Canvas>

        {/* Subtle radial edge vignette */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 82% 80% at 50% 48%, rgba(5,7,14,0) 48%, rgba(5,7,14,0.58) 100%)',
          }}
        />
      </div>
    </WebGLErrorBoundary>
  );
}
