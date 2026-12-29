export const metrics = {
  resting_heart_rate: {
    label: "Resting heart rate",
    unit: "bpm",
    min: 0,
    max: 300,
  },
  hrv: { label: "HRV", unit: "ms", min: 0, max: 1_000 },
  sleep_duration: { label: "Sleep duration", unit: "hours", min: 0, max: 24 },
  sleep_start: { label: "Sleep start", unit: "timestamp", format: "timestamp" },
  sleep_end: { label: "Sleep end", unit: "timestamp", format: "timestamp" },
  sleep_midpoint: { label: "Sleep midpoint", unit: "time", format: "time" },
  daily_steps: {
    label: "Daily steps",
    unit: "steps",
    min: 0,
    max: 200_000,
    integer: true,
  },
  active_minutes: {
    label: "Active minutes",
    unit: "minutes",
    min: 0,
    max: 1_440,
  },
  respiratory_rate: {
    label: "Respiratory rate",
    unit: "breaths/min",
    min: 0,
    max: 200,
  },
  blood_oxygen: { label: "Blood oxygen", unit: "%", min: 0, max: 100 },
} as const;

export type Metric = keyof typeof metrics;
export type ImportFile = {
  headers: string[];
  records: Record<string, string>[];
  sourceRows: number;
};
export type ImportMapping = {
  dateColumn: string;
  metrics: { column: string; metric: Metric; unit: string }[];
};
export type NormalizedMeasurement = {
  date: string;
  metric: Metric;
  value: number | string;
  unit: string;
};

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (char === '"' && quoted && text[index + 1] === '"') {
      cell += '"';
      index += 1;
    } else if (char === '"') quoted = !quoted;
    else if (char === "," && !quoted) {
      row.push(cell);
      cell = "";
    } else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && text[index + 1] === "\n") index += 1;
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

export function inspectImportText(text: string, filename: string): ImportFile {
  if (!text.trim()) throw new Error("The selected file is empty.");
  if (filename.toLowerCase().endsWith(".json")) {
    const parsed: unknown = JSON.parse(text);
    const source = Array.isArray(parsed)
      ? parsed
      : typeof parsed === "object" &&
          parsed !== null &&
          "records" in parsed &&
          Array.isArray(parsed.records)
        ? parsed.records
        : null;
    if (
      !source ||
      source.some(
        (record) =>
          typeof record !== "object" ||
          record === null ||
          Array.isArray(record),
      )
    )
      throw new Error(
        "JSON must contain an array of flat objects or a records array.",
      );
    if (
      source.some((record) =>
        Object.values(record).some(
          (value) => value !== null && typeof value === "object",
        ),
      )
    )
      throw new Error("Nested JSON values are not supported.");
    const headers = [
      ...new Set(source.flatMap((record) => Object.keys(record))),
    ];
    return {
      headers,
      sourceRows: source.length,
      records: source.map(
        (record) =>
          Object.fromEntries(
            headers.map((header) => [
              header,
              record[header] == null ? "" : String(record[header]),
            ]),
          ) as Record<string, string>,
      ),
    };
  }
  const rows = parseCsv(text.replace(/^\uFEFF/, ""));
  if (rows.length < 2)
    throw new Error("CSV needs a header and at least one data row.");
  const headers = rows[0].map((value) => value.trim());
  if (
    headers.some((value) => !value) ||
    new Set(headers).size !== headers.length
  )
    throw new Error("CSV column names must be non-empty and unique.");
  if (rows.slice(1).some((values) => values.length !== headers.length))
    throw new Error(
      "Each CSV row must have the same number of columns as the header.",
    );
  return {
    headers,
    sourceRows: rows.length - 1,
    records: rows
      .slice(1)
      .map((values) =>
        Object.fromEntries(
          headers.map((header, index) => [header, values[index]]),
        ),
      ),
  };
}

