import { test } from "node:test";
import assert from "node:assert/strict";
import { calculate } from "../src/dough.ts";
test("original four-pizza recipe", () => {
  const batch = calculate(4, 270, true);
  assert.deepEqual(batch.weights, [640, 400, 2.6, 16, 13, 21]);
  assert.equal(batch.diameter, 30);
  assert.equal(batch.total, 1092.6);
});
test("displayed ingredients add up with or without extra dough", () => {
  for (const count of [1, 3, 4, 12, 100])
    for (const weight of [50, 173, 250, 270, 325, 1500])
      for (const extra of [true, false]) {
        const { weights, total } = calculate(count, weight, extra);
        assert.equal(
          Math.round(weights.reduce((a, b) => a + b, 0) * 100),
          Math.round(total * 100),
        );
        if (extra) assert(total > count * weight);
        else assert.equal(total, count * weight);
      }
});
test("invalid batches", () => {
  for (const args of [
    [0, 270],
    [1.5, 200],
    [101, 270],
    [1, NaN],
    [1, 49],
    [1, 1501],
  ])
    assert.equal(calculate(...args, true), null);
});
test("yeast scales with flour within each schedule", () => {
  for (const sameDay of [false, true]) {
    for (const count of [1, 2, 4, 8]) {
      const { weights, total } = calculate(count, 270, true, sameDay);
      assert.equal(total, 273.15 * count);
      assert(
        Math.abs(weights[2] - weights[0] * (sameDay ? 0.01 : 2.6 / 640)) <
          0.006,
      );
      if (!sameDay) assert.equal(weights[2], 0.65 * count);
    }
    assert.equal(calculate(4, 270, false, sameDay).total, 1080);
  }
});
test("custom hydration maintains yield and percentages", () => {
  const { weights, total } = calculate(3, 300, false, true, [70, 1, 2, 0, 0]);
  assert.equal(total, 900);
  assert(Math.abs(weights[1] / weights[0] - 0.7) < 0.0001);
  assert.equal(weights[5], 0);
  assert.equal(calculate(3, 300, false, true, [120, 1, 2, 0, 0]), null);
});
