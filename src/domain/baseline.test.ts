import { describe, expect, it } from "vitest";
import {
  calculateBaseline,
  summarizeValues,
  type Measurement,
} from "./baseline";

const records: Measurement[] = Array.from({ length: 30 }, (_, index) => ({
  date: `2025-01-${String(index + 1).padStart(2, "0")}`,
  metric: "hrv",
  unit: "ms",
  value: index + 1,
}));
records.push(
  { date: "2025-02-01T08:00:00Z", metric: "hrv", unit: "ms", value: 40 },
  { date: "2025-02-01T20:00:00Z", metric: "hrv", unit: "ms", value: 60 },
  { date: "2025-02-02", metric: "hrv", unit: "ms", value: 50 },
);

describe("calculateBaseline", () => {
  it("aggregates same-day readings and computes separate window statistics", () => {
    const result = calculateBaseline({
      records,
      metric: "hrv",
      unit: "ms",
      reference: { start: "2025-01-01", end: "2025-01-30" },
      recent: { start: "2025-02-01", end: "2025-02-07" },
    });
    expect(result.status).toBe("provisional");
    expect(result.reference.median).toBe(15.5);
    expect(result.recent.observationCount).toBe(3);
    expect(result.recent.validDays).toBe(2);
    expect(result.recent.median).toBe(50);
    expect(result.recent.missingDays).toBe(5);
    expect(result.difference).toBe(34.5);
  });

  it("returns insufficient data without a fabricated comparison", () => {
    const result = calculateBaseline({
      records: records.slice(0, 4),
      metric: "hrv",
      unit: "ms",
      reference: { start: "2025-01-01", end: "2025-01-30" },
      recent: { start: "2025-02-01", end: "2025-02-07" },
    });
    expect(result.status).toBe("insufficient_data");
    expect(result.difference).toBeNull();
  });

  it("rejects overlapping windows", () => {
    expect(() =>
      calculateBaseline({
        records,
        metric: "hrv",
        unit: "ms",
        reference: { start: "2025-01-01", end: "2025-01-30" },
        recent: { start: "2025-01-30", end: "2025-02-07" },
      }),
    ).toThrow(/must not overlap/);
  });
});

it("keeps the demo helper's zero-denominator percentage empty", () => {
  expect(
    summarizeValues(Array<number>(14).fill(0), [2]).percentDifference,
  ).toBeNull();
});
