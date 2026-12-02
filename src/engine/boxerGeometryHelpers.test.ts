import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeLegSkinWeights,
  computeShortsSkinWeights,
  computeUpperBodyArmSkinWeights,
  smoothRange,
} from './boxerGeometryHelpers';

test('smoothRange works properly for both ascending and descending intervals', () => {
  assert.equal(smoothRange(-1, 0, 1), 0);
  assert.equal(smoothRange(0, 0, 1), 0);
  assert.equal(smoothRange(0.5, 0, 1), 0.5);
  assert.equal(smoothRange(1, 0, 1), 1);
  assert.equal(smoothRange(2, 0, 1), 1);

  assert.equal(smoothRange(0.12, 0.02, -0.068), 0);
  assert.equal(smoothRange(0.02, 0.02, -0.068), 0);
  assert.ok(smoothRange(-0.024, 0.02, -0.068) > 0.45 && smoothRange(-0.024, 0.02, -0.068) < 0.55);
  assert.equal(smoothRange(-0.068, 0.02, -0.068), 1);
  assert.equal(smoothRange(-0.3, 0.02, -0.068), 1);
});

test('waistband vertices stay 100% locked to pelvisBone (zero thigh twist)', () => {
  const wbRight = computeShortsSkinWeights(0.14, 0.14, 0, false, 0);
  assert.equal(wbRight.pelvisW, 1);
  assert.equal(wbRight.hipW, 0);
  assert.equal(wbRight.clothW, 0);

  const wbFront = computeShortsSkinWeights(0.09, -0.05, 0, false, 0);
  assert.equal(wbFront.pelvisW, 1);
  assert.equal(wbFront.hipW, 0);
});

test('thigh sleeve vertices track hipBone and clothBone 100% below transition', () => {
  const sleeveMid = computeShortsSkinWeights(-0.22, 0.13, 1, false, 0.65);
  assert.equal(sleeveMid.pelvisW, 0);
  assert.equal(sleeveMid.hipW, 1);
  assert.ok(Math.abs(sleeveMid.rigidHipW + sleeveMid.clothW - 1) < 1e-6);
  assert.ok(sleeveMid.clothW > 0.5 && sleeveMid.rigidHipW > 0.25);

  const saddleCenter = computeShortsSkinWeights(-0.075, 0.002, 1, true, 0);
  assert.equal(saddleCenter.pelvisW, 1);
  assert.equal(saddleCenter.hipW, 0);
});

test('continuous upper-body arm skinning locks socket to torsoBone and blends cleanly down to wrist', () => {
  const socketLeft = computeUpperBodyArmSkinWeights(0, 0.42, -1);
  assert.deepEqual(socketLeft.indices, [0, 1, 2, 3]);
  assert.equal(socketLeft.weights[0], 1);
  assert.equal(socketLeft.weights[1] + socketLeft.weights[2] + socketLeft.weights[3], 0);

  const upperRight = computeUpperBodyArmSkinWeights(0.4, 0.28, 1);
  assert.deepEqual(upperRight.indices, [0, 4, 5, 6]);
  assert.equal(upperRight.weights[0], 0);
  assert.equal(upperRight.weights[1], 1);

  const elbowBlend = computeUpperBodyArmSkinWeights(0.54, 0.156, -1);
  const weightSum = elbowBlend.weights.reduce((acc, w) => acc + w, 0);
  assert.ok(Math.abs(weightSum - 1) < 1e-6);
  assert.ok(elbowBlend.weights[1] > 0.2 && elbowBlend.weights[2] > 0.2);

  const wrist = computeUpperBodyArmSkinWeights(1.0, -0.094, 1);
  assert.ok(Math.abs(wrist.weights[3] - 1) < 1e-6);
});

test('continuous leg skinning smoothly transitions from hipBone to kneeBone across patella', () => {
  const upperThigh = computeLegSkinWeights(-0.18);
  assert.equal(upperThigh.hipW, 1);
  assert.equal(upperThigh.kneeW, 0);

  const kneeCenter = computeLegSkinWeights(-0.42);
  assert.ok(Math.abs(kneeCenter.hipW - 0.5) < 1e-6);
  assert.ok(Math.abs(kneeCenter.kneeW - 0.5) < 1e-6);

  const midCalf = computeLegSkinWeights(-0.56);
  assert.equal(midCalf.hipW, 0);
  assert.equal(midCalf.kneeW, 1);
});
