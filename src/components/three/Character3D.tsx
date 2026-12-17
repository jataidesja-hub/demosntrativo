import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export interface Character3DProps {
  scrollProgressRef: React.MutableRefObject<number>;
}

/**
 * Computes the character's exact world position (x, z) and facing direction along the gallery
 * based on normalized scroll progress (0..1).
 */
export function getCharacterPathState(progress: number): {
  x: number;
  z: number;
  stationYaw: number;
  presentSide: -1 | 0 | 1;
} {
  const p = THREE.MathUtils.clamp(progress, 0, 1);

  // Waypoints matching the 7 chapters (0: Hero z=0, 1: Books z=-11, 2: Music z=-22, 3: Fashion z=-33, 4: Systems z=-44, 5: IPTV z=-55, 6: Contact z=-64)
  const waypoints: Array<{
    p: number;
    x: number;
    z: number;
    yaw: number;
    side: -1 | 0 | 1;
  }> = [
    { p: 0.0, x: 0.48, z: 0.0, yaw: -0.14, side: 0 },      // Hero: close-up facing camera
    { p: 0.06, x: 0.42, z: -0.5, yaw: -0.25, side: 0 },    // Pull-back beat before stepping out
    { p: 0.167, x: -0.35, z: -11.0, yaw: 0.65, side: 1 },  // Biblioteca: stands left-center presenting shelf on right
    { p: 0.333, x: 0.45, z: -22.0, yaw: -0.68, side: -1 }, // Música: stands right-center presenting vinyl on left
    { p: 0.5, x: -0.4, z: -33.0, yaw: 0.62, side: 1 },     // Moda 3D: stands left-center presenting 3D jacket on right
    { p: 0.667, x: 0.45, z: -44.0, yaw: -0.65, side: -1 }, // Sistemas: stands right-center presenting desk on left
    { p: 0.833, x: -0.55, z: -55.0, yaw: 0.55, side: 1 },  // IPTV 4K: stands left-center presenting cinema on right
    { p: 1.0, x: 0.0, z: -64.0, yaw: 0.0, side: 0 },       // Contato: center stage facing camera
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
 * Generates a high-craft stylized 3D face canvas texture matching the user's uploaded photos:
 * warm olive-brown skin, short trimmed jawline beard, mustache, soul patch, subtle cheeks & eyebrows.
 */
function useStylizedFaceTexture(): THREE.CanvasTexture {
  return useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    // Base warm olive-brown skin gradient
    const baseGrad = ctx.createLinearGradient(0, 0, 0, 512);
    baseGrad.addColorStop(0, '#be825c');
    baseGrad.addColorStop(0.5, '#b67852');
    baseGrad.addColorStop(1, '#9d6240');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle warm cheek/nose glow at UV center (u=0.5 faces +Z in Three.js SphereGeometry with rotY=-PI/2)
    const faceGlow = ctx.createRadialGradient(256, 255, 16, 256, 255, 145);
    faceGlow.addColorStop(0, 'rgba(230, 170, 130, 0.25)');
    faceGlow.addColorStop(1, 'rgba(182, 120, 82, 0)');
    ctx.fillStyle = faceGlow;
    ctx.fillRect(0, 0, 512, 512);

    // Hairline fade at top & back
    const topFade = ctx.createLinearGradient(0, 0, 0, 150);
    topFade.addColorStop(0, '#101218');
    topFade.addColorStop(0.68, '#151820');
    topFade.addColorStop(1, 'rgba(21,24,32,0)');
    ctx.fillStyle = topFade;
    ctx.fillRect(0, 0, 512, 150);

    // Tapered sides fade (left and right of face UV center)
    const drawSideFade = (cx: number) => {
      const grad = ctx.createRadialGradient(cx, 230, 20, cx, 230, 105);
      grad.addColorStop(0, 'rgba(20, 22, 28, 0.72)');
      grad.addColorStop(0.6, 'rgba(20, 22, 28, 0.35)');
      grad.addColorStop(1, 'rgba(20, 22, 28, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 110, 512, 260);
    };
    drawSideFade(95);
    drawSideFade(417);

    // Beard jawline & chin coverage (trimmed neat dark beard)
    ctx.save();
    ctx.fillStyle = 'rgba(20, 21, 26, 0.84)';
    ctx.beginPath();
    ctx.moveTo(156, 272);
    ctx.quadraticCurveTo(175, 368, 256, 382);
    ctx.quadraticCurveTo(337, 368, 356, 272);
    ctx.lineTo(342, 272);
    ctx.quadraticCurveTo(324, 342, 256, 352);
    ctx.quadraticCurveTo(188, 342, 170, 272);
    ctx.closePath();
    ctx.fill();

    // Soft beard blend around chin
    const chinGrad = ctx.createRadialGradient(256, 364, 10, 256, 364, 62);
    chinGrad.addColorStop(0, 'rgba(18, 19, 24, 0.82)');
    chinGrad.addColorStop(1, 'rgba(18, 19, 24, 0)');
    ctx.fillStyle = chinGrad;
    ctx.fillRect(180, 315, 152, 95);

    // Mustache (neat dark trimmed mustache matching user photo)
    ctx.fillStyle = 'rgba(19, 20, 25, 0.88)';
    ctx.beginPath();
    ctx.moveTo(212, 307);
    ctx.quadraticCurveTo(234, 294, 256, 300);
    ctx.quadraticCurveTo(278, 294, 300, 307);
    ctx.quadraticCurveTo(278, 314, 256, 310);
    ctx.quadraticCurveTo(234, 314, 212, 307);
    ctx.closePath();
    ctx.fill();

    // Soul patch directly under lower lip (signature feature from user's photos!)
    ctx.beginPath();
    ctx.ellipse(256, 337, 11, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Lips (confident warm half-smile)
    ctx.fillStyle = '#8b4e42';
    ctx.beginPath();
    ctx.moveTo(222, 318);
    ctx.quadraticCurveTo(256, 313, 290, 317);
    ctx.quadraticCurveTo(256, 329, 222, 318);
    ctx.closePath();
    ctx.fill();

    // Subtle smile crease line
    ctx.strokeStyle = 'rgba(58, 28, 22, 0.65)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(220, 317);
    ctx.quadraticCurveTo(256, 324, 293, 316);
    ctx.stroke();

    // Soft eye socket shading
    [214, 298].forEach((ex) => {
      const g = ctx.createRadialGradient(ex, 238, 4, ex, 238, 26);
      g.addColorStop(0, 'rgba(90, 48, 30, 0.28)');
      g.addColorStop(1, 'rgba(90, 48, 30, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(ex - 28, 210, 56, 56);
    });
    ctx.restore();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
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
  const rightLegRef = useRef<THREE.Group>(null);
  const rightShinRef = useRef<THREE.Group>(null);

  const prevPosRef = useRef({ x: 0.48, z: 0 });
  const stridePhaseRef = useRef(0);
  const smoothWalkAmpRef = useRef(0);
  const smoothYawRef = useRef(-0.14);

  const faceTexture = useStylizedFaceTexture();

  // Precomputed curly hair clusters on top of the head for authentic short curly black hair
  const curlyHairClusters = useMemo(() => {
    const items: Array<{ pos: [number, number, number]; r: number }> = [];
    // Golden spiral distribution on upper cranium dome
    const count = 64;
    for (let i = 0; i < count; i++) {
      const t = i / count;
      const phi = Math.acos(1 - t * 0.62); // upper cap only
      const theta = i * 2.39996;
      const rx = 0.165;
      const ry = 0.195;
      const rz = 0.175;
      const x = Math.sin(phi) * Math.cos(theta) * rx;
      const y = Math.cos(phi) * ry + 0.032;
      const z = Math.sin(phi) * Math.sin(theta) * rz - 0.015;
      // Leave forehead open cleanly in front
      if (z > 0.115 && y < 0.145) continue;
      items.push({
        pos: [x, y, z],
        r: 0.032 + ((i * 7) % 5) * 0.003,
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

      // Walking cycle driven directly by actual 3D distance traveled!
      const dirSign = dz <= 0 ? 1 : -1;
      stridePhaseRef.current += distMoved * 2.65 * dirSign;

      const targetWalkAmp = THREE.MathUtils.clamp(speed * 0.24, 0, 1);
      smoothWalkAmpRef.current = THREE.MathUtils.lerp(
        smoothWalkAmpRef.current,
        targetWalkAmp,
        dt * 9
      );

      // Rotate character toward walking travel direction while moving, then smoothly face station/camera when slowing down
      let targetYaw = path.stationYaw;
      if (speed > 0.65 && progress > 0.04 && progress < 0.96) {
        // Walking down corridor (-Z is Math.PI yaw, +Z is 0 yaw)
        const moveYaw = Math.atan2(dx, dz);
        targetYaw = moveYaw;
      }

      // Shortest-angle lerp for yaw
      let diff = targetYaw - smoothYawRef.current;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      smoothYawRef.current += diff * Math.min(1, dt * 5.2);
      rootRef.current.rotation.y = smoothYawRef.current;
    }

    const walk = smoothWalkAmpRef.current;
    const phase = stridePhaseRef.current;
    const swing = Math.sin(phase);
    const cosSwing = Math.cos(phase);

    // Vertical stride bounce + idle breathing
    if (bodyRef.current) {
      const strideBob = Math.abs(Math.sin(phase)) * 0.048 * walk;
      const idleBreath = Math.sin(t * 2.1) * 0.008 * (1 - walk * 0.6);
      bodyRef.current.position.y = strideBob + idleBreath;
    }

    // Subtle torso forward lean when walking + counter-twist
    if (torsoRef.current) {
      torsoRef.current.rotation.x = walk * 0.075 + Math.sin(t * 1.8) * 0.012;
      torsoRef.current.rotation.y = -swing * 0.09 * walk;
    }

    // Articulated Legs (Hip swing + Knee bend)
    if (leftLegRef.current && rightLegRef.current) {
      leftLegRef.current.rotation.x = swing * 0.56 * walk;
      rightLegRef.current.rotation.x = -swing * 0.56 * walk;
    }
    if (leftShinRef.current && rightShinRef.current) {
      leftShinRef.current.rotation.x = Math.max(0, -cosSwing * 0.65 + 0.12) * walk;
      rightShinRef.current.rotation.x = Math.max(0, cosSwing * 0.65 + 0.12) * walk;
    }

    // Articulated Arms (Counter-swing when walking, subtle presentation gesture when stopped at a showcase!)
    const presentBlend = (1 - walk) * (progress > 0.08 && progress < 0.94 ? 1 : 0);
    if (leftArmRef.current && rightArmRef.current) {
      const leftPresent = path.presentSide === -1 ? -0.45 * presentBlend : 0;
      const rightPresent = path.presentSide === 1 ? -0.45 * presentBlend : 0;

      leftArmRef.current.rotation.x = -swing * 0.48 * walk + leftPresent + Math.sin(t * 1.5) * 0.02;
      leftArmRef.current.rotation.z = 0.08 + (path.presentSide === -1 ? 0.16 * presentBlend : 0);

      rightArmRef.current.rotation.x = swing * 0.48 * walk + rightPresent - Math.sin(t * 1.5) * 0.02;
      rightArmRef.current.rotation.z = -0.08 - (path.presentSide === 1 ? 0.16 * presentBlend : 0);
    }
    if (leftForearmRef.current && rightForearmRef.current) {
      const leftElbow = path.presentSide === -1 ? -0.58 * presentBlend : -0.14;
      const rightElbow = path.presentSide === 1 ? -0.58 * presentBlend : -0.14;
      leftForearmRef.current.rotation.x =
        leftElbow - Math.max(0, swing * 0.35) * walk;
      rightForearmRef.current.rotation.x =
        rightElbow - Math.max(0, -swing * 0.35) * walk;
    }

    // Head subtle pointer look + natural glance
    if (headRef.current) {
      const pointerLookX = state.pointer.x * 0.18 * (1 - walk * 0.6);
      const pointerLookY = -state.pointer.y * 0.1 * (1 - walk * 0.6);
      headRef.current.rotation.y = THREE.MathUtils.lerp(
        headRef.current.rotation.y,
        pointerLookX + Math.sin(t * 0.9) * 0.04,
        dt * 4
      );
      headRef.current.rotation.x = THREE.MathUtils.lerp(
        headRef.current.rotation.x,
        pointerLookY - walk * 0.04,
        dt * 4
      );
    }

    // Natural eye blink every ~3.8s
    const blinkCycle = t % 3.8;
    const isBlinking = blinkCycle > 3.66 && blinkCycle < 3.79;
    const lidScaleY = isBlinking ? 1.0 : 0.08;
    if (leftEyeLidRef.current && rightEyeLidRef.current) {
      leftEyeLidRef.current.scale.y = THREE.MathUtils.lerp(leftEyeLidRef.current.scale.y, lidScaleY, dt * 32);
      rightEyeLidRef.current.scale.y = THREE.MathUtils.lerp(rightEyeLidRef.current.scale.y, lidScaleY, dt * 32);
    }
  });

  const skinColor = '#b67852';
  const jacketColor = '#111622';
  const shirtColor = '#1c2231';
  const pantsColor = '#0d121d';
  const hairColor = '#111318';

  return (
    <group ref={rootRef} position={[0.48, 0, 0]}>
      {/* Ground Contact Glow Shadow Ring moving beneath character's feet */}
      <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.32, 0.42, 36]} />
        <meshBasicMaterial color="#22d3ee" transparent opacity={0.42} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.34, 32]} />
        <meshBasicMaterial color="#020617" transparent opacity={0.75} />
      </mesh>

      <group ref={bodyRef}>
        {/* ==================== HIPS & PELVIS ==================== */}
        <mesh position={[0, 0.9, 0]} castShadow>
          <boxGeometry args={[0.34, 0.16, 0.2]} />
          <meshStandardMaterial color={pantsColor} roughness={0.75} metalness={0.1} />
        </mesh>

        {/* ==================== TORSO (MATTE-BLACK TECH BOMBER JACKET) ==================== */}
        <group ref={torsoRef} position={[0, 0.98, 0]}>
          {/* Inner Charcoal T-Shirt */}
          <mesh position={[0, 0.24, 0.025]} castShadow>
            <boxGeometry args={[0.21, 0.44, 0.19]} />
            <meshStandardMaterial color={shirtColor} roughness={0.85} />
          </mesh>

          {/* Left & Right Jacket Panels */}
          <mesh position={[-0.14, 0.24, 0.01]} castShadow>
            <boxGeometry args={[0.16, 0.47, 0.23]} />
            <meshStandardMaterial color={jacketColor} roughness={0.42} metalness={0.22} />
          </mesh>
          <mesh position={[0.14, 0.24, 0.01]} castShadow>
            <boxGeometry args={[0.16, 0.47, 0.23]} />
            <meshStandardMaterial color={jacketColor} roughness={0.42} metalness={0.22} />
          </mesh>
          {/* Jacket Back */}
          <mesh position={[0, 0.24, -0.05]} castShadow>
            <boxGeometry args={[0.42, 0.47, 0.13]} />
            <meshStandardMaterial color={jacketColor} roughness={0.42} metalness={0.22} />
          </mesh>

          {/* Silver Metallic Zipper Strips */}
          <mesh position={[-0.062, 0.24, 0.128]}>
            <boxGeometry args={[0.012, 0.44, 0.008]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh position={[0.062, 0.24, 0.128]}>
            <boxGeometry args={[0.012, 0.44, 0.008]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
          </mesh>

          {/* Ribbed Bomber Collar & Hem */}
          <mesh position={[0, 0.48, -0.01]}>
            <cylinderGeometry args={[0.115, 0.135, 0.065, 24]} />
            <meshStandardMaterial color="#0b0f18" roughness={0.65} />
          </mesh>
          <mesh position={[0, 0.01, 0]}>
            <boxGeometry args={[0.41, 0.055, 0.23]} />
            <meshStandardMaterial color="#0b0f18" roughness={0.65} />
          </mesh>

          {/* Subtle Glowing Cyan Shoulder Piping */}
          <mesh position={[-0.19, 0.46, 0.01]}>
            <boxGeometry args={[0.08, 0.014, 0.21]} />
            <meshBasicMaterial color="#22d3ee" />
          </mesh>
          <mesh position={[0.19, 0.46, 0.01]}>
            <boxGeometry args={[0.08, 0.014, 0.21]} />
            <meshBasicMaterial color="#8b5cf6" />
          </mesh>

          {/* Neck */}
          <mesh position={[0, 0.54, 0.01]} castShadow>
            <cylinderGeometry args={[0.065, 0.078, 0.12, 20]} />
            <meshStandardMaterial color={skinColor} roughness={0.55} />
          </mesh>

          {/* ==================== SCULPTED 3D HEAD (MODELED FROM USER PHOTOS) ==================== */}
          <group ref={headRef} position={[0, 0.72, 0.02]}>
            {/* Cranium & Face with Stylized Photo-Matched Texture */}
            <mesh scale={[0.92, 1.08, 0.96]} rotation={[0, -Math.PI / 2, 0]} castShadow>
              <sphereGeometry args={[0.175, 40, 40]} />
              <meshStandardMaterial
                map={faceTexture}
                roughness={0.52}
                metalness={0.04}
              />
            </mesh>

            {/* Sculpted 3D Nose */}
            <mesh position={[0, -0.008, 0.162]} rotation={[0.22, 0, 0]}>
              <capsuleGeometry args={[0.016, 0.036, 8, 12]} />
              <meshStandardMaterial color="#b37550" roughness={0.52} />
            </mesh>
            {/* Nose Tip */}
            <mesh position={[0, -0.024, 0.172]}>
              <sphereGeometry args={[0.019, 14, 14]} />
              <meshStandardMaterial color="#b37550" roughness={0.5} />
            </mesh>

            {/* Sculpted 3D Ears */}
            <mesh position={[-0.162, -0.005, -0.01]} rotation={[0, -0.25, 0.1]}>
              <capsuleGeometry args={[0.02, 0.038, 8, 12]} />
              <meshStandardMaterial color="#ad704c" roughness={0.55} />
            </mesh>
            <mesh position={[0.162, -0.005, -0.01]} rotation={[0, 0.25, -0.1]}>
              <capsuleGeometry args={[0.02, 0.038, 8, 12]} />
              <meshStandardMaterial color="#ad704c" roughness={0.55} />
            </mesh>

            {/* Expressive Dark Eyes (Left & Right) */}
            {[-0.056, 0.056].map((ex, i) => (
              <group key={i} position={[ex, 0.025, 0.146]}>
                {/* Sclera */}
                <mesh scale={[1.15, 0.82, 0.65]}>
                  <sphereGeometry args={[0.021, 16, 16]} />
                  <meshStandardMaterial color="#f1f5f9" roughness={0.18} />
                </mesh>
                {/* Dark Brown Iris */}
                <mesh position={[0, 0, 0.011]} scale={[1, 1, 0.5]}>
                  <sphereGeometry args={[0.013, 16, 16]} />
                  <meshStandardMaterial color="#1f140d" roughness={0.1} metalness={0.15} />
                </mesh>
                {/* Specular Glint */}
                <mesh position={[0.005, 0.005, 0.017]}>
                  <sphereGeometry args={[0.0035, 8, 8]} />
                  <meshBasicMaterial color="#ffffff" />
                </mesh>
                {/* Animated Eyelid */}
                <mesh
                  ref={i === 0 ? leftEyeLidRef : rightEyeLidRef}
                  position={[0, 0.006, 0.012]}
                >
                  <boxGeometry args={[0.048, 0.034, 0.014]} />
                  <meshStandardMaterial color="#9e6543" roughness={0.55} />
                </mesh>
              </group>
            ))}

            {/* Sculpted Eyebrows */}
            <mesh position={[-0.058, 0.06, 0.152]} rotation={[0, 0.15, 0.06]}>
              <boxGeometry args={[0.056, 0.013, 0.014]} />
              <meshStandardMaterial color={hairColor} roughness={0.85} />
            </mesh>
            <mesh position={[0.058, 0.06, 0.152]} rotation={[0, -0.15, -0.06]}>
              <boxGeometry args={[0.056, 0.013, 0.014]} />
              <meshStandardMaterial color={hairColor} roughness={0.85} />
            </mesh>

            {/* 3D Sculpted Short Beard Chin Volume */}
            <mesh position={[0, -0.118, 0.088]} scale={[1.15, 0.65, 0.85]}>
              <sphereGeometry args={[0.072, 18, 18]} />
              <meshStandardMaterial color="#15171d" roughness={0.95} />
            </mesh>

            {/* 3D Short Curly Black Hair Clusters */}
            <group>
              {curlyHairClusters.map((c, idx) => (
                <mesh key={idx} position={c.pos} castShadow>
                  <dodecahedronGeometry args={[c.r, 0]} />
                  <meshStandardMaterial color={hairColor} roughness={0.92} />
                </mesh>
              ))}
            </group>
          </group>

          {/* ==================== LEFT ARM ==================== */}
          <group ref={leftArmRef} position={[-0.265, 0.42, 0]}>
            <mesh position={[0, -0.14, 0]} castShadow>
              <capsuleGeometry args={[0.058, 0.22, 10, 16]} />
              <meshStandardMaterial color={jacketColor} roughness={0.44} metalness={0.2} />
            </mesh>
            <group ref={leftForearmRef} position={[0, -0.28, 0]}>
              <mesh position={[0, -0.13, 0]} castShadow>
                <capsuleGeometry args={[0.048, 0.2, 10, 16]} />
                <meshStandardMaterial color={jacketColor} roughness={0.44} metalness={0.2} />
              </mesh>
              {/* Glowing Smartwatch on Left Wrist */}
              <mesh position={[0, -0.24, 0]}>
                <cylinderGeometry args={[0.052, 0.052, 0.025, 16]} />
                <meshStandardMaterial
                  color="#0f172a"
                  emissive="#22d3ee"
                  emissiveIntensity={0.8}
                />
              </mesh>
              {/* Hand */}
              <mesh position={[0, -0.29, 0.01]}>
                <sphereGeometry args={[0.046, 14, 14]} />
                <meshStandardMaterial color={skinColor} roughness={0.55} />
              </mesh>
            </group>
          </group>

          {/* ==================== RIGHT ARM ==================== */}
          <group ref={rightArmRef} position={[0.265, 0.42, 0]}>
            <mesh position={[0, -0.14, 0]} castShadow>
              <capsuleGeometry args={[0.058, 0.22, 10, 16]} />
              <meshStandardMaterial color={jacketColor} roughness={0.44} metalness={0.2} />
            </mesh>
            <group ref={rightForearmRef} position={[0, -0.28, 0]}>
              <mesh position={[0, -0.13, 0]} castShadow>
                <capsuleGeometry args={[0.048, 0.2, 10, 16]} />
                <meshStandardMaterial color={jacketColor} roughness={0.44} metalness={0.2} />
              </mesh>
              {/* Hand */}
              <mesh position={[0, -0.29, 0.01]}>
                <sphereGeometry args={[0.046, 14, 14]} />
                <meshStandardMaterial color={skinColor} roughness={0.55} />
              </mesh>
            </group>
          </group>
        </group>

        {/* ==================== LEFT LEG ==================== */}
        <group ref={leftLegRef} position={[-0.105, 0.86, 0]}>
          <mesh position={[0, -0.21, 0]} castShadow>
            <capsuleGeometry args={[0.074, 0.3, 10, 16]} />
            <meshStandardMaterial color={pantsColor} roughness={0.72} />
          </mesh>
          <group ref={leftShinRef} position={[0, -0.42, 0]}>
            <mesh position={[0, -0.19, 0]} castShadow>
              <capsuleGeometry args={[0.058, 0.28, 10, 16]} />
              <meshStandardMaterial color={pantsColor} roughness={0.72} />
            </mesh>
            {/* Dark Tech Sneaker */}
            <group position={[0, -0.39, 0.045]}>
              <mesh castShadow>
                <boxGeometry args={[0.115, 0.085, 0.24]} />
                <meshStandardMaterial color="#141925" roughness={0.4} metalness={0.25} />
              </mesh>
              <mesh position={[0, -0.04, 0]}>
                <boxGeometry args={[0.122, 0.02, 0.248]} />
                <meshStandardMaterial
                  color="#1e293b"
                  emissive="#22d3ee"
                  emissiveIntensity={0.45}
                />
              </mesh>
            </group>
          </group>
        </group>

        {/* ==================== RIGHT LEG ==================== */}
        <group ref={rightLegRef} position={[0.105, 0.86, 0]}>
          <mesh position={[0, -0.21, 0]} castShadow>
            <capsuleGeometry args={[0.074, 0.3, 10, 16]} />
            <meshStandardMaterial color={pantsColor} roughness={0.72} />
          </mesh>
          <group ref={rightShinRef} position={[0, -0.42, 0]}>
            <mesh position={[0, -0.19, 0]} castShadow>
              <capsuleGeometry args={[0.058, 0.28, 10, 16]} />
              <meshStandardMaterial color={pantsColor} roughness={0.72} />
            </mesh>
            {/* Dark Tech Sneaker */}
            <group position={[0, -0.39, 0.045]}>
              <mesh castShadow>
                <boxGeometry args={[0.115, 0.085, 0.24]} />
                <meshStandardMaterial color="#141925" roughness={0.4} metalness={0.25} />
              </mesh>
              <mesh position={[0, -0.04, 0]}>
                <boxGeometry args={[0.122, 0.02, 0.248]} />
                <meshStandardMaterial
                  color="#1e293b"
                  emissive="#8b5cf6"
                  emissiveIntensity={0.45}
                />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
