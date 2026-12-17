import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';
import type { BookItem } from '../../data/showcaseData';

export interface Bookshelf3DStationProps {
  books: BookItem[];
  hoveredBookIndex: number;
  onHoverBook: (index: number) => void;
  onOpenBook: (book: BookItem) => void;
  flipTrigger: number;
}

/** Procedural dark walnut wood grain + paper page-edge striation textures */
function useLibraryTextures() {
  return useMemo(() => {
    // Walnut wood texture
    const wCanvas = document.createElement('canvas');
    wCanvas.width = 512;
    wCanvas.height = 512;
    const wCtx = wCanvas.getContext('2d')!;
    wCtx.fillStyle = '#1b1410';
    wCtx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 2) {
      const wave = Math.sin(y * 0.045) * 10 + Math.cos(y * 0.018) * 6;
      const lum = Math.floor(24 + (wave + 16) * 0.65);
      wCtx.fillStyle = `rgb(${lum + 10}, ${lum + 2}, ${Math.max(8, lum - 4)})`;
      wCtx.fillRect(0, y, 512, 2);
    }
    const woodTex = new THREE.CanvasTexture(wCanvas);
    woodTex.colorSpace = THREE.SRGBColorSpace;
    woodTex.wrapS = THREE.RepeatWrapping;
    woodTex.wrapT = THREE.RepeatWrapping;

    // Cream paper pages block edge texture (hundreds of thin page lines!)
    const pCanvas = document.createElement('canvas');
    pCanvas.width = 256;
    pCanvas.height = 256;
    const pCtx = pCanvas.getContext('2d')!;
    pCtx.fillStyle = '#ede5d5';
    pCtx.fillRect(0, 0, 256, 256);
    for (let x = 0; x < 256; x += 3) {
      pCtx.fillStyle = x % 6 === 0 ? 'rgba(130,115,92,0.38)' : 'rgba(255,252,245,0.55)';
      pCtx.fillRect(x, 0, 1.5, 256);
    }
    const pagesEdgeTex = new THREE.CanvasTexture(pCanvas);
    pagesEdgeTex.colorSpace = THREE.SRGBColorSpace;

    return { woodTex, pagesEdgeTex };
  }, []);
}

/** Generates a realistic leather/linen embossed cover + spine texture for any book */
function createBookCoverTexture(book: BookItem): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 720;
  const ctx = canvas.getContext('2d')!;

  // Rich textured leather background
  const grad = ctx.createLinearGradient(0, 0, 512, 720);
  grad.addColorStop(0, book.coverColor);
  grad.addColorStop(1, '#090b12');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 720);

  // Leather grain noise
  for (let i = 0; i < 3200; i++) {
    const x = (i * 97) % 512;
    const y = (i * 193) % 720;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect(x, y, 2, 2);
  }

  // Embossed gold/accent ornamental frame
  ctx.strokeStyle = book.accentColor;
  ctx.lineWidth = 5;
  ctx.strokeRect(34, 34, 444, 652);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(48, 48, 416, 624);

  // Subtle spine crease on left
  const crease = ctx.createLinearGradient(0, 0, 32, 0);
  crease.addColorStop(0, 'rgba(0,0,0,0.55)');
  crease.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = crease;
  ctx.fillRect(0, 0, 32, 720);

  // Title typography wrapped cleanly
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 42px Georgia, serif';
  ctx.textAlign = 'center';
  const words = book.title.split(' ');
  const lines: string[] = [];
  let line = '';
  words.forEach((w) => {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > 360) {
      if (line) lines.push(line);
      line = w;
    } else {
      line = test;
    }
  });
  if (line) lines.push(line);

  lines.slice(0, 4).forEach((ln, idx) => {
    ctx.fillText(ln, 256, 255 + idx * 54);
  });

  // Divider bar
  ctx.fillStyle = book.accentColor;
  ctx.fillRect(166, 485, 180, 3);

  // Author / Edition
  ctx.fillStyle = 'rgba(226,232,240,0.8)';
  ctx.font = '600 22px Inter, sans-serif';
  ctx.fillText((book.author || (book.source === 'drive' ? 'PDF · Google Drive' : 'Edição 3D')).toUpperCase(), 256, 540);

  // Emblem badge bottom
  ctx.fillStyle = book.accentColor;
  ctx.font = 'bold 16px monospace';
  ctx.fillText('J.A SOFTWARE · BIBLIOTECA 3D', 256, 635);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Realistic spine texture showing the book title vertically */
