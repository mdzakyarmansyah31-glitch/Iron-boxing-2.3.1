import test from 'node:test';
import assert from 'node:assert/strict';
import { HairStyle } from '../types/game';
import {
  computeCraniumRadiusAt,
  generateMicroHairPlacements,
  isCurlyMicroHairStyle,
  normalizeHairStyle,
  sampleScalpPoint,
  VALID_HAIR_STYLES,
} from './hairStrandHelpers';

test('bald generates zero strands and every non-bald photo hairstyle generates >= 2000 ultra-fine strands', () => {
  assert.equal(generateMicroHairPlacements('bald').length, 0);
  assert.equal(VALID_HAIR_STYLES.length, 8);

  for (const style of VALID_HAIR_STYLES) {
    if (style === 'bald') continue;
    const placements = generateMicroHairPlacements(style);
    assert.ok(
      placements.length >= 2000,
      `Expected >= 2000 fine micro-strands for ${style}, got ${placements.length}`,
    );
    for (const s of placements) {
      assert.ok(
        Number.isFinite(s.x) &&
          Number.isFinite(s.y) &&
          Number.isFinite(s.z) &&
          Number.isFinite(s.rx) &&
          Number.isFinite(s.ry) &&
          Number.isFinite(s.rz),
        `Non-finite transform in ${style}`,
      );
      assert.ok(
        s.sx >= 0.4 && s.sx <= 0.9,
        `Micro-strand width scale out of fine range in ${style}: ${s.sx}`,
      );
      assert.ok(s.tint >= 0.7 && s.tint <= 1.05, `Tint out of range in ${style}: ${s.tint}`);
    }
  }
});

test('scalp sampler anchors hair roots cleanly outside skull surface and long/nape styles cover occiput', () => {
  const sample = sampleScalpPoint(Math.PI, 0.35, { outwardOffset: 0.008, upOffset: 0.005 });
  const rSkull = computeCraniumRadiusAt(Math.PI, 0.35);
  assert.ok(Math.hypot(sample.x, sample.z) >= rSkull - 0.001);

  for (const style of ['wolf_cut', 'two_block_mullet', 'burst_fade'] as HairStyle[]) {
    const placements = generateMicroHairPlacements(style);
    const backStrands = placements.filter((s) => Math.cos(s.radialAngleY) < -0.25);
    assert.ok(
      backStrands.length >= 300,
      `Expected >= 300 occipital/nape micro-strands for ${style}, got ${backStrands.length}`,
    );
  }
});

test('low-end LOD slice preserves crown, front, and occipital coverage without bald patches', () => {
  for (const style of ['wolf_cut', 'two_block_comma', 'curly_two_block', 'burst_fade'] as HairStyle[]) {
    const full = generateMicroHairPlacements(style);
    const lodPrefix = full.slice(0, Math.floor(full.length * 0.36));
    const frontCount = lodPrefix.filter((s) => s.z > 0.02).length;
    const crownCount = lodPrefix.filter((s) => s.y > 0.045).length;
    const backCount = lodPrefix.filter((s) => s.z < -0.02).length;
    assert.ok(frontCount >= 120, `${style} LOD prefix needs front coverage, got ${frontCount}`);
    assert.ok(crownCount >= 150, `${style} LOD prefix needs crown coverage, got ${crownCount}`);
    assert.ok(backCount >= 120, `${style} LOD prefix needs back coverage, got ${backCount}`);
  }
});

test('front hairline bangs stay clear above eye sockets across all hairstyles', () => {
  for (const style of VALID_HAIR_STYLES) {
    if (style === 'bald') continue;
    const placements = generateMicroHairPlacements(style);
    const strandLen = isCurlyMicroHairStyle(style) ? 0.046 : 0.052;
    const frontCenter = placements.filter((s) => s.z > 0.055 && Math.abs(s.x) < 0.04);
    for (const s of frontCenter) {
      const approxTipY = s.y - strandLen * s.sy * Math.cos(s.rx) * Math.cos(s.rz);
      assert.ok(
        approxTipY >= -0.036,
        `${style} front bang strand drops too low over eyes (tipY=${approxTipY.toFixed(4)})`,
      );
    }
  }
});

test('curly micro-strand classification and legacy HairStyle migration map cleanly', () => {
  assert.equal(isCurlyMicroHairStyle('curly_two_block'), true);
  assert.equal(isCurlyMicroHairStyle('wolf_cut'), false);
  assert.equal(isCurlyMicroHairStyle('two_block_comma'), false);

  assert.equal(normalizeHairStyle('afro'), 'curly_two_block');
  assert.equal(normalizeHairStyle('mullet'), 'two_block_mullet');
  assert.equal(normalizeHairStyle('buzz'), 'buzz_fade');
  assert.equal(normalizeHairStyle('fade'), 'burst_fade');
  assert.equal(normalizeHairStyle('shaggy'), 'wolf_cut');
  assert.equal(normalizeHairStyle('spiky'), 'spiky_crop');
  assert.equal(normalizeHairStyle('bald'), 'bald');
  assert.equal(normalizeHairStyle('unknown_legacy_cut'), 'two_block_comma');
});
