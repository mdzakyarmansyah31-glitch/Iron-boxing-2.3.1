import * as THREE from 'three';

export interface StartNeonRoomHandle {
  group: THREE.Group;
  update: (time: number) => void;
  dispose: () => void;
}

function createDarkConcreteFloorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#040508';
  ctx.fillRect(0, 0, size, size);

  // Subtle dark concrete seam grid
  const step = 128;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.018)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= size; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, size);
    ctx.stroke();
  }
  for (let y = 0; y <= size; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }

  // Fine mineral grain so neon reflections shimmer organically on the dark floor
  for (let i = 0; i < 2400; i++) {
    const px = (i * 89) % size;
    const py = (i * 151) % size;
    const w = 1 + (i % 3);
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.022)' : 'rgba(0,0,0,0.3)';
    ctx.fillRect(px, py, w, w);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createDarkWallTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, '#020305');
  grad.addColorStop(0.55, '#05060a');
  grad.addColorStop(1, '#020305');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  for (let x = 0; x < size; x += 32) {
    ctx.fillStyle = x % 64 === 0 ? 'rgba(255,255,255,0.01)' : 'rgba(0,0,0,0.28)';
    ctx.fillRect(x, 0, 12, size);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Ultra-dark moody boxing room illuminated exclusively by crimson & electric-cyan neon fixtures.
 */
export function createStartNeonRoom(
  maxAnisotropy = 4,
  isSoftwareGl = false,
): StartNeonRoomHandle {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  const floorTex = createDarkConcreteFloorTexture(maxAnisotropy);
  const wallTex = createDarkWallTexture(maxAnisotropy);
  disposables.push(floorTex, wallTex);

  // 1. Deep obsidian reflective concrete floor catching crimson & cyan neon specular pools
  const floorGeo = new THREE.PlaneGeometry(20, 20);
  const floorMat = new THREE.MeshStandardMaterial({
    map: floorTex,
    color: 0x090b10,
    roughness: isSoftwareGl ? 0.42 : 0.16,
    metalness: 0.34,
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);
  disposables.push(floorGeo, floorMat);

  // Dark rubber center pad under boxer
  const matGeo = new THREE.BoxGeometry(2.9, 0.014, 2.7);
  const matMat = new THREE.MeshStandardMaterial({
    color: 0x050609,
    roughness: 0.28,
    metalness: 0.22,
  });
  const matMesh = new THREE.Mesh(matGeo, matMat);
  matMesh.position.set(0.24, 0.007, 0.15);
  matMesh.receiveShadow = true;
  group.add(matMesh);
  disposables.push(matGeo, matMat);

  // 2. Near-black enclosure walls & ceiling so only neon light sources carve depth
  const wallMat = new THREE.MeshStandardMaterial({
    map: wallTex,
    color: 0x050609,
    roughness: 0.94,
    metalness: 0.05,
  });
  disposables.push(wallMat);

  const backWallGeo = new THREE.PlaneGeometry(20, 8);
  const backWall = new THREE.Mesh(backWallGeo, wallMat);
  backWall.position.set(0, 3.8, -2.75);
  group.add(backWall);
  disposables.push(backWallGeo);

  const frontWall = new THREE.Mesh(backWallGeo, wallMat);
  frontWall.position.set(0, 3.8, 5.4);
  frontWall.rotation.y = Math.PI;
  group.add(frontWall);

  const sideWallGeo = new THREE.PlaneGeometry(16, 8);
  const leftWall = new THREE.Mesh(sideWallGeo, wallMat);
  leftWall.position.set(-4.8, 3.8, 1.3);
  leftWall.rotation.y = Math.PI / 2;
  group.add(leftWall);
  disposables.push(sideWallGeo);

  const rightWall = new THREE.Mesh(sideWallGeo, wallMat);
  rightWall.position.set(4.8, 3.8, 1.3);
  rightWall.rotation.y = -Math.PI / 2;
  group.add(rightWall);

  const ceilingGeo = new THREE.PlaneGeometry(20, 16);
  const ceilingMat = new THREE.MeshStandardMaterial({
    color: 0x020305,
    roughness: 0.98,
  });
  const ceiling = new THREE.Mesh(ceilingGeo, ceilingMat);
  ceiling.position.set(0, 5.2, 1.3);
  ceiling.rotation.x = Math.PI / 2;
  group.add(ceiling);
  disposables.push(ceilingGeo, ceilingMat);

  // Silhouetted dark steel columns & heavy punching bag lurking in deep shadow
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x090b10,
    roughness: 0.42,
    metalness: 0.68,
  });
  disposables.push(steelMat);

  const pillarGeo = new THREE.BoxGeometry(0.16, 5.2, 0.2);
  disposables.push(pillarGeo);
  [-2.35, -0.8, 1.05, 2.55].forEach((px) => {
    const pillar = new THREE.Mesh(pillarGeo, steelMat);
    pillar.position.set(px, 2.6, -2.62);
    group.add(pillar);
  });

  const chainGeo = new THREE.CylinderGeometry(0.01, 0.01, 1.4, 8);
  const chain = new THREE.Mesh(chainGeo, steelMat);
  chain.position.set(2.05, 2.95, -1.55);
  group.add(chain);
  disposables.push(chainGeo);

  const bagGeo = new THREE.CylinderGeometry(0.21, 0.2, 1.26, 18);
  const bagMat = new THREE.MeshStandardMaterial({
    color: 0x0c0e13,
    roughness: 0.32,
    metalness: 0.16,
  });
  const bag = new THREE.Mesh(bagGeo, bagMat);
  bag.position.set(2.05, 1.65, -1.55);
  group.add(bag);
  disposables.push(bagGeo, bagMat);

  const capGeo = new THREE.SphereGeometry(0.21, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2);
  const bagTop = new THREE.Mesh(capGeo, bagMat);
  bagTop.position.set(2.05, 2.28, -1.55);
  group.add(bagTop);
  const bagBot = new THREE.Mesh(capGeo, bagMat);
  bagBot.rotation.x = Math.PI;
  bagBot.position.set(2.05, 1.02, -1.55);
  group.add(bagBot);
  disposables.push(capGeo);

  // 3. Vivid Emissive Neon Tubes + Soft Additive Glow Sheaths
  const redTubeMat = new THREE.MeshStandardMaterial({
    color: 0xff4d6d,
    emissive: 0xff0f3d,
    emissiveIntensity: 5.4,
    roughness: 0.15,
  });
  const cyanTubeMat = new THREE.MeshStandardMaterial({
    color: 0x7ef2ff,
    emissive: 0x00d8ff,
    emissiveIntensity: 4.8,
    roughness: 0.15,
  });
  const redHaloMat = new THREE.MeshBasicMaterial({
    color: 0xff143c,
    transparent: true,
    opacity: 0.22,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const cyanHaloMat = new THREE.MeshBasicMaterial({
    color: 0x00d9ff,
    transparent: true,
    opacity: 0.18,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const mountMat = new THREE.MeshStandardMaterial({
    color: 0x050608,
    roughness: 0.7,
    metalness: 0.6,
  });
  disposables.push(redTubeMat, cyanTubeMat, redHaloMat, cyanHaloMat, mountMat);

  const addNeonTube = (
    length: number,
    pos: [number, number, number],
    rotZ: number,
    isCyan: boolean,
  ) => {
    const coreGeo = new THREE.CylinderGeometry(0.017, 0.017, length, 10);
    const haloGeo = new THREE.CylinderGeometry(0.058, 0.058, length + 0.04, 10);
    const mountGeo = new THREE.BoxGeometry(0.045, length + 0.06, 0.04);
    disposables.push(coreGeo, haloGeo, mountGeo);

    const holder = new THREE.Group();
    holder.position.set(pos[0], pos[1], pos[2]);
    holder.rotation.z = rotZ;

    const core = new THREE.Mesh(coreGeo, isCyan ? cyanTubeMat : redTubeMat);
    const halo = new THREE.Mesh(haloGeo, isCyan ? cyanHaloMat : redHaloMat);
    const mount = new THREE.Mesh(mountGeo, mountMat);
    mount.position.z = -0.032;

    holder.add(mount, core, halo);
    group.add(holder);
  };

  // Crimson neon frame & diagonal IRB slash behind/left of boxer
  addNeonTube(2.4, [-1.18, 1.42, -1.25], 0, false);
  addNeonTube(2.2, [-1.72, 1.5, -1.95], 0, false);
  addNeonTube(2.15, [-0.15, 1.62, -2.42], -0.46, false);
  addNeonTube(4.6, [0.15, 0.04, -2.48], Math.PI / 2, false);

  // Electric cyan neon bars on the opposite side & front-right corner to sculpt dual-tone rim light
  addNeonTube(2.45, [1.65, 1.44, -1.12], 0, true);
  addNeonTube(2.1, [2.15, 1.48, 0.55], 0, true);

  // Subtle crimson overhead neon bar (replaces plain white bar)
  addNeonTube(1.9, [0.24, 3.05, -0.35], Math.PI / 2, false);

  // 4. Focused Neon PointLights placed directly around the boxer so ONLY neon sculpts his body
  // Zero shadow casters here so total scene shadow casters remain <= 3.
  const redFrontLeftLight = new THREE.PointLight(0xff1442, 13.5, 4.9, 1.65);
  redFrontLeftLight.position.set(-0.92, 1.48, 1.05);
  group.add(redFrontLeftLight);

  const redBackRimLight = new THREE.PointLight(0xff1138, 11.5, 4.8, 1.6);
  redBackRimLight.position.set(-0.85, 1.55, -0.92);
  group.add(redBackRimLight);

  const cyanRightRimLight = new THREE.PointLight(0x00d9ff, 12.0, 5.0, 1.65);
  cyanRightRimLight.position.set(1.48, 1.52, -0.58);
  group.add(cyanRightRimLight);

  const cyanFrontEdgeLight = new THREE.PointLight(0x00c8ff, 5.2, 4.4, 1.7);
  cyanFrontEdgeLight.position.set(1.52, 1.32, 1.08);
  group.add(cyanFrontEdgeLight);

  const floorCrimsonBounce = new THREE.PointLight(0xe11d48, 4.4, 3.6, 1.7);
  floorCrimsonBounce.position.set(0.15, 0.22, 0.72);
  group.add(floorCrimsonBounce);

  return {
    group,
    update(time: number) {
      const redPulse = 1 + Math.sin(time * 2.05) * 0.07 + Math.sin(time * 14.2) * 0.018;
      const cyanPulse = 1 + Math.cos(time * 1.55) * 0.065;

      redTubeMat.emissiveIntensity = 5.4 * redPulse;
      cyanTubeMat.emissiveIntensity = 4.8 * cyanPulse;
      redHaloMat.opacity = 0.22 * redPulse;
      cyanHaloMat.opacity = 0.18 * cyanPulse;

      redFrontLeftLight.intensity = 13.5 * redPulse;
      redBackRimLight.intensity = 11.5 * redPulse;
      cyanRightRimLight.intensity = 12.0 * cyanPulse;
      cyanFrontEdgeLight.intensity = 5.2 * cyanPulse;
      floorCrimsonBounce.intensity = 4.4 * (0.95 + Math.sin(time * 2.05) * 0.05);
    },
    dispose() {
      for (const item of disposables) {
        item.dispose();
      }
    },
  };
}
