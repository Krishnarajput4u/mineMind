import { describe, expect, it } from "vitest";
import { measurementSchema } from "./measurement";

describe("measurementSchema", () => {
  it("accepts a finite, timestamped measurement", () => {
    expect(
      measurementSchema.safeParse({
        metric: "hrv",
        value: 48.5,
        unit: "ms",
        observedAt: "2025-01-01T09:00:00Z",
      }).success,
    ).toBe(true);
  });

  it("rejects unsupported metrics, non-finite values, and timezone-free timestamps", () => {
    expect(
      measurementSchema.safeParse({
        metric: "readiness",
        value: 12,
        unit: "score",
        observedAt: "2025-01-01T09:00:00Z",
      }).success,
    ).toBe(false);
    expect(
      measurementSchema.safeParse({
        metric: "hrv",
        value: Number.NaN,
        unit: "ms",
        observedAt: "2025-01-01T09:00:00Z",
      }).success,
    ).toBe(false);
    expect(
      measurementSchema.safeParse({
        metric: "hrv",
        value: 12,
        unit: "ms",
        observedAt: "2025-01-01T09:00:00",
      }).success,
    ).toBe(false);
    expect(
      measurementSchema.safeParse({
        metric: "hrv",
        value: 12,
        unit: "bpm",
        observedAt: "2025-01-01T09:00:00Z",
      }).success,
    ).toBe(false);
    expect(
      measurementSchema.safeParse({
        metric: "sleep_midpoint",
        value: 12,
        unit: "time",
        observedAt: "2025-01-01T09:00:00Z",
      }).success,
    ).toBe(false);
  });
});
