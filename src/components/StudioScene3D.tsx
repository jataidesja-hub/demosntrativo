import React, { Component, Suspense, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, Line, Sparkles, useTexture } from '@react-three/drei';
import * as THREE from 'three';

export interface StudioScene3DProps {
  scrollProgressRef: React.MutableRefObject<number>;
  activeChapterIndex: number;
}

const CAMERA_KEYFRAMES: Array<{
  pos: [number, number, number];
  lookAt: [number, number, number];
  accent: string;
}> = [
  // 0: Hero - Wide cinematic studio view framing the 3D Character Monolith & Orbital Ribbons
  { pos: [2.8, 1.9, 8.8], lookAt: [0.6, 1.35, 0], accent: '#22d3ee' },
  // 1: Sites & 3D - Sweep right to frame floating 3D Browser & Smartphone devices
  { pos: [-4.6, 2.5, 7.0], lookAt: [-2.4, 1.8, -1.6], accent: '#38bdf8' },
  // 2: Sistemas - Elevated command orbit over glowing 3D Data Pillars & Network Arcs
  { pos: [5.4, 4.3, 6.2], lookAt: [3.2, 1.5, -1.8], accent: '#8b5cf6' },
  // 3: IPTV 4K - Dramatic front-left cinema angle facing the 3D Curved 4K Screen Arena
  { pos: [-2.2, 2.2, 5.8], lookAt: [0.2, 2.1, -4.6], accent: '#10b981' },
  // 4: Simulador - Centered orbital angle on the interactive Holographic Blueprint Core
  { pos: [3.8, 3.0, 6.6], lookAt: [0, 1.9, -0.5], accent: '#f59e0b' },
  // 5: Sobre / Criador - Close dramatic hero orbit around the 3D Avatar Stage
  { pos: [-2.9, 1.85, 6.0], lookAt: [0, 1.5, 0], accent: '#a855f7' },
  // 6: Contato - Wide panoramic farewell view of the entire illuminated dark studio
  { pos: [0.0, 2.8, 10.4], lookAt: [0, 1.5, -1.2], accent: '#22d3ee' },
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

/** Central 3D Holographic Stage featuring the user's custom 3D character render + glowing orbital ribbons */
function AvatarHologramStage({
  scrollProgressRef,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const ringOuterRef = useRef<THREE.Mesh>(null);
  const ringInnerRef = useRef<THREE.Mesh>(null);
  const ribbon1Ref = useRef<THREE.Mesh>(null);
  const ribbon2Ref = useRef<THREE.Mesh>(null);

  const actionTexture = useTexture('/avatar/action-3d.jpg');

  useMemo(() => {
    actionTexture.colorSpace = THREE.SRGBColorSpace;
    actionTexture.anisotropy = 8;
  }, [actionTexture]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const p = scrollProgressRef.current;

    if (groupRef.current) {
      // Subtle breathing float and scroll-reactive gentle turn
      groupRef.current.position.y = 0.05 + Math.sin(t * 1.1) * 0.06;
      const targetRotY = -0.18 + Math.sin(p * Math.PI * 2) * 0.28 + state.pointer.x * 0.14;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotY,
        Math.min(1, delta * 3.5)
      );
    }
    if (ringOuterRef.current) {
      ringOuterRef.current.rotation.z = t * 0.22;
    }
    if (ringInnerRef.current) {
      ringInnerRef.current.rotation.z = -t * 0.35;
    }
    if (ribbon1Ref.current) {
      ribbon1Ref.current.rotation.y = t * 0.4;
      ribbon1Ref.current.rotation.x = Math.sin(t * 0.5) * 0.18 + 0.35;
    }
    if (ribbon2Ref.current) {
      ribbon2Ref.current.rotation.y = -t * 0.32;
      ribbon2Ref.current.rotation.z = Math.cos(t * 0.45) * 0.22 - 0.3;
    }
  });

  return (
    <group position={[0.4, 0, 0]} ref={groupRef}>
      {/* Obsidian Pedestal Base */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <cylinderGeometry args={[1.65, 1.9, 0.14, 48]} />
        <meshStandardMaterial
          color="#080d1a"
          metalness={0.85}
          roughness={0.22}
        />
      </mesh>

      {/* Outer Luminous Cyan Ring */}
      <mesh ref={ringOuterRef} position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.68, 1.76, 64]} />
        <meshBasicMaterial color="#22d3ee" transparent opacity={0.85} side={THREE.DoubleSide} />
      </mesh>

      {/* Inner Luminous Violet Ring */}
      <mesh ref={ringInnerRef} position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.22, 1.27, 64]} />
        <meshBasicMaterial color="#8b5cf6" transparent opacity={0.75} side={THREE.DoubleSide} />
      </mesh>

      {/* Volumetric Floor Glow */}
      <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.55, 48]} />
        <meshBasicMaterial color="#0ea5e9" transparent opacity={0.14} />
      </mesh>

      {/* 3D Floating Beveled Hologram Panel with User's Custom 3D Character */}
      <Float speed={1.6} rotationIntensity={0.08} floatIntensity={0.14}>
        <group position={[0, 1.72, 0]}>
          {/* Dark Chrome Frame Backing */}
          <mesh position={[0, 0, -0.06]}>
            <boxGeometry args={[2.16, 2.86, 0.07]} />
            <meshStandardMaterial
              color="#0b1121"
              metalness={0.92}
              roughness={0.18}
              emissive="#1e293b"
              emissiveIntensity={0.25}
            />
          </mesh>

          {/* Neon Edge Trim */}
          <mesh position={[0, 0, -0.05]}>
            <boxGeometry args={[2.22, 2.92, 0.03]} />
            <meshBasicMaterial color="#22d3ee" transparent opacity={0.28} />
          </mesh>

          {/* Textured 3D Character Front Plane */}
          <mesh position={[0, 0, 0.01]}>
            <planeGeometry args={[2.04, 2.74]} />
            <meshStandardMaterial
              map={actionTexture}
              roughness={0.35}
              metalness={0.1}
              emissive="#1e1b4b"
              emissiveIntensity={0.12}
            />
          </mesh>

          {/* Glass Specular Overlay */}
          <mesh position={[0, 0, 0.035]}>
            <planeGeometry args={[2.08, 2.78]} />
            <meshPhysicalMaterial
              color="#38bdf8"
              transparent
              opacity={0.06}
              roughness={0.1}
              metalness={0.2}
              clearcoat={1}
            />
          </mesh>
        </group>
      </Float>

      {/* Orbiting Translucent Glass Ribbons (Cyan & Violet) */}
      <mesh ref={ribbon1Ref} position={[0, 1.6, 0]}>
        <torusGeometry args={[1.95, 0.045, 16, 80, Math.PI * 1.15]} />
        <meshStandardMaterial
          color="#22d3ee"
          emissive="#22d3ee"
          emissiveIntensity={1.25}
          roughness={0.15}
          metalness={0.7}
          transparent
          opacity={0.72}
        />
      </mesh>
      <mesh ref={ribbon2Ref} position={[0, 1.55, 0]}>
        <torusGeometry args={[2.15, 0.04, 16, 80, Math.PI * 1.05]} />
        <meshStandardMaterial
          color="#8b5cf6"
          emissive="#8b5cf6"
          emissiveIntensity={1.2}
          roughness={0.15}
          metalness={0.7}
          transparent
          opacity={0.68}
        />
      </mesh>
    </group>
  );
}