function createBookSpineTexture(book: BookItem): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = book.coverColor;
  ctx.fillRect(0, 0, 128, 512);

  // Top & bottom gold foil bands
  ctx.fillStyle = book.accentColor;
  ctx.fillRect(10, 42, 108, 7);
  ctx.fillRect(10, 56, 108, 3);
  ctx.fillRect(10, 456, 108, 3);
  ctx.fillRect(10, 466, 108, 7);

  // Vertical title text
  ctx.save();
  ctx.translate(64, 256);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const shortTitle = book.title.length > 22 ? `${book.title.slice(0, 20)}…` : book.title;
  ctx.fillText(shortTitle, 0, 0);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Individual interactive 3D book standing on a shelf */
function ShelfBookMesh({
  book,
  position,
  height,
  thickness,
  depth,
  isHovered,
  pagesEdgeTex,
  onHover,
  onOpen,
}: {
  book: BookItem;
  position: [number, number, number];
  height: number;
  thickness: number;
  depth: number;
  isHovered: boolean;
  pagesEdgeTex: THREE.CanvasTexture;
  onHover: () => void;
  onOpen: () => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const spineTex = useMemo(() => createBookSpineTexture(book), [book]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const dt = Math.min(0.05, delta);
    const targetZ = position[2] + (isHovered ? 0.24 : 0);
    const targetY = position[1] + (isHovered ? 0.045 : 0);
    const targetRotX = isHovered ? -0.1 : 0;
    groupRef.current.position.z = THREE.MathUtils.lerp(groupRef.current.position.z, targetZ, dt * 9);
    groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetY, dt * 9);
    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRotX, dt * 9);
  });

  return (
    <group
      ref={groupRef}
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
        onHover();
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
      onClick={(e) => {
        e.stopPropagation();
        onOpen();
      }}
    >
      {/* Hardcover Book Body */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[thickness, height, depth]} />
        <meshStandardMaterial
          color={book.coverColor}
          roughness={0.55}
          metalness={0.12}
          emissive={isHovered ? book.accentColor : '#000000'}
          emissiveIntensity={isHovered ? 0.22 : 0}
        />
      </mesh>
      {/* Printed Spine Facing Outward (+Z) */}
      <mesh position={[0, 0, depth / 2 + 0.002]}>
        <planeGeometry args={[thickness * 0.96, height * 0.96]} />
        <meshStandardMaterial map={spineTex} roughness={0.45} metalness={0.18} />
      </mesh>
      {/* Cream Pages Block Top Edge */}
      <mesh position={[0, height / 2 - 0.004, -0.008]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[thickness * 0.78, depth * 0.9]} />
        <meshStandardMaterial map={pagesEdgeTex} roughness={0.85} />
      </mesh>
    </group>
  );
}

