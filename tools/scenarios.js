import { restoreGlaze, restorationSample } from '../domain/restoration-desk.js';
import assert from 'node:assert/strict';
import { example } from '../domain/example.js';
import { run } from '../domain/run.js';
import { raster } from '../domain/raster.js';
import { rotate90, rotate180 } from '../domain/rotation.js';
import { orbits } from '../domain/orbit.js';
import { inspectOrder } from '../domain/evidence.js';
import { distance } from '../domain/color.js';

export const scenarios = {
  capture_conflict() {
    const input = restorationSample();
    const selected = restoreGlaze(input).proposals.find(row => row.state === 'available');
    const donor = selected.donors[0];
    const photo = input.captures.find(row => row.id === donor.capture);
    photo.image.rgb.splice(donor.source * 3,3,255,0,0);
    const result = restoreGlaze(input);
    assert.equal(result.captures.find(row => row.id === donor.capture).state,'registered');
    assert.equal(result.proposals.find(row => row.pixel === selected.pixel).state,'conflict');
    input.approve = [selected.pixel];
    assert.throws(() => restoreGlaze(input), /无可批准/);
  },
  patch_approval() {
    const input = restorationSample();
    const base = restoreGlaze(input);
    const candidate = base.proposals.find(row => row.state === 'available');
    assert.equal(candidate.donors.length,2);
    assert.equal(base.valid[candidate.pixel],0);
    const result = restoreGlaze({ ...input,approve:[candidate.pixel] });
    assert.deepEqual(result.applied,[candidate]);
    assert.equal(result.valid[candidate.pixel],1);
    assert.deepEqual(result.rgb.slice(candidate.pixel * 3,candidate.pixel * 3 + 3),candidate.rgb);
    assert.equal(result.valid.filter((bit,index) => bit !== base.valid[index]).length,1);
    assert.throws(() => restoreGlaze({ ...input,approve:[0] }), /无可批准/);
    for (const donor of candidate.donors) {
      const capture = input.captures.find(row => row.id === donor.capture);
      capture.image.valid = new Array(result.size ** 2).fill(1);
      capture.image.valid[donor.source] = 0;
    }
    const inferred = restoreGlaze(input).proposals.find(row => row.pixel === candidate.pixel);
    assert.equal(inferred.mode,'symmetry');
    assert.equal(inferred.state,'available');
    assert(inferred.donors.every(donor => donor.dest !== candidate.pixel));
  },
  capture() {
    const input = example();
    assert.throws(() => run({ ...input, valid: [1] }), /掩膜/);
    assert.throws(() => run({ ...input, size: 130 }), /边长/);
    const plain = raster({ ...input, valid: undefined });
    assert.equal(plain.valid.every(Boolean), true);
  },
  rotation() {
    assert.equal(rotate90(0, 6), 5);
    assert.equal(rotate180(0, 6), 35);
    assert.equal(rotate90(12, 5), 12);
    const twice = rotate90(rotate90(17, 6), 6);
    assert.equal(twice, rotate180(17, 6));
  },
  partners() {
    const groups = orbits(7, 4);
    assert.equal(groups.flat().length, 49);
    assert.equal(new Set(groups.flat()).size, 49);
    assert.deepEqual(groups.find(group => group.length === 1), [24]);
  },
  evidence() {
    const input = example();
    input.valid.fill(0);
    for (const pixel of [0, 35, 1260, 1295]) input.valid[pixel] = 1;
    const proof = inspectOrder(raster(input), input.options, 4).summary;
    assert.equal(proof.comparable, 1);
    assert.equal(proof.status, 'insufficient');
    assert.equal(run(input).repairs.length, 0);
    for (const group of orbits(input.size, 4)) {
      input.valid[group[0]] = input.valid[group[2]] = 1;
      input.valid[group[1]] = input.valid[group[3]] = 0;
    }
    input.options.support = .5;
    const halfOnly = run(input);
    assert.equal(halfOnly.order, 2);
    assert.equal(halfOnly.evidence[1].comparable, 0);
    assert.equal(halfOnly.repairs.length, 0);
  },
  color() {
    assert.equal(distance([0, 0, 0], [3, 4, 0]), 5);
    const input = example();
    const members = orbits(input.size, 4)[0];
    input.rgb[members[0] * 3] += 7;
    input.options.tolerance = 7;
    assert.equal(run(input).evidence[1].mask[members[0]], 0);
    input.options.tolerance = 6;
    assert.equal(run(input).evidence[1].mask[members[0]], 1);
  },
  grade() {
    assert.equal(run(example()).order, 4);
    const input = example();
    for (let i = 0; i < input.size ** 2; i++) {
      const x = i % input.size;
      const y = Math.floor(i / input.size);
      input.rgb.splice(i * 3, 3, (x < 18) === (y < 18) ? 210 : 30, 20, 50);
    }
    const result = run(input);
    assert.equal(result.order, 2);
    assert.equal(result.evidence[1].status, 'conflicting');
    assert.equal(result.repairs.length, 0);
  },
  repair() {
    const input = example();
    const result = run(input);
    assert.equal(result.repairs.length, 30);
    for (const row of result.repairs) {
      assert.equal(input.valid[row.pixel], 0);
      assert.equal(row.donors.length, 3);
      assert.ok(row.donors.every(pixel => input.valid[pixel]));
    }
  },
  conflict() {
    const input = example();
    const source = 4 * input.size + 23;
    const missing = rotate90(source, input.size);
    input.valid[missing] = 0;
    const report = run(input);
    assert.equal(report.evidence[1].mask[source], 1);
    assert.equal(report.evidence[1].mask[missing], 0);
    assert.equal(report.proposed.valid[missing], 0);
  },
  preview() {
    const input = example();
    const result = run(input);
    const { pixel, rgb } = result.repairs[0];
    assert.equal(result.proposed.valid[pixel], 1);
    assert.deepEqual(result.proposed.rgb.slice(pixel * 3, pixel * 3 + 3), rgb);
    assert.equal(input.valid[pixel], 0);
  },
  report() {
    const result = run(example());
    assert.equal(result.format, 'glaze-orbit/report-v1');
    assert.equal(result.missing - result.repairs.length, result.unresolved);
    assert.deepEqual(JSON.parse(JSON.stringify(result)), result);
  },
};