/** Chapter 1 Cluster: Floating 3D Web Browser + 3D Smartphone Devices (Sites & 3D) */
function SitesCluster3D() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.position.y = 1.8 + Math.sin(t * 0.9) * 0.14;
      groupRef.current.rotation.y = 0.42 + Math.sin(t * 0.4) * 0.08;
    }
  });

  return (
    <group ref={groupRef} position={[-3.3, 1.8, -1.8]}>
      {/* Desktop 3D Hologram Window */}
      <group>
        <mesh>
          <boxGeometry args={[2.6, 1.65, 0.08]} />
          <meshStandardMaterial
            color="#0b1328"
            metalness={0.85}
            roughness={0.2}
            emissive="#0c4a6e"
            emissiveIntensity={0.22}
          />
        </mesh>
        {/* Top Browser Bar */}
        <mesh position={[0, 0.72, 0.05]}>
          <boxGeometry args={[2.46, 0.14, 0.02]} />
          <meshStandardMaterial color="#16233d" metalness={0.6} roughness={0.3} />
        </mesh>
        {/* Traffic light dots */}
        {[-1.08, -0.96, -0.84].map((x, idx) => (
          <mesh key={idx} position={[x, 0.72, 0.07]}>
            <sphereGeometry args={[0.032, 12, 12]} />
            <meshBasicMaterial color={idx === 0 ? '#f43f5e' : idx === 1 ? '#f59e0b' : '#10b981'} />
          </mesh>
        ))}
        {/* Hero UI Wireframe Block */}
        <mesh position={[-0.45, 0.12, 0.05]}>
          <boxGeometry args={[1.3, 0.72, 0.02]} />
          <meshStandardMaterial
            color="#22d3ee"
            emissive="#22d3ee"
            emissiveIntensity={0.65}
            transparent
            opacity={0.32}
          />
        </mesh>
        {/* Right Sidebar UI Card */}
        <mesh position={[0.72, 0.12, 0.05]}>
          <boxGeometry args={[0.8, 0.72, 0.02]} />
          <meshStandardMaterial
            color="#8b5cf6"
            emissive="#8b5cf6"
            emissiveIntensity={0.55}
            transparent
            opacity={0.32}
          />
        </mesh>
        {/* Bottom Cards Row */}
        {[-0.78, 0, 0.78].map((x, idx) => (
          <mesh key={idx} position={[x, -0.48, 0.05]}>
            <boxGeometry args={[0.68, 0.32, 0.02]} />
            <meshStandardMaterial
              color="#38bdf8"
              emissive="#38bdf8"
              emissiveIntensity={0.4}
              transparent
              opacity={0.25}
            />
          </mesh>
        ))}
      </group>

      {/* Floating 3D PWA Smartphone */}
      <Float speed={2.2} rotationIntensity={0.2} floatIntensity={0.2}>
        <group position={[1.45, -0.35, 0.65]} rotation={[0.08, -0.35, -0.06]}>
          <mesh>
            <boxGeometry args={[0.76, 1.48, 0.09]} />
            <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.18} />
          </mesh>
          <mesh position={[0, 0, 0.052]}>
            <planeGeometry args={[0.66, 1.34]} />
            <meshStandardMaterial
              color="#0ea5e9"
              emissive="#0284c7"
              emissiveIntensity={0.5}
              transparent
              opacity={0.42}
            />
          </mesh>
        </group>
      </Float>
    </group>
  );
}

