import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ArenaId } from '../types/game';
import {
  createArenaPosterTexture,
  createBrickWallTexture,
  createCorrugatedMetalTexture,
  createFasciaBannerTexture,
  createJumbotronTexture,
  createLightBeamTexture,
  createSkyDomeTexture,
  createSkyscraperWindowTexture,
  createWalkoutSignTexture,
} from './textures';

export interface ArenaAtmosphereConfig {
  bgHex: number;
  fogHex: number;
  fogDensity: number;
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  keyColor: number;
  keyIntensity: number;
  rimColor: number;
  rimIntensity: number;
  spotColor: number;
  spotIntensity: number;
  ropeColors: [number, number, number, number];
  postMetalColor: number;
  postMetalRoughness: number;
  padColors: [number, number, number, number]; // red, blue, neutral1, neutral2
  ringsideMatColor: number;
}

export const ARENA_ATMOSPHERE: Record<ArenaId, ArenaAtmosphereConfig> = {
  iron_garden: {
    bgHex: 0x090b12,
    fogHex: 0x090b12,
    fogDensity: 0.023,
    hemiSky: 0x9ec5ff,
    hemiGround: 0x1e140d,
    hemiIntensity: 0.42,
    keyColor: 0xfff1dc,
    keyIntensity: 2.55,
    rimColor: 0x7dd3fc,
    rimIntensity: 1.65,
    spotColor: 0xffe9c2,
    spotIntensity: 21,
    ropeColors: [0xdc2626, 0xf1f5f9, 0xf1f5f9, 0x2563eb],
    postMetalColor: 0x94a3b8,
    postMetalRoughness: 0.28,
    padColors: [0xb91c1c, 0x1d4ed8, 0xe2e8f0, 0xe2e8f0],
    ringsideMatColor: 0x101622,
  },
  old_school_gym: {
    bgHex: 0x1a120d,
    fogHex: 0x1c140e,
    fogDensity: 0.018,
    hemiSky: 0xffddb0,
    hemiGround: 0x3b2416,
    hemiIntensity: 0.52,
    keyColor: 0xffe2b5,
    keyIntensity: 2.55,
    rimColor: 0xfbbf24,
    rimIntensity: 1.45,
    spotColor: 0xffedd5,
    spotIntensity: 20,
    ropeColors: [0x991b1b, 0xd6d3d1, 0xd6d3d1, 0x1e3a8a],
    postMetalColor: 0x52525b,
    postMetalRoughness: 0.42,
    padColors: [0x991b1b, 0x1e3a8a, 0x78716c, 0x78716c],
    ringsideMatColor: 0x291c14,
  },
  tokyo_korakuen: {
    bgHex: 0x0c0e14,
    fogHex: 0x0d1018,
    fogDensity: 0.02,
    hemiSky: 0xe2e8f0,
    hemiGround: 0x261215,
    hemiIntensity: 0.46,
    keyColor: 0xf8fafc,
    keyIntensity: 2.6,
    rimColor: 0xfb7185,
    rimIntensity: 1.6,
    spotColor: 0xffffff,
    spotIntensity: 21,
    ropeColors: [0xdc2626, 0xf8fafc, 0xf8fafc, 0x0284c7],
    postMetalColor: 0xcbd5e1,
    postMetalRoughness: 0.25,
    padColors: [0xdc2626, 0x0284c7, 0xf1f5f9, 0xf1f5f9],
    ringsideMatColor: 0x18181b,
  },
  vegas_grand: {
    bgHex: 0x0d090a,
    fogHex: 0x0e0a0b,
    fogDensity: 0.02,
    hemiSky: 0xfef08a,
    hemiGround: 0x2b1218,
    hemiIntensity: 0.44,
    keyColor: 0xffebba,
    keyIntensity: 2.6,
    rimColor: 0xfde047,
    rimIntensity: 1.65,
    spotColor: 0xfef3c7,
    spotIntensity: 22,
    ropeColors: [0xb91c1c, 0xfef3c7, 0xfacc15, 0x1e3a8a],
    postMetalColor: 0xd4af37,
    postMetalRoughness: 0.22,
    padColors: [0x991b1b, 0x1e3a8a, 0x18181b, 0x18181b],
    ringsideMatColor: 0x280c12,
  },
  underground_warehouse: {
    bgHex: 0x0a0a0c,
    fogHex: 0x0d0d10,
    fogDensity: 0.028,
    hemiSky: 0x9ca3af,
    hemiGround: 0x29180c,
    hemiIntensity: 0.36,
    keyColor: 0xffd7a3,
    keyIntensity: 2.65,
    rimColor: 0xfb923c,
    rimIntensity: 1.75,
    spotColor: 0xfef08a,
    spotIntensity: 23,
    ropeColors: [0xea580c, 0x3f3f46, 0x3f3f46, 0xea580c],
    postMetalColor: 0x3f3f46,
    postMetalRoughness: 0.55,
    padColors: [0xc2410c, 0x1f2937, 0x27272a, 0x27272a],
    ringsideMatColor: 0x18181b,
  },
  rooftop_skyline: {
    bgHex: 0x060b16,
    fogHex: 0x081020,
    fogDensity: 0.014,
    hemiSky: 0x7dd3fc,
    hemiGround: 0x0f172a,
    hemiIntensity: 0.45,
    keyColor: 0xe0f2fe,
    keyIntensity: 2.5,
    rimColor: 0x38bdf8,
    rimIntensity: 1.75,
    spotColor: 0xf0f9ff,
    spotIntensity: 21,
    ropeColors: [0xef4444, 0xf8fafc, 0xf8fafc, 0x38bdf8],
    postMetalColor: 0x94a3b8,
    postMetalRoughness: 0.3,
    padColors: [0xdc2626, 0x0284c7, 0x1e293b, 0x1e293b],
    ringsideMatColor: 0x111827,
  },
  beachfront_resort: {
    bgHex: 0x2c1635,
    fogHex: 0x3b1c32,
    fogDensity: 0.012,
    hemiSky: 0xfdba74,
    hemiGround: 0x134e4a,
    hemiIntensity: 0.54,
    keyColor: 0xffd199,
    keyIntensity: 2.55,
    rimColor: 0x5eead4,
    rimIntensity: 1.55,
    spotColor: 0xffedd5,
    spotIntensity: 19,
    ropeColors: [0xf97316, 0xf8fafc, 0xf8fafc, 0x0d9488],
    postMetalColor: 0xe2e8f0,
    postMetalRoughness: 0.3,
    padColors: [0xea580c, 0x0f766e, 0xf8fafc, 0xf8fafc],
    ringsideMatColor: 0x3b2a1e,
  },
  london_historic_hall: {
    bgHex: 0x120c09,
    fogHex: 0x160e0b,
    fogDensity: 0.019,
    hemiSky: 0xfde68a,
    hemiGround: 0x2e1a12,
    hemiIntensity: 0.46,
    keyColor: 0xffe6bd,
    keyIntensity: 2.5,
    rimColor: 0xf59e0b,
    rimIntensity: 1.55,
    spotColor: 0xfef3c7,
    spotIntensity: 21,
    ropeColors: [0x991b1b, 0xfef3c7, 0xfef3c7, 0x1e3a8a],
    postMetalColor: 0xd4af37,
    postMetalRoughness: 0.25,
    padColors: [0x991b1b, 0x1e3a8a, 0xe7dcc8, 0xe7dcc8],
    ringsideMatColor: 0x271312,
  },
  mexico_plaza_open: {
    bgHex: 0x090b18,
    fogHex: 0x0d1022,
    fogDensity: 0.015,
    hemiSky: 0x93c5fd,
    hemiGround: 0x3b1c12,
    hemiIntensity: 0.46,
    keyColor: 0xfff3d6,
    keyIntensity: 2.55,
    rimColor: 0x34d399,
    rimIntensity: 1.6,
    spotColor: 0xfef9c3,
    spotIntensity: 21,
    ropeColors: [0xdc2626, 0xf8fafc, 0xf8fafc, 0x059669],
    postMetalColor: 0x94a3b8,
    postMetalRoughness: 0.32,
    padColors: [0xdc2626, 0x059669, 0xf8fafc, 0xf8fafc],
    ringsideMatColor: 0x1c1411,
  },
  cyber_neon_dome: {
    bgHex: 0x04060e,
    fogHex: 0x050814,
    fogDensity: 0.02,
    hemiSky: 0x22d3ee,
    hemiGround: 0x3b0764,
    hemiIntensity: 0.44,
    keyColor: 0xe0f2fe,
    keyIntensity: 2.45,
    rimColor: 0xe879f9,
    rimIntensity: 1.85,
    spotColor: 0xa5f3fc,
    spotIntensity: 21,
    ropeColors: [0xec4899, 0xe0f2fe, 0xe0f2fe, 0x06b6d4],
    postMetalColor: 0x1e293b,
    postMetalRoughness: 0.24,
    padColors: [0xdb2777, 0x0891b2, 0x0f172a, 0x0f172a],
    ringsideMatColor: 0x070d1f,
  },
};

export interface VenueBuildContext {
  group: THREE.Group;
  maxAnisotropy: number;
  isSoftwareGl: boolean;
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T;
  trackMat: <T extends THREE.Material>(m: T) => T;
  trackTex: <T extends THREE.Texture>(t: T) => T;
}

export interface VenueBuildResult {
  crowdMesh: THREE.InstancedMesh;
  crowdCount: number;
  crowdBaseMatrices: Float32Array;
  updateVenue: (time: number, excitement: number, dt: number) => void;
  triggerCameraFlash: (burstCount?: number) => void;
}

function createStadiumSeatGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const pan = new THREE.BoxGeometry(0.46, 0.08, 0.42);
  pan.translate(0, 0.24, 0.04);
  parts.push(pan);

  const back = new THREE.BoxGeometry(0.46, 0.44, 0.07);
  back.rotateX(-0.14);
  back.translate(0, 0.48, -0.17);
  parts.push(back);

  for (const sx of [-0.24, 0.24]) {
    const arm = new THREE.BoxGeometry(0.045, 0.05, 0.36);
    arm.translate(sx, 0.36, -0.01);
    parts.push(arm);
    const leg = new THREE.BoxGeometry(0.04, 0.26, 0.05);
    leg.translate(sx * 0.85, 0.13, 0);
    parts.push(leg);
  }

  const merged = mergeGeometries(parts, false);
  parts.forEach((p) => p.dispose());
  return merged;
}

function createSpectatorGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const torso = new THREE.BoxGeometry(0.36, 0.42, 0.2);
  torso.translate(0, 0.46, -0.02);
  parts.push(torso);

  const shoulders = new THREE.CapsuleGeometry(0.11, 0.24, 4, 6);
  shoulders.rotateZ(Math.PI / 2);
  shoulders.translate(0, 0.63, -0.02);
  parts.push(shoulders);

  const head = new THREE.SphereGeometry(0.115, 8, 7);
  head.scale(0.92, 1.08, 0.96);
  head.translate(0, 0.83, 0.0);
  parts.push(head);

  const merged = mergeGeometries(parts, false);
  parts.forEach((p) => p.dispose());
  return merged;
}

function buildCrowdFromPlacements(
  ctx: VenueBuildContext,
  placements: Array<{ x: number; y: number; z: number }>,
  paletteHexes: number[],
  maxCount: number,
  enableFlashes: boolean,
): VenueBuildResult {
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  const count = Math.min(maxCount, placements.length);
  const crowdGeo = ctx.trackGeo(createSpectatorGeometry());
  const crowdMat = ctx.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.78,
      metalness: 0.06,
    }),
  );
  const crowdMesh = new THREE.InstancedMesh(crowdGeo, crowdMat, Math.max(1, count));
  crowdMesh.frustumCulled = false;

  const crowdBaseMatrices = new Float32Array(Math.max(1, count) * 4);
  if (count === 0) {
    dummy.position.set(0, -40, 0);
    dummy.scale.setScalar(0.001);
    dummy.updateMatrix();
    crowdMesh.setMatrixAt(0, dummy.matrix);
    crowdMesh.count = 0;
  } else {
    const stride = placements.length / count;
    for (let i = 0; i < count; i++) {
      const idx = Math.min(placements.length - 1, Math.floor(i * stride));
      const sp = placements[idx];
      crowdBaseMatrices[i * 4 + 0] = sp.x;
      crowdBaseMatrices[i * 4 + 1] = sp.y;
      crowdBaseMatrices[i * 4 + 2] = sp.z;
      crowdBaseMatrices[i * 4 + 3] = (i * 0.73) % (Math.PI * 2);

      dummy.position.set(sp.x, sp.y, sp.z);
      dummy.lookAt(0, sp.y, 0);
      const scale = 0.9 + ((i * 17) % 9) * 0.022;
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      crowdMesh.setMatrixAt(i, dummy.matrix);
      crowdMesh.setColorAt(i, color.setHex(paletteHexes[i % paletteHexes.length]));
    }
    crowdMesh.instanceMatrix.needsUpdate = true;
    if (crowdMesh.instanceColor) crowdMesh.instanceColor.needsUpdate = true;
  }
  crowdMesh.computeBoundingSphere();
  ctx.group.add(crowdMesh);

  // Camera flashes
  const FLASH_COUNT = enableFlashes ? 14 : 0;
  const flashLife = new Float32Array(Math.max(1, FLASH_COUNT));
  const flashCoords = new Float32Array(Math.max(1, FLASH_COUNT) * 3);
  let flashMesh: THREE.InstancedMesh | null = null;

  if (FLASH_COUNT > 0) {
    const flashGeo = ctx.trackGeo(new THREE.PlaneGeometry(0.28, 0.28));
    const flashMat = ctx.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xf8fafc,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      }),
    );
    flashMesh = new THREE.InstancedMesh(flashGeo, flashMat, FLASH_COUNT);
    flashMesh.frustumCulled = false;
    for (let i = 0; i < FLASH_COUNT; i++) {
      const tNorm = i / FLASH_COUNT;
      const angle = -Math.PI * 0.72 + tNorm * Math.PI * 1.44;
      const radius = 9.4 + (i % 3) * 1.35;
      flashCoords[i * 3 + 0] = Math.sin(angle) * radius;
      flashCoords[i * 3 + 1] = 0.95 + (i % 4) * 0.65;
      flashCoords[i * 3 + 2] = Math.cos(angle) * radius;
      dummy.position.set(0, -30, 0);
      dummy.scale.setScalar(0.001);
      dummy.updateMatrix();
      flashMesh.setMatrixAt(i, dummy.matrix);
    }
    flashMesh.instanceMatrix.needsUpdate = true;
    ctx.group.add(flashMesh);
  }

  let flashCursor = 0;
  let nextAutoFlashTime = 0;

  const triggerCameraFlash = (burstCount = 2) => {
    if (FLASH_COUNT === 0) return;
    const n = Math.min(FLASH_COUNT, Math.max(1, burstCount));
    for (let k = 0; k < n; k++) {
      const idx = (flashCursor + k) % FLASH_COUNT;
      flashLife[idx] = 0.16 + Math.random() * 0.08;
    }
    flashCursor = (flashCursor + n) % FLASH_COUNT;
  };

  const updateVenue = (time: number, excitement: number, dt: number) => {
    const activeCount = Math.min(count, crowdMesh.count);
    if (activeCount > 0) {
      const amp = 0.025 + excitement * 0.2;
      const speed = 2.6 + excitement * 7.8;
      const arr = crowdMesh.instanceMatrix.array as Float32Array;
      for (let i = 0; i < activeCount; i++) {
        const by = crowdBaseMatrices[i * 4 + 1];
        const phase = crowdBaseMatrices[i * 4 + 3];
        const bob = Math.max(0, Math.sin(time * speed + phase)) * amp;
        arr[i * 16 + 13] = by + bob;
      }
      crowdMesh.instanceMatrix.needsUpdate = true;
    }

    if (flashMesh && FLASH_COUNT > 0) {
      if (activeCount <= 40) {
        if (flashMesh.visible) flashMesh.visible = false;
        return;
      }
      if (!flashMesh.visible) flashMesh.visible = true;
      if (excitement > 0.35 && time >= nextAutoFlashTime) {
        triggerCameraFlash(excitement > 0.72 ? 3 : 1);
        nextAutoFlashTime = time + Math.max(0.22, 1.35 - excitement * 1.05);
      }
      let anyFlash = false;
      for (let i = 0; i < FLASH_COUNT; i++) {
        if (flashLife[i] > 0) {
          anyFlash = true;
          flashLife[i] = Math.max(0, flashLife[i] - dt);
          const s = flashLife[i] > 0 ? (flashLife[i] / 0.22) * 1.65 : 0.001;
          dummy.position.set(
            flashCoords[i * 3 + 0],
            flashLife[i] > 0 ? flashCoords[i * 3 + 1] : -30,
            flashCoords[i * 3 + 2],
          );
          dummy.lookAt(0, flashCoords[i * 3 + 1], 0);
          dummy.scale.setScalar(s);
          dummy.updateMatrix();
          flashMesh.setMatrixAt(i, dummy.matrix);
        }
      }
      if (anyFlash) flashMesh.instanceMatrix.needsUpdate = true;
    }
  };

  return {
    crowdMesh,
    crowdCount: count,
    crowdBaseMatrices,
    updateVenue,
    triggerCameraFlash,
  };
}

