import * as THREE from 'three';
import { ArenaId } from '../types/game';
import { ARENA_ATMOSPHERE, buildVenueForArena } from './arenaVenues';
import {
  createApronTexture,
  createArenaFloorTexture,
  createRingCanvasTexture,
} from './textures';

export interface RopeContact {
  x: number;
  z: number;
  minY: number;
  maxY: number;
  radius: number;
  vx: number;
  vz: number;
}

export interface ArenaHandle {
  group: THREE.Group;
  crowdMesh: THREE.InstancedMesh;
  crowdCount: number;
  crowdBaseMatrices: Float32Array;
  updateCrowd: (time: number, excitement: number, dt?: number) => void;
  updateRopes: (dt: number, contacts: readonly RopeContact[]) => void;
  setCornerStoolsVisible: (visible: boolean) => void;
  triggerCameraFlash: (burstCount?: number) => void;
  dispose: () => void;
}

export const RING_HALF_SIZE = 3.7;
export const PLAYABLE_HALF_BOUND = 3.64;
export const ROPE_CONTACT_THRESHOLD = 3.32;

const ROPE_SPINE_NODES = 25;
const ROPE_RADIAL_SEGS = 8;
const ROPE_RADIUS = 0.025;
const ROPE_SPAN_HALF = RING_HALF_SIZE - 0.24;

// Zero-GC scratch vectors for dynamic rope mesh updates
const _p0 = new THREE.Vector3();
const _p1 = new THREE.Vector3();
const _tangent = new THREE.Vector3();
const _binormal = new THREE.Vector3();
const _normal = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);

interface DynamicRope {
  axis: 'x' | 'z';
  sideSign: -1 | 1;
  baseY: number;
  geometry: THREE.BufferGeometry;
  disp: Float32Array;
  vel: Float32Array;
  sag: Float32Array;
  velSag: Float32Array;
  posArray: Float32Array;
  normArray: Float32Array;
  dirty: boolean;
}

interface RopeSpacer {
  mesh: THREE.Mesh;
  axis: 'x' | 'z';
  sideSign: -1 | 1;
  alongCoord: number;
  nodeIndex: number;
}

