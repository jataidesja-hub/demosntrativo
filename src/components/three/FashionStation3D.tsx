import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { GARMENT_COLORS, type GarmentItem } from '../../data/showcaseData';

export interface FashionStation3DProps {
  garments: GarmentItem[];
  activeGarmentIndex: number;
  activeColorIndex: number;
  onSelectGarment: (index: number) => void;
}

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
        ctx.fillStyle = alt ? '#949494' : '#6e6e6e';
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

function useCurvedDrapeGeometry(): THREE.PlaneGeometry {
  return useMemo(() => {
    const geo = new THREE.PlaneGeometry(1.18, 1.48, 32, 32);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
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

function RealPhotoGarment3D({ imageUrl }: { imageUrl: string }) {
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
        <boxGeometry args={[0.9, 1.2, 0.12]} />
        <meshStandardMaterial color="#18181b" roughness={0.6} />
      </mesh>
    );
  }

  return (
    <group scale={[maps.aspect, 1, 1]}>
      {/* Matte Brushed-Steel Boutique Hanger */}
      <group position={[0, 0.84, 0.08]}>
        <mesh rotation={[0, 0, 0.32]} position={[-0.22, -0.05, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 0.46, 12]} />
          <meshStandardMaterial color="#a1a1aa" metalness={0.9} roughness={0.22} />
        </mesh>
        <mesh rotation={[0, 0, -0.32]} position={[0.22, -0.05, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 0.46, 12]} />
          <meshStandardMaterial color="#a1a1aa" metalness={0.9} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.08, 0]}>
          <torusGeometry args={[0.048, 0.011, 10, 24, Math.PI * 1.4]} />
          <meshStandardMaterial color="#d4d4d8" metalness={0.92} roughness={0.18} />
        </mesh>
      </group>

      {/* Curved 3D Draped Garment Surface with Auto-Generated Bump Relief */}
      <mesh geometry={drapeGeo} castShadow>
        <meshPhysicalMaterial
          map={maps.colorMap}
          bumpMap={maps.bumpMap}
          bumpScale={0.048}
          roughness={0.68}
          metalness={0.04}
          sheen={0.4}
          sheenColor="#f4f4f5"
          sheenRoughness={0.72}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh geometry={drapeGeo} position={[0, 0, -0.045]} rotation={[0, Math.PI, 0]}>
        <meshPhysicalMaterial
          map={maps.colorMap}
          bumpMap={maps.bumpMap}
          bumpScale={0.036}
          color="#d4d4d8"
          roughness={0.75}
        />
      </mesh>
    </group>
  );
}

function SculptedDemoGarment3D({
  garmentType,
  hex,
  weaveBump,
}: {
  garmentType: 'jacket' | 'hoodie' | 'tshirt';
  hex: string;
  weaveBump: THREE.CanvasTexture;
}) {
  const isLongSleeve = garmentType !== 'tshirt';
  const isHoodie = garmentType === 'hoodie';
  const isJacket = garmentType === 'jacket';

  return (
    <group>
      {/* Matte Black Tailor Mannequin Neck Cap */}
      <mesh position={[0, 0.58, 0]}>
        <cylinderGeometry args={[0.13, 0.16, 0.14, 24]} />
        <meshStandardMaterial color="#18181b" roughness={0.55} metalness={0.25} />
      </mesh>

      <mesh scale={[1.18, 1.0, 0.62]} castShadow>
        <capsuleGeometry args={[0.32, 0.42, 16, 28]} />
        <meshPhysicalMaterial
          color={hex}
          roughness={isJacket ? 0.46 : 0.84}
          metalness={isJacket ? 0.1 : 0.02}
          sheen={0.55}
          sheenColor="#e4e4e7"
          sheenRoughness={0.75}
          bumpMap={weaveBump}
          bumpScale={0.014}
        />
      </mesh>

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
              roughness={isJacket ? 0.46 : 0.84}
              sheen={0.45}
              bumpMap={weaveBump}
              bumpScale={0.014}
            />
          </mesh>
        </group>
      ))}

      {isJacket && (
        <mesh position={[0, 0, 0.2]}>
          <boxGeometry args={[0.018, 0.84, 0.012]} />
          <meshStandardMaterial color="#a1a1aa" metalness={0.92} roughness={0.22} />
        </mesh>
      )}

      {isHoodie && (
        <>
          <mesh position={[0, 0.56, -0.12]} scale={[1.05, 0.95, 1.1]}>
            <sphereGeometry args={[0.25, 24, 24]} />
            <meshPhysicalMaterial color={hex} roughness={0.86} sheen={0.45} bumpMap={weaveBump} bumpScale={0.014} />
          </mesh>
          <mesh position={[0, -0.22, 0.2]}>
            <boxGeometry args={[0.46, 0.24, 0.045]} />
            <meshPhysicalMaterial color={hex} roughness={0.86} bumpMap={weaveBump} bumpScale={0.014} />
          </mesh>
        </>
      )}
    </group>
  );
}