function addSharedWalkoutAndStairs(
  ctx: VenueBuildContext,
  carpetHex: number,
  stepHex: number,
  leftStripHex: number,
  rightStripHex: number,
  includeTunnelPortal: boolean,
) {
  const walkoutGroup = new THREE.Group();
  ctx.group.add(walkoutGroup);

  const rampMat = ctx.trackMat(
    new THREE.MeshStandardMaterial({ color: carpetHex, roughness: 0.74, metalness: 0.08 }),
  );
  const trimSteelMat = ctx.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.32, metalness: 0.82 }),
  );
  const darkTrussMat = ctx.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.38, metalness: 0.82 }),
  );
  const leftNeonMat = ctx.trackMat(new THREE.MeshBasicMaterial({ color: leftStripHex }));
  const rightNeonMat = ctx.trackMat(new THREE.MeshBasicMaterial({ color: rightStripHex }));
  const goldStripMat = ctx.trackMat(new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));

  const runway = new THREE.Mesh(
    ctx.trackGeo(new THREE.BoxGeometry(2.5, 0.08, 12.8)),
    rampMat,
  );
  runway.position.set(0, -1.06, -11.3);
  runway.receiveShadow = true;
  walkoutGroup.add(runway);

  const railStripGeo = ctx.trackGeo(new THREE.BoxGeometry(0.08, 0.04, 12.6));
  const barrierPostGeo = ctx.trackGeo(new THREE.CylinderGeometry(0.032, 0.038, 0.88, 8));
  const barrierCordGeo = ctx.trackGeo(new THREE.CylinderGeometry(0.02, 0.02, 2.0, 8));
  for (const sx of [-1.28, 1.28]) {
    const strip = new THREE.Mesh(railStripGeo, sx < 0 ? leftNeonMat : rightNeonMat);
    strip.position.set(sx, -1.01, -11.2);
    walkoutGroup.add(strip);

    for (let z = -5.4; z >= -11.6; z -= 2.0) {
      const stanchion = new THREE.Mesh(barrierPostGeo, trimSteelMat);
      stanchion.position.set(sx * 1.14, -0.66, z);
      walkoutGroup.add(stanchion);

      if (z > -11.4) {
        const cord = new THREE.Mesh(barrierCordGeo, sx < 0 ? leftNeonMat : rightNeonMat);
        cord.rotation.x = Math.PI / 2;
        cord.position.set(sx * 1.14, -0.34, z - 1.0);
        walkoutGroup.add(cord);
      }
    }
  }

  // Ring Entrance Stairs
  const stepMat = ctx.trackMat(
    new THREE.MeshStandardMaterial({ color: stepHex, roughness: 0.45, metalness: 0.62 }),
  );
  const stepTreadGeo = ctx.trackGeo(new THREE.BoxGeometry(1.95, 0.14, 0.34));
  const stepLedGeo = ctx.trackGeo(new THREE.BoxGeometry(1.79, 0.025, 0.04));
  for (let s = 0; s < 4; s++) {
    const sy = -0.94 + s * 0.27;
    const sz = -4.98 + s * 0.27;
    const step = new THREE.Mesh(stepTreadGeo, stepMat);
    step.position.set(0, sy, sz);
    step.castShadow = !ctx.isSoftwareGl;
    step.receiveShadow = true;
    walkoutGroup.add(step);

    const stepLed = new THREE.Mesh(stepLedGeo, goldStripMat);
    stepLed.position.set(0, sy + 0.072, sz - 0.15);
    walkoutGroup.add(stepLed);
  }

  if (includeTunnelPortal) {
    const portalPillarGeo = ctx.trackGeo(new THREE.BoxGeometry(0.62, 4.1, 0.72));
    for (const sx of [-2.15, 2.15]) {
      const pillar = new THREE.Mesh(portalPillarGeo, darkTrussMat);
      pillar.position.set(sx, 0.95, -12.6);
      walkoutGroup.add(pillar);
      const led = new THREE.Mesh(
        ctx.trackGeo(new THREE.BoxGeometry(0.12, 3.6, 0.12)),
        sx < 0 ? leftNeonMat : rightNeonMat,
      );
      led.position.set(sx + (sx < 0 ? 0.32 : -0.32), 0.9, -12.22);
      walkoutGroup.add(led);
    }

    const walkoutSignTex = ctx.trackTex(createWalkoutSignTexture(ctx.maxAnisotropy));
    const gantryBox = new THREE.Mesh(
      ctx.trackGeo(new THREE.BoxGeometry(5.2, 1.15, 0.65)),
      darkTrussMat,
    );
    gantryBox.position.set(0, 3.25, -12.55);
    walkoutGroup.add(gantryBox);

    const walkoutSign = new THREE.Mesh(
      ctx.trackGeo(new THREE.PlaneGeometry(4.85, 0.98)),
      ctx.trackMat(new THREE.MeshBasicMaterial({ map: walkoutSignTex })),
    );
    walkoutSign.position.set(0, 3.25, -12.21);
    walkoutGroup.add(walkoutSign);

    const tunnelWallMat = ctx.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x0c111d, roughness: 0.75, metalness: 0.25 }),
    );
    const tunnelSideGeo = ctx.trackGeo(new THREE.BoxGeometry(0.35, 3.8, 6.2));
    for (const sx of [-2.0, 2.0]) {
      const tw = new THREE.Mesh(tunnelSideGeo, tunnelWallMat);
      tw.position.set(sx, 0.8, -15.7);
      walkoutGroup.add(tw);
    }
    const tunnelCeil = new THREE.Mesh(
      ctx.trackGeo(new THREE.BoxGeometry(4.3, 0.35, 6.2)),
      tunnelWallMat,
    );
    tunnelCeil.position.set(0, 2.85, -15.7);
    walkoutGroup.add(tunnelCeil);

    const tunnelBack = new THREE.Mesh(
      ctx.trackGeo(new THREE.PlaneGeometry(3.6, 3.7)),
      ctx.trackMat(
        new THREE.MeshBasicMaterial({ color: 0x1e3a5f, transparent: true, opacity: 0.52 }),
      ),
    );
    tunnelBack.position.set(0, 0.78, -18.6);
    walkoutGroup.add(tunnelBack);
  }
}

function addOverheadLightingRig(
  ctx: VenueBuildContext,
  trussHex: number,
  beamColorHex: number,
  includeJumbotron: boolean,
  chandelierStyle = false,
) {
  const trussMat = ctx.trackMat(
    new THREE.MeshStandardMaterial({ color: trussHex, roughness: 0.32, metalness: 0.86 }),
  );
  const metalMat = ctx.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.84 }),
  );
  const lampHousingMat = ctx.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.78 }),
  );
  const lampGlowMat = ctx.trackMat(new THREE.MeshBasicMaterial({ color: beamColorHex }));

  const trussY = 6.15;
  const outerSpan = 8.4;
  const innerSpan = 4.2;
  const outerBeamXGeo = ctx.trackGeo(new THREE.BoxGeometry(outerSpan, 0.24, 0.24));
  const outerBeamZGeo = ctx.trackGeo(new THREE.BoxGeometry(0.24, 0.24, outerSpan));
  const innerBeamXGeo = ctx.trackGeo(new THREE.BoxGeometry(innerSpan, 0.18, 0.18));
  const innerBeamZGeo = ctx.trackGeo(new THREE.BoxGeometry(0.18, 0.18, innerSpan));
  const diagStrutGeo = ctx.trackGeo(new THREE.BoxGeometry(2.95, 0.12, 0.12));
  const cableGeo = ctx.trackGeo(new THREE.CylinderGeometry(0.02, 0.02, 4.5, 6));

  for (const s of [-1, 1]) {
    const ob1 = new THREE.Mesh(outerBeamXGeo, trussMat);
    ob1.position.set(0, trussY, s * (outerSpan / 2));
    ctx.group.add(ob1);
    const ob2 = new THREE.Mesh(outerBeamZGeo, trussMat);
    ob2.position.set(s * (outerSpan / 2), trussY, 0);
    ctx.group.add(ob2);
    const ib1 = new THREE.Mesh(innerBeamXGeo, trussMat);
    ib1.position.set(0, trussY - 0.18, s * (innerSpan / 2));
    ctx.group.add(ib1);
    const ib2 = new THREE.Mesh(innerBeamZGeo, trussMat);
    ib2.position.set(s * (innerSpan / 2), trussY - 0.18, 0);
    ctx.group.add(ib2);
  }

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const diag = new THREE.Mesh(diagStrutGeo, trussMat);
      diag.position.set(sx * 3.1, trussY - 0.08, sz * 3.1);
      diag.rotation.y = -Math.atan2(sz, sx);
      ctx.group.add(diag);
      const cable = new THREE.Mesh(cableGeo, metalMat);
      cable.position.set(sx * (outerSpan / 2), trussY + 2.25, sz * (outerSpan / 2));
      ctx.group.add(cable);
    }
  }

  if (includeJumbotron) {
    const jumboTex = ctx.trackTex(createJumbotronTexture(ctx.maxAnisotropy));
    const jumboPanelMat = ctx.trackMat(new THREE.MeshBasicMaterial({ map: jumboTex }));
    const jumboGroup = new THREE.Group();
    jumboGroup.position.set(0, trussY - 0.62, 0);
    jumboGroup.add(
      new THREE.Mesh(ctx.trackGeo(new THREE.BoxGeometry(2.6, 1.1, 2.6)), trussMat),
    );
    const jumboPanelGeo = ctx.trackGeo(new THREE.PlaneGeometry(2.35, 0.92));
    for (const js of [
      { x: 0, z: 1.31, ry: 0 },
      { x: 0, z: -1.31, ry: Math.PI },
      { x: 1.31, z: 0, ry: Math.PI / 2 },
      { x: -1.31, z: 0, ry: -Math.PI / 2 },
    ]) {
      const scr = new THREE.Mesh(jumboPanelGeo, jumboPanelMat);
      scr.position.set(js.x, 0, js.z);
      scr.rotation.y = js.ry;
      jumboGroup.add(scr);
    }
    const underFlood = new THREE.Mesh(
      ctx.trackGeo(new THREE.PlaneGeometry(1.5, 1.5)),
      lampGlowMat,
    );
    underFlood.position.set(0, -0.56, 0);
    underFlood.rotation.x = Math.PI / 2;
    jumboGroup.add(underFlood);
    ctx.group.add(jumboGroup);
  }

  if (chandelierStyle) {
    const crystalMat = ctx.trackMat(
      new THREE.MeshBasicMaterial({ color: 0xfef3c7, transparent: true, opacity: 0.9 }),
    );
    const ringGeo = ctx.trackGeo(new THREE.TorusGeometry(0.9, 0.045, 8, 24));
    const crystalGeo = ctx.trackGeo(new THREE.ConeGeometry(0.06, 0.24, 5));
    for (const cx of [-6.8, 6.8]) {
      for (const cz of [-4.5, 4.5]) {
        const ch = new THREE.Group();
        ch.position.set(cx, 5.2, cz);
        const r = new THREE.Mesh(ringGeo, trussMat);
        r.rotation.x = Math.PI / 2;
        ch.add(r);
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2;
          const drop = new THREE.Mesh(crystalGeo, crystalMat);
          drop.position.set(Math.cos(a) * 0.85, -0.15, Math.sin(a) * 0.85);
          drop.rotation.x = Math.PI;
          ch.add(drop);
        }
        ctx.group.add(ch);
      }
    }
  }

  const parBarrelGeo = ctx.trackGeo(new THREE.CylinderGeometry(0.16, 0.21, 0.36, 12));
  const parLensGeo = ctx.trackGeo(new THREE.CircleGeometry(0.18, 12));
  const beamTex = ctx.trackTex(createLightBeamTexture());
  const beamConeGeo = ctx.trackGeo(new THREE.ConeGeometry(1.95, 5.6, 16, 1, true));
  beamConeGeo.translate(0, -2.8, 0);
  const beamMat = ctx.trackMat(
    new THREE.MeshBasicMaterial({
      map: beamTex,
      color: beamColorHex,
      transparent: true,
      opacity: 0.08,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    }),
  );

  for (const sc of [
    { x: -3.2, z: -4.2, hasBeam: true },
    { x: 3.2, z: -4.2, hasBeam: true },
    { x: -3.2, z: 4.2, hasBeam: true },
    { x: 3.2, z: 4.2, hasBeam: true },
    { x: -4.2, z: -2.2, hasBeam: true },
    { x: 4.2, z: -2.2, hasBeam: true },
    { x: -4.2, z: 2.2, hasBeam: false },
    { x: 4.2, z: 2.2, hasBeam: false },
  ]) {
    const fixture = new THREE.Group();
    fixture.position.set(sc.x, trussY - 0.16, sc.z);
    fixture.lookAt(sc.x * 0.22, 0.4, sc.z * 0.22);
    const barrel = new THREE.Mesh(parBarrelGeo, lampHousingMat);
    barrel.rotation.x = Math.PI / 2;
    fixture.add(barrel);
    const lens = new THREE.Mesh(parLensGeo, lampGlowMat);
    lens.position.z = 0.185;
    fixture.add(lens);
    if (sc.hasBeam) {
      const cone = new THREE.Mesh(beamConeGeo, beamMat);
      cone.rotation.x = Math.PI / 2;
      cone.position.z = 0.18;
      fixture.add(cone);
    }
    ctx.group.add(fixture);
  }
}