/** Chapter 2 Cluster: 3D Data Pillars, Telemetry Nodes & Fiber Arcs (Sistemas Sob Medida) */
function SystemsCluster3D() {
  const pillarsRef = useRef<THREE.Group>(null);
  const bars = useMemo(
    () => [
      { x: -1.1, z: 0.4, h: 1.35, color: '#8b5cf6' },
      { x: -0.55, z: -0.2, h: 2.05, color: '#22d3ee' },
      { x: 0.0, z: 0.35, h: 1.65, color: '#38bdf8' },
      { x: 0.55, z: -0.35, h: 2.45, color: '#a855f7' },
      { x: 1.1, z: 0.15, h: 1.9, color: '#10b981' },
    ],
    []
  );

  const arcPoints = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.1, 1.45, 0.4),
      new THREE.Vector3(-0.3, 2.55, -0.1),
      new THREE.Vector3(0.55, 2.75, -0.35),
      new THREE.Vector3(1.1, 2.1, 0.15),
    ]);
    return curve.getPoints(32);
  }, []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (pillarsRef.current) {
      pillarsRef.current.rotation.y = -0.38 + Math.sin(t * 0.35) * 0.12;
    }
  });

  return (
    <group ref={pillarsRef} position={[3.6, 0.1, -2.0]}>
      {/* Base Platform */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[3.1, 0.12, 1.8]} />
        <meshStandardMaterial color="#0b1022" metalness={0.85} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0.07, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.95, 1.65]} />
        <meshBasicMaterial color="#8b5cf6" transparent opacity={0.12} />
      </mesh>

      {/* Luminous Data Pillars */}
      {bars.map((bar, i) => (
        <group key={i} position={[bar.x, bar.h / 2 + 0.08, bar.z]}>
          <mesh>
            <boxGeometry args={[0.34, bar.h, 0.34]} />
            <meshStandardMaterial
              color={bar.color}
              emissive={bar.color}
              emissiveIntensity={0.55}
              metalness={0.45}
              roughness={0.2}
              transparent
              opacity={0.78}
            />
          </mesh>
          {/* Floating Node Cap */}
          <mesh position={[0, bar.h / 2 + 0.14, 0]}>
            <octahedronGeometry args={[0.11, 0]} />
            <meshBasicMaterial color="#f8fafc" />
          </mesh>
        </group>
      ))}

      {/* Luminous Telemetry Curve */}
      <Line points={arcPoints} color="#22d3ee" lineWidth={2} transparent opacity={0.85} />
    </group>
  );
}

