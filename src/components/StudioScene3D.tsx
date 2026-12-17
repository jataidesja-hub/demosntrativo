import React, { Component, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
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
}

const CAMERA_KEYFRAMES: CameraKeyframe[] = [
  // 0.00: Cinematic tight close-up on the photorealistic character's face (framed right-of-center)
  { p: 0.0, pos: [0.18, 1.56, 1.48], lookAt: [0.46, 1.52, 0.0] },
  // 0.065: Smooth pull-back revealing full body standing on the dark architectural gallery floor
  { p: 0.065, pos: [0.22, 1.62, 3.85], lookAt: [0.38, 1.05, -0.6] },
  // 0.167: Biblioteca 3D (Bookshelf & Hover Preview on Right, Card on Left)
  { p: 0.167, pos: [-1.42, 1.78, -6.95], lookAt: [0.95, 1.32, -11.0] },
  // 0.333: Estúdio Musical 3D (Turntable + Discs on Left, Player on Right)
  { p: 0.333, pos: [1.75, 1.82, -17.95], lookAt: [-0.88, 1.38, -22.0] },
  // 0.500: Showroom Moda 3D (Clothing Plinth & Rack on Right, Card on Left)
  { p: 0.5, pos: [-1.52, 1.78, -28.95], lookAt: [0.98, 1.38, -33.0] },
  // 0.667: Sistemas 3D (Architectural Executive Desk on Left, Card on Right)
  { p: 0.667, pos: [1.78, 1.92, -39.95], lookAt: [-0.85, 1.4, -44.0] },
  // 0.833: Cinema 4K IPTV (Home Theater Wall on Right, Plans below/left)
  { p: 0.833, pos: [-1.58, 1.88, -50.65], lookAt: [0.92, 1.55, -55.0] },
  // 1.000: Finale circular stone plinth facing camera
  { p: 1.0, pos: [-0.85, 1.66, -60.1], lookAt: [0.35, 1.15, -64.0] },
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
      return <div className="fixed inset-0 -z-10 bg-[#0b0c0f]" />;
    }
    return this.props.children;
  }
}

/** Smooth scroll-driven camera + neutral-warm architectural gallery lighting (ZERO NEON!) */
function CameraAndLightingRig({
  scrollProgressRef,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
}) {
  const { camera } = useThree();
  const currentPos = useRef(new THREE.Vector3(...CAMERA_KEYFRAMES[0].pos));
  const currentLook = useRef(new THREE.Vector3(...CAMERA_KEYFRAMES[0].lookAt));

  const overheadWarmRef = useRef<THREE.PointLight>(null);
  const fillLightRef = useRef<THREE.PointLight>(null);
  const rimWarmRef = useRef<THREE.PointLight>(null);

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

    const parallaxScale = p < 0.04 ? 0.1 : 0.24;
    const tx = THREE.MathUtils.lerp(a.pos[0], b.pos[0], ease) + state.pointer.x * parallaxScale;
    const ty = THREE.MathUtils.lerp(a.pos[1], b.pos[1], ease) + state.pointer.y * (parallaxScale * 0.45);
    const tz = THREE.MathUtils.lerp(a.pos[2], b.pos[2], ease);

    const lx = THREE.MathUtils.lerp(a.lookAt[0], b.lookAt[0], ease);
    const ly = THREE.MathUtils.lerp(a.lookAt[1], b.lookAt[1], ease);
    const lz = THREE.MathUtils.lerp(a.lookAt[2], b.lookAt[2], ease);

    const damp = Math.min(1, dt * 4.8);
    currentPos.current.lerp(new THREE.Vector3(tx, ty, tz), damp);
    currentLook.current.lerp(new THREE.Vector3(lx, ly, lz), damp);

    camera.position.copy(currentPos.current);
    camera.lookAt(currentLook.current);

    const charPos = getCharacterPathState(p);
    if (overheadWarmRef.current) {
      overheadWarmRef.current.position.set(charPos.x, 3.6, charPos.z + 1.8);
    }
    if (fillLightRef.current) {
      fillLightRef.current.position.set(charPos.x - 2.6, 2.4, charPos.z + 0.6);
    }
    if (rimWarmRef.current) {
      rimWarmRef.current.position.set(charPos.x + 2.8, 2.8, charPos.z - 1.2);
    }
  });

  return (
    <>
      <ambientLight intensity={0.48} color="#f4f4f5" />
      <directionalLight
        position={[4, 12, 6]}
        intensity={1.15}
        color="#fff8ef"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      {/* Warm 3200K Museum Overhead Key Light */}
      <pointLight
        ref={overheadWarmRef}
        position={[0.4, 3.6, 1.8]}
        intensity={22}
        distance={16}
        decay={1.8}
        color="#fff1df"
      />
      {/* Soft Neutral Architectural Fill */}
      <pointLight
        ref={fillLightRef}
        position={[-2.4, 2.4, 0.6]}
        intensity={10}
        distance={16}
        decay={1.8}
        color="#e4e4e7"
      />
      {/* Subtle Warm Back/Side Architectural Rim */}
      <pointLight
        ref={rimWarmRef}
        position={[2.8, 2.8, -1.2]}
        intensity={14}
        distance={18}
        decay={1.8}
        color="#ffe8cc"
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
      <div className="fixed inset-0 z-0 pointer-events-auto">
        <Canvas
          shadows
          dpr={[1, 1.75]}
          camera={{ position: CAMERA_KEYFRAMES[0].pos, fov: 40, near: 0.1, far: 115 }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.05,
          }}
        >
          <color attach="background" args={['#0b0c0f']} />
          <fog attach="fog" args={['#0b0c0f', 12, 34]} />

          {/* Pure Neutral Architectural Studio Softbox Environment (ZERO neon, ZERO pixelated floor rings!) */}
          <Environment resolution={256}>
            <Lightformer
              form="rect"
              intensity={1.6}
              color="#fff8ee"
              scale={[12, 5, 1]}
              position={[0, 7, 2]}
              rotation={[Math.PI / 2, 0, 0]}
            />
            <Lightformer
              form="rect"
              intensity={1.1}
              color="#f4f4f5"
              scale={[8, 6, 1]}
              position={[-9, 3.5, -8]}
              rotation={[0, Math.PI / 2, 0]}
            />
            <Lightformer
              form="rect"
              intensity={1.2}
              color="#fef3c7"
              scale={[8, 6, 1]}
              position={[9, 3.5, -8]}
              rotation={[0, -Math.PI / 2, 0]}
            />
          </Environment>

          <CameraAndLightingRig scrollProgressRef={scrollProgressRef} />

          {/* Photorealistic Walking Character */}
          <Character3D scrollProgressRef={scrollProgressRef} />

          {/* Realistic Dark Architectural Gallery & Interactive 3D Stations */}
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
        </Canvas>

        {/* Subtle Photographic Lens Vignette */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 84% 82% at 50% 48%, rgba(11,12,15,0) 52%, rgba(8,9,11,0.62) 100%)',
          }}
        />
      </div>
    </WebGLErrorBoundary>
  );
}
