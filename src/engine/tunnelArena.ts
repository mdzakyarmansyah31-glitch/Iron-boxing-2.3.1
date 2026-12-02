import * as THREE from 'three';
import { FighterProfile } from '../types/game';

export interface TunnelArenaHandle {
  group: THREE.Group;
  updateFighters: (
    left: FighterProfile,
    right: FighterProfile,
    playerCorner?: 'red' | 'blue',
  ) => void;
  update: (time: number) => void;
  dispose: () => void;
}

function createGlowSpriteTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    2,
    size / 2,
    size / 2,
    size / 2,
  );
  grad.addColorStop(0, 'rgba(255,255,255,0.85)');
  grad.addColorStop(0.35, 'rgba(255,255,255,0.28)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createTunnelArena(
  _maxAnisotropy: number,
  isSoftwareGl: boolean,
): TunnelArenaHandle {
  const group = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const glowTex = track(createGlowSpriteTexture());

  // Pitch-dark reflective stage floor so boxers stand grounded without bright clutter
  const floorMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x05060b,
      roughness: 0.32,
      metalness: 0.48,
    }),
  );
  const floor = new THREE.Mesh(track(new THREE.PlaneGeometry(24, 24)), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, -2);
  floor.receiveShadow = !isSoftwareGl;
  group.add(floor);

  // Subtle dark atmospheric backdrop wall behind the neon laser geometry
  const backdropMat = track(
    new THREE.MeshBasicMaterial({
      color: 0x030409,
    }),
  );
  const backdrop = new THREE.Mesh(track(new THREE.PlaneGeometry(32, 18)), backdropMat);
  backdrop.position.set(0, 4, -7.5);
  group.add(backdrop);

  // Ambient red glow wash (left side) & electric blue glow wash (right side)
  const redWashMat = track(
    new THREE.MeshBasicMaterial({
      map: glowTex,
      color: 0xdc2626,
      transparent: true,
      opacity: 0.24,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  const redWash = new THREE.Mesh(track(new THREE.PlaneGeometry(8.5, 6.5)), redWashMat);
  redWash.position.set(-3.1, 1.35, -3.2);
  group.add(redWash);

  const blueWashMat = track(
    new THREE.MeshBasicMaterial({
      map: glowTex,
      color: 0x2563eb,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  const blueWash = new THREE.Mesh(track(new THREE.PlaneGeometry(8.8, 6.5)), blueWashMat);
  blueWash.position.set(3.0, 1.4, -3.1);
  group.add(blueWash);

  // Crisp glowing laser beam builder (matching the red-left / blue-right geometric lines in the reference)
  const redLaserMat = track(new THREE.MeshBasicMaterial({ color: 0xff2b4a }));
  const blueLaserMat = track(new THREE.MeshBasicMaterial({ color: 0x2a85ff }));
  const violetLaserMat = track(new THREE.MeshBasicMaterial({ color: 0x7c5cff }));

  const addLaserSegment = (
    p1: [number, number, number],
    p2: [number, number, number],
    thickness: number,
    mat: THREE.Material,
  ) => {
    const start = new THREE.Vector3(...p1);
    const end = new THREE.Vector3(...p2);
    const dir = new THREE.Vector3().subVectors(end, start);
    const len = dir.length();
    const geo = track(new THREE.CylinderGeometry(thickness, thickness, len, 6));
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(start).addScaledVector(dir, 0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    group.add(mesh);
    return mesh;
  };

  // Left (Red Corner) angled neon line
  const animatedBeams: THREE.Mesh[] = [
    addLaserSegment([-3.15, 0.25, -2.2], [-2.55, 2.75, -2.2], 0.011, redLaserMat),
    addLaserSegment([-3.55, 1.25, -2.5], [-2.85, 2.85, -2.5], 0.007, redLaserMat),

    // Center angled violet-blue divider edge behind VS (just like the reference)
    addLaserSegment([-0.16, 0.08, -2.2], [0.22, 1.48, -2.2], 0.013, violetLaserMat),
    addLaserSegment([0.22, 1.48, -2.2], [1.45, 1.56, -2.2], 0.013, blueLaserMat),

    // Right (Blue Corner) crisp geometric blue neon polygon frame
    addLaserSegment([0.28, 1.98, -2.1], [1.56, 1.98, -2.1], 0.014, blueLaserMat),
    addLaserSegment([1.56, 1.98, -2.1], [1.98, 2.85, -2.1], 0.014, blueLaserMat),
    addLaserSegment([2.42, 2.05, -2.1], [3.35, 1.65, -2.1], 0.015, blueLaserMat),
    addLaserSegment([3.35, 1.65, -2.1], [2.72, 0.15, -2.1], 0.015, blueLaserMat),
  ];

  // Subtle floor neon accent lines
  addLaserSegment([-2.8, 0.012, 0.75], [-0.45, 0.012, 0.75], 0.009, redLaserMat);
  addLaserSegment([0.45, 0.012, 0.75], [2.8, 0.012, 0.75], 0.009, blueLaserMat);

  // Subtle rim accent lights
  const midRedLight = new THREE.PointLight(0xff2e54, 4.4, 8.5, 1.4);
  midRedLight.position.set(-2.35, 1.65, -0.8);
  group.add(midRedLight);

  const midBlueLight = new THREE.PointLight(0x2589ff, 4.6, 8.5, 1.4);
  midBlueLight.position.set(2.35, 1.65, -0.8);
  group.add(midBlueLight);

  const updateFighters = (
    _left: FighterProfile,
    _right: FighterProfile,
    _playerCorner: 'red' | 'blue' = 'red',
  ) => {
    // Fighter details are rendered cleanly as crisp DOM broadcast typography matching the reference screen
  };

  const update = (time: number) => {
    redWashMat.opacity = 0.22 + Math.sin(time * 1.4) * 0.04;
    blueWashMat.opacity = 0.25 + Math.cos(time * 1.4) * 0.04;
    for (let i = 0; i < animatedBeams.length; i++) {
      const m = animatedBeams[i];
      m.scale.x = 1 + Math.sin(time * 2.1 + i * 0.6) * 0.06;
      m.scale.z = m.scale.x;
    }
  };

  const dispose = () => {
    for (const d of disposables) {
      d.dispose();
    }
  };

  return { group, updateFighters, update, dispose };
}
