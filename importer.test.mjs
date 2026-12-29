import test from "node:test";
import assert from "node:assert/strict";
import { inspectImportFile, validateMappedImport } from "./importer.mjs";

test("parses quoted CSV, escaped quotes, and a UTF-8 byte-order mark", () => {
  const parsed = inspectImportFile(
    '\uFEFFdate,notes,hrv\n2025-01-01,"felt, okay",52\n2025-01-02,"said ""good""",53',
    "sample.csv",
  );
  assert.equal(parsed.records[0].notes, "felt, okay");
  assert.equal(parsed.records[1].notes, 'said "good"');
});

test("accepts supported JSON record shapes and rejects nested data", () => {
  assert.equal(
    inspectImportFile(
      '{"records":[{"date":"2025-01-01","steps":12}]}',
      "x.json",
    ).sourceRows,
    1,
  );
  assert.throws(
    () =>
      inspectImportFile('[{"date":"2025-01-01","nested":{"x":1}}]', "x.json"),
    /Nested JSON/,
  );
});

test("normalizes explicit mappings, retains missing values, and drops exact duplicates", () => {
  const parsed = inspectImportFile(
    "date,hrv,steps\n2025-01-01,52,\n2025-01-01,52,\n2025-01-02,,20",
    "x.csv",
  );
  const result = validateMappedImport(parsed, {
    dateColumn: "date",
    metrics: [
      { column: "hrv", metric: "hrv", unit: "ms" },
      { column: "steps", metric: "daily_steps", unit: "steps" },
    ],
  });
  assert.equal(result.importedRecords, 2);
  assert.equal(result.duplicateRecords, 1);
  assert.equal(result.missingMeasurements, 3);
  assert.deepEqual(result.dateRange, {
    start: "2025-01-01",
    end: "2025-01-02",
  });
});

test("rejects invalid dates, units, ranges, and malformed rows without zero-filling", () => {
  const parsed = inspectImportFile(
    "date,spo2\n2025-02-31,98\n2025-02-01,101\n2025-02-02,98",
    "x.csv",
  );
  const result = validateMappedImport(parsed, {
    dateColumn: "date",
    metrics: [{ column: "spo2", metric: "blood_oxygen", unit: "%" }],
  });
  assert.equal(result.importedRecords, 1);
  assert.equal(result.rejectedRows, 2);
  assert.match(result.rejected[1].reason, /0 to 100/);
  assert.throws(
    () =>
      validateMappedImport(parsed, {
        dateColumn: "date",
        metrics: [{ column: "spo2", metric: "blood_oxygen", unit: "mmHg" }],
      }),
    /documented unit/,
  );
});

test("requires explicit date and at least one measurement mapping", () => {
  const parsed = inspectImportFile("date,hrv\n2025-01-01,52", "x.csv");
  assert.throws(
    () =>
      validateMappedImport(parsed, {
        dateColumn: "missing",
        metrics: [{ column: "hrv", metric: "hrv", unit: "ms" }],
      }),
    /date column/,
  );
  assert.throws(
    () => validateMappedImport(parsed, { dateColumn: "date", metrics: [] }),
    /at least one/,
  );
});
