import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { SYSTEM_STYLES, type SystemStyleId } from '../../data/showcaseData';

/** Procedural realistic dark architectural honed concrete & smoked oak textures */
function useArchitecturalTextures() {
  return useMemo(() => {
    // 1. Honed dark slate / micro-cement floor texture
    const fCanvas = document.createElement('canvas');
    fCanvas.width = 512;
    fCanvas.height = 512;
    const fCtx = fCanvas.getContext('2d')!;
    fCtx.fillStyle = '#101114';
    fCtx.fillRect(0, 0, 512, 512);

    // Organic trowel / stone clouding
    for (let i = 0; i < 420; i++) {
      const x = (i * 157) % 512;
      const y = (i * 263) % 512;
      const r = 18 + (i % 40);
      const lum = 14 + (i % 10);
      const g = fCtx.createRadialGradient(x, y, 2, x, y, r);
      g.addColorStop(0, `rgba(${lum + 6}, ${lum + 6}, ${lum + 8}, 0.16)`);
      g.addColorStop(1, 'rgba(16,17,20,0)');
      fCtx.fillStyle = g;
      fCtx.fillRect(x - r, y - r, r * 2, r * 2);
    }

    // Subtle architectural stone slab joints
    fCtx.strokeStyle = 'rgba(0,0,0,0.45)';
    fCtx.lineWidth = 2;
    for (let k = 0; k < 512; k += 128) {
      fCtx.beginPath();
      fCtx.moveTo(k, 0);
      fCtx.lineTo(k, 512);
      fCtx.stroke();
      fCtx.beginPath();
      fCtx.moveTo(0, k);
      fCtx.lineTo(512, k);
      fCtx.stroke();
    }

    const stoneTex = new THREE.CanvasTexture(fCanvas);
    stoneTex.colorSpace = THREE.SRGBColorSpace;
    stoneTex.wrapS = THREE.RepeatWrapping;
    stoneTex.wrapT = THREE.RepeatWrapping;
    stoneTex.repeat.set(16, 28);
    stoneTex.anisotropy = 8;

    // 2. Smoked walnut timber texture
    const wCanvas = document.createElement('canvas');
    wCanvas.width = 512;
    wCanvas.height = 512;
    const wCtx = wCanvas.getContext('2d')!;
    wCtx.fillStyle = '#1d1612';
    wCtx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 2) {
      const wave = Math.sin(y * 0.04) * 8 + Math.cos(y * 0.015) * 5;
      const lum = Math.floor(28 + (wave + 13) * 0.7);
      wCtx.fillStyle = `rgb(${lum + 10}, ${lum + 2}, ${Math.max(8, lum - 5)})`;
      wCtx.fillRect(0, y, 512, 2);
    }
    const walnutTex = new THREE.CanvasTexture(wCanvas);
    walnutTex.colorSpace = THREE.SRGBColorSpace;
    walnutTex.wrapS = THREE.RepeatWrapping;
    walnutTex.wrapT = THREE.RepeatWrapping;

    return { stoneTex, walnutTex };
  }, []);
}

export function SystemsCommandStation({ activeSystemId }: { activeSystemId: SystemStyleId }) {
  const sys = SYSTEM_STYLES.find((s) => s.id === activeSystemId) ?? SYSTEM_STYLES[0];
  const barRefs = useRef<Array<THREE.Mesh | null>>([]);
  const { walnutTex } = useArchitecturalTextures();

  const curvePoints = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.92, 1.38, 0.08),
      new THREE.Vector3(-0.32, 1.88, 0.05),
      new THREE.Vector3(0.32, 2.08, 0.08),
      new THREE.Vector3(0.92, 2.38, 0.08),
    ]);
    return curve.getPoints(28);
  }, []);

  useFrame((_, delta) => {
    const dt = Math.min(0.05, delta);
    barRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const targetH = (sys.bars[i] ?? 0.5) * 1.35;
      mesh.scale.y = THREE.MathUtils.lerp(mesh.scale.y, targetH, dt * 6);
      mesh.position.y = 0.94 + mesh.scale.y / 2;
    });
  });

  return (
    <group position={[-2.25, 0, -44.0]} rotation={[0, 0.54, 0]}>
      {/* Architectural Smoked Walnut & Matte Steel Executive Desk */}
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.65, 0.9, 1.2]} />
        <meshStandardMaterial map={walnutTex} roughness={0.58} metalness={0.12} />
      </mesh>
      <mesh position={[0, 0.91, 0]}>
        <boxGeometry args={[2.7, 0.035, 1.24]} />
        <meshStandardMaterial color="#18181b" roughness={0.38} metalness={0.55} />
      </mesh>

      {/* Architectural Brushed Brass & Graphite 3D Metric Bars */}
      {sys.bars.map((_, idx) => (
        <mesh
          key={idx}
          position={[-0.92 + idx * 0.365, 1.3, 0.1]}
          castShadow
          ref={(el) => {
            barRefs.current[idx] = el;
          }}
        >
          <boxGeometry args={[0.2, 1, 0.2]} />
          <meshStandardMaterial
            color={idx === sys.bars.length - 1 ? '#d4b07a' : '#3f3f46'}
            metalness={0.78}
            roughness={0.28}
          />
        </mesh>
      ))}

      {/* Subtle Warm Gold Trend Wire */}
      <Line points={curvePoints} color="#d4b07a" lineWidth={1.8} />

      {/* Ultra-Thin Matte Black Studio Display Monitor */}
      <mesh position={[0, 1.92, -0.44]} castShadow>
        <boxGeometry args={[2.5, 1.38, 0.04]} />
        <meshStandardMaterial color="#121215" metalness={0.6} roughness={0.25} />
      </mesh>
      <mesh position={[0, 1.92, -0.415]}>
        <planeGeometry args={[2.38, 1.26]} />
        <meshStandardMaterial color="#0b0c10" roughness={0.18} metalness={0.35} />
      </mesh>
    </group>
  );
}

