import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { SYSTEM_STYLES, type SystemStyleId } from '../../data/showcaseData';

export function SystemsCommandStation({ activeSystemId }: { activeSystemId: SystemStyleId }) {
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
    <group position={[-2.18, 0, -44.0]} rotation={[0, 0.56, 0]}>
      <mesh position={[0, 0.46, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.65, 0.92, 1.28]} />
        <meshPhysicalMaterial color="#090e1d" roughness={0.26} metalness={0.8} clearcoat={0.4} />
      </mesh>
      <mesh position={[0, 0.93, 0]}>
        <boxGeometry args={[2.68, 0.025, 1.32]} />
        <meshBasicMaterial color="#8b5cf6" />
      </mesh>

      {sys.bars.map((_, idx) => (
        <mesh
          key={idx}
          position={[-0.95 + idx * 0.38, 1.4, 0.08]}
          ref={(el) => {
            barRefs.current[idx] = el;
          }}
        >
          <boxGeometry args={[0.22, 1, 0.22]} />
          <meshPhysicalMaterial
            color={idx % 2 === 0 ? '#8b5cf6' : '#22d3ee'}
            emissive={idx % 2 === 0 ? '#8b5cf6' : '#22d3ee'}
            emissiveIntensity={0.55}
            roughness={0.2}
            clearcoat={0.8}
            transparent
            opacity={0.88}
          />
        </mesh>
      ))}

      <Line points={curvePoints} color="#38bdf8" lineWidth={2.5} />

      <mesh position={[0, 1.95, -0.45]}>
        <boxGeometry args={[2.55, 1.45, 0.05]} />
        <meshPhysicalMaterial
          color="#0b1328"
          metalness={0.85}
          roughness={0.18}
          clearcoat={0.6}
          emissive="#4c1d95"
          emissiveIntensity={0.2}
        />
      </mesh>

      <group ref={nodeGroupRef} position={[0, 2.85, 0]}>
        {[0, 1, 2].map((n) => {
          const ang = (n * Math.PI * 2) / 3;
          return (
            <mesh key={n} position={[Math.cos(ang) * 0.85, 0, Math.sin(ang) * 0.85]}>
              <octahedronGeometry args={[0.12, 0]} />
              <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={0.95} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

export function IptvCinemaArenaStation() {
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
    <group position={[2.12, 0, -55.0]} rotation={[0, -0.58, 0]}>
      <mesh position={[0, 1.95, -0.35]} rotation={[0, Math.PI, 0]}>
        <cylinderGeometry args={[2.5, 2.5, 1.85, 40, 1, true, -0.62, 1.24]} />
        <meshPhysicalMaterial
          color="#06191a"
          emissive="#10b981"
          emissiveIntensity={0.24}
          metalness={0.78}
          roughness={0.16}
          clearcoat={0.85}
          side={THREE.DoubleSide}
        />
      </mesh>

      <mesh position={[0, 2.9, -0.2]}>
        <boxGeometry args={[3.0, 0.055, 0.08]} />
        <meshBasicMaterial color="#10b981" />
      </mesh>
      <mesh position={[0, 1.0, -0.2]}>
        <boxGeometry args={[3.0, 0.055, 0.08]} />
        <meshBasicMaterial color="#22d3ee" />
      </mesh>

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
            emissiveIntensity={0.5}
          />
        </mesh>
      ))}

      <mesh ref={playPrismRef} position={[0, 1.95, 0.58]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.36, 0.55, 3]} />
        <meshPhysicalMaterial
          color="#10b981"
          emissive="#34d399"
          emissiveIntensity={1.1}
          roughness={0.15}
          metalness={0.45}
          clearcoat={0.9}
        />
      </mesh>

      <mesh ref={pulseRingRef} position={[0, 1.95, 0.52]}>
        <ringGeometry args={[0.54, 0.6, 48]} />
        <meshBasicMaterial color="#22d3ee" transparent opacity={0.75} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

export function WalkwayCorridor3D() {
  const archZs = [-5.5, -16.5, -27.5, -38.5, -49.5, -60.0];
  const archColors = ['#22d3ee', '#f59e0b', '#ec4899', '#38bdf8', '#8b5cf6', '#10b981'];

  return (
    <group>
      {/* Polished Dark Obsidian Studio Floor */}
      <mesh position={[0, -0.02, -32]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[60, 98]} />
        <meshPhysicalMaterial
          color="#04060d"
          roughness={0.34}
          metalness={0.55}
          clearcoat={0.45}
          clearcoatRoughness={0.3}
        />
      </mesh>

      {/* Central Catwalk Strip */}
      <mesh position={[0, -0.005, -32]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[2.55, 76]} />
        <meshPhysicalMaterial
          color="#090e1b"
          roughness={0.22}
          metalness={0.72}
          clearcoat={0.65}
        />
      </mesh>

      {/* Recessed Catwalk LED Rails */}
      {[-1.28, 1.28].map((rx, i) => (
        <mesh key={i} position={[rx, 0.01, -32]}>
          <boxGeometry args={[0.036, 0.018, 76]} />
          <meshBasicMaterial color={i === 0 ? '#22d3ee' : '#8b5cf6'} />
        </mesh>
      ))}

      <gridHelper args={[90, 90, '#141e34', '#090e1c']} position={[0, -0.01, -32]} />

      {/* Architectural Brushed-Metal Portal Arches */}
      {archZs.map((az, idx) => (
        <group key={az} position={[0, 0, az]}>
          <mesh position={[-4.0, 2.25, 0]} castShadow>
            <boxGeometry args={[0.15, 4.5, 0.2]} />
            <meshPhysicalMaterial color="#0e1424" metalness={0.85} roughness={0.24} clearcoat={0.3} />
          </mesh>
          <mesh position={[4.0, 2.25, 0]} castShadow>
            <boxGeometry args={[0.15, 4.5, 0.2]} />
            <meshPhysicalMaterial color="#0e1424" metalness={0.85} roughness={0.24} clearcoat={0.3} />
          </mesh>
          <mesh position={[0, 4.45, 0]}>
            <boxGeometry args={[8.15, 0.15, 0.2]} />
            <meshPhysicalMaterial color="#0e1424" metalness={0.85} roughness={0.24} clearcoat={0.3} />
          </mesh>
          <mesh position={[0, 4.35, 0]}>
            <boxGeometry args={[7.8, 0.022, 0.05]} />
            <meshBasicMaterial color={archColors[idx]} />
          </mesh>
        </group>
      ))}

      {/* Finale Circular Stage */}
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
