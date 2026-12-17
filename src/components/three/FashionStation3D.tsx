import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  GARMENT_COLORS,
  type GarmentItem,
} from '../../data/showcaseData';

export interface FashionStation3DProps {
  garments: GarmentItem[];
  activeGarmentIndex: number;
  activeColorIndex: number;
  onSelectGarment: (index: number) => void;
}

/** Procedural fine woven cotton/fabric bump texture for realistic cloth shading */
function useFabricWeaveBump(): THREE.CanvasTexture {
  return useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 4) {
      for (let x = 0; x < 256; x += 4) {
        const alt = ((x + y) / 4) % 2 === 0;
        ctx.fillStyle = alt ? '#969696' : '#6c6c6c';
        ctx.fillRect(x, y, 2, 2);
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(8, 8);
    return tex;
  }, []);
}

/**
 * Curved 3D Draped Surface Geometry so real uploaded clothing photos wrap onto a genuinely
 * volumetric 3D contour (chest curve + gentle vertical fabric drape folds) instead of a flat card!
 */
function useCurvedDrapeGeometry(): THREE.PlaneGeometry {
  return useMemo(() => {
    const geo = new THREE.PlaneGeometry(1.18, 1.48, 32, 32);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      // Gentle anatomical chest curve + subtle organic fabric drape wave
      const nx = x / 0.59;
      const ny = y / 0.74;
      const chestCurve = (1 - nx * nx) * 0.14;
      const foldWave = Math.sin(nx * Math.PI * 3.0) * 0.016 * (1 - ny * 0.35);
      pos.setZ(i, chestCurve + foldWave);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);
}

/**
 * Loads a real clothing photo from Google Drive (/api/media?id=...) and generates a real-time
 * grayscale luminance bump/relief map from the photo's folds, collar, prints, and seams!
 */
function RealPhotoGarment3D({
  imageUrl,
  accentHex,
}: {
  imageUrl: string;
  accentHex: string;
}) {
  const [maps, setMaps] = useState<{
    colorMap: THREE.Texture;
    bumpMap: THREE.CanvasTexture;
    aspect: number;
  } | null>(null);

  const drapeGeo = useCurvedDrapeGeometry();

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      const colorTex = new THREE.Texture(img);
      colorTex.colorSpace = THREE.SRGBColorSpace;
      colorTex.anisotropy = 8;
      colorTex.needsUpdate = true;

      // Compute real luminance bump/relief map from the clothing photo!
      const bCanvas = document.createElement('canvas');
      bCanvas.width = 512;
      bCanvas.height = 512;
      const bCtx = bCanvas.getContext('2d')!;
      bCtx.drawImage(img, 0, 0, 512, 512);
      const imgData = bCtx.getImageData(0, 0, 512, 512);
      const d = imgData.data;
      for (let i = 0; i < d.length; i += 4) {
        const lum = Math.min(255, Math.floor(d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114));
        d[i] = lum;
        d[i + 1] = lum;
        d[i + 2] = lum;
      }
      bCtx.putImageData(imgData, 0, 0);
      const bumpTex = new THREE.CanvasTexture(bCanvas);
      bumpTex.needsUpdate = true;

      const aspect = Math.min(1.25, Math.max(0.65, img.width / Math.max(1, img.height)));
      setMaps({ colorMap: colorTex, bumpMap: bumpTex, aspect });
    };
    img.src = imageUrl;

    return () => {
      cancelled = true;
    };
  }, [imageUrl]);

  if (!maps) {
    return (
      <mesh>
        <boxGeometry args={[0.9, 1.2, 0.14]} />
        <meshStandardMaterial color="#111827" roughness={0.4} metalness={0.5} />
      </mesh>
    );
  }

  return (
    <group scale={[maps.aspect, 1, 1]}>
      {/* Realistic Sculpted Wooden/Chrome Luxury Hanger Above the Real Garment */}
      <group position={[0, 0.84, 0.08]}>
        <mesh rotation={[0, 0, 0.32]} position={[-0.22, -0.05, 0]}>
          <cylinderGeometry args={[0.016, 0.016, 0.46, 12]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.94} roughness={0.15} />
        </mesh>
        <mesh rotation={[0, 0, -0.32]} position={[0.22, -0.05, 0]}>
          <cylinderGeometry args={[0.016, 0.016, 0.46, 12]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.94} roughness={0.15} />
        </mesh>
        <mesh position={[0, 0.08, 0]}>
          <torusGeometry args={[0.05, 0.012, 10, 24, Math.PI * 1.4]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.96} roughness={0.12} />
        </mesh>
      </group>

      {/* Curved 3D Draped Front Surface with Real Clothing Photo + Auto-Generated 3D Bump Relief */}
      <mesh geometry={drapeGeo} castShadow>
        <meshPhysicalMaterial
          map={maps.colorMap}
          bumpMap={maps.bumpMap}
          bumpScale={0.045}
          roughness={0.62}
          metalness={0.06}
          sheen={0.45}
          sheenColor="#e2e8f0"
          sheenRoughness={0.65}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Volumetric Dark Backing Shell so 360° Spin Looks Solid & Sculpted From Every Angle */}
      <mesh geometry={drapeGeo} position={[0, 0, -0.05]} rotation={[0, Math.PI, 0]}>
        <meshPhysicalMaterial
          map={maps.colorMap}
          bumpMap={maps.bumpMap}
          bumpScale={0.035}
          color="#cbd5e1"
          roughness={0.72}
          sheen={0.3}
        />
      </mesh>

      {/* Subtle Rim Accent Underneath */}
      <mesh position={[0, -0.82, 0.06]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.52, 0.56, 40]} />
        <meshBasicMaterial color={accentHex} transparent opacity={0.5} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