function addFramedPosters(ctx: VenueBuildContext, placements: Array<{ x: number; y: number; z: number; rotY: number; scale: number; variant: number }>) {
  const posterTextures = [0, 1, 2, 3].map((v) =>
    ctx.trackTex(createArenaPosterTexture(v, ctx.maxAnisotropy)),
  );
  const posterMaterials = posterTextures.map((tex) =>
    ctx.trackMat(
      new THREE.MeshStandardMaterial({
        map: tex,
        emissiveMap: tex,
        emissive: 0xffffff,
        emissiveIntensity: 0.38,
        roughness: 0.42,
        metalness: 0.08,
      }),
    ),
  );
  const posterFrameMat = ctx.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.78 }),
  );
  const posterLampMat = ctx.trackMat(new THREE.MeshBasicMaterial({ color: 0xfde68a }));
  const posterPlaneGeo = ctx.trackGeo(new THREE.PlaneGeometry(1.75, 2.46));
  const posterBoxGeo = ctx.trackGeo(new THREE.BoxGeometry(1.94, 2.66, 0.12));
  const posterLightBarGeo = ctx.trackGeo(new THREE.BoxGeometry(1.5, 0.06, 0.14));

  for (const p of placements) {
    const pg = new THREE.Group();
    pg.position.set(p.x, p.y, p.z);
    pg.rotation.y = p.rotY;
    pg.scale.setScalar(p.scale);
    pg.add(new THREE.Mesh(posterBoxGeo, posterFrameMat));
    const art = new THREE.Mesh(posterPlaneGeo, posterMaterials[p.variant % posterMaterials.length]);
    art.position.z = 0.065;
    pg.add(art);
    const bar = new THREE.Mesh(posterLightBarGeo, posterLampMat);
    bar.position.set(0, 1.36, 0.12);
    pg.add(bar);
    ctx.group.add(pg);
  }
}

function buildTieredBowlStadium(
  ctx: VenueBuildContext,
  opts: {
    wallColor: number;
    riserColor: number;
    seatColor: number;
    paletteHexes: number[];
    numTiers: number;
    maxCrowd: number;
    fasciaTint?: number;
    includeTables?: boolean;
    includePosters?: boolean;
    trussColor?: number;
    beamColor?: number;
    includeJumbotron?: boolean;
    chandelierStyle?: boolean;
    flashes?: boolean;
  },
): VenueBuildResult {
  const stadiumWall = new THREE.Mesh(
    ctx.trackGeo(new THREE.CylinderGeometry(20.5, 20.5, 11.5, 24, 1, true)),
    ctx.trackMat(
      new THREE.MeshStandardMaterial({
        color: opts.wallColor,
        roughness: 0.88,
        metalness: 0.14,
        side: THREE.BackSide,
      }),
    ),
  );
  stadiumWall.position.y = 4.5;
  ctx.group.add(stadiumWall);

  const fasciaTex = ctx.trackTex(createFasciaBannerTexture(ctx.maxAnisotropy));
  const fasciaRing = new THREE.Mesh(
    ctx.trackGeo(new THREE.CylinderGeometry(16.6, 16.6, 0.95, 40, 1, true)),
    ctx.trackMat(
      new THREE.MeshBasicMaterial({
        map: fasciaTex,
        color: opts.fasciaTint ?? 0xffffff,
        side: THREE.BackSide,
      }),
    ),
  );
  fasciaRing.position.y = 3.55;
  ctx.group.add(fasciaRing);

  const columnGeo = ctx.trackGeo(new THREE.BoxGeometry(0.65, 11.2, 0.75));
  const columnMat = ctx.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x151c2a, roughness: 0.55, metalness: 0.5 }),
  );
  for (let c = 0; c < 12; c++) {
    const angle = (c / 12) * Math.PI * 2;
    const cx = Math.cos(angle) * 19.6;
    const cz = Math.sin(angle) * 19.6;
    if (cz < -14 && Math.abs(cx) < 4.5) continue;
    const col = new THREE.Mesh(columnGeo, columnMat);
    col.position.set(cx, 4.4, cz);
    col.lookAt(0, 4.4, 0);
    ctx.group.add(col);
  }

  addSharedWalkoutAndStairs(ctx, 0x3b0d14, 0x334155, 0xef4444, 0x3b82f6, true);
  addOverheadLightingRig(
    ctx,
    opts.trussColor ?? 0x1e293b,
    opts.beamColor ?? 0xfff2d6,
    opts.includeJumbotron ?? true,
    opts.chandelierStyle ?? false,
  );

  if (opts.includePosters) {
    addFramedPosters(ctx, [
      { x: -4.2, y: 1.85, z: -12.35, rotY: 0.16, scale: 1.05, variant: 0 },
      { x: 4.2, y: 1.85, z: -12.35, rotY: -0.16, scale: 1.05, variant: 1 },
      { x: -6.9, y: 2.1, z: -11.4, rotY: 0.36, scale: 1.12, variant: 2 },
      { x: 6.9, y: 2.1, z: -11.4, rotY: -0.36, scale: 1.12, variant: 3 },
      { x: -15.8, y: 2.8, z: -5.2, rotY: Math.PI / 2 - 0.32, scale: 1.35, variant: 1 },
      { x: 15.8, y: 2.8, z: -5.2, rotY: -Math.PI / 2 + 0.32, scale: 1.35, variant: 3 },
    ]);
  }

  const trimSteelMat = ctx.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.32, metalness: 0.82 }),
  );
  const railPostGeo = ctx.trackGeo(new THREE.CylinderGeometry(0.035, 0.035, 0.9, 6));
  const railBarGeo = ctx.trackGeo(new THREE.BoxGeometry(1.4, 0.045, 0.045));
  for (let g = 0; g < 24; g++) {
    const ang = (g / 24) * Math.PI * 2;
    const gx = Math.cos(ang) * 7.65;
    const gz = Math.sin(ang) * 7.65;
    if (gz < -5.8 && Math.abs(gx) < 2.2) continue;
    const rp = new THREE.Mesh(railPostGeo, trimSteelMat);
    rp.position.set(gx, -0.65, gz);
    ctx.group.add(rp);
    const bar = new THREE.Mesh(railBarGeo, trimSteelMat);
    bar.position.set(gx, -0.24, gz);
    bar.rotation.y = -ang + Math.PI / 2;
    ctx.group.add(bar);
  }

  const riserMat = ctx.trackMat(
    new THREE.MeshStandardMaterial({ color: opts.riserColor, roughness: 0.85, metalness: 0.14 }),
  );
  const seatGeo = ctx.trackGeo(createStadiumSeatGeometry());
  const seatMat = ctx.trackMat(
    new THREE.MeshStandardMaterial({ color: opts.seatColor, roughness: 0.55, metalness: 0.22 }),
  );

  const seatPlacements: Array<{ x: number; y: number; z: number }> = [];
  const arcSegments = 28;
  for (let tier = 0; tier < opts.numTiers; tier++) {
    const radius = 8.65 + tier * 1.48;
    const riserHeight = 0.58 + tier * 0.56;
    const riserY = -1.1 + riserHeight / 2;
    const segLen = (2 * Math.PI * radius) / arcSegments + 0.14;
    const riserBlockGeo = ctx.trackGeo(new THREE.BoxGeometry(segLen, riserHeight, 1.42));

    for (let s = 0; s < arcSegments; s++) {
      const ang = (s / arcSegments) * Math.PI * 2;
      const sx = Math.cos(ang) * radius;
      const sz = Math.sin(ang) * radius;
      if (sz < -5 && Math.abs(sx) < 2.8) continue;
      const block = new THREE.Mesh(riserBlockGeo, riserMat);
      block.position.set(sx, riserY, sz);
      block.rotation.y = -ang + Math.PI / 2;
      block.receiveShadow = true;
      ctx.group.add(block);
    }

    const seatsInTier = 72 + tier * 12;
    for (let k = 0; k < seatsInTier; k++) {
      const ang = (k / seatsInTier) * Math.PI * 2 + tier * 0.03;
      const sectorMod = (ang + Math.PI) % (Math.PI / 4);
      if (sectorMod < 0.08) continue;
      const x = Math.cos(ang) * radius;
      const z = Math.sin(ang) * radius;
      if (z < -4.5 && Math.abs(x) < 2.85) continue;
      seatPlacements.push({ x, y: -1.1 + riserHeight, z });
    }
  }

  const dummy = new THREE.Object3D();
  const seatMesh = new THREE.InstancedMesh(seatGeo, seatMat, seatPlacements.length);
  seatMesh.frustumCulled = false;
  for (let i = 0; i < seatPlacements.length; i++) {
    const sp = seatPlacements[i];
    dummy.position.set(sp.x, sp.y, sp.z);
    dummy.lookAt(0, sp.y, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    seatMesh.setMatrixAt(i, dummy.matrix);
  }
  seatMesh.instanceMatrix.needsUpdate = true;
  seatMesh.computeBoundingSphere();
  ctx.group.add(seatMesh);

  if (opts.includeTables) {
    const tableGeo = ctx.trackGeo(new THREE.BoxGeometry(2.8, 0.72, 0.72));
    const tableMat = ctx.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6, metalness: 0.25 }),
    );
    const monitorGeo = ctx.trackGeo(new THREE.BoxGeometry(0.42, 0.26, 0.04));
    const monitorMat = ctx.trackMat(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    for (const tbl of [
      { x: 0, z: 5.25, rotY: 0 },
      { x: -5.25, z: 0, rotY: Math.PI / 2 },
      { x: 5.25, z: 0, rotY: -Math.PI / 2 },
    ]) {
      const tGroup = new THREE.Group();
      tGroup.position.set(tbl.x, -0.74, tbl.z);
      tGroup.rotation.y = tbl.rotY;
      tGroup.add(new THREE.Mesh(tableGeo, tableMat));
      for (const mx of [-0.72, 0, 0.72]) {
        const mon = new THREE.Mesh(monitorGeo, monitorMat);
        mon.position.set(mx, 0.48, 0.05);
        mon.rotation.x = -0.3;
        tGroup.add(mon);
      }
      ctx.group.add(tGroup);
    }
  }

  return buildCrowdFromPlacements(
    ctx,
    seatPlacements.map((s) => ({ x: s.x, y: s.y + 0.04, z: s.z })),
    opts.paletteHexes,
    opts.maxCrowd,
    opts.flashes ?? true,
  );
}

