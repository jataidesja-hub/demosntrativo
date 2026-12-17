import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { AlbumItem } from '../../data/showcaseData';

export interface MusicStation3DProps {
  albums: AlbumItem[];
  activeAlbumIndex: number;
  isPlaying: boolean;
  onSelectAlbum: (index: number) => void;
}

/** Realistic smoked walnut + micro-groove vinyl textures */
function useStudioMusicTextures() {
  return useMemo(() => {
    const vCanvas = document.createElement('canvas');
    vCanvas.width = 512;
    vCanvas.height = 512;
    const vCtx = vCanvas.getContext('2d')!;
    vCtx.fillStyle = '#0e0f12';
    vCtx.fillRect(0, 0, 512, 512);
    for (let r = 82; r < 248; r += 2) {
      const shade = r % 6 === 0 ? 44 : 20;
      vCtx.strokeStyle = `rgb(${shade},${shade},${shade + 2})`;
      vCtx.lineWidth = 1;
      vCtx.beginPath();
      vCtx.arc(256, 256, r, 0, Math.PI * 2);
      vCtx.stroke();
    }
    const groovesTex = new THREE.CanvasTexture(vCanvas);
    groovesTex.anisotropy = 8;

    const wCanvas = document.createElement('canvas');
    wCanvas.width = 512;
    wCanvas.height = 512;
    const wCtx = wCanvas.getContext('2d')!;
    wCtx.fillStyle = '#201813';
    wCtx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 2) {
      const wave = Math.sin(y * 0.042) * 9 + Math.cos(y * 0.015) * 5;
      const lum = Math.floor(30 + (wave + 14) * 0.65);
      wCtx.fillStyle = `rgb(${lum + 10}, ${lum + 2}, ${Math.max(8, lum - 5)})`;
      wCtx.fillRect(0, y, 512, 2);
    }
    const walnutTex = new THREE.CanvasTexture(wCanvas);
    walnutTex.colorSpace = THREE.SRGBColorSpace;

    return { groovesTex, walnutTex };
  }, []);
}

/** Editorial minimal cover art fallback (no neon) */
function createAlbumCoverFallback(album: AlbumItem): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#18181b');
  grad.addColorStop(0.6, '#27272a');
  grad.addColorStop(1, '#09090b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle fine paper grain
  for (let i = 0; i < 2000; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.06)';
    ctx.fillRect((i * 113) % 512, (i * 211) % 512, 2, 2);
  }

  // Minimalist vinyl circle art
  ctx.strokeStyle = 'rgba(214, 178, 124, 0.72)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(256, 215, 108, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = album.color;
  ctx.globalAlpha = 0.72;
  ctx.beginPath();
  ctx.arc(256, 215, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.fillStyle = '#fafafa';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'center';
  const shortTitle = album.title.length > 18 ? `${album.title.slice(0, 16)}…` : album.title;
  ctx.fillText(shortTitle.toUpperCase(), 256, 392);

  ctx.fillStyle = '#a1a1aa';
  ctx.font = '500 16px Inter, sans-serif';
  ctx.fillText(album.genre.toUpperCase(), 256, 430);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function AlbumDisc3DCard({
  album,
  idx,
  total,
  isSelected,
  isPlaying,
  onSelect,
}: {
  album: AlbumItem;
  idx: number;
  total: number;
  isSelected: boolean;
  isPlaying: boolean;
  onSelect: () => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const discRef = useRef<THREE.Mesh>(null);
  const [loadedCover, setLoadedCover] = useState<THREE.Texture | null>(null);
  const fallbackCover = useMemo(() => createAlbumCoverFallback(album), [album]);

  useEffect(() => {
    let cancelled = false;
    setLoadedCover(null);
    if (!album.coverUrl) return;
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin('anonymous');
    loader.load(
      album.coverUrl,
      (tex) => {
        if (cancelled) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 8;
        setLoadedCover(tex);
      },
      undefined,
      () => {}
    );
    return () => {
      cancelled = true;
    };
  }, [album.coverUrl]);

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    const t = state.clock.getElapsedTime();

    if (groupRef.current) {
      const centerOffset = idx - (total - 1) / 2;
      const angle = centerOffset * Math.min(0.46, 1.7 / Math.max(total, 1));
      const radius = isSelected ? 1.05 : 1.54;
      const targetX = Math.sin(angle) * radius;
      const targetZ = -Math.cos(angle) * radius + 0.62 + (isSelected ? 0.44 : 0);
      const targetY = isSelected ? 2.12 + Math.sin(t * 1.6) * 0.03 : 1.96;
      const targetScale = isSelected ? 1.15 : 0.88;

      groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, targetX, dt * 6);
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetY, dt * 6);
      groupRef.current.position.z = THREE.MathUtils.lerp(groupRef.current.position.z, targetZ, dt * 6);
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, -angle * 0.7, dt * 6);
      groupRef.current.scale.setScalar(THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, dt * 6));
    }

    if (discRef.current) {
      discRef.current.rotation.y += dt * (isSelected && isPlaying ? 2.5 : 0.35);
    }
  });

  const coverMap = loadedCover || fallbackCover;

  return (
    <group
      ref={groupRef}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      {/* Realistic Matte Cardboard Record Sleeve */}
      <mesh castShadow>
        <boxGeometry args={[0.7, 0.7, 0.032]} />
        <meshStandardMaterial color="#141417" roughness={0.65} metalness={0.08} />
      </mesh>
      <mesh position={[0, 0, 0.018]}>
        <planeGeometry args={[0.68, 0.68]} />
        <meshStandardMaterial map={coverMap} roughness={0.48} metalness={0.05} />
      </mesh>

      {/* Realistic Silver Optical CD / Disc Peeking Out */}
      <mesh
        ref={discRef}
        position={[isSelected ? 0.33 : 0.22, 0, -0.008]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <cylinderGeometry args={[0.31, 0.31, 0.01, 48]} />
        <meshPhysicalMaterial
          color="#d4d4d8"
          metalness={0.92}
          roughness={0.14}
          iridescence={0.65}
          iridescenceIOR={1.55}
          clearcoat={0.85}
        />
      </mesh>
      <mesh position={[isSelected ? 0.33 : 0.22, 0, 0.001]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 0.012, 32]} />
        <meshStandardMaterial color="#27272a" roughness={0.5} />
      </mesh>
    </group>
  );
}

