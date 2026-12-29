import { describe, expect, it } from "vitest";
import { inspectImportText, validateImport } from "./importer";

describe("import preview validation", () => {
  it("parses CSV quotes and normalizes explicit metric mappings", () => {
    const file = inspectImportText(
      'date,notes,hrv\n2025-01-01,"felt, okay",52\n2025-01-01,"second",52',
      "sample.csv",
    );
    expect(file.records[0].notes).toBe("felt, okay");
    const result = validateImport(file, {
      dateColumn: "date",
      metrics: [{ column: "hrv", metric: "hrv", unit: "ms" }],
    });
    expect(result.importedRecords).toBe(1);
    expect(result.duplicateRecords).toBe(1);
  });

  it("preserves missing values and rejects invalid dates and ranges", () => {
    const file = inspectImportText(
      "date,steps\n2025-02-31,10\n2025-02-01,200001\n2025-02-02,",
      "sample.csv",
    );
    const result = validateImport(file, {
      dateColumn: "date",
      metrics: [{ column: "steps", metric: "daily_steps", unit: "steps" }],
    });
    expect(result.importedRecords).toBe(0);
    expect(result.rejectedRows).toBe(3);
    expect(result.missingMeasurements).toBe(1);
  });

  it("accepts only flat JSON objects", () => {
    expect(
      inspectImportText(
        '{"records":[{"date":"2025-01-01","steps":42}]}',
        "data.json",
      ).sourceRows,
    ).toBe(1);
    expect(() => inspectImportText('[{"x":{"y":1}}]', "data.json")).toThrow(
      /Nested/,
    );
  });
});