// =========================================================================
// VENUE 2: SASANA TINJU KLASIK (OLD-SCHOOL BOXING GYM)
// =========================================================================
function buildOldSchoolGymVenue(ctx: VenueBuildContext): VenueBuildResult {
  const brickTex = ctx.trackTex(createBrickWallTexture(ctx.maxAnisotropy));
  const brickMat = ctx.trackMat(
    new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.88, metalness: 0.04 }),
  );
  const darkWoodMat = ctx.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x3f2314, roughness: 0.72, metalness: 0.06 }),
  );
  const steelMat = ctx.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x3f3f46, roughness: 0.42, metalness: 0.8 }),
  );
  const plasterCeilingMat = ctx.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x261d17, roughness: 0.9, metalness: 0.08 }),
  );

  // Enclosed brick boxing gym walls (24m x 24m, height 8.2m)
  const wallBack = new THREE.Mesh(ctx.trackGeo(new THREE.BoxGeometry(25, 8.6, 0.4)), brickMat);
  wallBack.position.set(0, 3.2, -13.6);
  ctx.group.add(wallBack);

  const wallFront = new THREE.Mesh(ctx.trackGeo(new THREE.BoxGeometry(25, 8.6, 0.4)), brickMat);
  wallFront.position.set(0, 3.2, 13.6);
  ctx.group.add(wallFront);

  for (const sx of [-1, 1]) {
    const sideWall = new THREE.Mesh(ctx.trackGeo(new THREE.BoxGeometry(0.4, 8.6, 27.5)), brickMat);
    sideWall.position.set(sx * 12.4, 3.2, 0);
    ctx.group.add(sideWall);

    // Lower wooden wainscoting trim along side brick walls
    const wainscot = new THREE.Mesh(
      ctx.trackGeo(new THREE.BoxGeometry(0.12, 1.35, 27.2)),
      darkWoodMat,
    );
    wainscot.position.set(sx * 12.15, -0.42, 0);
    ctx.group.add(wainscot);
  }

  // Gym ceiling & exposed steel roof I-beams
  const ceil = new THREE.Mesh(ctx.trackGeo(new THREE.PlaneGeometry(25.2, 27.5)), plasterCeilingMat);
  ceil.rotation.x = Math.PI / 2;
  ceil.position.y = 7.45;
  ctx.group.add(ceil);

  const beamGeo = ctx.trackGeo(new THREE.BoxGeometry(24.6, 0.34, 0.28));
  for (let bz = -10; bz <= 10; bz += 4.0) {
    const beam = new THREE.Mesh(beamGeo, steelMat);
    beam.position.set(0, 7.22, bz);
    ctx.group.add(beam);
  }

  // Tall frosted industrial gym windows on side & back walls with warm afternoon glow
  const winGlowMat = ctx.trackMat(
    new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.72 }),
  );
  const winPaneGeo = ctx.trackGeo(new THREE.PlaneGeometry(2.6, 3.4));
  const winFrameGeo = ctx.trackGeo(new THREE.BoxGeometry(2.85, 3.65, 0.14));
  const mullionVGeo = ctx.trackGeo(new THREE.BoxGeometry(0.06, 3.45, 0.16));
  const mullionHGeo = ctx.trackGeo(new THREE.BoxGeometry(2.65, 0.06, 0.16));

  const windowSpots = [
    { x: -12.12, y: 3.1, z: -5.5, ry: Math.PI / 2 },
    { x: -12.12, y: 3.1, z: 2.5, ry: Math.PI / 2 },
    { x: 12.12, y: 3.1, z: -5.5, ry: -Math.PI / 2 },
    { x: 12.12, y: 3.1, z: 2.5, ry: -Math.PI / 2 },
    { x: -6.8, y: 3.3, z: -13.34, ry: 0 },
    { x: 6.8, y: 3.3, z: -13.34, ry: 0 },
  ];
  for (const ws of windowSpots) {
    const wg = new THREE.Group();
    wg.position.set(ws.x, ws.y, ws.z);
    wg.rotation.y = ws.ry;
    wg.add(new THREE.Mesh(winFrameGeo, steelMat));
    const pane = new THREE.Mesh(winPaneGeo, winGlowMat);
    pane.position.z = 0.08;
    wg.add(pane);
    for (const mx of [-0.65, 0.65]) {
      const mv = new THREE.Mesh(mullionVGeo, steelMat);
      mv.position.set(mx, 0, 0.09);
      wg.add(mv);
    }
    for (const my of [-0.85, 0, 0.85]) {
      const mh = new THREE.Mesh(mullionHGeo, steelMat);
      mh.position.set(0, my, 0.09);
      wg.add(mh);
    }
    ctx.group.add(wg);
  }

  // Large framed gym wall mirror & vintage boxing posters on back wall
  const mirrorMat = ctx.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.08, metalness: 0.92 }),
  );
  const mirrorFrame = new THREE.Mesh(
    ctx.trackGeo(new THREE.BoxGeometry(5.6, 2.3, 0.08)),
    darkWoodMat,
  );
  mirrorFrame.position.set(0, 1.35, -13.36);
  ctx.group.add(mirrorFrame);
  const mirrorGlass = new THREE.Mesh(
    ctx.trackGeo(new THREE.PlaneGeometry(5.3, 2.05)),
    mirrorMat,
  );
  mirrorGlass.position.set(0, 1.35, -13.31);
  ctx.group.add(mirrorGlass);

  addFramedPosters(ctx, [
    { x: -3.9, y: 1.9, z: -13.3, rotY: 0, scale: 0.92, variant: 0 },
    { x: 3.9, y: 1.9, z: -13.3, rotY: 0, scale: 0.92, variant: 2 },
    { x: -12.08, y: 2.1, z: -1.5, rotY: Math.PI / 2, scale: 0.95, variant: 1 },
    { x: 12.08, y: 2.1, z: -1.5, rotY: -Math.PI / 2, scale: 0.95, variant: 3 },
  ]);

  // 6 Hanging Heavy Punching Bags (chain + swivel + leather bag) swaying gently!
  const heavyBagPivots: THREE.Group[] = [];
  const bagGeo = ctx.trackGeo(new THREE.CapsuleGeometry(0.24, 0.96, 8, 16));
  const chainGeo = ctx.trackGeo(new THREE.CylinderGeometry(0.016, 0.016, 3.6, 6));
  const strapGeo = ctx.trackGeo(new THREE.CylinderGeometry(0.245, 0.245, 0.14, 14));
  const tapeMat = ctx.trackMat(new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.7 }));
  const bagColors = [0x7f1d1d, 0x1c1917, 0x78350f, 0x991b1b, 0x27272a, 0x5c261b];
  const bagSpots = [
    { x: -7.8, z: -7.6 },
    { x: -9.4, z: -3.8 },
    { x: -8.6, z: 4.8 },
    { x: 7.8, z: -7.6 },
    { x: 9.4, z: -3.8 },
    { x: 8.6, z: 4.8 },
  ];

  bagSpots.forEach((bs, idx) => {
    const pivot = new THREE.Group();
    pivot.position.set(bs.x, 4.95, bs.z);

    const chain = new THREE.Mesh(chainGeo, steelMat);
    chain.position.y = -1.8;
    pivot.add(chain);

    const bagMat = ctx.trackMat(
      new THREE.MeshStandardMaterial({
        color: bagColors[idx % bagColors.length],
        roughness: 0.42,
        metalness: 0.1,
      }),
    );
    const bag = new THREE.Mesh(bagGeo, bagMat);
    bag.position.y = -3.95;
    bag.castShadow = !ctx.isSoftwareGl;
    pivot.add(bag);

    const band = new THREE.Mesh(strapGeo, tapeMat);
    band.position.y = -3.55;
    pivot.add(band);

    ctx.group.add(pivot);
    heavyBagPivots.push(pivot);
  });

  // Speed-bag wooden stand & speed bag
  const speedFrame = new THREE.Group();
  speedFrame.position.set(-10.4, 0.9, -9.2);
  speedFrame.rotation.y = Math.PI / 4;
  speedFrame.add(new THREE.Mesh(ctx.trackGeo(new THREE.BoxGeometry(0.14, 4.0, 0.14)), steelMat));
  const speedBoard = new THREE.Mesh(
    ctx.trackGeo(new THREE.CylinderGeometry(0.45, 0.45, 0.06, 16)),
    darkWoodMat,
  );
  speedBoard.position.set(0, 1.35, 0.45);
  speedFrame.add(speedBoard);
  const speedArm = new THREE.Mesh(ctx.trackGeo(new THREE.BoxGeometry(0.12, 0.12, 0.9)), steelMat);
  speedArm.position.set(0, 1.42, 0.25);
  speedFrame.add(speedArm);
  const speedPear = new THREE.Mesh(
    ctx.trackGeo(new THREE.SphereGeometry(0.13, 12, 10)),
    ctx.trackMat(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.35 })),
  );
  speedPear.scale.set(0.85, 1.35, 0.85);
  speedPear.position.set(0, 1.12, 0.45);
  speedFrame.add(speedPear);
  ctx.group.add(speedFrame);

  // Wooden Gym Benches + Dumbbell Rack + Water Cooler
  const benchGeo = ctx.trackGeo(new THREE.BoxGeometry(2.6, 0.12, 0.56));
  const benchLegGeo = ctx.trackGeo(new THREE.BoxGeometry(0.12, 0.44, 0.48));
  const gymWatchSpots: Array<{ x: number; y: number; z: number }> = [];
  for (const bPos of [
    { x: -6.4, z: 0.4, ry: Math.PI / 2 },
    { x: 6.4, z: 0.4, ry: -Math.PI / 2 },
    { x: 0, z: 6.8, ry: 0 },
  ]) {
    const bg = new THREE.Group();
    bg.position.set(bPos.x, -0.66, bPos.z);
    bg.rotation.y = bPos.ry;
    bg.add(new THREE.Mesh(benchGeo, darkWoodMat));
    for (const lx of [-1.0, 1.0]) {
      const leg = new THREE.Mesh(benchLegGeo, steelMat);
      leg.position.set(lx, -0.22, 0);
      bg.add(leg);
    }
    ctx.group.add(bg);

    for (const offset of [-0.7, 0, 0.7]) {
      const wx = bPos.x + Math.cos(bPos.ry) * offset;
      const wz = bPos.z - Math.sin(bPos.ry) * offset;
      gymWatchSpots.push({ x: wx, y: -0.68, z: wz });
    }
  }

  // Industrial pendant dome lamps above the gym ring
  const domeGeo = ctx.trackGeo(new THREE.ConeGeometry(0.55, 0.36, 14, 1, true));
  const domeMat = ctx.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x14532d,
      roughness: 0.35,
      metalness: 0.65,
      side: THREE.DoubleSide,
    }),
  );
  const bulbMat = ctx.trackMat(new THREE.MeshBasicMaterial({ color: 0xffedd5 }));
  const bulbGeo = ctx.trackGeo(new THREE.SphereGeometry(0.13, 10, 8));
  const cordGeo = ctx.trackGeo(new THREE.CylinderGeometry(0.015, 0.015, 2.2, 6));
  for (const lp of [
    { x: -2.2, z: -2.2 },
    { x: 2.2, z: -2.2 },
    { x: -2.2, z: 2.2 },
    { x: 2.2, z: 2.2 },
  ]) {
    const cord = new THREE.Mesh(cordGeo, steelMat);
    cord.position.set(lp.x, 6.3, lp.z);
    ctx.group.add(cord);
    const dome = new THREE.Mesh(domeGeo, domeMat);
    dome.position.set(lp.x, 5.2, lp.z);
    ctx.group.add(dome);
    const bulb = new THREE.Mesh(bulbGeo, bulbMat);
    bulb.position.set(lp.x, 5.06, lp.z);
    ctx.group.add(bulb);
  }

  addSharedWalkoutAndStairs(ctx, 0x451a14, 0x44403c, 0xd97706, 0x991b1b, false);

  const crowdRes = buildCrowdFromPlacements(
    ctx,
    gymWatchSpots,
    [0x27272a, 0x7f1d1d, 0x1e3a8a, 0x44403c, 0x78350f],
    18,
    false,
  );

  return {
    ...crowdRes,
    updateVenue: (time, excitement, dt) => {
      crowdRes.updateVenue(time, excitement, dt);
      heavyBagPivots.forEach((p, idx) => {
        p.rotation.z = Math.sin(time * 1.15 + idx * 1.3) * 0.032;
        p.rotation.x = Math.cos(time * 0.9 + idx * 0.8) * 0.022;
      });
    },
  };
}

