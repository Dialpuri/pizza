import test from "node:test";
import assert from "node:assert/strict";
import { calendar, schedule, dinnerTime } from "../src/plan.ts";
test("both plans finish at dinner, with 48 real hours of refrigeration", () => {
  const dinner = dinnerTime("2027-03-29", "19:00");
  for (const same of [true, false]) {
    const steps = schedule(dinner, same, "4 × 270 g", 8, 3, 90);
    assert.equal(+steps.at(-1).at, +dinner);
    assert.equal((+dinner - steps[0].at) / 60000, same ? 195 : 3095);
    assert(steps.every((s, i) => !i || steps[i - 1].at < s.at));
    if (!same) assert.equal((steps[3].at - steps[2].at) / 3600000, 48);
    const ics = calendar(steps, "Flour, water\nSalt");
    assert.equal(ics.match(/BEGIN:VALARM/g).length, steps.length);
    assert(ics.split("\r\n").every((s) => Buffer.byteLength(s) <= 75));
  }
});
test("invalid dates cannot produce a calendar", () => {
  assert.equal(dinnerTime("2027-02-29", "19:00"), null);
  assert.equal(dinnerTime("", ""), null);
});
test("calendar rounds earlier while keeping the exact first slice", () => {
  const dinner = dinnerTime("2030-06-01", "18:32");
  for (const same of [true, false]) {
    const steps = schedule(dinner, same, "4 × 270 g", 8, 3, 90);
    assert(steps.slice(0, -1).every((s) => s.at.getMinutes() % 5 === 0));
    assert.equal(steps.at(-2).at.getMinutes(), 20);
    assert.equal(+steps.at(-1).at, +dinner);
    const starts = calendar(steps, "")
      .split("\r\n")
      .filter((l) => l.startsWith("DTSTART:"));
    assert(starts.slice(0, -1).every((l) => /[05]00Z$/.test(l)));
    assert(starts.at(-1).endsWith("3200Z"));
  }
});