function RackGarmentItem({
  garment,
  x,
  isSelected,
  fallbackColor,
  onSelect,
}: {
  garment: GarmentItem;
  x: number;
  isSelected: boolean;
  fallbackColor: string;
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
        <meshStandardMaterial color="#a1a1aa" metalness={0.9} roughness={0.22} />
      </mesh>
      <mesh castShadow>
        <boxGeometry args={[0.15, 0.86, 0.52]} />
        <meshStandardMaterial
          color={thumb ? '#ffffff' : fallbackColor}
          map={thumb || undefined}
          roughness={0.78}
        />
      </mesh>
      {isSelected && (
        <mesh position={[0, 0.445, 0]}>
          <boxGeometry args={[0.16, 0.025, 0.54]} />
          <meshStandardMaterial color="#d4b07a" metalness={0.85} roughness={0.25} />
        </mesh>
      )}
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
      heroRef.current.rotation.y += Math.min(0.05, delta) * 0.55;
      heroRef.current.position.y = 1.5 + Math.sin(t * 1.4) * 0.03;
    }
  });

  const rackItems = garments.slice(0, 6);

  return (
    <group position={[2.22, 0, -33.0]} rotation={[0, -0.56, 0]}>
      {/* Honed Dark Stone Boutique Plinth (NO neon ring!) */}
      <mesh position={[0, 0.18, 0.48]} castShadow receiveShadow>
        <cylinderGeometry args={[0.96, 1.04, 0.36, 48]} />
        <meshStandardMaterial color="#18181b" roughness={0.72} metalness={0.12} />
      </mesh>
      {/* Brushed Brass Plinth Collar */}
      <mesh position={[0, 0.362, 0.48]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.91, 0.95, 56]} />
        <meshStandardMaterial color="#8c7352" metalness={0.82} roughness={0.32} side={THREE.DoubleSide} />
      </mesh>

      {/* HERO 3D ROTATING GARMENT */}
      <group ref={heroRef} position={[0, 1.5, 0.48]}>
        {activeGarment.source === 'drive' && activeGarment.imageUrl ? (
          <RealPhotoGarment3D imageUrl={activeGarment.imageUrl} />
        ) : (
          <SculptedDemoGarment3D
            garmentType={activeGarment.garmentType}
            hex={colorObj.hex}
            weaveBump={weaveBump}
          />
        )}
      </group>

      {/* Minimalist Brushed-Black Steel Clothing Rack Behind */}
      <group position={[0, 0, -0.95]}>
        {[-1.35, 1.35].map((rx, i) => (
          <mesh key={i} position={[rx, 1.18, 0]} castShadow>
            <cylinderGeometry args={[0.024, 0.024, 2.36, 16]} />
            <meshStandardMaterial color="#27272a" metalness={0.85} roughness={0.28} />
          </mesh>
        ))}
        <mesh position={[0, 2.34, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.024, 0.024, 2.75, 16]} />
          <meshStandardMaterial color="#a1a1aa" metalness={0.92} roughness={0.2} />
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
              onSelect={() => onSelectGarment(idx)}
            />
          );
        })}
      </group>
    </group>
  );
}