// =========================================================================
// VENUE 3: TOKYO KORAKUEN HALL
// =========================================================================
function buildTokyoKorakuenVenue(ctx: VenueBuildContext): VenueBuildResult {
  const res = buildTieredBowlStadium(ctx, {
    wallColor: 0x11131a,
    riserColor: 0x18181b,
    seatColor: 0x991b1b,
    paletteHexes: [0x18181b, 0x334155, 0xf8fafc, 0xb91c1c, 0x1e3a8a],
    numTiers: 4,
    maxCrowd: 220,
    fasciaTint: 0xff6b6b,
    includeTables: true,
    includePosters: true,
    trussColor: 0x334155,
    beamColor: 0xffffff,
    includeJumbotron: false,
  });

  // Iconic vertical red & white Korakuen championship banners hanging high around the hall
  const bannerRedMat = ctx.trackMat(new THREE.MeshBasicMaterial({ color: 0xdc2626 }));
  const bannerWhiteMat = ctx.trackMat(new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
  const bannerGeo = ctx.trackGeo(new THREE.BoxGeometry(0.82, 4.2, 0.06));
  const stripeGeo = ctx.trackGeo(new THREE.BoxGeometry(0.18, 4.0, 0.08));
  for (let i = 0; i < 10; i++) {
    const ang = -Math.PI * 0.8 + (i / 9) * Math.PI * 1.6;
    const x = Math.sin(ang) * 15.8;
    const z = Math.cos(ang) * 15.8;
    if (z < -10 && Math.abs(x) < 4.8) continue;
    const bg = new THREE.Group();
    bg.position.set(x, 5.2, z);
    bg.lookAt(0, 5.2, 0);
    bg.add(new THREE.Mesh(bannerGeo, i % 2 === 0 ? bannerRedMat : bannerWhiteMat));
    const st = new THREE.Mesh(stripeGeo, i % 2 === 0 ? bannerWhiteMat : bannerRedMat);
    st.position.z = 0.02;
    bg.add(st);
    ctx.group.add(bg);
  }
  return res;
}

// =========================================================================
// VENUE 4: VEGAS GRAND CASINO BALLROOM
// =========================================================================
function buildVegasGrandVenue(ctx: VenueBuildContext): VenueBuildResult {
  const res = buildTieredBowlStadium(ctx, {
    wallColor: 0x140b0e,
    riserColor: 0x1c1216,
    seatColor: 0x3f1d28,
    paletteHexes: [0x09090b, 0x18181b, 0x78350f, 0x450a0a, 0x334155],
    numTiers: 4,
    maxCrowd: 240,
    fasciaTint: 0xfacc15,
    includeTables: true,
    includePosters: true,
    trussColor: 0x926f1c,
    beamColor: 0xfef3c7,
    includeJumbotron: true,
    chandelierStyle: true,
  });

  // Fluted golden Art-Deco pilasters & VIP velvet rope barriers
  const goldMat = ctx.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.24, metalness: 0.88 }),
  );
  const pilasterGeo = ctx.trackGeo(new THREE.BoxGeometry(0.45, 10.2, 0.35));
  for (let i = 0; i < 14; i++) {
    const ang = (i / 14) * Math.PI * 2;
    const x = Math.cos(ang) * 18.2;
    const z = Math.sin(ang) * 18.2;
    if (z < -12 && Math.abs(x) < 4.8) continue;
    const p = new THREE.Mesh(pilasterGeo, goldMat);
    p.position.set(x, 4.0, z);
    p.lookAt(0, 4.0, 0);
    ctx.group.add(p);
  }
  return res;
}

// =========================================================================
// VENUE 5: UNDERGROUND WAREHOUSE (DOCKYARD FIGHT CLUB)
// =========================================================================
function buildWarehouseVenue(ctx: VenueBuildContext): VenueBuildResult {
  const metalTex = ctx.trackTex(createCorrugatedMetalTexture(ctx.maxAnisotropy));
  const wallMat = ctx.trackMat(
    new THREE.MeshStandardMaterial({
      map: metalTex,
      roughness: 0.62,
      metalness: 0.55,
      side: THREE.BackSide,
    }),
  );
  const steelMat = ctx.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.45, metalness: 0.82 }),
  );
  const woodMat = ctx.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x78502b, roughness: 0.85, metalness: 0.05 }),
  );
  const drumMatRed = ctx.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.52, metalness: 0.45 }),
  );
  const drumMatBlue = ctx.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.52, metalness: 0.45 }),
  );

  // Corrugated steel warehouse shell
  const shell = new THREE.Mesh(
    ctx.trackGeo(new THREE.CylinderGeometry(18.5, 18.5, 10.5, 16, 1, true)),
    wallMat,
  );
  shell.position.y = 4.15;
  ctx.group.add(shell);

  // Overhead steel I-beam roof grid
  const ceilBeamGeo = ctx.trackGeo(new THREE.BoxGeometry(34, 0.38, 0.32));
  for (let z = -12; z <= 12; z += 4.8) {
    const cb = new THREE.Mesh(ceilBeamGeo, steelMat);
    cb.position.set(0, 7.6, z);
    ctx.group.add(cb);
  }

  // Chain-link fence perimeter posts & translucent mesh panels around fighting pit
  const fencePostGeo = ctx.trackGeo(new THREE.CylinderGeometry(0.05, 0.05, 2.35, 8));
  const fencePanelMat = ctx.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x52525b,
      roughness: 0.4,
      metalness: 0.85,
      wireframe: true,
    }),
  );
  const fencePanelGeo = ctx.trackGeo(new THREE.PlaneGeometry(2.6, 2.1, 10, 8));
  for (let i = 0; i < 18; i++) {
    const ang = (i / 18) * Math.PI * 2;
    const fx = Math.cos(ang) * 7.9;
    const fz = Math.sin(ang) * 7.9;
    if (fz < -5.8 && Math.abs(fx) < 2.2) continue;
    const fp = new THREE.Mesh(fencePostGeo, steelMat);
    fp.position.set(fx, 0.08, fz);
    ctx.group.add(fp);

    const panel = new THREE.Mesh(fencePanelGeo, fencePanelMat);
    panel.position.set(fx, 0.05, fz);
    panel.lookAt(0, 0.05, 0);
    ctx.group.add(panel);
  }

  // Industrial Steel Oil Drums & Stacked Wooden Shipping Crates
  const drumGeo = ctx.trackGeo(new THREE.CylinderGeometry(0.32, 0.32, 0.92, 14));
  const crateGeo = ctx.trackGeo(new THREE.BoxGeometry(1.15, 0.95, 1.15));
  for (const prop of [
    { x: -6.8, z: -5.4, type: 'drum', color: 0 },
    { x: -7.5, z: -4.8, type: 'drum', color: 1 },
    { x: 6.8, z: -5.2, type: 'crate', color: 0 },
    { x: 7.4, z: 5.0, type: 'drum', color: 0 },
    { x: -7.4, z: 5.2, type: 'crate', color: 0 },
    { x: -6.2, z: 5.8, type: 'crate', color: 0 },
  ]) {
    if (prop.type === 'drum') {
      const d = new THREE.Mesh(drumGeo, prop.color === 0 ? drumMatRed : drumMatBlue);
      d.position.set(prop.x, -0.64, prop.z);
      ctx.group.add(d);
    } else {
      const c = new THREE.Mesh(crateGeo, woodMat);
      c.position.set(prop.x, -0.62, prop.z);
      c.rotation.y = 0.28;
      ctx.group.add(c);
    }
  }

  addOverheadLightingRig(ctx, 0x27272a, 0xffd7a3, false, false);
  addSharedWalkoutAndStairs(ctx, 0x1c1917, 0x27272a, 0xf97316, 0xf97316, false);

  // Standing crowd watching from outside the chain-link fence
  const crowdSpots: Array<{ x: number; y: number; z: number }> = [];
  for (let i = 0; i < 64; i++) {
    const ang = (i / 64) * Math.PI * 2;
    const rad = 9.0 + (i % 3) * 0.95;
    const x = Math.cos(ang) * rad;
    const z = Math.sin(ang) * rad;
    if (z < -5 && Math.abs(x) < 2.6) continue;
    crowdSpots.push({ x, y: -1.1, z });
  }
  return buildCrowdFromPlacements(
    ctx,
    crowdSpots,
    [0x18181b, 0x27272a, 0x44403c, 0x7c2d12, 0x1f2937],
    58,
    true,
  );
}

