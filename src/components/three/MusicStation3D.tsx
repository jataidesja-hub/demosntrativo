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

/** Generates photorealistic micro-groove radial bump texture for the 3D vinyl record */
function useVinylGroovesTexture(): THREE.CanvasTexture {
  return useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#11131a';
    ctx.fillRect(0, 0, 512, 512);

    const cx = 256;
    const cy = 256;
    for (let r = 82; r < 248; r += 2) {
      const shade = r % 6 === 0 ? 58 : 26;
      ctx.strokeStyle = `rgb(${shade},${shade},${shade + 6})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Subtle anisotropic specular sheen streaks
    const sheen = ctx.createConicGradient(0, cx, cy);
    sheen.addColorStop(0, 'rgba(255,255,255,0.14)');
    sheen.addColorStop(0.25, 'rgba(0,0,0,0)');
    sheen.addColorStop(0.5, 'rgba(255,255,255,0.12)');
    sheen.addColorStop(0.75, 'rgba(0,0,0,0)');
    sheen.addColorStop(1, 'rgba(255,255,255,0.14)');
    ctx.fillStyle = sheen;
    ctx.beginPath();
    ctx.arc(cx, cy, 248, 0, Math.PI * 2);
    ctx.fill();

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 8;
    return tex;
  }, []);
}

/** Procedural realistic sleeve art fallback for each album */
function createAlbumCoverFallback(album: AlbumItem): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#090d19');
  grad.addColorStop(0.55, album.color);
  grad.addColorStop(1, '#05070e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Studio geometric rings
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(256, 225, 118, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = album.secondaryColor;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(256, 225, 84, 0, Math.PI * 1.4);
  ctx.stroke();

  // Album Title
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px Inter, sans-serif';
  ctx.textAlign = 'center';
  const shortTitle = album.title.length > 18 ? `${album.title.slice(0, 16)}…` : album.title;
  ctx.fillText(shortTitle.toUpperCase(), 256, 405);

  ctx.fillStyle = 'rgba(226,232,240,0.8)';
  ctx.font = '600 18px monospace';
  ctx.fillText(album.genre.toUpperCase(), 256, 444);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Interactive 3D Album Disc + Sleeve Card in the floating curved rack */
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
      const radius = isSelected ? 1.05 : 1.56;
      const targetX = Math.sin(angle) * radius;
      const targetZ = -Math.cos(angle) * radius + 0.62 + (isSelected ? 0.45 : 0);
      const targetY = isSelected ? 2.18 + Math.sin(t * 2.1) * 0.05 : 1.98;
      const targetScale = isSelected ? 1.18 : 0.88;

      groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, targetX, dt * 6);
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetY, dt * 6);
      groupRef.current.position.z = THREE.MathUtils.lerp(groupRef.current.position.z, targetZ, dt * 6);
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, -angle * 0.72, dt * 6);
      groupRef.current.scale.setScalar(THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, dt * 6));
    }

    // Spin the iridescent CD/vinyl peeking out of the sleeve!
    if (discRef.current) {
      discRef.current.rotation.y += dt * (isSelected && isPlaying ? 2.8 : 0.45);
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
      {/* Realistic Glossy Album Jacket Sleeve */}
      <mesh castShadow>
        <boxGeometry args={[0.7, 0.7, 0.036]} />
        <meshPhysicalMaterial
          color="#0a0e1a"
          roughness={0.28}
          clearcoat={0.55}
          clearcoatRoughness={0.18}
        />
      </mesh>
      {/* Printed Album Cover Front */}
      <mesh position={[0, 0, 0.02]}>
        <planeGeometry args={[0.68, 0.68]} />
        <meshPhysicalMaterial
          map={coverMap}
          roughness={0.25}
          clearcoat={0.45}
        />
      </mesh>

      {/* Photorealistic Iridescent 3D CD / Disc Peeking Out Right Side */}
      <mesh
        ref={discRef}
        position={[isSelected ? 0.34 : 0.24, 0, -0.008]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <cylinderGeometry args={[0.31, 0.31, 0.012, 48]} />
        <meshPhysicalMaterial
          color="#cbd5e1"
          metalness={0.94}
          roughness={0.1}
          iridescence={1.0}
          iridescenceIOR={1.85}
          iridescenceThicknessRange={[140, 620]}
          clearcoat={1.0}
        />
      </mesh>
      {/* Center Disc Label */}
      <mesh position={[isSelected ? 0.34 : 0.24, 0, 0.001]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.105, 0.105, 0.014, 32]} />
        <meshStandardMaterial
          color={album.color}
          emissive={album.color}
          emissiveIntensity={isSelected ? 0.55 : 0.18}
        />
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
  const eqRefs = useRef<Array<THREE.Mesh | null>>([]);
  const groovesTex = useVinylGroovesTexture();

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    const t = state.clock.getElapsedTime();

    // Realistic turntable rotation (spins briskly when playing, slows gracefully when paused)
    if (vinylRef.current) {
      const spinSpeed = isPlaying ? activeAlbum.bpm / 48 : 0.45;
      vinylRef.current.rotation.y -= dt * spinSpeed;
    }

    // Tonearm drops onto vinyl when playing and lifts slightly outward when paused
    if (tonearmRef.current) {
      const targetRotY = isPlaying ? 0.46 : 0.14;
      tonearmRef.current.rotation.y = THREE.MathUtils.lerp(
        tonearmRef.current.rotation.y,
        targetRotY,
        dt * 4.5
      );
    }

    // Live 3D Audio Equalizer Bars
    eqRefs.current.forEach((bar, i) => {
      if (!bar) return;
      const beat = isPlaying
        ? Math.sin(t * (activeAlbum.bpm / 13) + i * 0.65) * 0.5 + 0.5
        : Math.sin(t * 1.4 + i * 0.5) * 0.15 + 0.18;
      const wave = Math.cos(t * 3.1 + i * 1.05) * 0.35 + 0.65;
      const targetScaleY = isPlaying ? 0.25 + beat * wave * 1.85 : 0.22 + beat * 0.45;
      bar.scale.y = THREE.MathUtils.lerp(bar.scale.y, targetScaleY, dt * 13);
      bar.position.y = 0.96 + (bar.scale.y * 0.52) / 2;
    });
  });

  return (
    <group position={[-2.18, 0, -22.0]} rotation={[0, 0.55, 0]}>
      {/* Dark Brushed-Aluminum Audiophile Console Table */}
      <mesh position={[0, 0.45, 0.16]} castShadow receiveShadow>
        <boxGeometry args={[2.25, 0.9, 1.5]} />
        <meshPhysicalMaterial
          color="#0a0e19"
          roughness={0.3}
          metalness={0.78}
          clearcoat={0.35}
        />
      </mesh>
      <mesh position={[0, 0.91, 0.16]}>
        <boxGeometry args={[2.29, 0.025, 1.54]} />
        <meshBasicMaterial color={activeAlbum.color} />
      </mesh>

      {/* ==================== PHOTOREALISTIC 3D AUDIOPHILE TURNTABLE ==================== */}
      <group position={[0, 0.96, 0.24]}>
        {/* Heavy Machined Plinth */}
        <mesh castShadow>
          <boxGeometry args={[1.76, 0.095, 1.28]} />
          <meshPhysicalMaterial
            color="#111623"
            metalness={0.85}
            roughness={0.22}
            clearcoat={0.6}
          />
        </mesh>

        {/* Brushed Aluminum Platter Rim */}
        <mesh position={[-0.15, 0.058, 0]}>
          <cylinderGeometry args={[0.565, 0.575, 0.032, 56]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.95} roughness={0.18} />
        </mesh>

        {/* Spinning Photorealistic 3D Micro-Groove Vinyl Record */}
        <group ref={vinylRef} position={[-0.15, 0.082, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.54, 0.54, 0.018, 56]} />
            <meshPhysicalMaterial
              color="#07090f"
              map={groovesTex}
              bumpMap={groovesTex}
              bumpScale={0.008}
              roughness={0.16}
              metalness={0.45}
              clearcoat={1.0}
              clearcoatRoughness={0.12}
            />
          </mesh>
          {/* Center Colored Vinyl Label */}
          <mesh position={[0, 0.011, 0]}>
            <cylinderGeometry args={[0.175, 0.175, 0.006, 36]} />
            <meshStandardMaterial
              color={activeAlbum.color}
              emissive={activeAlbum.color}
              emissiveIntensity={0.45}
              roughness={0.35}
            />
          </mesh>
          <mesh position={[0.095, 0.016, 0]}>
            <boxGeometry args={[0.12, 0.003, 0.02]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          {/* Machined Chrome Spindle */}
          <mesh position={[0, 0.035, 0]}>
            <cylinderGeometry args={[0.016, 0.016, 0.06, 16]} />
            <meshStandardMaterial color="#f1f5f9" metalness={0.98} roughness={0.08} />
          </mesh>
        </group>

        {/* Articulated Metallic Tonearm with Counterweight & Glowing Stylus */}
        <group ref={tonearmRef} position={[0.6, 0.1, -0.36]} rotation={[0, 0.44, 0]}>
          <mesh>
            <cylinderGeometry args={[0.075, 0.085, 0.085, 24]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.92} roughness={0.16} />
          </mesh>
          {/* Counterweight */}
          <mesh position={[0.08, 0.03, -0.08]} rotation={[0, -0.78, Math.PI / 2]}>
            <cylinderGeometry args={[0.038, 0.038, 0.075, 18]} />
            <meshStandardMaterial color="#64748b" metalness={0.95} roughness={0.2} />
          </mesh>
          {/* S-Arm Tube */}
          <mesh position={[-0.27, 0.03, 0.25]} rotation={[0, -0.78, Math.PI / 2]}>
            <cylinderGeometry args={[0.012, 0.012, 0.76, 14]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.96} roughness={0.14} />
          </mesh>
          {/* Headshell Cartridge */}
          <mesh position={[-0.53, 0.016, 0.49]}>
            <boxGeometry args={[0.056, 0.032, 0.095]} />
            <meshStandardMaterial
              color={activeAlbum.color}
              emissive={activeAlbum.color}
              emissiveIntensity={isPlaying ? 1.1 : 0.35}
            />
          </mesh>
        </group>
      </group>

      {/* Live 3D Equalizer Bars */}
      <group position={[0, 0, -0.58]}>
        {Array.from({ length: 12 }).map((_, i) => (
          <mesh
            key={i}
            position={[-0.99 + i * 0.18, 1.2, 0]}
            ref={(el) => {
              eqRefs.current[i] = el;
            }}
          >
            <boxGeometry args={[0.095, 0.52, 0.075]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? activeAlbum.color : activeAlbum.secondaryColor}
              emissive={i % 2 === 0 ? activeAlbum.color : activeAlbum.secondaryColor}
              emissiveIntensity={isPlaying ? 0.9 : 0.35}
            />
          </mesh>
        ))}
      </group>

      {/* Curved Interactive 3D Disc & Sleeve Album Carousel */}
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
