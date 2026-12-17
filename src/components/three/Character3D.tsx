import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export interface Character3DProps {
  scrollProgressRef: React.MutableRefObject<number>;
}

/**
 * Computes exact character world position (x, z), station turn yaw, and presentation side.
 */
export function getCharacterPathState(progress: number): {
  x: number;
  z: number;
  stationYaw: number;
  presentSide: -1 | 0 | 1;
} {
  const p = THREE.MathUtils.clamp(progress, 0, 1);

  const waypoints: Array<{
    p: number;
    x: number;
    z: number;
    yaw: number;
    side: -1 | 0 | 1;
  }> = [
    { p: 0.0, x: 0.46, z: 0.0, yaw: -0.14, side: 0 },      // Hero: face close-up
    { p: 0.06, x: 0.4, z: -0.55, yaw: -0.22, side: 0 },    // Pull-back beat
    { p: 0.167, x: -0.42, z: -11.0, yaw: 0.68, side: 1 },  // Biblioteca: presents shelf on right
    { p: 0.333, x: 0.45, z: -22.0, yaw: -0.7, side: -1 },  // Música: presents discs on left
    { p: 0.5, x: -0.45, z: -33.0, yaw: 0.65, side: 1 },    // Moda 3D: presents clothing on right
    { p: 0.667, x: 0.45, z: -44.0, yaw: -0.66, side: -1 }, // Sistemas: presents console on left
    { p: 0.833, x: -0.55, z: -55.0, yaw: 0.55, side: 1 },  // IPTV 4K: presents cinema on right
    { p: 1.0, x: 0.0, z: -64.0, yaw: 0.0, side: 0 },       // Finale facing camera
  ];

  let segIdx = 0;
  for (let i = 0; i < waypoints.length - 1; i++) {
    if (p >= waypoints[i].p && p <= waypoints[i + 1].p) {
      segIdx = i;
      break;
    }
  }

  const a = waypoints[segIdx];
  const b = waypoints[Math.min(waypoints.length - 1, segIdx + 1)];
  const span = Math.max(0.0001, b.p - a.p);
  const t = THREE.MathUtils.clamp((p - a.p) / span, 0, 1);
  const smooth = t * t * (3 - 2 * t);

  return {
    x: THREE.MathUtils.lerp(a.x, b.x, smooth),
    z: THREE.MathUtils.lerp(a.z, b.z, smooth),
    stationYaw: THREE.MathUtils.lerp(a.yaw, b.yaw, smooth),
    presentSide: t > 0.5 ? b.side : a.side,
  };
}

/**
 * Generates high-resolution 1024x1024 realistic skin/facial texture + procedural leather grain bump map.
 */