export function MusicStation3D({
  albums,
  activeAlbumIndex,
  isPlaying,
  onSelectAlbum,
}: MusicStation3DProps) {
  const safeIdx = Math.min(Math.max(0, activeAlbumIndex), Math.max(0, albums.length - 1));
  const activeAlbum = albums[safeIdx] ?? albums[0];

  const vinylRef = useRef<THREE.Group>(null);
  const tonearmRef = useRef<THREE.Group>(null);
  const vuRefs = useRef<Array<THREE.Mesh | null>>([]);
  const { groovesTex, walnutTex } = useStudioMusicTextures();

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    const t = state.clock.getElapsedTime();

    if (vinylRef.current) {
      const spinSpeed = isPlaying ? activeAlbum.bpm / 48 : 0.32;
      vinylRef.current.rotation.y -= dt * spinSpeed;
    }

    if (tonearmRef.current) {
      const targetRotY = isPlaying ? 0.46 : 0.14;
      tonearmRef.current.rotation.y = THREE.MathUtils.lerp(
        tonearmRef.current.rotation.y,
        targetRotY,
        dt * 4.5
      );
    }

    // Subtle warm-amber hi-fi analog VU meter bars
    vuRefs.current.forEach((bar, i) => {
      if (!bar) return;
      const beat = isPlaying
        ? Math.sin(t * (activeAlbum.bpm / 14) + i * 0.65) * 0.5 + 0.5
        : 0.12;
      const wave = Math.cos(t * 2.8 + i * 1.1) * 0.35 + 0.65;
      const targetScaleY = isPlaying ? 0.18 + beat * wave * 0.95 : 0.16;
      bar.scale.y = THREE.MathUtils.lerp(bar.scale.y, targetScaleY, dt * 12);
      bar.position.y = 0.98 + (bar.scale.y * 0.35) / 2;
    });
  });

  return (
    <group position={[-2.22, 0, -22.0]} rotation={[0, 0.54, 0]}>
      {/* Smoked Walnut Audiophile Credenza Cabinet */}
      <mesh position={[0, 0.45, 0.16]} castShadow receiveShadow>
        <boxGeometry args={[2.3, 0.9, 1.48]} />
        <meshStandardMaterial map={walnutTex} roughness={0.56} metalness={0.08} />
      </mesh>
      {/* Brushed Dark-Steel Top Plate */}
      <mesh position={[0, 0.91, 0.16]}>
        <boxGeometry args={[2.32, 0.024, 1.5]} />
        <meshStandardMaterial color="#18181b" metalness={0.72} roughness={0.32} />
      </mesh>

      {/* ==================== REALISTIC AUDIOPHILE TURNTABLE ==================== */}
      <group position={[0, 0.96, 0.24]}>
        <mesh castShadow>
          <boxGeometry args={[1.76, 0.095, 1.28]} />
          <meshStandardMaterial color="#141418" metalness={0.62} roughness={0.34} />
        </mesh>

        {/* Machined Aluminum Platter */}
        <mesh position={[-0.15, 0.058, 0]}>
          <cylinderGeometry args={[0.565, 0.575, 0.032, 56]} />
          <meshStandardMaterial color="#a1a1aa" metalness={0.92} roughness={0.22} />
        </mesh>

        {/* Spinning Realistic Micro-Groove Black Vinyl */}
        <group ref={vinylRef} position={[-0.15, 0.082, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.54, 0.54, 0.016, 56]} />
            <meshPhysicalMaterial
              color="#09090b"
              map={groovesTex}
              bumpMap={groovesTex}
              bumpScale={0.009}
              roughness={0.2}
              metalness={0.32}
              clearcoat={0.85}
              clearcoatRoughness={0.18}
            />
          </mesh>
          {/* Matte Paper Center Label */}
          <mesh position={[0, 0.01, 0]}>
            <cylinderGeometry args={[0.17, 0.17, 0.005, 36]} />
            <meshStandardMaterial color="#c9a875" roughness={0.72} />
          </mesh>
          <mesh position={[0.09, 0.014, 0]}>
            <boxGeometry args={[0.11, 0.002, 0.018]} />
            <meshStandardMaterial color="#18181b" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.035, 0]}>
            <cylinderGeometry args={[0.015, 0.015, 0.06, 16]} />
            <meshStandardMaterial color="#e4e4e7" metalness={0.95} roughness={0.12} />
          </mesh>
        </group>

        {/* Brushed Steel Tonearm */}
        <group ref={tonearmRef} position={[0.6, 0.1, -0.36]} rotation={[0, 0.44, 0]}>
          <mesh>
            <cylinderGeometry args={[0.072, 0.082, 0.082, 24]} />
            <meshStandardMaterial color="#a1a1aa" metalness={0.9} roughness={0.22} />
          </mesh>
          <mesh position={[0.08, 0.03, -0.08]} rotation={[0, -0.78, Math.PI / 2]}>
            <cylinderGeometry args={[0.036, 0.036, 0.072, 18]} />
            <meshStandardMaterial color="#52525b" metalness={0.9} roughness={0.25} />
          </mesh>
          <mesh position={[-0.27, 0.03, 0.25]} rotation={[0, -0.78, Math.PI / 2]}>
            <cylinderGeometry args={[0.011, 0.011, 0.76, 14]} />
            <meshStandardMaterial color="#d4d4d8" metalness={0.94} roughness={0.18} />
          </mesh>
          <mesh position={[-0.53, 0.016, 0.49]}>
            <boxGeometry args={[0.054, 0.03, 0.092]} />
            <meshStandardMaterial color="#27272a" metalness={0.7} roughness={0.3} />
          </mesh>
        </group>
      </group>

      {/* Subtle Warm-Amber Hi-Fi Analog VU Meter (NO neon!) */}
      <group position={[0, 0, -0.54]}>
        {Array.from({ length: 10 }).map((_, i) => (
          <mesh
            key={i}
            position={[-0.72 + i * 0.16, 1.06, 0]}
            ref={(el) => {
              vuRefs.current[i] = el;
            }}
          >
            <boxGeometry args={[0.075, 0.35, 0.045]} />
            <meshStandardMaterial
              color="#d4b07a"
              emissive="#c49552"
              emissiveIntensity={isPlaying ? 0.42 : 0.08}
              roughness={0.35}
            />
          </mesh>
        ))}
      </group>

      {/* Interactive 3D Vinyl/CD Album Sleeves */}
      {albums.slice(0, 6).map((album, idx) => (
        <AlbumDisc3DCard
          key={album.id}
          album={album}
          idx={idx}
          total={Math.min(albums.length, 6)}
          isSelected={idx === safeIdx}
          isPlaying={isPlaying}
          onSelect={() => onSelectAlbum(idx)}
        />
      ))}
    </group>
  );
}
