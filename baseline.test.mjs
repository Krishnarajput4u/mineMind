import test from "node:test";
import assert from "node:assert/strict";
import { calculateBaseline, summarizeValues } from "./baseline.mjs";

const records = [];
for (let day = 1; day <= 30; day++) {
  const date = `2025-01-${String(day).padStart(2, "0")}`;
  records.push({ date, metric: "hrv", unit: "ms", value: day });
}
records.push({
  date: "2025-02-01T08:00:00Z",
  metric: "hrv",
  unit: "ms",
  value: 40,
});
records.push({
  date: "2025-02-01T20:00:00Z",
  metric: "hrv",
  unit: "ms",
  value: 60,
});
records.push({ date: "2025-02-02", metric: "hrv", unit: "ms", value: 50 });
records.push({ date: "2025-02-01", metric: "hrv", unit: "bpm", value: 900 });
records.push({ date: "2025-02-03", metric: "hrv", unit: "ms", value: NaN });

test("aggregates high-frequency observations by day and compares separate windows", () => {
  const result = calculateBaseline({
    records,
    metric: "hrv",
    unit: "ms",
    reference: { start: "2025-01-01", end: "2025-01-30" },
    recent: { start: "2025-02-01", end: "2025-02-07" },
  });
  assert.equal(result.status, "provisional");
  assert.equal(result.reference.validDays, 30);
  assert.equal(result.reference.median, 15.5);
  assert.equal(result.recent.observationCount, 3);
  assert.equal(result.recent.validDays, 2);
  assert.equal(result.recent.median, 50);
  assert.equal(result.recent.missingDays, 5);
  assert.equal(result.difference, 34.5);
  assert.equal(result.recent.mean, 50);
});

test("reports insufficient coverage and does not manufacture a difference", () => {
  const result = calculateBaseline({
    records: records.slice(0, 4),
    metric: "hrv",
    unit: "ms",
    reference: { start: "2025-01-01", end: "2025-01-30" },
    recent: { start: "2025-02-01", end: "2025-02-07" },
  });
  assert.equal(result.status, "insufficient_data");
  assert.equal(result.difference, null);
});

test("does not calculate a percentage with a zero reference median", () => {
  const zeros = Array.from({ length: 14 }, (_, index) => ({
    date: `2025-01-${String(index + 1).padStart(2, "0")}`,
    metric: "x",
    unit: "u",
    value: 0,
  }));
  zeros.push({ date: "2025-02-01", metric: "x", unit: "u", value: 2 });
  const result = calculateBaseline({
    records: zeros,
    metric: "x",
    unit: "u",
    reference: { start: "2025-01-01", end: "2025-01-30" },
    recent: { start: "2025-02-01", end: "2025-02-07" },
  });
  assert.equal(result.difference, 2);
  assert.equal(result.percentageDifference, null);
});

test("rejects overlapping periods and invalid windows", () => {
  const common = {
    records,
    metric: "hrv",
    unit: "ms",
    reference: { start: "2025-01-01", end: "2025-01-30" },
  };
  assert.throws(
    () =>
      calculateBaseline({
        ...common,
        recent: { start: "2025-01-30", end: "2025-02-07" },
      }),
    /must not overlap/,
  );
  assert.throws(
    () =>
      calculateBaseline({
        ...common,
        recent: { start: "nope", end: "2025-02-07" },
      }),
    /valid, ordered ISO dates/,
  );
});

test("demo helper requires enough reference values and handles zero denominator", () => {
  assert.equal(summarizeValues([1, 2, 3], [4]).status, "insufficient");
  assert.equal(summarizeValues(Array(14).fill(0), [2]).percentDifference, null);
});