function useRealisticCharacterTextures() {
  return useMemo(() => {
    // 1. High-Res Stylized-Realistic Face Texture matching user's uploaded photos
    const fCanvas = document.createElement('canvas');
    fCanvas.width = 1024;
    fCanvas.height = 1024;
    const ctx = fCanvas.getContext('2d')!;

    // Warm olive-brown skin tones with natural lighting gradients
    const skinGrad = ctx.createLinearGradient(0, 0, 0, 1024);
    skinGrad.addColorStop(0, '#c68963');
    skinGrad.addColorStop(0.42, '#ba7c56');
    skinGrad.addColorStop(0.75, '#aa6d4a');
    skinGrad.addColorStop(1, '#8e5738');
    ctx.fillStyle = skinGrad;
    ctx.fillRect(0, 0, 1024, 1024);

    // Subtle organic skin micro-variation (prevents plastic look!)
    for (let i = 0; i < 4200; i++) {
      const px = (i * 197) % 1024;
      const py = (i * 353) % 1024;
      const alpha = 0.025 + (i % 4) * 0.008;
      ctx.fillStyle = i % 2 === 0 ? `rgba(255,215,185,${alpha})` : `rgba(85,45,25,${alpha})`;
      ctx.fillRect(px, py, 2, 2);
    }

    // Cheek & forehead subsurface warmth
    const foreheadGlow = ctx.createRadialGradient(512, 370, 24, 512, 370, 175);
    foreheadGlow.addColorStop(0, 'rgba(244, 185, 146, 0.24)');
    foreheadGlow.addColorStop(1, 'rgba(186, 124, 86, 0)');
    ctx.fillStyle = foreheadGlow;
    ctx.fillRect(300, 190, 424, 340);

    // Warm cheek blush & nasolabial shading
    [418, 606].forEach((cx) => {
      const g = ctx.createRadialGradient(cx, 545, 12, cx, 545, 78);
      g.addColorStop(0, 'rgba(176, 92, 68, 0.19)');
      g.addColorStop(1, 'rgba(176, 92, 68, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(cx - 85, 460, 170, 170);
    });

    // Natural tapered hairline & sides fade
    const topFade = ctx.createLinearGradient(0, 0, 0, 310);
    topFade.addColorStop(0, '#0f1116');
    topFade.addColorStop(0.66, '#14171e');
    topFade.addColorStop(1, 'rgba(20,23,30,0)');
    ctx.fillStyle = topFade;
    ctx.fillRect(0, 0, 1024, 310);

    // Side taper fade
    [195, 829].forEach((sx) => {
      const sg = ctx.createRadialGradient(sx, 455, 40, sx, 455, 200);
      sg.addColorStop(0, 'rgba(18, 20, 26, 0.78)');
      sg.addColorStop(0.55, 'rgba(18, 20, 26, 0.42)');
      sg.addColorStop(1, 'rgba(18, 20, 26, 0)');
      ctx.fillStyle = sg;
      ctx.fillRect(0, 220, 1024, 490);
    });

    // Realistic short trimmed jawline beard with soft stubble gradient + micro-hairs
    ctx.save();
    const beardPath = new Path2D();
    beardPath.moveTo(318, 535);
    beardPath.quadraticCurveTo(350, 738, 512, 766);
    beardPath.quadraticCurveTo(674, 738, 706, 535);
    beardPath.lineTo(676, 535);
    beardPath.quadraticCurveTo(646, 682, 512, 702);
    beardPath.quadraticCurveTo(378, 682, 348, 535);
    beardPath.closePath();

    ctx.fillStyle = 'rgba(20, 21, 27, 0.76)';
    ctx.fill(beardPath);

    // Chin fullness
    const chinGrad = ctx.createRadialGradient(512, 725, 22, 512, 725, 118);
    chinGrad.addColorStop(0, 'rgba(18, 19, 25, 0.85)');
    chinGrad.addColorStop(1, 'rgba(18, 19, 25, 0)');
    ctx.fillStyle = chinGrad;
    ctx.fillRect(370, 620, 284, 180);

    // Realistic trimmed mustache
    ctx.fillStyle = 'rgba(19, 20, 26, 0.88)';
    ctx.beginPath();
    ctx.moveTo(426, 612);
    ctx.quadraticCurveTo(468, 586, 512, 598);
    ctx.quadraticCurveTo(556, 586, 598, 612);
    ctx.quadraticCurveTo(556, 626, 512, 617);
    ctx.quadraticCurveTo(468, 626, 426, 612);
    ctx.closePath();
    ctx.fill();

    // Signature soul patch below lower lip
    ctx.beginPath();
    ctx.ellipse(512, 676, 22, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Fine beard stubble micro-dots along cheek transition
    ctx.fillStyle = 'rgba(15, 16, 21, 0.55)';
    for (let i = 0; i < 650; i++) {
      const angle = (i / 650) * Math.PI;
      const rad = 165 + ((i * 31) % 34);
      const bx = 512 + Math.cos(angle) * rad * 1.12;
      const by = 545 + Math.sin(angle) * rad * 1.16;
      ctx.fillRect(bx, by, 2.5, 2.5);
    }

    // Realistic warm lips with natural highlight
    const lipGrad = ctx.createLinearGradient(0, 624, 0, 660);
    lipGrad.addColorStop(0, '#85463b');
    lipGrad.addColorStop(0.5, '#9d594b');
    lipGrad.addColorStop(1, '#793d33');
    ctx.fillStyle = lipGrad;
    ctx.beginPath();
    ctx.moveTo(444, 636);
    ctx.quadraticCurveTo(512, 622, 580, 634);
    ctx.quadraticCurveTo(512, 662, 444, 636);
    ctx.closePath();
    ctx.fill();

    // Subtle lip parting line (warm half-smile)
    ctx.strokeStyle = 'rgba(52, 23, 18, 0.72)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(440, 635);
    ctx.quadraticCurveTo(512, 650, 585, 632);
    ctx.stroke();

    // Eye socket ambient occlusion
    [428, 596].forEach((ex) => {
      const eg = ctx.createRadialGradient(ex, 476, 10, ex, 476, 56);
      eg.addColorStop(0, 'rgba(78, 40, 24, 0.34)');
      eg.addColorStop(1, 'rgba(78, 40, 24, 0)');
      ctx.fillStyle = eg;
      ctx.fillRect(ex - 60, 415, 120, 120);
    });
    ctx.restore();

    const faceTex = new THREE.CanvasTexture(fCanvas);
    faceTex.colorSpace = THREE.SRGBColorSpace;
    faceTex.anisotropy = 8;

    // 2. Procedural Matte Leather Grain Bump Map for the Bomber Jacket
    const lCanvas = document.createElement('canvas');
    lCanvas.width = 256;
    lCanvas.height = 256;
    const lCtx = lCanvas.getContext('2d')!;
    lCtx.fillStyle = '#808080';
    lCtx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2400; i++) {
      const lx = (i * 73) % 256;
      const ly = (i * 139) % 256;
      const shade = 105 + ((i * 29) % 45);
      lCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
      lCtx.beginPath();
      lCtx.arc(lx, ly, 1.5 + (i % 3) * 0.7, 0, Math.PI * 2);
      lCtx.fill();
    }
    const leatherBump = new THREE.CanvasTexture(lCanvas);
    leatherBump.wrapS = THREE.RepeatWrapping;
    leatherBump.wrapT = THREE.RepeatWrapping;
    leatherBump.repeat.set(4, 4);

    return { faceTex, leatherBump };
  }, []);
}

export function Character3D({ scrollProgressRef }: Character3DProps) {
  const rootRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftEyeLidRef = useRef<THREE.Mesh>(null);
  const rightEyeLidRef = useRef<THREE.Mesh>(null);

  const leftArmRef = useRef<THREE.Group>(null);
  const leftForearmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const rightForearmRef = useRef<THREE.Group>(null);

  const leftLegRef = useRef<THREE.Group>(null);
  const leftShinRef = useRef<THREE.Group>(null);
  const leftFootRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const rightShinRef = useRef<THREE.Group>(null);
  const rightFootRef = useRef<THREE.Group>(null);

  const prevPosRef = useRef({ x: 0.46, z: 0 });
  const stridePhaseRef = useRef(0);
  const smoothWalkAmpRef = useRef(0);
  const smoothYawRef = useRef(-0.14);

  const { faceTex, leatherBump } = useRealisticCharacterTextures();

  // Dense natural short curly black hair clusters
  const curlyHairClusters = useMemo(() => {
    const items: Array<{ pos: [number, number, number]; r: number }> = [];
    const count = 92;
    for (let i = 0; i < count; i++) {
      const t = i / count;
      const phi = Math.acos(1 - t * 0.64);
      const theta = i * 2.39996;
      const x = Math.sin(phi) * Math.cos(theta) * 0.162;
      const y = Math.cos(phi) * 0.194 + 0.03;
      const z = Math.sin(phi) * Math.sin(theta) * 0.172 - 0.015;
      if (z > 0.112 && y < 0.142) continue;
      items.push({
        pos: [x, y, z],
        r: 0.026 + ((i * 11) % 5) * 0.0028,
      });
    }
    return items;
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    const t = state.clock.getElapsedTime();
    const progress = scrollProgressRef.current;

    const path = getCharacterPathState(progress);

    if (rootRef.current) {
      rootRef.current.position.x = THREE.MathUtils.lerp(rootRef.current.position.x, path.x, dt * 7);
      rootRef.current.position.z = THREE.MathUtils.lerp(rootRef.current.position.z, path.z, dt * 7);

      const dx = rootRef.current.position.x - prevPosRef.current.x;
      const dz = rootRef.current.position.z - prevPosRef.current.z;
      const distMoved = Math.hypot(dx, dz);
      const speed = distMoved / Math.max(0.001, dt);

      prevPosRef.current.x = rootRef.current.position.x;
      prevPosRef.current.z = rootRef.current.position.z;

      const dirSign = dz <= 0 ? 1 : -1;
      stridePhaseRef.current += distMoved * 2.75 * dirSign;

      const targetWalkAmp = THREE.MathUtils.clamp(speed * 0.24, 0, 1);
      smoothWalkAmpRef.current = THREE.MathUtils.lerp(
        smoothWalkAmpRef.current,
        targetWalkAmp,
        dt * 9
      );

      let targetYaw = path.stationYaw;
      if (speed > 0.62 && progress > 0.04 && progress < 0.96) {
        targetYaw = Math.atan2(dx, dz);
      }

      let diff = targetYaw - smoothYawRef.current;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      smoothYawRef.current += diff * Math.min(1, dt * 5.4);
      rootRef.current.rotation.y = smoothYawRef.current;
    }

    const walk = smoothWalkAmpRef.current;
    const phase = stridePhaseRef.current;
    const swing = Math.sin(phase);
    const cosSwing = Math.cos(phase);

    if (bodyRef.current) {
      const strideBob = Math.abs(Math.sin(phase)) * 0.046 * walk;
      const idleBreath = Math.sin(t * 2.0) * 0.007 * (1 - walk * 0.6);
      bodyRef.current.position.y = strideBob + idleBreath;
    }

    if (torsoRef.current) {
      torsoRef.current.rotation.x = walk * 0.075 + Math.sin(t * 1.7) * 0.01;
      torsoRef.current.rotation.y = -swing * 0.1 * walk;
    }

    // Realistic heel-to-toe walking legs + ankles
    if (leftLegRef.current && rightLegRef.current) {
      leftLegRef.current.rotation.x = swing * 0.54 * walk;
      rightLegRef.current.rotation.x = -swing * 0.54 * walk;
    }
    if (leftShinRef.current && rightShinRef.current) {
      leftShinRef.current.rotation.x = Math.max(0, -cosSwing * 0.62 + 0.1) * walk;
      rightShinRef.current.rotation.x = Math.max(0, cosSwing * 0.62 + 0.1) * walk;
    }
    if (leftFootRef.current && rightFootRef.current) {
      leftFootRef.current.rotation.x = -swing * 0.18 * walk;
      rightFootRef.current.rotation.x = swing * 0.18 * walk;
    }

    // Natural arm swing + presentation gesture when stopped at a showcase
    const presentBlend = (1 - walk) * (progress > 0.08 && progress < 0.94 ? 1 : 0);
    if (leftArmRef.current && rightArmRef.current) {
      const leftPresent = path.presentSide === -1 ? -0.44 * presentBlend : 0;
      const rightPresent = path.presentSide === 1 ? -0.44 * presentBlend : 0;

      leftArmRef.current.rotation.x = -swing * 0.44 * walk + leftPresent + Math.sin(t * 1.5) * 0.018;
      leftArmRef.current.rotation.z = 0.07 + (path.presentSide === -1 ? 0.16 * presentBlend : 0);

      rightArmRef.current.rotation.x = swing * 0.44 * walk + rightPresent - Math.sin(t * 1.5) * 0.018;
      rightArmRef.current.rotation.z = -0.07 - (path.presentSide === 1 ? 0.16 * presentBlend : 0);
    }
    if (leftForearmRef.current && rightForearmRef.current) {
      const leftElbow = path.presentSide === -1 ? -0.56 * presentBlend : -0.14;
      const rightElbow = path.presentSide === 1 ? -0.56 * presentBlend : -0.14;
      leftForearmRef.current.rotation.x = leftElbow - Math.max(0, swing * 0.32) * walk;
      rightForearmRef.current.rotation.x = rightElbow - Math.max(0, -swing * 0.32) * walk;
    }

    if (headRef.current) {
      const pointerLookX = state.pointer.x * 0.16 * (1 - walk * 0.6);
      const pointerLookY = -state.pointer.y * 0.09 * (1 - walk * 0.6);
      headRef.current.rotation.y = THREE.MathUtils.lerp(
        headRef.current.rotation.y,
        pointerLookX + Math.sin(t * 0.85) * 0.035,
        dt * 4
      );
      headRef.current.rotation.x = THREE.MathUtils.lerp(
        headRef.current.rotation.x,
        pointerLookY - walk * 0.035,
        dt * 4
      );
    }

    const blinkCycle = t % 3.9;
    const isBlinking = blinkCycle > 3.76 && blinkCycle < 3.88;
    const lidScaleY = isBlinking ? 1.0 : 0.07;
    if (leftEyeLidRef.current && rightEyeLidRef.current) {
      leftEyeLidRef.current.scale.y = THREE.MathUtils.lerp(leftEyeLidRef.current.scale.y, lidScaleY, dt * 34);
      rightEyeLidRef.current.scale.y = THREE.MathUtils.lerp(rightEyeLidRef.current.scale.y, lidScaleY, dt * 34);
    }
  });

  const skinColor = '#b97b55';
  const jacketColor = '#141821';
  const shirtColor = '#1d2330';
  const pantsColor = '#111622';
  const hairColor = '#101217';

  return (
    <group ref={rootRef} position={[0.46, 0, 0]}>
      {/* Ground Soft Shadow Disc */}
      <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.36, 36]} />
        <meshBasicMaterial color="#020617" transparent opacity={0.78} />
      </mesh>
      <mesh position={[0, 0.014, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.34, 0.4, 40]} />
        <meshBasicMaterial color="#22d3ee" transparent opacity={0.34} side={THREE.DoubleSide} />
      </mesh>

      <group ref={bodyRef}>
        {/* Pelvis / Waist */}
        <mesh position={[0, 0.9, 0]} scale={[1.15, 0.7, 0.78]} castShadow>
          <sphereGeometry args={[0.155, 24, 24]} />
          <meshStandardMaterial color={pantsColor} roughness={0.78} metalness={0.08} />
        </mesh>

        {/* ==================== ANATOMICAL TORSO + LEATHER BOMBER JACKET ==================== */}
        <group ref={torsoRef} position={[0, 0.96, 0]}>
          {/* Inner Charcoal Crewneck Tee */}
          <mesh position={[0, 0.25, 0.035]} scale={[0.92, 1.0, 0.75]} castShadow>
            <cylinderGeometry args={[0.13, 0.115, 0.46, 24]} />
            <meshStandardMaterial color={shirtColor} roughness={0.9} />
          </mesh>

          {/* Sculpted Tapered Leather Bomber Shell (Left & Right halves for realistic open jacket) */}
          <mesh position={[-0.105, 0.26, 0.005]} scale={[0.85, 1.0, 0.82]} castShadow>
            <capsuleGeometry args={[0.125, 0.27, 14, 20]} />
            <meshPhysicalMaterial
              color={jacketColor}
              roughness={0.42}
              metalness={0.14}
              clearcoat={0.28}
              clearcoatRoughness={0.48}
              bumpMap={leatherBump}
              bumpScale={0.008}
            />
          </mesh>
          <mesh position={[0.105, 0.26, 0.005]} scale={[0.85, 1.0, 0.82]} castShadow>
            <capsuleGeometry args={[0.125, 0.27, 14, 20]} />
            <meshPhysicalMaterial
              color={jacketColor}
              roughness={0.42}
              metalness={0.14}
              clearcoat={0.28}
              clearcoatRoughness={0.48}
              bumpMap={leatherBump}
              bumpScale={0.008}
            />
          </mesh>
          {/* Smooth Upper Back & Shoulder Yoke */}
          <mesh position={[0, 0.34, -0.045]} scale={[1.38, 0.75, 0.65]} castShadow>
            <sphereGeometry args={[0.16, 24, 24]} />
            <meshPhysicalMaterial
              color={jacketColor}
              roughness={0.42}
              metalness={0.14}
              clearcoat={0.26}
              bumpMap={leatherBump}
              bumpScale={0.008}
            />
          </mesh>

          {/* Realistic Brushed Steel Zipper Tracks */}
          {[-0.056, 0.056].map((zx, i) => (
            <mesh key={i} position={[zx, 0.24, 0.112]}>
              <boxGeometry args={[0.01, 0.43, 0.008]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.18} />
            </mesh>
          ))}
          {/* Chest Zip Pocket */}
          <mesh position={[0.12, 0.31, 0.106]} rotation={[0, 0.18, 0]}>
            <boxGeometry args={[0.008, 0.11, 0.006]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
          </mesh>

          {/* Ribbed Bomber Collar & Waistband */}
          <mesh position={[0, 0.48, -0.005]}>
            <cylinderGeometry args={[0.112, 0.132, 0.068, 28]} />
            <meshStandardMaterial color="#0b0e16" roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.015, 0]} scale={[1.18, 1, 0.78]}>
            <cylinderGeometry args={[0.165, 0.155, 0.06, 28]} />
            <meshStandardMaterial color="#0b0e16" roughness={0.78} />
          </mesh>

          {/* Neck */}
          <mesh position={[0, 0.545, 0.01]} castShadow>
            <cylinderGeometry args={[0.062, 0.075, 0.13, 24]} />
            <meshStandardMaterial color={skinColor} roughness={0.54} />
          </mesh>

          {/* ==================== HIGH-CRAFT 3D SCULPTED HEAD ==================== */}
          <group ref={headRef} position={[0, 0.72, 0.02]}>
            {/* Cranium & Photo-Matched High-Res Face */}
            <mesh scale={[0.91, 1.08, 0.96]} rotation={[0, -Math.PI / 2, 0]} castShadow>
              <sphereGeometry args={[0.175, 48, 48]} />
              <meshPhysicalMaterial
                map={faceTex}
                roughness={0.52}
                metalness={0.02}
                sheen={0.25}
                sheenColor="#f5c6a5"
                sheenRoughness={0.7}
              />
            </mesh>

            {/* Sculpted Nose Bridge & Nostrils */}
            <mesh position={[0, -0.006, 0.161]} rotation={[0.22, 0, 0]}>
              <capsuleGeometry args={[0.014, 0.038, 10, 14]} />
              <meshStandardMaterial color="#b57752" roughness={0.5} />
            </mesh>
            <mesh position={[0, -0.024, 0.171]}>
              <sphereGeometry args={[0.0175, 16, 16]} />
              <meshStandardMaterial color="#b57752" roughness={0.48} />
            </mesh>
            {[-0.013, 0.013].map((nx, i) => (
              <mesh key={i} position={[nx, -0.029, 0.163]}>
                <sphereGeometry args={[0.009, 12, 12]} />
                <meshStandardMaterial color="#a96b47" roughness={0.52} />
              </mesh>
            ))}

            {/* Sculpted Ears */}
            {[-0.159, 0.159].map((ex, i) => (
              <mesh key={i} position={[ex, -0.006, -0.01]} rotation={[0, i === 0 ? -0.28 : 0.28, i === 0 ? 0.1 : -0.1]}>
                <capsuleGeometry args={[0.019, 0.038, 10, 14]} />
                <meshStandardMaterial color="#ad704c" roughness={0.54} />
              </mesh>
            ))}

            {/* Photoreal Glossy Cornea Eyes */}
            {[-0.055, 0.055].map((ex, i) => (
              <group key={i} position={[ex, 0.025, 0.146]}>
                <mesh scale={[1.15, 0.8, 0.65]}>
                  <sphereGeometry args={[0.0205, 20, 20]} />
                  <meshPhysicalMaterial
                    color="#f8fafc"
                    roughness={0.12}
                    clearcoat={1}
                    clearcoatRoughness={0.05}
                  />
                </mesh>
                <mesh position={[0, 0, 0.011]} scale={[1, 1, 0.48]}>
                  <sphereGeometry args={[0.0125, 18, 18]} />
                  <meshPhysicalMaterial
                    color="#23150d"
                    roughness={0.08}
                    clearcoat={1}
                  />
                </mesh>
                <mesh position={[0.0045, 0.0045, 0.0175]}>
                  <sphereGeometry args={[0.0032, 10, 10]} />
                  <meshBasicMaterial color="#ffffff" />
                </mesh>
                <mesh
                  ref={i === 0 ? leftEyeLidRef : rightEyeLidRef}
                  position={[0, 0.006, 0.012]}
                >
                  <boxGeometry args={[0.048, 0.033, 0.013]} />
                  <meshStandardMaterial color="#9e6442" roughness={0.56} />
                </mesh>
              </group>
            ))}

            {/* Natural Arched Eyebrows */}
            <mesh position={[-0.056, 0.059, 0.152]} rotation={[0, 0.16, 0.06]}>
              <capsuleGeometry args={[0.006, 0.044, 6, 10]} />
              <meshStandardMaterial color={hairColor} roughness={0.9} />
            </mesh>
            <mesh position={[0.056, 0.059, 0.152]} rotation={[0, -0.16, -0.06]}>
              <capsuleGeometry args={[0.006, 0.044, 6, 10]} />
              <meshStandardMaterial color={hairColor} roughness={0.9} />
            </mesh>

            {/* Soft Jawline Beard Volume */}
            <mesh position={[0, -0.118, 0.086]} scale={[1.12, 0.62, 0.84]}>
              <sphereGeometry args={[0.072, 20, 20]} />
              <meshStandardMaterial color="#14161c" roughness={0.96} />
            </mesh>

            {/* Textured Short Curly Black Hair */}
            <group>
              {curlyHairClusters.map((c, idx) => (
                <mesh key={idx} position={c.pos} castShadow>
                  <icosahedronGeometry args={[c.r, 1]} />
                  <meshStandardMaterial color={hairColor} roughness={0.94} />
                </mesh>
              ))}
            </group>
          </group>

          {/* ==================== LEFT ARM ==================== */}
          <group ref={leftArmRef} position={[-0.245, 0.41, 0]}>
            {/* Deltoid Cap */}
            <mesh castShadow>
              <sphereGeometry args={[0.072, 16, 16]} />
              <meshPhysicalMaterial
                color={jacketColor}
                roughness={0.42}
                clearcoat={0.25}
                bumpMap={leatherBump}
                bumpScale={0.007}
              />
            </mesh>
            <mesh position={[0, -0.145, 0]} castShadow>
              <capsuleGeometry args={[0.056, 0.21, 12, 18]} />
              <meshPhysicalMaterial
                color={jacketColor}
                roughness={0.42}
                clearcoat={0.25}
                bumpMap={leatherBump}
                bumpScale={0.007}
              />
            </mesh>
            <group ref={leftForearmRef} position={[0, -0.28, 0]}>
              <mesh position={[0, -0.125, 0]} castShadow>
                <capsuleGeometry args={[0.047, 0.19, 12, 18]} />
                <meshPhysicalMaterial
                  color={jacketColor}
                  roughness={0.42}
                  clearcoat={0.25}
                  bumpMap={leatherBump}
                  bumpScale={0.007}
                />
              </mesh>
              {/* Ribbed Cuff + Smartwatch */}
              <mesh position={[0, -0.235, 0]}>
                <cylinderGeometry args={[0.049, 0.047, 0.036, 18]} />
                <meshStandardMaterial color="#0b0e16" roughness={0.78} />
              </mesh>
              <mesh position={[0, -0.258, 0.01]}>
                <boxGeometry args={[0.036, 0.022, 0.048]} />
                <meshPhysicalMaterial
                  color="#0f172a"
                  emissive="#22d3ee"
                  emissiveIntensity={0.65}
                  clearcoat={1}
                />
              </mesh>
              {/* Sculpted Hand */}
              <mesh position={[0, -0.295, 0.01]} scale={[0.85, 1.15, 0.65]}>
                <sphereGeometry args={[0.044, 16, 16]} />
                <meshStandardMaterial color={skinColor} roughness={0.55} />
              </mesh>
            </group>
          </group>

          {/* ==================== RIGHT ARM ==================== */}
          <group ref={rightArmRef} position={[0.245, 0.41, 0]}>
            <mesh castShadow>
              <sphereGeometry args={[0.072, 16, 16]} />
              <meshPhysicalMaterial
                color={jacketColor}
                roughness={0.42}
                clearcoat={0.25}
                bumpMap={leatherBump}
                bumpScale={0.007}
              />
            </mesh>
            <mesh position={[0, -0.145, 0]} castShadow>
              <capsuleGeometry args={[0.056, 0.21, 12, 18]} />
              <meshPhysicalMaterial
                color={jacketColor}
                roughness={0.42}
                clearcoat={0.25}
                bumpMap={leatherBump}
                bumpScale={0.007}
              />
            </mesh>
            <group ref={rightForearmRef} position={[0, -0.28, 0]}>
              <mesh position={[0, -0.125, 0]} castShadow>
                <capsuleGeometry args={[0.047, 0.19, 12, 18]} />
                <meshPhysicalMaterial
                  color={jacketColor}
                  roughness={0.42}
                  clearcoat={0.25}
                  bumpMap={leatherBump}
                  bumpScale={0.007}
                />
              </mesh>
              <mesh position={[0, -0.235, 0]}>
                <cylinderGeometry args={[0.049, 0.047, 0.036, 18]} />
                <meshStandardMaterial color="#0b0e16" roughness={0.78} />
              </mesh>
              <mesh position={[0, -0.295, 0.01]} scale={[0.85, 1.15, 0.65]}>
                <sphereGeometry args={[0.044, 16, 16]} />
                <meshStandardMaterial color={skinColor} roughness={0.55} />
              </mesh>
            </group>
          </group>
        </group>

        {/* ==================== LEFT LEG ==================== */}
        <group ref={leftLegRef} position={[-0.1, 0.86, 0]}>
          <mesh position={[0, -0.21, 0]} castShadow>
            <capsuleGeometry args={[0.072, 0.3, 12, 18]} />
            <meshStandardMaterial color={pantsColor} roughness={0.82} />
          </mesh>
          <group ref={leftShinRef} position={[0, -0.42, 0]}>
            <mesh position={[0, -0.19, 0]} castShadow>
              <capsuleGeometry args={[0.056, 0.28, 12, 18]} />
              <meshStandardMaterial color={pantsColor} roughness={0.82} />
            </mesh>
            <group ref={leftFootRef} position={[0, -0.39, 0.045]}>
              <mesh castShadow>
                <boxGeometry args={[0.11, 0.08, 0.235]} />
                <meshPhysicalMaterial color="#141925" roughness={0.35} clearcoat={0.35} />
              </mesh>
              <mesh position={[0, -0.038, 0]}>
                <boxGeometry args={[0.118, 0.022, 0.244]} />
                <meshStandardMaterial color="#1e293b" roughness={0.65} />
              </mesh>
            </group>
          </group>
        </group>

        {/* ==================== RIGHT LEG ==================== */}
        <group ref={rightLegRef} position={[0.1, 0.86, 0]}>
          <mesh position={[0, -0.21, 0]} castShadow>
            <capsuleGeometry args={[0.072, 0.3, 12, 18]} />
            <meshStandardMaterial color={pantsColor} roughness={0.82} />
          </mesh>
          <group ref={rightShinRef} position={[0, -0.42, 0]}>
            <mesh position={[0, -0.19, 0]} castShadow>
              <capsuleGeometry args={[0.056, 0.28, 12, 18]} />
              <meshStandardMaterial color={pantsColor} roughness={0.82} />
            </mesh>
            <group ref={rightFootRef} position={[0, -0.39, 0.045]}>
              <mesh castShadow>
                <boxGeometry args={[0.11, 0.08, 0.235]} />
                <meshPhysicalMaterial color="#141925" roughness={0.35} clearcoat={0.35} />
              </mesh>
              <mesh position={[0, -0.038, 0]}>
                <boxGeometry args={[0.118, 0.022, 0.244]} />
                <meshStandardMaterial color="#1e293b" roughness={0.65} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