// =========================================================================
// VENUE 6: MIDNIGHT ROOFTOP ARENA (HELIPAD & SKYLINE)
// =========================================================================
function buildRooftopSkylineVenue(ctx: VenueBuildContext): VenueBuildResult {
  const skyTex = ctx.trackTex(
    createSkyDomeTexture('#030712', '#0a1428', '#172554', undefined, true),
  );
  const skyDome = new THREE.Mesh(
    ctx.trackGeo(new THREE.SphereGeometry(38, 24, 16)),
    ctx.trackMat(new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide })),
  );
  ctx.group.add(skyDome);

  // Rooftop concrete parapet & safety railing
  const parapetMat = ctx.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85, metalness: 0.12 }),
  );
  const railMat = ctx.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.8 }),
  );
  const beaconMat = ctx.trackMat(new THREE.MeshBasicMaterial({ color: 0xef4444 }));
  const parapet = new THREE.Mesh(
    ctx.trackGeo(new THREE.CylinderGeometry(16.8, 16.8, 0.72, 24, 1, true)),
    parapetMat,
  );
  parapet.position.y = -0.74;
  ctx.group.add(parapet);

  // Surrounding 360-degree lit high-rise skyscrapers
  const winTex = ctx.trackTex(createSkyscraperWindowTexture(ctx.maxAnisotropy));
  const towerMat = ctx.trackMat(
    new THREE.MeshStandardMaterial({
      map: winTex,
      emissiveMap: winTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.68,
      roughness: 0.5,
      metalness: 0.3,
    }),
  );
  const beaconGeo = ctx.trackGeo(new THREE.SphereGeometry(0.18, 8, 6));
  const beacons: THREE.Mesh[] = [];

  for (let i = 0; i < 24; i++) {
    const ang = (i / 24) * Math.PI * 2;
    const dist = 23 + (i % 3) * 4.5;
    const h = 14 + ((i * 7) % 18);
    const w = 3.2 + (i % 3) * 1.1;
    const bldg = new THREE.Mesh(ctx.trackGeo(new THREE.BoxGeometry(w, h, w)), towerMat);
    bldg.position.set(Math.cos(ang) * dist, h * 0.5 - 10, Math.sin(ang) * dist);
    bldg.lookAt(0, bldg.position.y, 0);
    ctx.group.add(bldg);

    if (i % 3 === 0) {
      const b = new THREE.Mesh(beaconGeo, beaconMat);
      b.position.set(bldg.position.x, bldg.position.y + h * 0.5 + 0.25, bldg.position.z);
      ctx.group.add(b);
      beacons.push(b);
    }
  }

  // 4 Corner Rooftop Floodlight Masts
  const mastGeo = ctx.trackGeo(new THREE.CylinderGeometry(0.1, 0.14, 7.6, 8));
  const bankGeo = ctx.trackGeo(new THREE.BoxGeometry(1.4, 0.75, 0.25));
  const bankGlow = ctx.trackMat(new THREE.MeshBasicMaterial({ color: 0xe0f2fe }));
  for (const [mx, mz] of [
    [-6.2, -6.2],
    [6.2, -6.2],
    [-6.2, 6.2],
    [6.2, 6.2],
  ]) {
    const mast = new THREE.Mesh(mastGeo, railMat);
    mast.position.set(mx, 2.7, mz);
    ctx.group.add(mast);
    const bank = new THREE.Mesh(bankGeo, bankGlow);
    bank.position.set(mx, 6.3, mz);
    bank.lookAt(0, 0.5, 0);
    ctx.group.add(bank);
  }

  // Rooftop HVAC unit boxes
  const hvacGeo = ctx.trackGeo(new THREE.BoxGeometry(1.8, 1.1, 1.3));
  for (const [hx, hz] of [
    [-11.5, 4.5],
    [11.5, -3.5],
  ]) {
    const hvac = new THREE.Mesh(hvacGeo, parapetMat);
    hvac.position.set(hx, -0.55, hz);
    ctx.group.add(hvac);
  }

  addOverheadLightingRig(ctx, 0x334155, 0xe0f2fe, false, false);
  addSharedWalkoutAndStairs(ctx, 0x0f172a, 0x334155, 0x38bdf8, 0xef4444, false);

  const crowdSpots: Array<{ x: number; y: number; z: number }> = [];
  for (let i = 0; i < 72; i++) {
    const ang = (i / 72) * Math.PI * 2;
    const rad = 8.8 + (i % 2) * 1.1;
    const x = Math.cos(ang) * rad;
    const z = Math.sin(ang) * rad;
    if (z < -5 && Math.abs(x) < 2.6) continue;
    crowdSpots.push({ x, y: -1.1, z });
  }
  const crowdRes = buildCrowdFromPlacements(
    ctx,
    crowdSpots,
    [0x0f172a, 0x1e3a8a, 0x334155, 0x475569],
    68,
    true,
  );
  return {
    ...crowdRes,
    updateVenue: (time, excitement, dt) => {
      crowdRes.updateVenue(time, excitement, dt);
      const blink = Math.sin(time * 3.2) > 0;
      beacons.forEach((b) => {
        b.visible = blink;
      });
    },
  };
}

// =========================================================================
// VENUE 7: SUNSET BEACHFRONT PAVILION
// =========================================================================
function buildBeachfrontVenue(ctx: VenueBuildContext): VenueBuildResult {
  const skyTex = ctx.trackTex(
    createSkyDomeTexture('#2e1065', '#9a3412', '#fb923c', '#fef08a', false),
  );
  const skyDome = new THREE.Mesh(
    ctx.trackGeo(new THREE.SphereGeometry(38, 24, 16)),
    ctx.trackMat(new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide })),
  );
  ctx.group.add(skyDome);

  // Outer sandy beach ring & shimmering twilight ocean beyond
  const sandMesh = new THREE.Mesh(
    ctx.trackGeo(new THREE.RingGeometry(13.5, 24, 48)),
    ctx.trackMat(new THREE.MeshStandardMaterial({ color: 0xc2a378, roughness: 0.92 })),
  );
  sandMesh.rotation.x = -Math.PI / 2;
  sandMesh.position.y = -1.09;
  ctx.group.add(sandMesh);

  const oceanMesh = new THREE.Mesh(
    ctx.trackGeo(new THREE.RingGeometry(23.5, 38, 48)),
    ctx.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.18, metalness: 0.55 }),
    ),
  );
  oceanMesh.rotation.x = -Math.PI / 2;
  oceanMesh.position.y = -1.12;
  ctx.group.add(oceanMesh);

  // Swaying Coconut Palm Trees around the boardwalk
  const trunkMat = ctx.trackMat(new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 }));
  const frondMat = ctx.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.72, side: THREE.DoubleSide }),
  );
  const trunkGeo = ctx.trackGeo(new THREE.CylinderGeometry(0.16, 0.26, 6.2, 8));
  const frondGeo = ctx.trackGeo(new THREE.ConeGeometry(0.45, 2.5, 4));
  const palmCrowns: THREE.Group[] = [];

  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2 + 0.35;
    const rad = 13.8;
    const px = Math.cos(ang) * rad;
    const pz = Math.sin(ang) * rad;
    if (pz < -10 && Math.abs(px) < 4) continue;

    const tree = new THREE.Group();
    tree.position.set(px, -1.1, pz);
    const trunk = new THREE.Mesh(trunkGeo, trunkMat);
    trunk.position.y = 3.0;
    trunk.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.08;
    tree.add(trunk);

    const crown = new THREE.Group();
    crown.position.set((i % 2 === 0 ? -1 : 1) * 0.22, 6.05, 0);
    for (let f = 0; f < 6; f++) {
      const fa = (f / 6) * Math.PI * 2;
      const frond = new THREE.Mesh(frondGeo, frondMat);
      frond.rotation.z = -Math.PI * 0.38;
      frond.rotation.y = fa;
      frond.position.set(Math.cos(fa) * 1.1, -0.1, Math.sin(fa) * 1.1);
      crown.add(frond);
    }
    tree.add(crown);
    ctx.group.add(tree);
    palmCrowns.push(crown);
  }

  // 4 Bamboo Tiki Torches + Flame glow
  const flameMat = ctx.trackMat(new THREE.MeshBasicMaterial({ color: 0xfb923c }));
  const torchGeo = ctx.trackGeo(new THREE.CylinderGeometry(0.06, 0.07, 2.2, 8));
  const flameGeo = ctx.trackGeo(new THREE.ConeGeometry(0.14, 0.38, 7));
  const flames: THREE.Mesh[] = [];
  for (const [tx, tz] of [
    [-5.8, -5.8],
    [5.8, -5.8],
    [-5.8, 5.8],
    [5.8, 5.8],
  ]) {
    const post = new THREE.Mesh(torchGeo, trunkMat);
    post.position.set(tx, 0, tz);
    ctx.group.add(post);
    const fl = new THREE.Mesh(flameGeo, flameMat);
    fl.position.set(tx, 1.25, tz);
    ctx.group.add(fl);
    flames.push(fl);
  }

  addOverheadLightingRig(ctx, 0x78350f, 0xffedd5, false, false);
  addSharedWalkoutAndStairs(ctx, 0x0f766e, 0x78350f, 0xfb923c, 0x2dd4bf, false);

  const crowdSpots: Array<{ x: number; y: number; z: number }> = [];
  for (let i = 0; i < 64; i++) {
    const ang = (i / 64) * Math.PI * 2;
    const rad = 8.8 + (i % 2) * 1.05;
    const x = Math.cos(ang) * rad;
    const z = Math.sin(ang) * rad;
    if (z < -5 && Math.abs(x) < 2.6) continue;
    crowdSpots.push({ x, y: -1.1, z });
  }
  const crowdRes = buildCrowdFromPlacements(
    ctx,
    crowdSpots,
    [0xfef3c7, 0x0d9488, 0xea580c, 0x38bdf8, 0xf43f5e],
    56,
    false,
  );
  return {
    ...crowdRes,
    updateVenue: (time, excitement, dt) => {
      crowdRes.updateVenue(time, excitement, dt);
      palmCrowns.forEach((c, idx) => {
        c.rotation.z = Math.sin(time * 1.2 + idx) * 0.04;
      });
      flames.forEach((fl, idx) => {
        const s = 0.88 + Math.sin(time * 11 + idx * 1.7) * 0.16;
        fl.scale.set(1, s, 1);
      });
    },
  };
}

