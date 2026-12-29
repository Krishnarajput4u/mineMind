import { z } from "zod";

const units = {
  resting_heart_rate: "bpm",
  hrv: "ms",
  sleep_duration: "hours",
  sleep_start: "timestamp",
  sleep_end: "timestamp",
  sleep_midpoint: "time",
  daily_steps: "steps",
  active_minutes: "minutes",
  respiratory_rate: "breaths/min",
  blood_oxygen: "%",
} as const;

export const measurementSchema = z
  .object({
    metric: z.enum([
      "resting_heart_rate",
      "hrv",
      "sleep_duration",
      "sleep_start",
      "sleep_end",
      "sleep_midpoint",
      "daily_steps",
      "active_minutes",
      "respiratory_rate",
      "blood_oxygen",
    ]),
    value: z.union([z.number().finite(), z.string().min(1).max(64)]),
    unit: z.string().min(1).max(24),
    observedAt: z.iso.datetime({ offset: true }),
  })
  .superRefine((measurement, context) => {
    if (measurement.unit !== units[measurement.metric])
      context.addIssue({
        code: "custom",
        path: ["unit"],
        message: "Unit does not match the selected metric.",
      });
    const textualMetric =
      measurement.metric === "sleep_start" ||
      measurement.metric === "sleep_end" ||
      measurement.metric === "sleep_midpoint";
    if (textualMetric !== (typeof measurement.value === "string"))
      context.addIssue({
        code: "custom",
        path: ["value"],
        message: "Value type does not match the selected metric.",
      });
    if (typeof measurement.value === "number" && measurement.value < 0)
      context.addIssue({
        code: "custom",
        path: ["value"],
        message: "Measurement must not be negative.",
      });
  });

export type MeasurementInput = z.infer<typeof measurementSchema>;