/** Chapter 3 Cluster: 3D Curved 4K Cinema Wall & Play Prism (Meu IPTV 4K) */
function IptvCinemaCluster3D() {
  const playPrismRef = useRef<THREE.Mesh>(null);
  const pulseRingRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (playPrismRef.current) {
      playPrismRef.current.rotation.y = t * 0.7;
      playPrismRef.current.position.y = 2.15 + Math.sin(t * 1.8) * 0.12;
    }
    if (pulseRingRef.current) {
      const s = 1 + (Math.sin(t * 2.2) + 1) * 0.09;
      pulseRingRef.current.scale.set(s, s, 1);
    }
  });

  return (
    <group position={[0.2, 0, -5.0]}>
      {/* Curved 4K Cinema Screen */}
      <mesh position={[0, 2.2, 0]} rotation={[0, Math.PI, 0]}>
        <cylinderGeometry args={[3.4, 3.4, 2.1, 40, 1, true, -0.58, 1.16]} />
        <meshStandardMaterial
          color="#071a1d"
          emissive="#10b981"
          emissiveIntensity={0.32}
          metalness={0.7}
          roughness={0.18}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Top & Bottom Neon Cinema Trim Bars */}
      <mesh position={[0, 3.28, -0.45]}>
        <boxGeometry args={[3.7, 0.06, 0.06]} />
        <meshBasicMaterial color="#10b981" />
      </mesh>
      <mesh position={[0, 1.12, -0.45]}>
        <boxGeometry args={[3.7, 0.06, 0.06]} />
        <meshBasicMaterial color="#22d3ee" />
      </mesh>

      {/* Floating 3D Play Prism */}
      <mesh ref={playPrismRef} position={[0, 2.15, 0.75]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.48, 0.72, 3]} />
        <meshStandardMaterial
          color="#10b981"
          emissive="#34d399"
          emissiveIntensity={1.1}
          metalness={0.4}
          roughness={0.15}
        />
      </mesh>

      {/* Signal Pulse Ring */}
      <mesh ref={pulseRingRef} position={[0, 2.15, 0.7]}>
        <ringGeometry args={[0.72, 0.79, 48]} />
        <meshBasicMaterial color="#22d3ee" transparent opacity={0.7} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

/** Chapter 4 Accent: Floating Holographic Blueprint Core */
function BlueprintCore3D({ activeChapterIndex }: { activeChapterIndex: number }) {
  const coreRef = useRef<THREE.Mesh>(null);
  const outerRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const speed = activeChapterIndex === 4 ? 1.1 : 0.35;
    if (coreRef.current) {
      coreRef.current.rotation.x = t * speed * 0.6;
      coreRef.current.rotation.y = t * speed;
    }
    if (outerRef.current) {
      outerRef.current.rotation.y = -t * speed * 0.5;
      outerRef.current.rotation.z = t * 0.25;
    }
  });

  return (
    <group position={[-2.9, 3.3, 1.8]}>
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[0.52, 0]} />
        <meshStandardMaterial
          color="#f59e0b"
          emissive="#f59e0b"
          emissiveIntensity={0.65}
          wireframe
        />
      </mesh>
      <mesh ref={outerRef}>
        <torusGeometry args={[0.85, 0.018, 12, 48]} />
        <meshBasicMaterial color="#22d3ee" transparent opacity={0.55} />
      </mesh>
    </group>
  );
}