/** Realistic PBR Tailored 3D Garment Model (used when clothes folder is in Demo mode) */
function SculptedDemoGarment3D({
  garmentType,
  hex,
  trimHex,
  weaveBump,
}: {
  garmentType: 'jacket' | 'hoodie' | 'tshirt';
  hex: string;
  trimHex: string;
  weaveBump: THREE.CanvasTexture;
}) {
  const isLongSleeve = garmentType !== 'tshirt';
  const isHoodie = garmentType === 'hoodie';
  const isJacket = garmentType === 'jacket';

  return (
    <group>
      {/* Realistic Invisible Mannequin Neck & Chrome Hanger */}
      <mesh position={[0, 0.58, 0]}>
        <cylinderGeometry args={[0.13, 0.16, 0.14, 24]} />
        <meshStandardMaterial color="#0b0f1a" metalness={0.8} roughness={0.25} />
      </mesh>

      {/* Sculpted Anatomical Torso Garment */}
      <mesh scale={[1.18, 1.0, 0.62]} castShadow>
        <capsuleGeometry args={[0.32, 0.42, 16, 28]} />
        <meshPhysicalMaterial
          color={hex}
          roughness={isJacket ? 0.36 : 0.78}
          metalness={isJacket ? 0.18 : 0.04}
          clearcoat={isJacket ? 0.32 : 0.04}
          sheen={isJacket ? 0.2 : 0.65}
          sheenColor="#f8fafc"
          sheenRoughness={0.65}
          bumpMap={weaveBump}
          bumpScale={0.012}
        />
      </mesh>

      {/* Left & Right Tailored Sleeves */}
      {[-0.46, 0.46].map((sx, idx) => (
        <group
          key={idx}
          position={[sx, 0.32, 0]}
          rotation={[0, 0, idx === 0 ? 0.26 : -0.26]}
        >
          <mesh position={[0, isLongSleeve ? -0.28 : -0.09, 0]} castShadow>
            <capsuleGeometry args={[0.12, isLongSleeve ? 0.48 : 0.14, 12, 20]} />
            <meshPhysicalMaterial
              color={hex}
              roughness={isJacket ? 0.36 : 0.78}
              clearcoat={isJacket ? 0.3 : 0.04}
              sheen={0.45}
              bumpMap={weaveBump}
              bumpScale={0.012}
            />
          </mesh>
          <mesh position={[0, isLongSleeve ? -0.55 : -0.18, 0]}>
            <cylinderGeometry args={[0.118, 0.116, 0.048, 18]} />
            <meshStandardMaterial color={trimHex} roughness={0.45} />
          </mesh>
        </group>
      ))}

      {isJacket && (
        <>
          <mesh position={[0, 0, 0.2]}>
            <boxGeometry args={[0.022, 0.86, 0.014]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.14} />
          </mesh>
          <mesh position={[0, 0.5, -0.02]}>
            <cylinderGeometry args={[0.18, 0.21, 0.14, 24, 1, true]} />
            <meshStandardMaterial color={trimHex} roughness={0.4} side={THREE.DoubleSide} />
          </mesh>
        </>
      )}

      {isHoodie && (
        <>
          <mesh position={[0, 0.56, -0.12]} scale={[1.05, 0.95, 1.1]}>
            <sphereGeometry args={[0.25, 24, 24]} />
            <meshPhysicalMaterial color={hex} roughness={0.82} sheen={0.5} bumpMap={weaveBump} bumpScale={0.014} />
          </mesh>
          <mesh position={[0, -0.22, 0.2]}>
            <boxGeometry args={[0.46, 0.24, 0.045]} />
            <meshPhysicalMaterial color={hex} roughness={0.84} bumpMap={weaveBump} bumpScale={0.014} />
          </mesh>
        </>
      )}

      {garmentType === 'tshirt' && (
        <mesh position={[0, 0.48, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.17, 0.024, 14, 30]} />
          <meshStandardMaterial color={trimHex} roughness={0.5} />
        </mesh>
      )}
    </group>
  );
}

