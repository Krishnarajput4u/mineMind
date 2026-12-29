export const METRICS = Object.freeze({
  resting_heart_rate: {
    label: "Resting heart rate",
    unit: "bpm",
    numeric: true,
    min: 0,
    max: 300,
  },
  hrv: { label: "HRV", unit: "ms", numeric: true, min: 0, max: 1000 },
  sleep_duration: {
    label: "Sleep duration",
    unit: "hours",
    numeric: true,
    min: 0,
    max: 24,
  },
  sleep_start: {
    label: "Sleep start",
    unit: "timestamp",
    numeric: false,
    format: "timestamp",
  },
  sleep_end: {
    label: "Sleep end",
    unit: "timestamp",
    numeric: false,
    format: "timestamp",
  },
  sleep_midpoint: {
    label: "Sleep midpoint",
    unit: "time",
    numeric: false,
    format: "time",
  },
  daily_steps: {
    label: "Daily steps",
    unit: "steps",
    numeric: true,
    min: 0,
    max: 200000,
    integer: true,
  },
  active_minutes: {
    label: "Active minutes",
    unit: "minutes",
    numeric: true,
    min: 0,
    max: 1440,
  },
  respiratory_rate: {
    label: "Respiratory rate",
    unit: "breaths/min",
    numeric: true,
    min: 0,
    max: 200,
  },
  blood_oxygen: {
    label: "Blood oxygen",
    unit: "%",
    numeric: true,
    min: 0,
    max: 100,
  },
});

function csvRows(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  for (let index = 0; index < text.length; index++) {
    const char = text[index];
    if (char === '"' && quoted && text[index + 1] === '"') {
      cell += '"';
      index++;
    } else if (char === '"') quoted = !quoted;
    else if (char === "," && !quoted) {
      row.push(cell);
      cell = "";
    } else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && text[index + 1] === "\n") index++;
      row.push(cell);
      if (row.some((value) => value.trim())) rows.push(row);
      row = [];
      cell = "";
    } else cell += char;
  }
  if (quoted) throw new Error("CSV has an unclosed quoted field.");
  row.push(cell);
  if (row.some((value) => value.trim())) rows.push(row);
  return rows;
}

function recordsFromRows(headers, rows) {
  if (!headers.length || headers.some((header) => !header.trim()))
    throw new Error("Column names cannot be empty.");
  if (new Set(headers.map((header) => header.trim())).size !== headers.length)
    throw new Error("Column names must be unique.");
  if (rows.some((row) => row.length !== headers.length))
    throw new Error(
      "Each row must have the same number of columns as the header.",
    );
  return rows.map((row) =>
    Object.fromEntries(headers.map((header, index) => [header, row[index]])),
  );
}

export function inspectImportFile(text, filename) {
  if (typeof text !== "string" || !text.trim())
    throw new Error("The selected file is empty.");
  const isJson = filename.toLowerCase().endsWith(".json");
  if (isJson) {
    const parsed = JSON.parse(text);
    const records = Array.isArray(parsed)
      ? parsed
      : parsed && Array.isArray(parsed.records)
        ? parsed.records
        : null;
    if (
      !records ||
      records.some(
        (record) =>
          !record || typeof record !== "object" || Array.isArray(record),
      )
    )
      throw new Error(
        "JSON must contain an array of objects or a records array.",
      );
    const headers = [
      ...new Set(records.flatMap((record) => Object.keys(record))),
    ];
    if (
      records.some((record) =>
        Object.values(record).some(
          (value) => value !== null && typeof value === "object",
        ),
      )
    )
      throw new Error("Nested JSON values are not supported in this preview.");
    return {
      headers,
      records: records.map((record) =>
        Object.fromEntries(
          headers.map((header) => [
            header,
            record[header] == null ? "" : String(record[header]),
          ]),
        ),
      ),
      sourceRows: records.length,
    };
  }
  const rows = csvRows(text.replace(/^\uFEFF/, ""));
  if (rows.length < 2)
    throw new Error("CSV needs a header and at least one data row.");
  const headers = rows[0].map((header) => header.trim());
  const records = recordsFromRows(headers, rows.slice(1));
  return { headers, records, sourceRows: records.length };
}

function validDate(value) {
  const text = String(value ?? "").trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    const parsed = Date.parse(`${text}T00:00:00Z`);
    return Number.isFinite(parsed) &&
      new Date(parsed).toISOString().slice(0, 10) === text
      ? text
      : null;
  }
  if (
    !/^\d{4}-\d{2}-\d{2}T.*(?:Z|[+-]\d{2}:?\d{2})$/i.test(text) ||
    !Number.isFinite(Date.parse(text))
  )
    return null;
  return text;
}