function isoDate(value: string): string | null {
  const input = value.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(input)) {
    const time = Date.parse(`${input}T00:00:00Z`);
    return Number.isFinite(time) &&
      new Date(time).toISOString().slice(0, 10) === input
      ? input
      : null;
  }
  return /^\d{4}-\d{2}-\d{2}T.*(?:Z|[+-]\d{2}:?\d{2})$/i.test(input) &&
    Number.isFinite(Date.parse(input))
    ? input
    : null;
}

export function validateImport(file: ImportFile, mapping: ImportMapping) {
  if (!file.headers.includes(mapping.dateColumn))
    throw new Error("Choose a date column from the file.");
  if (!mapping.metrics.length)
    throw new Error("Map at least one measurement column.");
  if (
    mapping.metrics.some(
      (item) =>
        !file.headers.includes(item.column) ||
        item.unit !== metrics[item.metric].unit,
    )
  )
    throw new Error(
      "Every mapped field must exist and use the documented unit.",
    );
  if (
    new Set(mapping.metrics.map((item) => item.metric)).size !==
      mapping.metrics.length ||
    new Set(mapping.metrics.map((item) => item.column)).size !==
      mapping.metrics.length
  )
    throw new Error("Each column and metric can be mapped only once.");
  const normalized: NormalizedMeasurement[] = [];
  const rejected: { row: number; reason: string }[] = [];
  let missing = 0;
  let duplicates = 0;
  const seen = new Set<string>();
  file.records.forEach((row, index) => {
    const date = isoDate(row[mapping.dateColumn] ?? "");
    if (!date) {
      rejected.push({
        row: index + 2,
        reason: "Date is missing or is not a supported ISO date/time.",
      });
      return;
    }
    const candidates: NormalizedMeasurement[] = [];
    let reason: string | null = null;
    for (const item of mapping.metrics) {
      const raw = (row[item.column] ?? "").trim();
      if (!raw) {
        missing += 1;
        continue;
      }
      const definition = metrics[item.metric];
      if ("format" in definition && definition.format === "timestamp") {
        if (
          !/^\d{4}-\d{2}-\d{2}T.*(?:Z|[+-]\d{2}:?\d{2})$/i.test(raw) ||
          !Number.isFinite(Date.parse(raw))
        ) {
          reason = `${definition.label}: expected an ISO timestamp with a timezone.`;
          break;
        }
        candidates.push({
          date,
          metric: item.metric,
          value: raw,
          unit: definition.unit,
        });
      } else if ("format" in definition && definition.format === "time") {
        const match = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(raw);
        if (
          !match ||
          Number(match[1]) > 23 ||
          Number(match[2]) > 59 ||
          Number(match[3] ?? 0) > 59
        ) {
          reason = `${definition.label}: expected a valid HH:MM time.`;
          break;
        }
        candidates.push({
          date,
          metric: item.metric,
          value: raw,
          unit: definition.unit,
        });
      } else {
        const value = Number(raw);
        if (
          !Number.isFinite(value) ||
          value < definition.min ||
          value > definition.max ||
          ("integer" in definition &&
            definition.integer &&
            !Number.isInteger(value))
        ) {
          reason = `${definition.label}: value is outside the supported format or range.`;
          break;
        }
        candidates.push({
          date,
          metric: item.metric,
          value,
          unit: definition.unit,
        });
      }
    }
    if (reason || !candidates.length) {
      rejected.push({
        row: index + 2,
        reason: reason ?? "No mapped measurement value was present.",
      });
      return;
    }
    for (const entry of candidates) {
      const key = JSON.stringify([
        entry.date,
        entry.metric,
        entry.value,
        entry.unit,
      ]);
      if (seen.has(key)) duplicates += 1;
      else {
        seen.add(key);
        normalized.push(entry);
      }
    }
  });
  const dates = normalized.map((item) => item.date.slice(0, 10)).sort();
  return {
    records: normalized,
    rejected,
    importedRecords: normalized.length,
    rejectedRows: rejected.length,
    duplicateRecords: duplicates,
    missingMeasurements: missing,
    dateRange: dates.length ? { start: dates[0], end: dates.at(-1)! } : null,
  };
}