/** Realistic Floating 3D Open/Preview Book right in front of the shelf when hovering a book */
function FloatingBookPreview3D({
  book,
  pagesEdgeTex,
  flipTrigger,
  onOpen,
}: {
  book: BookItem;
  pagesEdgeTex: THREE.CanvasTexture;
  flipTrigger: number;
  onOpen: () => void;
}) {
  const pageRefs = useRef<Array<THREE.Group | null>>([]);
  const boostRef = useRef(0);
  const lastTriggerRef = useRef(flipTrigger);
  const flipPhaseRef = useRef(0);
  const [loadedCoverTex, setLoadedCoverTex] = useState<THREE.Texture | null>(null);

  const fallbackCoverTex = useMemo(() => createBookCoverTexture(book), [book]);

  // Dynamically load REAL PDF cover thumbnail from Google Drive /api/media if available
  useEffect(() => {
    let cancelled = false;
    setLoadedCoverTex(null);
    if (!book.coverUrl) return;

    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin('anonymous');
    loader.load(
      book.coverUrl,
      (tex) => {
        if (cancelled) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 8;
        setLoadedCoverTex(tex);
      },
      undefined,
      () => {
        // Fallback canvas cover stays seamlessly active
      }
    );

    return () => {
      cancelled = true;
    };
  }, [book.coverUrl]);

  if (flipTrigger !== lastTriggerRef.current) {
    lastTriggerRef.current = flipTrigger;
    boostRef.current = 3.4;
  }

  useFrame((_, delta) => {
    const dt = Math.min(0.05, delta);
    boostRef.current = THREE.MathUtils.lerp(boostRef.current, 0, dt * 3.2);
    flipPhaseRef.current += dt * (0.52 + boostRef.current);

    pageRefs.current.forEach((pg, i) => {
      if (!pg) return;
      const cycle = (flipPhaseRef.current + i * 0.25) % 1;
      const ease = cycle * cycle * (3 - 2 * cycle);
      pg.rotation.z = THREE.MathUtils.lerp(0.08, Math.PI - 0.08, ease);
    });
  });

  const activeCover = loadedCoverTex || fallbackCoverTex;

  return (
    <Float speed={1.7} rotationIntensity={0.08} floatIntensity={0.12}>
      <group
        position={[-0.55, 1.38, 1.18]}
        rotation={[0.42, -0.22, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
        onClick={(e) => {
          e.stopPropagation();
          onOpen();
        }}
      >
        {/* Soft Brass/Accent Ring Underneath */}
        <mesh position={[0, -0.22, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.5, 0.58, 44]} />
          <meshBasicMaterial color={book.accentColor} transparent opacity={0.45} side={THREE.DoubleSide} />
        </mesh>

        {/* Standing Real Cover Slab slightly behind Left of Open Book so user sees Cover + Flipping Pages! */}
        <group position={[-0.74, 0.36, -0.18]} rotation={[-0.25, 0.38, 0.05]}>
          <mesh castShadow>
            <boxGeometry args={[0.54, 0.76, 0.045]} />
            <meshPhysicalMaterial
              color={book.coverColor}
              roughness={0.38}
              clearcoat={0.22}
            />
          </mesh>
          <mesh position={[0, 0, 0.024]}>
            <planeGeometry args={[0.51, 0.73]} />
            <meshStandardMaterial map={activeCover} roughness={0.35} metalness={0.08} />
          </mesh>
        </group>

        {/* Left & Right Realistic Hardcover Boards */}
        <mesh position={[-0.38, -0.03, 0]} rotation={[0, 0, -0.05]} castShadow>
          <boxGeometry args={[0.72, 0.028, 0.94]} />
          <meshPhysicalMaterial color={book.coverColor} roughness={0.42} clearcoat={0.2} />
        </mesh>
        <mesh position={[0.38, -0.03, 0]} rotation={[0, 0, 0.05]} castShadow>
          <boxGeometry args={[0.72, 0.028, 0.94]} />
          <meshPhysicalMaterial color={book.coverColor} roughness={0.42} clearcoat={0.2} />
        </mesh>

        {/* Thick Realistic Striated Paper Blocks */}
        <mesh position={[-0.35, 0.014, 0]} rotation={[0, 0, -0.05]}>
          <boxGeometry args={[0.66, 0.052, 0.88]} />
          <meshStandardMaterial map={pagesEdgeTex} roughness={0.85} />
        </mesh>
        <mesh position={[0.35, 0.014, 0]} rotation={[0, 0, 0.05]}>
          <boxGeometry args={[0.66, 0.052, 0.88]} />
          <meshStandardMaterial map={pagesEdgeTex} roughness={0.85} />
        </mesh>

        {/* Rounded Leather Spine */}
        <mesh position={[0, -0.015, 0]}>
          <cylinderGeometry args={[0.036, 0.036, 0.94, 20]} />
          <meshPhysicalMaterial color={book.coverColor} roughness={0.4} clearcoat={0.25} />
        </mesh>

        {/* Silk Bookmark Ribbon */}
        <mesh position={[0.02, 0.015, 0.52]} rotation={[0.4, 0, 0]}>
          <boxGeometry args={[0.035, 0.004, 0.24]} />
          <meshStandardMaterial color={book.accentColor} roughness={0.45} />
        </mesh>

        {/* 4 Smoothly Turning Realistic Paper Pages */}
        {[0, 1, 2, 3].map((pIdx) => (
          <group
            key={pIdx}
            position={[0, 0.048, 0]}
            ref={(el) => {
              pageRefs.current[pIdx] = el;
            }}
          >
            <mesh position={[0.32, 0, 0]}>
              <boxGeometry args={[0.64, 0.006, 0.84]} />
              <meshStandardMaterial color="#f5efe3" roughness={0.78} />
            </mesh>
            {/* Header accent & printed ink blocks */}
            <mesh position={[0.32, 0.005, -0.26]}>
              <boxGeometry args={[0.42, 0.002, 0.06]} />
              <meshStandardMaterial color={book.accentColor} roughness={0.5} />
            </mesh>
            {[-0.12, -0.02, 0.08, 0.18, 0.28].map((lz, li) => (
              <mesh key={li} position={[0.32, 0.005, lz]}>
                <boxGeometry args={[0.48 - (li % 2) * 0.07, 0.002, 0.02]} />
                <meshStandardMaterial color="#475569" roughness={0.9} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    </Float>
  );
}

export function Bookshelf3DStation({
  books,
  hoveredBookIndex,
  onHoverBook,
  onOpenBook,
  flipTrigger,
}: Bookshelf3DStationProps) {
  const { woodTex, pagesEdgeTex } = useLibraryTextures();

  // Dynamic shelf scaling based on total number of books in Google Drive!
  const booksPerShelf = 8;
  const shelfRows = Math.max(3, Math.min(6, Math.ceil(Math.max(books.length, 6) / booksPerShelf)));
  const rowSpacing = 0.58;
  const baseBottomY = 0.44;
  const cabinetHeight = baseBottomY + shelfRows * rowSpacing + 0.18;
  const cabinetWidth = Math.max(2.65, Math.min(4.2, 1.45 + Math.min(books.length, booksPerShelf) * 0.22));

  const safeIdx = Math.min(Math.max(0, hoveredBookIndex), Math.max(0, books.length - 1));
  const activeBook = books[safeIdx] ?? books[0];

  // Lay out every real/demo book cleanly across the dynamically sized shelves
  const placedBooks = useMemo(() => {
    return books.map((book, idx) => {
      const row = Math.floor(idx / booksPerShelf);
      const col = idx % booksPerShelf;
      const shelfY = baseBottomY + (shelfRows - 1 - Math.min(row, shelfRows - 1)) * rowSpacing;
      const height = 0.36 + ((idx * 7) % 4) * 0.028;
      const thickness = 0.095 + ((idx * 5) % 3) * 0.018;
      const depth = 0.27;
      const usableW = cabinetWidth - 0.34;
      const step = usableW / Math.max(booksPerShelf, 1);
      const x = -usableW / 2 + step * (col + 0.5);
      return {
        book,
        idx,
        position: [x, shelfY + height / 2 + 0.028, 0.05] as [number, number, number],
        height,
        thickness,
        depth,
      };
    });
  }, [books, shelfRows, cabinetWidth]);

  return (
    <group position={[2.18, 0, -11.0]} rotation={[0, -0.58, 0]}>
      {/* Dark Walnut Bookshelf Back Panel */}
      <mesh position={[0, cabinetHeight / 2, -0.22]} castShadow receiveShadow>
        <boxGeometry args={[cabinetWidth + 0.14, cabinetHeight, 0.08]} />
        <meshStandardMaterial map={woodTex} roughness={0.55} metalness={0.12} />
      </mesh>

      {/* Left & Right Solid Walnut Pillars */}
      {[-(cabinetWidth / 2 + 0.04), cabinetWidth / 2 + 0.04].map((sx, idx) => (
        <mesh key={idx} position={[sx, cabinetHeight / 2, 0]} castShadow>
          <boxGeometry args={[0.1, cabinetHeight, 0.48]} />
          <meshStandardMaterial map={woodTex} roughness={0.48} metalness={0.18} />
        </mesh>
      ))}

      {/* Dynamically Generated Shelves + Warm Brushed Brass Trim & Recessed LED */}
      {Array.from({ length: shelfRows + 1 }).map((_, idx) => {
        const sy = baseBottomY + idx * rowSpacing;
        return (
          <group key={idx} position={[0, sy, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[cabinetWidth, 0.055, 0.44]} />
              <meshStandardMaterial map={woodTex} roughness={0.44} metalness={0.2} />
            </mesh>
            {/* Brushed Brass Edge */}
            <mesh position={[0, 0, 0.224]}>
              <boxGeometry args={[cabinetWidth, 0.016, 0.008]} />
              <meshStandardMaterial color="#d4a94e" metalness={0.88} roughness={0.24} />
            </mesh>
            {/* Warm Gallery Recessed Light Strip */}
            {idx > 0 && (
              <mesh position={[0, -0.032, 0.16]}>
                <boxGeometry args={[cabinetWidth - 0.18, 0.01, 0.014]} />
                <meshBasicMaterial color="#fde68a" />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Base Plinth */}
      <mesh position={[0, baseBottomY / 2, 0]}>
        <boxGeometry args={[cabinetWidth + 0.16, baseBottomY, 0.5]} />
        <meshStandardMaterial map={woodTex} roughness={0.52} metalness={0.15} />
      </mesh>

      {/* Interactive 3D Books on the Shelves (Hover pops book out + previews in front!) */}
      {placedBooks.map((item) => (
        <ShelfBookMesh
          key={item.book.id}
          book={item.book}
          position={item.position}
          height={item.height}
          thickness={item.thickness}
          depth={item.depth}
          isHovered={item.idx === safeIdx}
          pagesEdgeTex={pagesEdgeTex}
          onHover={() => onHoverBook(item.idx)}
          onOpen={() => onOpenBook(item.book)}
        />
      ))}

      {/* Floating 3D Realistic Preview Right in Front of the Bookshelf */}
      {activeBook && (
        <FloatingBookPreview3D
          book={activeBook}
          pagesEdgeTex={pagesEdgeTex}
          flipTrigger={flipTrigger}
          onOpen={() => onOpenBook(activeBook)}
        />
      )}
    </group>
  );
}