function validTimestamp(value) {
  const text = String(value ?? "").trim();
  return (
    /^\d{4}-\d{2}-\d{2}T.*(?:Z|[+-]\d{2}:?\d{2})$/i.test(text) &&
    Number.isFinite(Date.parse(text))
  );
}

function normalizeValue(raw, metric, selectedUnit) {
  const definition = METRICS[metric];
  if (!definition || selectedUnit !== definition.unit)
    return { error: "Choose the metric’s documented unit." };
  const value = String(raw ?? "").trim();
  if (!value) return { missing: true };
  if (definition.numeric) {
    const number = Number(value);
    if (
      !Number.isFinite(number) ||
      number < definition.min ||
      number > definition.max ||
      (definition.integer && !Number.isInteger(number))
    )
      return {
        error: `Expected a value from ${definition.min} to ${definition.max}${definition.integer ? ", as a whole number" : ""}.`,
      };
    return { value: number };
  }
  if (definition.format === "time" && !/^\d{2}:\d{2}(?::\d{2})?$/.test(value))
    return { error: "Expected a time in HH:MM or HH:MM:SS format." };
  if (definition.format === "time") {
    const [hours, minutes, seconds = "0"] = value.split(":").map(Number);
    if (hours > 23 || minutes > 59 || seconds > 59)
      return { error: "Time is outside the valid clock range." };
  }
  if (definition.format === "timestamp" && !validTimestamp(value))
    return { error: "Expected an ISO date-time with a timezone." };
  return { value };
}

export function validateMappedImport(parsed, mapping) {
  if (
    !parsed ||
    !Array.isArray(parsed.records) ||
    !Array.isArray(parsed.headers)
  )
    throw new TypeError("Inspect the file before mapping columns.");
  if (!mapping || !parsed.headers.includes(mapping.dateColumn))
    throw new Error("Choose a date column from the file.");
  const selected = (mapping.metrics ?? []).filter((item) => item?.column);
  if (!selected.length) throw new Error("Map at least one measurement column.");
  if (selected.some((item) => !parsed.headers.includes(item.column)))
    throw new Error("A mapped column is not in the selected file.");
  if (
    selected.some(
      (item) =>
        !METRICS[item.metric] || item.unit !== METRICS[item.metric].unit,
    )
  )
    throw new Error("Choose each metric’s documented unit.");
  if (
    new Set(selected.map((item) => item.metric)).size !== selected.length ||
    new Set(selected.map((item) => item.column)).size !== selected.length
  )
    throw new Error("Each column and metric can be mapped only once.");
  const normalized = [];
  const rejected = [];
  let missingMeasurements = 0;
  let duplicateRecords = 0;
  const seen = new Set();
  parsed.records.forEach((record, index) => {
    const date = validDate(record[mapping.dateColumn]);
    if (!date) {
      rejected.push({
        row: index + 2,
        reason: "Date is missing or is not a supported ISO date/time.",
      });
      return;
    }
    let rowHasValue = false;
    const rowOutput = [];
    let rowError = null;
    for (const item of selected) {
      const result = normalizeValue(
        record[item.column],
        item.metric,
        item.unit,
      );
      if (result.missing) {
        missingMeasurements++;
        continue;
      }
      if (result.error) {
        rowError = `${METRICS[item.metric]?.label ?? "Measurement"}: ${result.error}`;
        break;
      }
      rowHasValue = true;
      rowOutput.push({
        date,
        metric: item.metric,
        value: result.value,
        unit: METRICS[item.metric].unit,
      });
    }
    if (rowError) {
      rejected.push({ row: index + 2, reason: rowError });
      return;
    }
    if (!rowHasValue) {
      rejected.push({
        row: index + 2,
        reason: "No mapped measurement value was present.",
      });
      return;
    }
    for (const entry of rowOutput) {
      const key = JSON.stringify([
        entry.date,
        entry.metric,
        entry.value,
        entry.unit,
      ]);
      if (seen.has(key)) duplicateRecords++;
      else {
        seen.add(key);
        normalized.push(entry);
      }
    }
  });
  const dates = normalized.map((record) => record.date.slice(0, 10)).sort();
  return {
    records: normalized,
    sourceRows: parsed.sourceRows,
    importedRecords: normalized.length,
    rejectedRows: rejected.length,
    rejected,
    duplicateRecords,
    missingMeasurements,
    dateRange: dates.length ? { start: dates[0], end: dates.at(-1) } : null,
  };
}