export function IptvCinemaArenaStation() {
  const { walnutTex } = useArchitecturalTextures();

  return (
    <group position={[2.2, 0, -55.0]} rotation={[0, -0.56, 0]}>
      {/* Acoustic Smoked-Walnut Slatted Home Theater Backdrop Wall */}
      <mesh position={[0, 1.75, -0.52]} castShadow receiveShadow>
        <boxGeometry args={[3.5, 3.5, 0.1]} />
        <meshStandardMaterial color="#0e0e11" roughness={0.85} />
      </mesh>
      {Array.from({ length: 17 }).map((_, i) => (
        <mesh key={i} position={[-1.6 + i * 0.2, 1.75, -0.44]} castShadow>
          <boxGeometry args={[0.09, 3.4, 0.07]} />
          <meshStandardMaterial map={walnutTex} roughness={0.62} />
        </mesh>
      ))}

      {/* Ultra-Thin Matte-Black 4K OLED Cinema Display */}
      <mesh position={[0, 1.92, -0.34]} castShadow>
        <boxGeometry args={[2.86, 1.62, 0.045]} />
        <meshStandardMaterial color="#09090b" metalness={0.7} roughness={0.22} />
      </mesh>
      {/* Glossy OLED Screen Glass Surface */}
      <mesh position={[0, 1.92, -0.312]}>
        <planeGeometry args={[2.76, 1.52]} />
        <meshPhysicalMaterial
          color="#0a0c10"
          roughness={0.08}
          metalness={0.25}
          clearcoat={0.9}
          emissive="#1c1917"
          emissiveIntensity={0.35}
        />
      </mesh>

      {/* Low-Profile Walnut & Black-Steel Media Console + Dolby Soundbar */}
      <mesh position={[0, 0.34, -0.1]} castShadow receiveShadow>
        <boxGeometry args={[3.1, 0.68, 0.65]} />
        <meshStandardMaterial map={walnutTex} roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.75, -0.02]} castShadow>
        <boxGeometry args={[1.65, 0.1, 0.14]} />
        <meshStandardMaterial color="#18181b" metalness={0.65} roughness={0.35} />
      </mesh>
      {/* Subtle Warm-White Power Indicator Dot */}
      <mesh position={[0, 0.75, 0.055]}>
        <sphereGeometry args={[0.012, 10, 10]} />
        <meshBasicMaterial color="#f5e6cc" />
      </mesh>
    </group>
  );
}

export function WalkwayCorridor3D() {
  const { stoneTex, walnutTex } = useArchitecturalTextures();
  const archZs = [-5.5, -16.5, -27.5, -38.5, -49.5, -60.0];

  return (
    <group>
      {/* Realistic Matte Dark Honed Basalt / Architectural Concrete Floor (ZERO mirror blobs, ZERO neon!) */}
      <mesh position={[0, -0.01, -32]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[56, 98]} />
        <meshStandardMaterial
          map={stoneTex}
          roughness={0.82}
          metalness={0.08}
        />
      </mesh>

      {/* Subtle Darker Smoked-Slate Center Gallery Runner */}
      <mesh position={[0, -0.002, -32]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[2.4, 74]} />
        <meshStandardMaterial color="#0d0e11" roughness={0.78} metalness={0.1} />
      </mesh>
      {/* Brushed Dark-Bronze Architectural Floor Trim Strips (NO neon!) */}
      {[-1.21, 1.21].map((rx, i) => (
        <mesh key={i} position={[rx, 0.003, -32]}>
          <boxGeometry args={[0.022, 0.006, 74]} />
          <meshStandardMaterial color="#786348" metalness={0.82} roughness={0.34} />
        </mesh>
      ))}

      {/* Architectural Matte Plaster & Smoked-Oak Gallery Portal Frames with Warm Recessed Track Lighting */}
      {archZs.map((az) => (
        <group key={az} position={[0, 0, az]}>
          {/* Matte Charcoal Concrete Columns */}
          <mesh position={[-4.2, 2.35, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.26, 4.7, 0.34]} />
            <meshStandardMaterial color="#16171b" roughness={0.88} metalness={0.05} />
          </mesh>
          <mesh position={[4.2, 2.35, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.26, 4.7, 0.34]} />
            <meshStandardMaterial color="#16171b" roughness={0.88} metalness={0.05} />
          </mesh>
          {/* Warm Smoked Walnut Overhead Beam */}
          <mesh position={[0, 4.6, 0]}>
            <boxGeometry args={[8.66, 0.24, 0.34]} />
            <meshStandardMaterial map={walnutTex} roughness={0.62} />
          </mesh>
          {/* Subtle Recessed Warm 3000K Architectural Linear Fixture */}
          <mesh position={[0, 4.46, 0]}>
            <boxGeometry args={[5.2, 0.018, 0.035]} />
            <meshBasicMaterial color="#f5e6cf" />
          </mesh>
        </group>
      ))}

      {/* Finale Minimalist Circular Honed Stone Plinth */}
      <mesh position={[0, 0.02, -64]} receiveShadow>
        <cylinderGeometry args={[1.6, 1.65, 0.04, 56]} />
        <meshStandardMaterial color="#15161a" roughness={0.76} metalness={0.12} />
      </mesh>
    </group>
  );
}