/** Smooth Scroll-Driven Camera Choreography + Dynamic Accent Lighting */
function CameraRig({
  scrollProgressRef,
  activeChapterIndex,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  activeChapterIndex: number;
}) {
  const { camera } = useThree();
  const currentPos = useRef(new THREE.Vector3(...CAMERA_KEYFRAMES[0].pos));
  const currentLook = useRef(new THREE.Vector3(...CAMERA_KEYFRAMES[0].lookAt));
  const accentLightRef = useRef<THREE.PointLight>(null);
  const targetColor = useMemo(() => new THREE.Color('#22d3ee'), []);

  useFrame((state, delta) => {
    const progress = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);
    const maxIdx = CAMERA_KEYFRAMES.length - 1;
    const scaled = progress * maxIdx;
    const idxA = Math.floor(scaled);
    const idxB = Math.min(maxIdx, idxA + 1);
    const frac = scaled - idxA;
    // Smoothstep easing between chapter keyframes
    const ease = frac * frac * (3 - 2 * frac);

    const kfA = CAMERA_KEYFRAMES[idxA];
    const kfB = CAMERA_KEYFRAMES[idxB];

    const pointerX = state.pointer.x * 0.45;
    const pointerY = state.pointer.y * 0.25;

    const tx = THREE.MathUtils.lerp(kfA.pos[0], kfB.pos[0], ease) + pointerX;
    const ty = THREE.MathUtils.lerp(kfA.pos[1], kfB.pos[1], ease) + pointerY;
    const tz = THREE.MathUtils.lerp(kfA.pos[2], kfB.pos[2], ease);

    const lx = THREE.MathUtils.lerp(kfA.lookAt[0], kfB.lookAt[0], ease);
    const ly = THREE.MathUtils.lerp(kfA.lookAt[1], kfB.lookAt[1], ease);
    const lz = THREE.MathUtils.lerp(kfA.lookAt[2], kfB.lookAt[2], ease);

    const damp = Math.min(1, delta * 3.8);
    currentPos.current.lerp(new THREE.Vector3(tx, ty, tz), damp);
    currentLook.current.lerp(new THREE.Vector3(lx, ly, lz), damp);

    camera.position.copy(currentPos.current);
    camera.lookAt(currentLook.current);

    if (accentLightRef.current) {
      const kfColor = CAMERA_KEYFRAMES[activeChapterIndex]?.accent ?? '#22d3ee';
      targetColor.set(kfColor);
      accentLightRef.current.color.lerp(targetColor, damp);
    }
  });

  return (
    <pointLight
      ref={accentLightRef}
      position={[0, 5.2, 3.2]}
      intensity={28}
      distance={22}
      color="#22d3ee"
    />
  );
}

/** Dark Reflective Cyber Grid Floor */
function ObsidianFloor() {
  return (
    <group position={[0, -0.12, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[70, 70]} />
        <meshStandardMaterial color="#05070e" roughness={0.55} metalness={0.4} />
      </mesh>
      <gridHelper args={[46, 46, '#1e293b', '#0f172a']} position={[0, 0.01, 0]} />
    </group>
  );
}

export function StudioScene3D({
  scrollProgressRef,
  activeChapterIndex,
}: StudioScene3DProps) {
  return (
    <WebGLErrorBoundary>
      <div className="fixed inset-0 z-0 pointer-events-none">
        <Canvas
          dpr={[1, 1.75]}
          camera={{ position: CAMERA_KEYFRAMES[0].pos, fov: 44, near: 0.1, far: 100 }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            alpha: false,
          }}
        >
          <color attach="background" args={['#05070e']} />
          <fog attach="fog" args={['#05070e', 11, 28]} />

          <ambientLight intensity={0.45} color="#cbd5e1" />
          <directionalLight position={[6, 10, 6]} intensity={1.3} color="#e0f2fe" />
          <pointLight position={[-6, 4, 2]} intensity={18} distance={18} color="#22d3ee" />
          <pointLight position={[6, 3.5, -2]} intensity={16} distance={18} color="#8b5cf6" />
          <pointLight position={[0, 3, -6]} intensity={14} distance={15} color="#10b981" />

          <CameraRig
            scrollProgressRef={scrollProgressRef}
            activeChapterIndex={activeChapterIndex}
          />

          <Suspense fallback={null}>
            <AvatarHologramStage scrollProgressRef={scrollProgressRef} />
          </Suspense>

          <SitesCluster3D />
          <SystemsCluster3D />
          <IptvCinemaCluster3D />
          <BlueprintCore3D activeChapterIndex={activeChapterIndex} />
          <ObsidianFloor />

          <Sparkles
            count={130}
            scale={[20, 10, 20]}
            size={2.1}
            speed={0.35}
            opacity={0.45}
            color="#38bdf8"
          />
          <Sparkles
            count={70}
            scale={[18, 8, 18]}
            size={1.7}
            speed={0.25}
            opacity={0.38}
            color="#a855f7"
          />
        </Canvas>

        {/* Subtle radial dark vignette for crisp UI text legibility over 3D scene */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 75% 70% at 50% 45%, rgba(5,7,14,0.12) 0%, rgba(5,7,14,0.68) 100%)',
          }}
        />
      </div>
    </WebGLErrorBoundary>
  );
}