function createDynamicRopeGeometry(): THREE.BufferGeometry {
  const ringVerts = ROPE_RADIAL_SEGS + 1;
  const vertCount = ROPE_SPINE_NODES * ringVerts;
  const positions = new Float32Array(vertCount * 3);
  const normals = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices: number[] = [];

  for (let i = 0; i < ROPE_SPINE_NODES; i++) {
    const u = i / (ROPE_SPINE_NODES - 1);
    for (let r = 0; r <= ROPE_RADIAL_SEGS; r++) {
      const idx = i * ringVerts + r;
      uvs[idx * 2] = u * 16;
      uvs[idx * 2 + 1] = r / ROPE_RADIAL_SEGS;
    }
  }

  for (let i = 0; i < ROPE_SPINE_NODES - 1; i++) {
    for (let r = 0; r < ROPE_RADIAL_SEGS; r++) {
      const a = i * ringVerts + r;
      const b = (i + 1) * ringVerts + r;
      const c = (i + 1) * ringVerts + r + 1;
      const d = i * ringVerts + r + 1;
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

function getRopePoint(rope: DynamicRope, i: number, out: THREE.Vector3) {
  const t = -1 + (2 * i) / (ROPE_SPINE_NODES - 1);
  const along = t * ROPE_SPAN_HALF;
  const d = rope.disp[i];
  const y = rope.baseY + rope.sag[i];
  if (rope.axis === 'x') {
    out.set(along, y, rope.sideSign * (RING_HALF_SIZE + d));
  } else {
    out.set(rope.sideSign * (RING_HALF_SIZE + d), y, along);
  }
}

function rebuildRopeVertices(rope: DynamicRope) {
  const ringVerts = ROPE_RADIAL_SEGS + 1;
  const pos = rope.posArray;
  const norm = rope.normArray;

  for (let i = 0; i < ROPE_SPINE_NODES; i++) {
    const iPrev = Math.max(0, i - 1);
    const iNext = Math.min(ROPE_SPINE_NODES - 1, i + 1);
    getRopePoint(rope, iPrev, _p0);
    getRopePoint(rope, iNext, _p1);
    _tangent.subVectors(_p1, _p0).normalize();

    getRopePoint(rope, i, _p0);
    _binormal.crossVectors(_tangent, _up);
    if (_binormal.lengthSq() < 1e-6) {
      _binormal.set(1, 0, 0);
    } else {
      _binormal.normalize();
    }
    _normal.crossVectors(_binormal, _tangent).normalize();

    for (let r = 0; r <= ROPE_RADIAL_SEGS; r++) {
      const theta = (r / ROPE_RADIAL_SEGS) * Math.PI * 2;
      const cs = Math.cos(theta);
      const sn = Math.sin(theta);

      const nx = _binormal.x * cs + _normal.x * sn;
      const ny = _binormal.y * cs + _normal.y * sn;
      const nz = _binormal.z * cs + _normal.z * sn;

      const vIdx = (i * ringVerts + r) * 3;
      pos[vIdx] = _p0.x + nx * ROPE_RADIUS;
      pos[vIdx + 1] = _p0.y + ny * ROPE_RADIUS;
      pos[vIdx + 2] = _p0.z + nz * ROPE_RADIUS;

      norm[vIdx] = nx;
      norm[vIdx + 1] = ny;
      norm[vIdx + 2] = nz;
    }
  }

  (rope.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
  (rope.geometry.attributes.normal as THREE.BufferAttribute).needsUpdate = true;
  rope.geometry.computeBoundingSphere();
}

export function createBoxingArena(
  maxAnisotropy: number,
  isSoftwareGl: boolean,
  arenaId: ArenaId = 'iron_garden',
): ArenaHandle {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };

  const atm = ARENA_ATMOSPHERE[arenaId] ?? ARENA_ATMOSPHERE.iron_garden;

  // =========================================================================
  // 1. ARENA CONCOURSE FLOOR & RINGSIDE SAFETY MAT
  // =========================================================================
  const floorTex = trackTex(createArenaFloorTexture(maxAnisotropy, arenaId));
  const arenaFloorGeo = trackGeo(new THREE.CircleGeometry(36, 56));
  const arenaFloorMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: arenaId === 'old_school_gym' ? 0.52 : 0.82,
      metalness: arenaId === 'cyber_neon_dome' ? 0.28 : 0.1,
    }),
  );
  const arenaFloor = new THREE.Mesh(arenaFloorGeo, arenaFloorMat);
  arenaFloor.rotation.x = -Math.PI / 2;
  arenaFloor.position.y = -1.1;
  arenaFloor.receiveShadow = true;
  group.add(arenaFloor);

  // Subtle ringside safety mat surrounding the ring skirt
  const ringsideMatGeo = trackGeo(new THREE.BoxGeometry(10.6, 0.04, 10.6));
  const ringsideMatMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: atm.ringsideMatColor,
      roughness: 0.88,
      metalness: 0.06,
    }),
  );
  const ringsideMat = new THREE.Mesh(ringsideMatGeo, ringsideMatMat);
  ringsideMat.position.y = -1.08;
  ringsideMat.receiveShadow = true;
  group.add(ringsideMat);

  // =========================================================================
  // 2. SPECIALIZED VENUE ARCHITECTURE, CROWD & OVERHEAD LIGHTING
  // =========================================================================
  const venueRes = buildVenueForArena(arenaId, {
    group,
    maxAnisotropy,
    isSoftwareGl,
    trackGeo,
    trackMat,
    trackTex,
  });

  // =========================================================================
  // 3. CORNER STOOLS (SHOWN BETWEEN ROUNDS)
  // =========================================================================
  const stoolGroup = new THREE.Group();
  stoolGroup.visible = false;
  const stoolSeatGeo = trackGeo(new THREE.CylinderGeometry(0.21, 0.2, 0.06, 16));
  const stoolLegGeo = trackGeo(new THREE.CylinderGeometry(0.018, 0.015, 0.44, 8));
  const stoolChromeMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.28, metalness: 0.85 }),
  );
  const stoolConfigs = [
    { x: -2.92, z: -2.92, color: atm.padColors[0] },
    { x: 2.92, z: 2.92, color: atm.padColors[1] },
  ];
  for (const sc of stoolConfigs) {
    const sItem = new THREE.Group();
    sItem.position.set(sc.x, 0, sc.z);
    const cushionMat = trackMat(
      new THREE.MeshStandardMaterial({ color: sc.color, roughness: 0.48, metalness: 0.08 }),
    );
    const seat = new THREE.Mesh(stoolSeatGeo, cushionMat);
    seat.position.y = 0.45;
    seat.castShadow = true;
    sItem.add(seat);
    for (let l = 0; l < 4; l++) {
      const a = (l / 4) * Math.PI * 2 + Math.PI / 4;
      const leg = new THREE.Mesh(stoolLegGeo, stoolChromeMat);
      leg.position.set(Math.cos(a) * 0.13, 0.22, Math.sin(a) * 0.13);
      leg.rotation.z = Math.cos(a) * 0.1;
      leg.rotation.x = -Math.sin(a) * 0.1;
      sItem.add(leg);
    }
    stoolGroup.add(sItem);
  }
  group.add(stoolGroup);

  // =========================================================================
  // 4. REALISTIC BOXING RING PLATFORM, APRON, CORNER POSTS & TURNBUCKLES
  // =========================================================================
  const canvasTex = trackTex(createRingCanvasTexture(maxAnisotropy, arenaId));
  const matSurfaceGeo = trackGeo(
    new THREE.BoxGeometry(RING_HALF_SIZE * 2 + 0.72, 0.14, RING_HALF_SIZE * 2 + 0.72),
  );
  const matSurfaceMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: canvasTex,
      roughness: 0.76,
      metalness: 0.04,
    }),
  );
  const matSurface = new THREE.Mesh(matSurfaceGeo, matSurfaceMat);
  matSurface.position.y = -0.07; // Top flush at y = 0
  matSurface.receiveShadow = true;
  group.add(matSurface);

  // Padded bevel canvas apron rail lip
  const padLipGeo = trackGeo(
    new THREE.BoxGeometry(RING_HALF_SIZE * 2 + 0.78, 0.07, RING_HALF_SIZE * 2 + 0.78),
  );
  const padLipMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.68,
      metalness: 0.1,
    }),
  );
  const padLip = new THREE.Mesh(padLipGeo, padLipMat);
  padLip.position.y = -0.145;
  group.add(padLip);

  // Ring Apron Skirt
  const apronTex = trackTex(createApronTexture(maxAnisotropy, arenaId));
  const apronGeo = trackGeo(
    new THREE.BoxGeometry(RING_HALF_SIZE * 2 + 0.74, 0.94, RING_HALF_SIZE * 2 + 0.74),
  );
  const apronMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: apronTex,
      roughness: 0.72,
      metalness: 0.12,
    }),
  );
  const apron = new THREE.Mesh(apronGeo, apronMat);
  apron.position.y = -0.63;
  apron.receiveShadow = true;
  group.add(apron);

  // Corner Posts, Flared Bases, Cushions & Individual Turnbuckles
  const postMetalMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: atm.postMetalColor,
      roughness: atm.postMetalRoughness,
      metalness: 0.88,
    }),
  );
  const postConfigs = [
    { x: -RING_HALF_SIZE, z: -RING_HALF_SIZE, color: atm.padColors[0] }, // Red Corner
    { x: RING_HALF_SIZE, z: RING_HALF_SIZE, color: atm.padColors[1] }, // Blue Corner
    { x: RING_HALF_SIZE, z: -RING_HALF_SIZE, color: atm.padColors[2] }, // Neutral
    { x: -RING_HALF_SIZE, z: RING_HALF_SIZE, color: atm.padColors[3] }, // Neutral
  ];

  const postGeo = trackGeo(new THREE.CylinderGeometry(0.085, 0.095, 1.62, 14));
  const postCollarGeo = trackGeo(new THREE.CylinderGeometry(0.14, 0.17, 0.12, 14));
  const padGeo = trackGeo(new THREE.BoxGeometry(0.24, 1.18, 0.24));
  const capGeo = trackGeo(new THREE.SphereGeometry(0.098, 12, 10));

  for (const cfg of postConfigs) {
    const post = new THREE.Mesh(postGeo, postMetalMat);
    post.position.set(cfg.x, 0.72, cfg.z);
    post.castShadow = true;
    group.add(post);

    const collar = new THREE.Mesh(postCollarGeo, postMetalMat);
    collar.position.set(cfg.x, -0.02, cfg.z);
    group.add(collar);

    const cap = new THREE.Mesh(capGeo, postMetalMat);
    cap.position.set(cfg.x, 1.54, cfg.z);
    group.add(cap);

    const padMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: cfg.color,
        roughness: 0.44,
        metalness: 0.08,
      }),
    );
    const pad = new THREE.Mesh(padGeo, padMat);
    const inwardX = cfg.x > 0 ? -0.12 : 0.12;
    const inwardZ = cfg.z > 0 ? -0.12 : 0.12;
    pad.position.set(cfg.x + inwardX, 0.84, cfg.z + inwardZ);
    pad.rotation.y = Math.PI / 4;
    pad.castShadow = true;
    group.add(pad);
  }

  // =========================================================================
  // 5. DYNAMIC RUBBER-ELASTIC RING ROPES, TURNBUCKLES & SPACER STRAPS
  // =========================================================================
  const ropeHeights = [0.42, 0.74, 1.06, 1.38];
  const ropeColors = atm.ropeColors;
  const dynamicRopes: DynamicRope[] = [];
  const ropeSpacers: RopeSpacer[] = [];

  const turnbuckleCableGeo = trackGeo(new THREE.CylinderGeometry(0.015, 0.015, 0.25, 8));
  const turnbuckleSleeveGeo = trackGeo(new THREE.CylinderGeometry(0.034, 0.034, 0.15, 8));
  const spacerGeo = trackGeo(new THREE.BoxGeometry(0.042, 1.0, 0.036));
  const spacerMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.58,
      metalness: 0.1,
    }),
  );

  const ropeMaterials = ropeColors.map((col) =>
    trackMat(
      new THREE.MeshStandardMaterial({
        color: col,
        roughness: 0.36,
        metalness: 0.08,
      }),
    ),
  );

  const ropeSides: Array<{ axis: 'x' | 'z'; sideSign: -1 | 1 }> = [
    { axis: 'x', sideSign: -1 },
    { axis: 'x', sideSign: 1 },
    { axis: 'z', sideSign: -1 },
    { axis: 'z', sideSign: 1 },
  ];

  for (const side of ropeSides) {
    ropeHeights.forEach((y, rIdx) => {
      const geo = trackGeo(createDynamicRopeGeometry());
      const rope: DynamicRope = {
        axis: side.axis,
        sideSign: side.sideSign,
        baseY: y,
        geometry: geo,
        disp: new Float32Array(ROPE_SPINE_NODES),
        vel: new Float32Array(ROPE_SPINE_NODES),
        sag: new Float32Array(ROPE_SPINE_NODES),
        velSag: new Float32Array(ROPE_SPINE_NODES),
        posArray: (geo.attributes.position as THREE.BufferAttribute)
          .array as Float32Array,
        normArray: (geo.attributes.normal as THREE.BufferAttribute)
          .array as Float32Array,
        dirty: true,
      };
      rebuildRopeVertices(rope);
      rope.dirty = false;
      dynamicRopes.push(rope);

      const mesh = new THREE.Mesh(geo, ropeMaterials[rIdx]);
      mesh.castShadow = !isSoftwareGl;
      group.add(mesh);

      // Turnbuckle hardware bridging corner posts (±3.7) to rope ends (±3.46)
      for (const endSign of [-1, 1] as const) {
        const endCenter = endSign * (RING_HALF_SIZE - 0.12);
        const cable = new THREE.Mesh(turnbuckleCableGeo, postMetalMat);
        const sleeve = new THREE.Mesh(turnbuckleSleeveGeo, postMetalMat);
        if (side.axis === 'x') {
          cable.rotation.z = Math.PI / 2;
          sleeve.rotation.z = Math.PI / 2;
          cable.position.set(endCenter, y, side.sideSign * RING_HALF_SIZE);
          sleeve.position.set(endCenter, y, side.sideSign * RING_HALF_SIZE);
        } else {
          cable.rotation.x = Math.PI / 2;
          sleeve.rotation.x = Math.PI / 2;
          cable.position.set(side.sideSign * RING_HALF_SIZE, y, endCenter);
          sleeve.position.set(side.sideSign * RING_HALF_SIZE, y, endCenter);
        }
        group.add(cable);
        group.add(sleeve);
      }
    });

    // Two vertical canvas rope spacers per side that ride on the ropes
    for (const alongCoord of [-1.42, 1.42]) {
      const spacer = new THREE.Mesh(spacerGeo, spacerMat);
      const midY = (ropeHeights[0] + ropeHeights[3]) * 0.5;
      if (side.axis === 'x') {
        spacer.position.set(alongCoord, midY, side.sideSign * RING_HALF_SIZE);
      } else {
        spacer.position.set(side.sideSign * RING_HALF_SIZE, midY, alongCoord);
      }
      group.add(spacer);

      const tNorm = (alongCoord / ROPE_SPAN_HALF + 1) * 0.5;
      const nodeIndex = Math.round(tNorm * (ROPE_SPINE_NODES - 1));
      ropeSpacers.push({
        mesh: spacer,
        axis: side.axis,
        sideSign: side.sideSign,
        alongCoord,
        nodeIndex,
      });
    }
  }

  // =========================================================================
  // 6. UPDATE CALLBACKS (VENUE, CROWD & RUBBER-ELASTIC ROPE PHYSICS)
  // =========================================================================
  const setCornerStoolsVisible = (visible: boolean) => {
    stoolGroup.visible = visible;
  };

  const updateCrowd = (time: number, excitement: number, dt = 0.016) => {
    venueRes.updateVenue(time, excitement, dt);
  };

  const updateRopes = (dt: number, contacts: readonly RopeContact[]) => {
    const clampedDt = Math.min(Math.max(dt, 0.001), 0.035);
    const substeps = 4;
    const subDt = clampedDt / substeps;
    const tension = 380;
    const anchorK = 26;
    const damping = 6.2;
    let anyRopeUpdated = false;

    for (let rIdx = 0; rIdx < dynamicRopes.length; rIdx++) {
      const rope = dynamicRopes[rIdx];
      let maxEnergy = 0;

      // Apply external boxer contacts directly as elastic boundary envelope
      for (let c = 0; c < contacts.length; c++) {
        const ct = contacts[c];
        if (rope.baseY < ct.minY - 0.16 || rope.baseY > ct.maxY + 0.12) continue;

        const perpCoord = rope.axis === 'x' ? ct.z : ct.x;
        const alongCoord = rope.axis === 'x' ? ct.x : ct.z;
        const perpVel = rope.axis === 'x' ? ct.vz : ct.vx;

        const signedCoord = perpCoord * rope.sideSign;
        const penetration = signedCoord + ct.radius - RING_HALF_SIZE;
        if (penetration > 0) {
          const contactHalfSpan = ct.radius + 0.28;
          const outwardVel = Math.max(0, perpVel * rope.sideSign);

          for (let i = 1; i < ROPE_SPINE_NODES - 1; i++) {
            const nodeAlong =
              (-1 + (2 * i) / (ROPE_SPINE_NODES - 1)) * ROPE_SPAN_HALF;
            const distAlong = Math.abs(nodeAlong - alongCoord);
            if (distAlong < contactHalfSpan) {
              const weight = Math.cos(
                (distAlong / contactHalfSpan) * (Math.PI * 0.5),
              );
              const targetDisp = Math.min(0.56, penetration * weight);
              if (rope.disp[i] < targetDisp) {
                rope.disp[i] = targetDisp;
                rope.vel[i] = Math.max(rope.vel[i], outwardVel * 0.72 * weight);
                rope.sag[i] = Math.min(0.025, targetDisp * 0.09);
                rope.dirty = true;
              }
            }
          }
        }
      }

      for (let i = 1; i < ROPE_SPINE_NODES - 1; i++) {
        const e =
          Math.abs(rope.disp[i]) +
          Math.abs(rope.vel[i]) * 0.08 +
          Math.abs(rope.sag[i]);
        if (e > maxEnergy) maxEnergy = e;
      }

      if (maxEnergy < 0.0006 && !rope.dirty) {
        continue;
      }

      // 1D rubber-cord spring wave integration (Euler-Cromer substeps)
      for (let step = 0; step < substeps; step++) {
        for (let i = 1; i < ROPE_SPINE_NODES - 1; i++) {
          const lap = rope.disp[i - 1] - 2 * rope.disp[i] + rope.disp[i + 1];
          const acc =
            tension * lap - anchorK * rope.disp[i] - damping * rope.vel[i];
          rope.vel[i] += acc * subDt;

          const lapSag = rope.sag[i - 1] - 2 * rope.sag[i] + rope.sag[i + 1];
          const accSag =
            tension * 0.55 * lapSag - 38 * rope.sag[i] - 7.5 * rope.velSag[i];
          rope.velSag[i] += accSag * subDt;
        }
        for (let i = 1; i < ROPE_SPINE_NODES - 1; i++) {
          rope.disp[i] = THREE.MathUtils.clamp(
            rope.disp[i] + rope.vel[i] * subDt,
            -0.32,
            0.62,
          );
          rope.sag[i] = THREE.MathUtils.clamp(
            rope.sag[i] + rope.velSag[i] * subDt,
            -0.08,
            0.09,
          );
        }
      }

      // Re-clamp against penetration after spring integration
      for (let c = 0; c < contacts.length; c++) {
        const ct = contacts[c];
        if (rope.baseY < ct.minY - 0.16 || rope.baseY > ct.maxY + 0.12) continue;
        const perpCoord = rope.axis === 'x' ? ct.z : ct.x;
        const alongCoord = rope.axis === 'x' ? ct.x : ct.z;
        const penetration = perpCoord * rope.sideSign + ct.radius - RING_HALF_SIZE;
        if (penetration > 0) {
          const contactHalfSpan = ct.radius + 0.24;
          for (let i = 1; i < ROPE_SPINE_NODES - 1; i++) {
            const nodeAlong =
              (-1 + (2 * i) / (ROPE_SPINE_NODES - 1)) * ROPE_SPAN_HALF;
            const distAlong = Math.abs(nodeAlong - alongCoord);
            if (distAlong < contactHalfSpan) {
              const weight = Math.cos(
                (distAlong / contactHalfSpan) * (Math.PI * 0.5),
              );
              const minDisp = Math.min(0.56, penetration * weight);
              if (rope.disp[i] < minDisp) rope.disp[i] = minDisp;
            }
          }
        }
      }

      let residual = 0;
      for (let i = 1; i < ROPE_SPINE_NODES - 1; i++) {
        residual += Math.abs(rope.disp[i]) + Math.abs(rope.vel[i]) * 0.05;
      }

      if (residual < 0.002) {
        rope.disp.fill(0);
        rope.vel.fill(0);
        rope.sag.fill(0);
        rope.velSag.fill(0);
        rebuildRopeVertices(rope);
        rope.dirty = false;
        anyRopeUpdated = true;
      } else {
        rebuildRopeVertices(rope);
        rope.dirty = true;
        anyRopeUpdated = true;
      }
    }

    if (!anyRopeUpdated) return;

    // Update vertical rope spacer straps so they move smoothly with the 4 ropes
    for (let s = 0; s < ropeSpacers.length; s++) {
      const sp = ropeSpacers[s];
      let dSum = 0;
      let dBottom = 0;
      let dTop = 0;
      for (let r = 0; r < dynamicRopes.length; r++) {
        const dr = dynamicRopes[r];
        if (dr.axis === sp.axis && dr.sideSign === sp.sideSign) {
          const val = dr.disp[sp.nodeIndex];
          dSum += val;
          if (dr.baseY < 0.5) dBottom = val;
          if (dr.baseY > 1.3) dTop = val;
        }
      }
      const avgDisp = dSum * 0.25;
      const tiltAngle = Math.atan2(dTop - dBottom, 0.96);
      if (sp.axis === 'x') {
        sp.mesh.position.z = sp.sideSign * (RING_HALF_SIZE + avgDisp);
        sp.mesh.rotation.x = sp.sideSign * tiltAngle;
      } else {
        sp.mesh.position.x = sp.sideSign * (RING_HALF_SIZE + avgDisp);
        sp.mesh.rotation.z = -sp.sideSign * tiltAngle;
      }
    }
  };

  const dispose = () => {
    for (const g of geometries) g.dispose();
    for (const m of materials) m.dispose();
    for (const t of textures) t.dispose();
  };

  return {
    group,
    crowdMesh: venueRes.crowdMesh,
    crowdCount: venueRes.crowdCount,
    crowdBaseMatrices: venueRes.crowdBaseMatrices,
    updateCrowd,
    updateRopes,
    setCornerStoolsVisible,
    triggerCameraFlash: venueRes.triggerCameraFlash,
    dispose,
  };
}
