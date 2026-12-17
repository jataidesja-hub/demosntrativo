import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Line } from '@react-three/drei';
import * as THREE from 'three';
import {
  BOOK_EDITIONS,
  GARMENT_COLORS,
  MUSIC_ALBUMS,
  SYSTEM_STYLES,
  type GarmentType,
  type SystemStyleId,
} from '../../data/showcaseData';

export interface ShowcaseStations3DProps {
  activeBookIndex: number;
  bookFlipTrigger: number;
  activeAlbumIndex: number;
  activeGarmentType: GarmentType;
  activeGarmentColorIndex: number;
  activeSystemId: SystemStyleId;
}

/* ==================== 1. ESTANTE & LIVRO 3D PAGINANDO (z = -11) ==================== */
function BookshelfAndFlippingBookStation({
  activeBookIndex,
  bookFlipTrigger,
}: {
  activeBookIndex: number;
  bookFlipTrigger: number;
}) {
  const book = BOOK_EDITIONS[activeBookIndex] ?? BOOK_EDITIONS[0];
  const pageRefs = useRef<Array<THREE.Group | null>>([]);
  const boostRef = useRef(0);
  const lastTriggerRef = useRef(bookFlipTrigger);

  if (bookFlipTrigger !== lastTriggerRef.current) {
    lastTriggerRef.current = bookFlipTrigger;
    boostRef.current = 3.2;
  }

  // Deterministic colorful 3D library books distributed across 4 glowing shelves
  const shelfBooks = useMemo(() => {
    const palette = [
      '#1e3a8a',
      '#7c2d12',
      '#065f46',
      '#4c1d95',
      '#831843',
      '#0f766e',
      '#92400e',
      '#1e293b',
      '#312e81',
    ];
    const items: Array<{
      x: number;
      y: number;
      h: number;
      w: number;
      d: number;
      color: string;
      tilt: number;
    }> = [];

    const shelfYs = [0.48, 1.08, 1.68, 2.28];
    shelfYs.forEach((sy, sIdx) => {
      let cursorX = -1.18;
      for (let i = 0; i < 11; i++) {
        const seed = sIdx * 13 + i * 7;
        const w = 0.085 + (seed % 4) * 0.025;
        const h = 0.34 + (seed % 5) * 0.04;
        const d = 0.24 + (seed % 3) * 0.03;
        const tilt = i === 10 ? -0.18 : 0;
        items.push({
          x: cursorX + w / 2,
          y: sy + h / 2 + 0.03,
          h,
          w,
          d,
          color: palette[seed % palette.length],
          tilt,
        });
        cursorX += w + 0.032;
        if (cursorX > 1.15) break;
      }
    });
    return items;
  }, []);

  const flipPhaseRef = useRef(0);

  useFrame((_, delta) => {
    const dt = Math.min(0.05, delta);
    boostRef.current = THREE.MathUtils.lerp(boostRef.current, 0, dt * 3.5);
    flipPhaseRef.current += dt * (0.58 + boostRef.current);

    pageRefs.current.forEach((pg, i) => {
      if (!pg) return;
      // 4 staggered pages flipping smoothly right-to-left continuously
      const cycle = (flipPhaseRef.current + i * 0.25) % 1;
      // Smooth S-curve flip angle from +0.06 rad (right stack) to PI - 0.06 rad (left stack)
      const ease = cycle * cycle * (3 - 2 * cycle);
      pg.rotation.z = THREE.MathUtils.lerp(0.08, Math.PI - 0.08, ease);
    });
  });

  return (
    <group position={[2.15, 0, -11.0]} rotation={[0, -0.58, 0]}>
      {/* Dark Obsidian Bookshelf Cabinet */}
      <mesh position={[0, 1.45, -0.22]} castShadow>
        <boxGeometry args={[2.75, 2.9, 0.08]} />
        <meshStandardMaterial color="#090e1c" roughness={0.5} metalness={0.4} />
      </mesh>
      {/* Side Pillars */}
      {[-1.34, 1.34].map((sx, idx) => (
        <mesh key={idx} position={[sx, 1.45, 0]}>
          <boxGeometry args={[0.08, 2.9, 0.44]} />
          <meshStandardMaterial color="#111827" roughness={0.4} metalness={0.5} />
        </mesh>
      ))}
      {/* Illuminated Horizontal Shelves */}
      {[0.45, 1.05, 1.65, 2.25, 2.86].map((sy, idx) => (
        <group key={idx} position={[0, sy, 0]}>
          <mesh>
            <boxGeometry args={[2.68, 0.055, 0.42]} />
            <meshStandardMaterial color="#151e32" roughness={0.35} metalness={0.55} />
          </mesh>
          {/* Warm Amber LED Strip Under Shelf */}
          <mesh position={[0, -0.032, 0.18]}>
            <boxGeometry args={[2.56, 0.012, 0.015]} />
            <meshBasicMaterial color={book.accentColor} />
          </mesh>
        </group>
      ))}

      {/* 3D Books Packed on Shelves */}
      {shelfBooks.map((b, idx) => (
        <group key={idx} position={[b.x, b.y, 0.02]} rotation={[0, 0, b.tilt]}>
          <mesh castShadow>
            <boxGeometry args={[b.w, b.h, b.d]} />
            <meshStandardMaterial color={b.color} roughness={0.48} metalness={0.18} />
          </mesh>
          {/* Gold Spine Accent Band */}
          <mesh position={[0, b.h * 0.25, b.d / 2 + 0.003]}>
            <boxGeometry args={[b.w * 0.82, 0.022, 0.004]} />
            <meshStandardMaterial color="#f59e0b" metalness={0.8} roughness={0.25} />
          </mesh>
        </group>
      ))}

      {/* ==================== HERO FLOATING OPEN 3D BOOK PAGINATING IN FRONT ==================== */}
      <Float speed={1.9} rotationIntensity={0.09} floatIntensity={0.14}>
        <group position={[-0.45, 1.38, 1.05]} rotation={[0.42, -0.18, 0]}>
          {/* Luminous Halo Under Open Book */}
          <mesh position={[0, -0.18, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.45, 0.58, 36]} />
            <meshBasicMaterial color={book.accentColor} transparent opacity={0.45} side={THREE.DoubleSide} />
          </mesh>

          {/* Left Hardcover & Paper Block */}
          <mesh position={[-0.36, -0.025, 0]} rotation={[0, 0, -0.06]}>
            <boxGeometry args={[0.7, 0.028, 0.92]} />
            <meshStandardMaterial color={book.coverColor} roughness={0.35} metalness={0.35} />
          </mesh>
          <mesh position={[-0.34, 0.012, 0]} rotation={[0, 0, -0.06]}>
            <boxGeometry args={[0.64, 0.045, 0.86]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.75} />
          </mesh>

          {/* Right Hardcover & Paper Block */}
          <mesh position={[0.36, -0.025, 0]} rotation={[0, 0, 0.06]}>
            <boxGeometry args={[0.7, 0.028, 0.92]} />
            <meshStandardMaterial color={book.coverColor} roughness={0.35} metalness={0.35} />
          </mesh>
          <mesh position={[0.34, 0.012, 0]} rotation={[0, 0, 0.06]}>
            <boxGeometry args={[0.64, 0.045, 0.86]} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.75} />
          </mesh>

          {/* Center Spine Hinge */}
          <mesh position={[0, -0.01, 0]}>
            <cylinderGeometry args={[0.032, 0.032, 0.92, 16]} />
            <meshStandardMaterial color={book.accentColor} metalness={0.7} roughness={0.25} />
          </mesh>

          {/* 4 Actively Flipping 3D Pages Hinged at the Spine! */}
          {[0, 1, 2, 3].map((pIdx) => (
            <group
              key={pIdx}
              position={[0, 0.045, 0]}
              ref={(el) => {
                pageRefs.current[pIdx] = el;
              }}
            >
              {/* Thin Paper Sheet */}
              <mesh position={[0.31, 0, 0]}>
                <boxGeometry args={[0.62, 0.008, 0.82]} />
                <meshStandardMaterial
                  color="#f8fafc"
                  roughness={0.62}
                  emissive={book.accentColor}
                  emissiveIntensity={0.08}
                />
              </mesh>
              {/* Stylized Printed Lines & Accent Header on Page */}
              <mesh position={[0.31, 0.006, -0.24]}>
                <boxGeometry args={[0.42, 0.003, 0.07]} />
                <meshBasicMaterial color={book.accentColor} />
              </mesh>
              {[-0.08, 0.04, 0.16, 0.28].map((lz, li) => (
                <mesh key={li} position={[0.31, 0.006, lz]}>
                  <boxGeometry args={[0.46 - (li % 2) * 0.08, 0.003, 0.024]} />
                  <meshBasicMaterial color="#475569" />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      </Float>
    </group>
  );
}

/* ==================== 2. ESTÚDIO MUSICAL: VINIL GIRANDO & ÁLBUNS 3D (z = -22) ==================== */
function MusicVinylAndAlbumsStation({
  activeAlbumIndex,
}: {
  activeAlbumIndex: number;
}) {
  const activeAlbum = MUSIC_ALBUMS[activeAlbumIndex] ?? MUSIC_ALBUMS[0];
  const vinylRef = useRef<THREE.Group>(null);
  const eqRefs = useRef<Array<THREE.Mesh | null>>([]);
  const albumRefs = useRef<Array<THREE.Group | null>>([]);

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    const t = state.clock.getElapsedTime();

    // Smoothly spin the 3D vinyl record!
    if (vinylRef.current) {
      vinylRef.current.rotation.y -= dt * (activeAlbum.bpm / 55);
    }

    // Live bouncing 3D audio equalizer bars
    eqRefs.current.forEach((bar, i) => {
      if (!bar) return;
      const beat = Math.sin(t * (activeAlbum.bpm / 14) + i * 0.65) * 0.5 + 0.5;
      const wave = Math.cos(t * 3.1 + i * 1.1) * 0.35 + 0.65;
      const targetScaleY = 0.25 + beat * wave * 1.65;
      bar.scale.y = THREE.MathUtils.lerp(bar.scale.y, targetScaleY, dt * 14);
      bar.position.y = 0.95 + (bar.scale.y * 0.55) / 2;
    });

    // Smoothly slide selected 3D album sleeve forward and glow!
    albumRefs.current.forEach((grp, idx) => {
      if (!grp) return;
      const isSelected = idx === activeAlbumIndex;
      const baseAngle = (idx - 1.5) * 0.42;
      const radius = isSelected ? 1.08 : 1.52;
      const targetX = Math.sin(baseAngle) * radius;
      const targetZ = -Math.cos(baseAngle) * radius + 0.65 + (isSelected ? 0.42 : 0);
      const targetY = isSelected ? 2.15 + Math.sin(t * 2.2) * 0.06 : 1.98;
      const targetScale = isSelected ? 1.18 : 0.88;

      grp.position.x = THREE.MathUtils.lerp(grp.position.x, targetX, dt * 6);
      grp.position.y = THREE.MathUtils.lerp(grp.position.y, targetY, dt * 6);
      grp.position.z = THREE.MathUtils.lerp(grp.position.z, targetZ, dt * 6);
      grp.rotation.y = THREE.MathUtils.lerp(grp.rotation.y, -baseAngle * 0.7, dt * 6);
      grp.scale.setScalar(THREE.MathUtils.lerp(grp.scale.x, targetScale, dt * 6));
    });
  });

  return (
    <group position={[-2.15, 0, -22.0]} rotation={[0, 0.55, 0]}>
      {/* Dark Studio Stand Table */}
      <mesh position={[0, 0.45, 0.15]} castShadow>
        <boxGeometry args={[2.1, 0.9, 1.45]} />
        <meshStandardMaterial color="#090d1a" roughness={0.35} metalness={0.65} />
      </mesh>
      {/* Glowing Accent Trim Under Table */}
      <mesh position={[0, 0.91, 0.15]}>
        <boxGeometry args={[2.14, 0.03, 1.49]} />
        <meshBasicMaterial color={activeAlbum.color} />
      </mesh>

      {/* ==================== 3D TURNTABLE & SPINNING VINYL ==================== */}
      <group position={[0, 0.96, 0.22]}>
        {/* Plinth Deck */}
        <mesh castShadow>
          <boxGeometry args={[1.65, 0.09, 1.24]} />
          <meshStandardMaterial color="#111827" roughness={0.25} metalness={0.78} />
        </mesh>

        {/* Spinning 3D Vinyl Record */}
        <group ref={vinylRef} position={[-0.14, 0.075, 0]}>
          {/* Glossy Black Vinyl Disc */}
          <mesh castShadow>
            <cylinderGeometry args={[0.52, 0.52, 0.022, 48]} />
            <meshStandardMaterial color="#06080f" roughness={0.14} metalness={0.85} />
          </mesh>
          {/* Concentric Vinyl Groove Highlights */}
          {[0.44, 0.36, 0.28].map((r, i) => (
            <mesh key={i} position={[0, 0.013, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[r, r + 0.008, 48]} />
              <meshBasicMaterial color="#334155" transparent opacity={0.55} />
            </mesh>
          ))}
          {/* Spinning Center Album Label */}
          <mesh position={[0, 0.014, 0]}>
            <cylinderGeometry args={[0.17, 0.17, 0.006, 32]} />
            <meshStandardMaterial
              color={activeAlbum.color}
              emissive={activeAlbum.color}
              emissiveIntensity={0.65}
              roughness={0.3}
            />
          </mesh>
          {/* Spin Reference Marker Line (so user clearly sees rotation!) */}
          <mesh position={[0.09, 0.019, 0]}>
            <boxGeometry args={[0.12, 0.004, 0.022]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          {/* Metallic Center Spindle */}
          <mesh position={[0, 0.035, 0]}>
            <cylinderGeometry args={[0.016, 0.016, 0.06, 16]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.1} />
          </mesh>
        </group>

        {/* Articulated Metallic Tonearm */}
        <group position={[0.56, 0.1, -0.34]} rotation={[0, 0.42, 0]}>
          <mesh>
            <cylinderGeometry args={[0.07, 0.08, 0.08, 20]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh position={[-0.28, 0.03, 0.24]} rotation={[0, -0.78, Math.PI / 2]}>
            <cylinderGeometry args={[0.012, 0.012, 0.72, 12]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.92} roughness={0.18} />
          </mesh>
          {/* Needle Headshell */}
          <mesh position={[-0.53, 0.015, 0.48]}>
            <boxGeometry args={[0.055, 0.03, 0.09]} />
            <meshStandardMaterial
              color={activeAlbum.color}
              emissive={activeAlbum.color}
              emissiveIntensity={0.8}
            />
          </mesh>
        </group>
      </group>

      {/* Live 3D Audio Equalizer Bars */}
      <group position={[0, 0, -0.58]}>
        {Array.from({ length: 12 }).map((_, i) => (
          <mesh
            key={i}
            position={[-0.99 + i * 0.18, 1.2, 0]}
            ref={(el) => {
              eqRefs.current[i] = el;
            }}
          >
            <boxGeometry args={[0.1, 0.55, 0.08]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? activeAlbum.color : activeAlbum.secondaryColor}
              emissive={i % 2 === 0 ? activeAlbum.color : activeAlbum.secondaryColor}
              emissiveIntensity={0.85}
            />
          </mesh>
        ))}
      </group>

      {/* ==================== FLOATING 3D ALBUM COVERS CAROUSEL ==================== */}
      {MUSIC_ALBUMS.map((album, idx) => (
        <group
          key={album.id}
          ref={(el) => {
            albumRefs.current[idx] = el;
          }}
        >
          {/* Album Sleeve Box */}
          <mesh castShadow>
            <boxGeometry args={[0.68, 0.68, 0.045]} />
            <meshStandardMaterial
              color="#0b1020"
              roughness={0.25}
              metalness={0.5}
              emissive={album.color}
              emissiveIntensity={idx === activeAlbumIndex ? 0.32 : 0.08}
            />
          </mesh>
          {/* Neon Art Geometry on Cover Front */}
          <mesh position={[0, 0.04, 0.028]}>
            <torusGeometry args={[0.17, 0.035, 16, 36]} />
            <meshStandardMaterial
              color={album.color}
              emissive={album.color}
              emissiveIntensity={idx === activeAlbumIndex ? 1.15 : 0.45}
            />
          </mesh>
          <mesh position={[0, -0.21, 0.028]}>
            <boxGeometry args={[0.46, 0.04, 0.008]} />
            <meshBasicMaterial color={album.secondaryColor} />
          </mesh>
          {/* Mini Vinyl Peeking Out Right Side of Selected Album */}
          {idx === activeAlbumIndex && (
            <mesh position={[0.31, 0, -0.01]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.29, 0.29, 0.016, 32]} />
              <meshStandardMaterial color="#05070e" roughness={0.15} metalness={0.88} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

/* ==================== 3. LOJA DE ROUPAS / SHOWROOM MODA 3D (z = -33) ==================== */
function FashionShowroom3DStation({
  garmentType,
  colorIndex,
}: {
  garmentType: GarmentType;
  colorIndex: number;
}) {
  const colorObj = GARMENT_COLORS[colorIndex] ?? GARMENT_COLORS[0];
  const heroGarmentRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (heroGarmentRef.current) {
      heroGarmentRef.current.rotation.y += Math.min(0.05, delta) * 0.72;
      heroGarmentRef.current.position.y = 1.48 + Math.sin(t * 1.8) * 0.06;
    }
  });

  const isLongSleeve = garmentType !== 'tshirt';
  const isHoodie = garmentType === 'hoodie';
  const isJacket = garmentType === 'jacket';

  return (
    <group position={[2.15, 0, -33.0]} rotation={[0, -0.58, 0]}>
      {/* Illuminated Rotating Fashion Pedestal */}
      <mesh position={[0, 0.18, 0.45]} castShadow>
        <cylinderGeometry args={[0.92, 1.05, 0.36, 40]} />
        <meshStandardMaterial color="#0a0f1d" roughness={0.22} metalness={0.82} />
      </mesh>
      <mesh position={[0, 0.37, 0.45]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.78, 0.88, 48]} />
        <meshBasicMaterial color={colorObj.trimHex} side={THREE.DoubleSide} />
      </mesh>

      {/* Overhead Luxury Halo Spotlight Ring */}
      <mesh position={[0, 2.75, 0.45]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.95, 0.025, 12, 48]} />
        <meshBasicMaterial color={colorObj.trimHex} />
      </mesh>

      {/* ==================== HERO 3D SCULPTED GARMENT ROTATING 360° ==================== */}
      <group ref={heroGarmentRef} position={[0, 1.48, 0.45]}>
        {/* Sculpted Torso Shell */}
        <mesh castShadow>
          <boxGeometry args={[0.76, 0.92, 0.34]} />
          <meshStandardMaterial
            color={colorObj.hex}
            roughness={isJacket ? 0.34 : 0.76}
            metalness={isJacket ? 0.25 : 0.05}
          />
        </mesh>

        {/* Sculpted Shoulders Cap */}
        <mesh position={[0, 0.44, 0]} scale={[1.05, 0.55, 0.95]}>
          <boxGeometry args={[0.84, 0.22, 0.34]} />
          <meshStandardMaterial
            color={colorObj.hex}
            roughness={isJacket ? 0.34 : 0.76}
            metalness={isJacket ? 0.25 : 0.05}
          />
        </mesh>

        {/* Left & Right 3D Sleeves */}
        {[-0.48, 0.48].map((sx, idx) => (
          <group
            key={idx}
            position={[sx, 0.32, 0]}
            rotation={[0, 0, idx === 0 ? 0.24 : -0.24]}
          >
            <mesh position={[0, isLongSleeve ? -0.3 : -0.1, 0]} castShadow>
              <capsuleGeometry
                args={[0.125, isLongSleeve ? 0.52 : 0.16, 10, 16]}
              />
              <meshStandardMaterial
                color={colorObj.hex}
                roughness={isJacket ? 0.34 : 0.76}
                metalness={isJacket ? 0.25 : 0.05}
              />
            </mesh>
            {/* Accent Cuff Stripe */}
            <mesh position={[0, isLongSleeve ? -0.58 : -0.2, 0]}>
              <cylinderGeometry args={[0.122, 0.122, 0.045, 16]} />
              <meshStandardMaterial
                color={colorObj.trimHex}
                emissive={colorObj.trimHex}
                emissiveIntensity={0.55}
              />
            </mesh>
          </group>
        ))}

        {/* Jacket Zipper & Collar Detail */}
        {isJacket && (
          <>
            <mesh position={[0, 0, 0.175]}>
              <boxGeometry args={[0.025, 0.88, 0.015]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.15} />
            </mesh>
            <mesh position={[0, 0.52, -0.02]}>
              <cylinderGeometry args={[0.19, 0.22, 0.14, 24, 1, true]} />
              <meshStandardMaterial
                color={colorObj.trimHex}
                roughness={0.35}
                side={THREE.DoubleSide}
              />
            </mesh>
            {/* Chest Accent Stripe */}
            <mesh position={[0.21, 0.18, 0.176]}>
              <boxGeometry args={[0.18, 0.025, 0.012]} />
              <meshBasicMaterial color={colorObj.trimHex} />
            </mesh>
          </>
        )}

        {/* Hoodie Hood & Kangaroo Pocket */}
        {isHoodie && (
          <>
            <mesh position={[0, 0.58, -0.1]}>
              <sphereGeometry args={[0.24, 20, 20]} />
              <meshStandardMaterial color={colorObj.hex} roughness={0.82} />
            </mesh>
            <mesh position={[0, -0.22, 0.18]}>
              <boxGeometry args={[0.48, 0.26, 0.05]} />
              <meshStandardMaterial color={colorObj.hex} roughness={0.84} />
            </mesh>
            {/* Drawstrings */}
            {[-0.06, 0.06].map((dx, i) => (
              <mesh key={i} position={[dx, 0.34, 0.18]}>
                <boxGeometry args={[0.014, 0.22, 0.01]} />
                <meshBasicMaterial color={colorObj.trimHex} />
              </mesh>
            ))}
          </>
        )}

        {/* T-Shirt Crewneck Collar & Emblem */}
        {garmentType === 'tshirt' && (
          <>
            <mesh position={[0, 0.49, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.17, 0.024, 12, 28]} />
              <meshStandardMaterial color={colorObj.trimHex} />
            </mesh>
            <mesh position={[0, 0.14, 0.176]}>
              <octahedronGeometry args={[0.08, 0]} />
              <meshStandardMaterial
                color={colorObj.trimHex}
                emissive={colorObj.trimHex}
                emissiveIntensity={0.85}
              />
            </mesh>
          </>
        )}
      </group>

      {/* ==================== MINIMALIST CHROME CLOTHING RACK BEHIND ==================== */}
      <group position={[0, 0, -0.95]}>
        {/* Rack Frame */}
        {[-1.25, 1.25].map((rx, i) => (
          <mesh key={i} position={[rx, 1.15, 0]}>
            <cylinderGeometry args={[0.028, 0.028, 2.3, 12]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.92} roughness={0.18} />
          </mesh>
        ))}
        <mesh position={[0, 2.28, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.028, 0.028, 2.55, 12]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.15} />
        </mesh>

        {/* Hanging 3D Garments on the Rack */}
        {GARMENT_COLORS.map((col, i) => {
          const hx = -0.88 + i * 0.44;
          return (
            <group key={col.id} position={[hx, 1.66, 0]}>
              {/* Hanger Hook */}
              <mesh position={[0, 0.52, 0]}>
                <cylinderGeometry args={[0.01, 0.01, 0.2, 8]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
              </mesh>
              {/* Hanging Garment Volume */}
              <mesh castShadow>
                <boxGeometry args={[0.14, 0.84, 0.48]} />
                <meshStandardMaterial color={col.hex} roughness={0.65} />
              </mesh>
              <mesh position={[0, 0.42, 0]}>
                <boxGeometry args={[0.15, 0.04, 0.5]} />
                <meshBasicMaterial color={col.trimHex} />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
}

/* ==================== 4. SISTEMAS & DASHBOARD 3D (z = -44) ==================== */
function SystemsCommandStation({ activeSystemId }: { activeSystemId: SystemStyleId }) {
  const sys = SYSTEM_STYLES.find((s) => s.id === activeSystemId) ?? SYSTEM_STYLES[0];
  const barRefs = useRef<Array<THREE.Mesh | null>>([]);
  const nodeGroupRef = useRef<THREE.Group>(null);

  const curvePoints = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.95, 1.45, 0.1),
      new THREE.Vector3(-0.35, 2.05, 0.05),
      new THREE.Vector3(0.35, 2.25, 0.08),
      new THREE.Vector3(0.95, 2.55, 0.1),
    ]);
    return curve.getPoints(28);
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    const t = state.clock.getElapsedTime();

    barRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const targetH = (sys.bars[i] ?? 0.5) * 1.65;
      mesh.scale.y = THREE.MathUtils.lerp(mesh.scale.y, targetH, dt * 6);
      mesh.position.y = 0.96 + mesh.scale.y / 2;
    });

    if (nodeGroupRef.current) {
      nodeGroupRef.current.rotation.y = t * 0.45;
    }
  });

  return (
    <group position={[-2.15, 0, -44.0]} rotation={[0, 0.56, 0]}>
      {/* Holographic Command Desk */}
      <mesh position={[0, 0.46, 0]} castShadow>
        <boxGeometry args={[2.6, 0.92, 1.25]} />
        <meshStandardMaterial color="#090e1d" roughness={0.3} metalness={0.75} />
      </mesh>
      <mesh position={[0, 0.93, 0]}>
        <boxGeometry args={[2.64, 0.03, 1.29]} />
        <meshBasicMaterial color="#8b5cf6" />
      </mesh>

      {/* Live Morphing 3D KPI Data Pillars */}
      {sys.bars.map((_, idx) => (
        <mesh
          key={idx}
          position={[-0.95 + idx * 0.38, 1.4, 0.08]}
          ref={(el) => {
            barRefs.current[idx] = el;
          }}
        >
          <boxGeometry args={[0.22, 1, 0.22]} />
          <meshStandardMaterial
            color={idx % 2 === 0 ? '#8b5cf6' : '#22d3ee'}
            emissive={idx % 2 === 0 ? '#8b5cf6' : '#22d3ee'}
            emissiveIntensity={0.62}
            transparent
            opacity={0.85}
          />
        </mesh>
      ))}

      {/* Glowing Telemetry Line */}
      <Line points={curvePoints} color="#38bdf8" lineWidth={2.5} />

      {/* Floating Curved Glass Backdrop Monitor */}
      <mesh position={[0, 1.95, -0.45]}>
        <boxGeometry args={[2.55, 1.45, 0.05]} />
        <meshStandardMaterial
          color="#0b1328"
          metalness={0.8}
          roughness={0.2}
          emissive="#4c1d95"
          emissiveIntensity={0.25}
        />
      </mesh>

      {/* Orbiting Cloud Nodes */}
      <group ref={nodeGroupRef} position={[0, 2.85, 0]}>
        {[0, 1, 2].map((n) => {
          const ang = (n * Math.PI * 2) / 3;
          return (
            <mesh key={n} position={[Math.cos(ang) * 0.85, 0, Math.sin(ang) * 0.85]}>
              <octahedronGeometry args={[0.12, 0]} />
              <meshStandardMaterial
                color="#22d3ee"
                emissive="#22d3ee"
                emissiveIntensity={0.95}
              />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

/* ==================== 5. ARENA CINEMA 4K · MEU IPTV (z = -55) ==================== */
function IptvCinemaArenaStation() {
  const playPrismRef = useRef<THREE.Mesh>(null);
  const pulseRingRef = useRef<THREE.Mesh>(null);
  const barTilesRef = useRef<Array<THREE.Mesh | null>>([]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (playPrismRef.current) {
      playPrismRef.current.rotation.y = t * 0.85;
      playPrismRef.current.position.y = 1.95 + Math.sin(t * 2) * 0.1;
    }
    if (pulseRingRef.current) {
      const s = 1 + (Math.sin(t * 2.4) + 1) * 0.09;
      pulseRingRef.current.scale.set(s, s, 1);
    }
    barTilesRef.current.forEach((tile, i) => {
      if (!tile) return;
      const mat = tile.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 0.35 + (Math.sin(t * 2.5 + i * 0.7) + 1) * 0.35;
    });
  });

  return (
    <group position={[2.1, 0, -55.0]} rotation={[0, -0.58, 0]}>
      {/* Curved 4K Cinema Wall */}
      <mesh position={[0, 1.95, -0.35]} rotation={[0, Math.PI, 0]}>
        <cylinderGeometry args={[2.5, 2.5, 1.85, 36, 1, true, -0.62, 1.24]} />
        <meshStandardMaterial
          color="#06191a"
          emissive="#10b981"
          emissiveIntensity={0.28}
          metalness={0.72}
          roughness={0.18}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Top & Bottom Neon 4K Cinema Frame Bars */}
      <mesh position={[0, 2.9, -0.2]}>
        <boxGeometry args={[3.0, 0.06, 0.08]} />
        <meshBasicMaterial color="#10b981" />
      </mesh>
      <mesh position={[0, 1.0, -0.2]}>
        <boxGeometry args={[3.0, 0.06, 0.08]} />
        <meshBasicMaterial color="#22d3ee" />
      </mesh>

      {/* Glowing Channel & VOD Preview Tiles Floating Inside Cinema Arc */}
      {[-0.95, -0.32, 0.32, 0.95].map((tx, idx) => (
        <mesh
          key={idx}
          position={[tx, 1.48, 0.18 + (idx === 1 || idx === 2 ? 0.12 : 0)]}
          ref={(el) => {
            barTilesRef.current[idx] = el;
          }}
        >
          <boxGeometry args={[0.52, 0.34, 0.04]} />
          <meshStandardMaterial
            color="#0f172a"
            emissive={idx % 2 === 0 ? '#10b981' : '#22d3ee'}
            emissiveIntensity={0.55}
          />
        </mesh>
      ))}

      {/* Floating 3D Play Prism */}
      <mesh ref={playPrismRef} position={[0, 1.95, 0.58]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.36, 0.55, 3]} />
        <meshStandardMaterial
          color="#10b981"
          emissive="#34d399"
          emissiveIntensity={1.15}
          roughness={0.15}
          metalness={0.45}
        />
      </mesh>

      {/* Concentric Signal Pulse Ring */}
      <mesh ref={pulseRingRef} position={[0, 1.95, 0.52]}>
        <ringGeometry args={[0.54, 0.6, 44]} />
        <meshBasicMaterial color="#22d3ee" transparent opacity={0.75} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

/* ==================== 6. DARK OBSIDIAN WALKWAY & ARCH CORRIDOR ==================== */
function WalkwayCorridor3D() {
  const archZs = [-5.5, -16.5, -27.5, -38.5, -49.5, -60.0];
  const archColors = ['#22d3ee', '#f59e0b', '#ec4899', '#38bdf8', '#8b5cf6', '#10b981'];

  return (
    <group>
      {/* Main Obsidian Floor */}
      <mesh position={[0, -0.02, -32]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[56, 95]} />
        <meshStandardMaterial color="#04060d" roughness={0.48} metalness={0.42} />
      </mesh>

      {/* Illuminated Central Catwalk Strip */}
      <mesh position={[0, -0.005, -32]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.5, 76]} />
        <meshStandardMaterial color="#090e1c" roughness={0.28} metalness={0.65} />
      </mesh>

      {/* Left & Right Glowing Catwalk LED Rails */}
      {[-1.26, 1.26].map((rx, i) => (
        <mesh key={i} position={[rx, 0.01, -32]}>
          <boxGeometry args={[0.04, 0.02, 76]} />
          <meshBasicMaterial color={i === 0 ? '#22d3ee' : '#8b5cf6'} />
        </mesh>
      ))}

      {/* Subtle Cyber Grid */}
      <gridHelper args={[90, 90, '#162038', '#0b1020']} position={[0, -0.01, -32]} />

      {/* Architectural Dark Neon Portal Arches Along the Corridor */}
      {archZs.map((az, idx) => (
        <group key={az} position={[0, 0, az]}>
          <mesh position={[-3.9, 2.2, 0]}>
            <boxGeometry args={[0.14, 4.4, 0.18]} />
            <meshStandardMaterial color="#0e1528" metalness={0.8} roughness={0.25} />
          </mesh>
          <mesh position={[3.9, 2.2, 0]}>
            <boxGeometry args={[0.14, 4.4, 0.18]} />
            <meshStandardMaterial color="#0e1528" metalness={0.8} roughness={0.25} />
          </mesh>
          <mesh position={[0, 4.35, 0]}>
            <boxGeometry args={[7.94, 0.14, 0.18]} />
            <meshStandardMaterial color="#0e1528" metalness={0.8} roughness={0.25} />
          </mesh>
          {/* Accent Light Strip Under Arch */}
          <mesh position={[0, 4.26, 0]}>
            <boxGeometry args={[7.6, 0.025, 0.05]} />
            <meshBasicMaterial color={archColors[idx]} />
          </mesh>
        </group>
      ))}

      {/* Finale Circular Stage at z = -64 */}
      <group position={[0, 0, -64]}>
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.65, 1.78, 56]} />
          <meshBasicMaterial color="#22d3ee" side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.15, 1.22, 56]} />
          <meshBasicMaterial color="#8b5cf6" side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
}

export function ShowcaseStations3D({
  activeBookIndex,
  bookFlipTrigger,
  activeAlbumIndex,
  activeGarmentType,
  activeGarmentColorIndex,
  activeSystemId,
}: ShowcaseStations3DProps) {
  return (
    <group>
      <WalkwayCorridor3D />
      <BookshelfAndFlippingBookStation
        activeBookIndex={activeBookIndex}
        bookFlipTrigger={bookFlipTrigger}
      />
      <MusicVinylAndAlbumsStation activeAlbumIndex={activeAlbumIndex} />
      <FashionShowroom3DStation
        garmentType={activeGarmentType}
        colorIndex={activeGarmentColorIndex}
      />
      <SystemsCommandStation activeSystemId={activeSystemId} />
      <IptvCinemaArenaStation />
    </group>
  );
}