// =========================================================================
// VENUE 8: LONDON ROYAL HERITAGE HALL
// =========================================================================
function buildLondonHallVenue(ctx: VenueBuildContext): VenueBuildResult {
  const res = buildTieredBowlStadium(ctx, {
    wallColor: 0x221410,
    riserColor: 0x281712,
    seatColor: 0x5c1818,
    paletteHexes: [0x1c1917, 0x450a0a, 0x1e293b, 0x3f2e21],
    numTiers: 3,
    maxCrowd: 180,
    fasciaTint: 0xeab308,
    includeTables: true,
    includePosters: true,
    trussColor: 0x78501c,
    beamColor: 0xfef3c7,
    includeJumbotron: false,
    chandelierStyle: true,
  });

  // Ornate brass wall sconces & dark mahogany balcony rail ring
  const mahoganyMat = ctx.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x3b1d12, roughness: 0.5, metalness: 0.12 }),
  );
  const brassMat = ctx.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.25, metalness: 0.88 }),
  );
  const railRing = new THREE.Mesh(
    ctx.trackGeo(new THREE.TorusGeometry(14.5, 0.12, 8, 36)),
    mahoganyMat,
  );
  railRing.rotation.x = Math.PI / 2;
  railRing.position.y = 2.8;
  ctx.group.add(railRing);

  const sconceGlow = ctx.trackMat(new THREE.MeshBasicMaterial({ color: 0xfde68a }));
  const sconceGeo = ctx.trackGeo(new THREE.SphereGeometry(0.18, 8, 8));
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    const x = Math.cos(ang) * 19.2;
    const z = Math.sin(ang) * 19.2;
    if (z < -12 && Math.abs(x) < 4) continue;
    const mount = new THREE.Mesh(ctx.trackGeo(new THREE.BoxGeometry(0.2, 0.5, 0.2)), brassMat);
    mount.position.set(x, 4.2, z);
    ctx.group.add(mount);
    const gl = new THREE.Mesh(sconceGeo, sconceGlow);
    gl.position.set(x * 0.97, 4.45, z * 0.97);
    ctx.group.add(gl);
  }
  return res;
}

// =========================================================================
// VENUE 9: MEXICO PLAZA DE BOXEO (OPEN-AIR NIGHT COLOSSEUM)
// =========================================================================
function buildMexicoPlazaVenue(ctx: VenueBuildContext): VenueBuildResult {
  const skyTex = ctx.trackTex(
    createSkyDomeTexture('#040714', '#101935', '#2a1829', undefined, true),
  );
  const skyDome = new THREE.Mesh(
    ctx.trackGeo(new THREE.SphereGeometry(38, 24, 16)),
    ctx.trackMat(new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide })),
  );
  ctx.group.add(skyDome);

  const res = buildTieredBowlStadium(ctx, {
    wallColor: 0x3b2117,
    riserColor: 0x33221a,
    seatColor: 0x065f46,
    paletteHexes: [0xdc2626, 0x059669, 0xf8fafc, 0xf59e0b, 0x1e293b],
    numTiers: 4,
    maxCrowd: 240,
    fasciaTint: 0x34d399,
    includeTables: false,
    includePosters: false,
    trussColor: 0x1e293b,
    beamColor: 0xfef9c3,
    includeJumbotron: false,
    flashes: true,
  });

  // Colorful festive overhead fiesta banner strings crossing the stadium sky
  const fiestaColors = [0xdc2626, 0xf8fafc, 0x059669, 0xfacc15];
  const pennantGeo = ctx.trackGeo(new THREE.ConeGeometry(0.24, 0.42, 3));
  for (let line = 0; line < 4; line++) {
    const a1 = (line / 4) * Math.PI;
    const x1 = Math.cos(a1) * 14.2;
    const z1 = Math.sin(a1) * 14.2;
    for (let k = 1; k < 12; k++) {
      const t = k / 12;
      const px = THREE.MathUtils.lerp(-x1, x1, t);
      const pz = THREE.MathUtils.lerp(-z1, z1, t);
      const sag = Math.sin(t * Math.PI) * 1.25;
      const pen = new THREE.Mesh(
        pennantGeo,
        ctx.trackMat(
          new THREE.MeshBasicMaterial({ color: fiestaColors[k % fiestaColors.length] }),
        ),
      );
      pen.position.set(px, 6.8 - sag, pz);
      pen.rotation.x = Math.PI;
      ctx.group.add(pen);
    }
  }
  return res;
}

// =========================================================================
// VENUE 10: NEON CYBER DOME
// =========================================================================
function buildCyberDomeVenue(ctx: VenueBuildContext): VenueBuildResult {
  const res = buildTieredBowlStadium(ctx, {
    wallColor: 0x040712,
    riserColor: 0x091024,
    seatColor: 0x0f172a,
    paletteHexes: [0x06b6d4, 0xe879f9, 0x0f172a, 0x1e293b, 0x38bdf8],
    numTiers: 3,
    maxCrowd: 180,
    fasciaTint: 0x22d3ee,
    includeTables: true,
    includePosters: false,
    trussColor: 0x0f172a,
    beamColor: 0xa5f3fc,
    includeJumbotron: true,
    flashes: true,
  });

  // 8 glowing holographic neon monolith pillars + overhead geodesic neon halo
  const cyanMat = ctx.trackMat(new THREE.MeshBasicMaterial({ color: 0x06b6d4 }));
  const magMat = ctx.trackMat(new THREE.MeshBasicMaterial({ color: 0xe879f9 }));
  const pillarBodyMat = ctx.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0b1224, roughness: 0.25, metalness: 0.85 }),
  );
  const monolithGeo = ctx.trackGeo(new THREE.BoxGeometry(0.55, 6.8, 0.55));
  const stripGeo = ctx.trackGeo(new THREE.BoxGeometry(0.1, 6.2, 0.6));
  const neonStrips: THREE.Mesh[] = [];

  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const x = Math.cos(ang) * 14.8;
    const z = Math.sin(ang) * 14.8;
    if (z < -10 && Math.abs(x) < 4) continue;
    const mon = new THREE.Group();
    mon.position.set(x, 2.3, z);
    mon.lookAt(0, 2.3, 0);
    mon.add(new THREE.Mesh(monolithGeo, pillarBodyMat));
    const st = new THREE.Mesh(stripGeo, i % 2 === 0 ? cyanMat : magMat);
    mon.add(st);
    ctx.group.add(mon);
    neonStrips.push(st);
  }

  const haloRing = new THREE.Mesh(
    ctx.trackGeo(new THREE.TorusGeometry(6.4, 0.08, 8, 36)),
    cyanMat,
  );
  haloRing.rotation.x = Math.PI / 2;
  haloRing.position.y = 6.5;
  ctx.group.add(haloRing);

  return {
    ...res,
    updateVenue: (time, excitement, dt) => {
      res.updateVenue(time, excitement, dt);
      neonStrips.forEach((ns, idx) => {
        ns.scale.y = 0.94 + Math.sin(time * 3.2 + idx * 0.7) * 0.06;
      });
      haloRing.rotation.z = time * 0.15;
    },
  };
}

export function buildVenueForArena(
  arenaId: ArenaId,
  ctx: VenueBuildContext,
): VenueBuildResult {
  switch (arenaId) {
    case 'old_school_gym':
      return buildOldSchoolGymVenue(ctx);
    case 'tokyo_korakuen':
      return buildTokyoKorakuenVenue(ctx);
    case 'vegas_grand':
      return buildVegasGrandVenue(ctx);
    case 'underground_warehouse':
      return buildWarehouseVenue(ctx);
    case 'rooftop_skyline':
      return buildRooftopSkylineVenue(ctx);
    case 'beachfront_resort':
      return buildBeachfrontVenue(ctx);
    case 'london_historic_hall':
      return buildLondonHallVenue(ctx);
    case 'mexico_plaza_open':
      return buildMexicoPlazaVenue(ctx);
    case 'cyber_neon_dome':
      return buildCyberDomeVenue(ctx);
    case 'iron_garden':
    default:
      return buildTieredBowlStadium(ctx, {
        wallColor: 0x0b0f18,
        riserColor: 0x131926,
        seatColor: 0x1e293b,
        paletteHexes: [0x1e293b, 0x475569, 0x7f1d1d, 0x1e3a8a, 0x3f3f46, 0x78350f, 0x312e81],
        numTiers: 4,
        maxCrowd: 260,
        includeTables: true,
        includePosters: true,
        includeJumbotron: true,
        flashes: true,
      });
  }
}