/** Interactive hanging item on the chrome rack behind the pedestal */
function RackGarmentItem({
  garment,
  x,
  isSelected,
  fallbackColor,
  fallbackTrim,
  onSelect,
}: {
  garment: GarmentItem;
  x: number;
  isSelected: boolean;
  fallbackColor: string;
  fallbackTrim: string;
  onSelect: () => void;
}) {
  const [thumb, setThumb] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    let cancelled = false;
    setThumb(null);
    if (!garment.imageUrl) return;
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin('anonymous');
    loader.load(
      garment.imageUrl,
      (t) => {
        if (cancelled) {
          t.dispose();
          return;
        }
        t.colorSpace = THREE.SRGBColorSpace;
        setThumb(t);
      },
      undefined,
      () => {}
    );
    return () => {
      cancelled = true;
    };
  }, [garment.imageUrl]);

  return (
    <group
      position={[x, 1.66, 0]}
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
      <mesh position={[0, 0.52, 0]}>
        <cylinderGeometry args={[0.01, 0.01, 0.2, 10]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.14} />
      </mesh>
      <mesh castShadow>
        <boxGeometry args={[0.15, 0.86, 0.52]} />
        <meshPhysicalMaterial
          color={thumb ? '#ffffff' : fallbackColor}
          map={thumb || undefined}
          roughness={0.62}
          emissive={isSelected ? fallbackTrim : '#000000'}
          emissiveIntensity={isSelected ? 0.25 : 0}
        />
      </mesh>
      <mesh position={[0, 0.44, 0]}>
        <boxGeometry args={[0.16, 0.036, 0.54]} />
        <meshBasicMaterial color={isSelected ? '#22d3ee' : fallbackTrim} />
      </mesh>
    </group>
  );
}

export function FashionStation3D({
  garments,
  activeGarmentIndex,
  activeColorIndex,
  onSelectGarment,
}: FashionStation3DProps) {
  const safeIdx = Math.min(Math.max(0, activeGarmentIndex), Math.max(0, garments.length - 1));
  const activeGarment = garments[safeIdx] ?? garments[0];
  const colorObj = GARMENT_COLORS[activeColorIndex] ?? GARMENT_COLORS[0];
  const weaveBump = useFabricWeaveBump();
  const heroRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (heroRef.current) {
      heroRef.current.rotation.y += Math.min(0.05, delta) * 0.62;
      heroRef.current.position.y = 1.52 + Math.sin(t * 1.65) * 0.05;
    }
  });

  const rackItems = garments.slice(0, 6);

  return (
    <group position={[2.18, 0, -33.0]} rotation={[0, -0.58, 0]}>
      {/* Dark Marble Luxury Rotating Pedestal */}
      <mesh position={[0, 0.18, 0.48]} castShadow receiveShadow>
        <cylinderGeometry args={[0.96, 1.1, 0.36, 48]} />
        <meshPhysicalMaterial
          color="#0a0e1b"
          roughness={0.18}
          metalness={0.78}
          clearcoat={0.85}
        />
      </mesh>
      <mesh position={[0, 0.37, 0.48]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.82, 0.9, 56]} />
        <meshBasicMaterial color={colorObj.trimHex} side={THREE.DoubleSide} />
      </mesh>

      {/* Overhead Luxury Boutique Halo Light */}
      <mesh position={[0, 2.82, 0.48]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.0, 0.024, 14, 56]} />
        <meshBasicMaterial color={colorObj.trimHex} />
      </mesh>

      {/* HERO 3D ROTATING GARMENT (Real Drive Photo-to-3D Relief OR Sculpted PBR Model) */}
      <group ref={heroRef} position={[0, 1.52, 0.48]}>
        {activeGarment.source === 'drive' && activeGarment.imageUrl ? (
          <RealPhotoGarment3D
            imageUrl={activeGarment.imageUrl}
            accentHex={colorObj.trimHex}
          />
        ) : (
          <SculptedDemoGarment3D
            garmentType={activeGarment.garmentType}
            hex={colorObj.hex}
            trimHex={colorObj.trimHex}
            weaveBump={weaveBump}
          />
        )}
      </group>

      {/* Minimalist Brushed-Chrome Boutique Clothing Rack Behind */}
      <group position={[0, 0, -0.95]}>
        {[-1.35, 1.35].map((rx, i) => (
          <mesh key={i} position={[rx, 1.18, 0]} castShadow>
            <cylinderGeometry args={[0.028, 0.028, 2.36, 16]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.96} roughness={0.14} />
          </mesh>
        ))}
        <mesh position={[0, 2.34, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.028, 0.028, 2.75, 16]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.96} roughness={0.12} />
        </mesh>

        {rackItems.map((g, idx) => {
          const span = Math.min(2.1, Math.max(0.9, (rackItems.length - 1) * 0.46));
          const x =
            rackItems.length === 1
              ? 0
              : -span / 2 + (span / (rackItems.length - 1)) * idx;
          const pal = GARMENT_COLORS[idx % GARMENT_COLORS.length];
          return (
            <RackGarmentItem
              key={g.id}
              garment={g}
              x={x}
              isSelected={idx === safeIdx}
              fallbackColor={pal.hex}
              fallbackTrim={pal.trimHex}
              onSelect={() => onSelectGarment(idx)}
            />
          );
        })}
      </group>
    </group>
  );
}
