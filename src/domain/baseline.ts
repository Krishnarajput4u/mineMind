export type Measurement = {
  metric: string;
  unit: string;
  value: number;
  date: string;
};

export type DateWindow = { start: string; end: string };
export type WindowStatistics = {
  start: string;
  end: string;
  observationCount: number;
  validDays: number;
  coverage: number;
  missingDays: number;
  median: number | null;
  mean: number | null;
  min: number | null;
  max: number | null;
  q1: number | null;
  q3: number | null;
  iqr: number | null;
  mad: number | null;
};

const DAY_MS = 86_400_000;

function dayOf(value: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(value)) return null;
  const date = value.slice(0, 10);
  const time = Date.parse(value);
  return Number.isFinite(time) &&
    new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10) === date
    ? date
    : null;
}

function mean(values: number[]): number {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function median(values: number[]): number {
  const sorted = [...values].sort((left, right) => left - right);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2
    ? sorted[middle]
    : (sorted[middle - 1] + sorted[middle]) / 2;
}

function quantile(values: number[], fraction: number): number {
  const sorted = [...values].sort((left, right) => left - right);
  const position = (sorted.length - 1) * fraction;
  const lower = Math.floor(position);
  return (
    sorted[lower] +
    (sorted[Math.ceil(position)] - sorted[lower]) * (position - lower)
  );
}

function statistics(
  records: Measurement[],
  metric: string,
  unit: string,
  window: DateWindow,
): WindowStatistics {
  const start = dayOf(window.start);
  const end = dayOf(window.end);
  if (!start || !end || start > end)
    throw new TypeError("Baseline windows need valid, ordered ISO dates.");
  const days = new Map<string, number[]>();
  let observationCount = 0;
  for (const record of records) {
    if (
      record.metric !== metric ||
      record.unit !== unit ||
      !Number.isFinite(record.value)
    )
      continue;
    const date = dayOf(record.date);
    if (!date || date < start || date > end) continue;
    days.set(date, [...(days.get(date) ?? []), record.value]);
    observationCount += 1;
  }
  const dailyValues = [...days.values()].map(mean);
  const calendarDays =
    (Date.parse(`${end}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) /
      DAY_MS +
    1;
  if (!dailyValues.length)
    return {
      start,
      end,
      observationCount,
      validDays: 0,
      coverage: 0,
      missingDays: calendarDays,
      median: null,
      mean: null,
      min: null,
      max: null,
      q1: null,
      q3: null,
      iqr: null,
      mad: null,
    };
  const center = median(dailyValues);
  const q1 = quantile(dailyValues, 0.25);
  const q3 = quantile(dailyValues, 0.75);
  return {
    start,
    end,
    observationCount,
    validDays: dailyValues.length,
    coverage: dailyValues.length / calendarDays,
    missingDays: calendarDays - dailyValues.length,
    median: center,
    mean: mean(dailyValues),
    min: Math.min(...dailyValues),
    max: Math.max(...dailyValues),
    q1,
    q3,
    iqr: q3 - q1,
    mad: median(dailyValues.map((value) => Math.abs(value - center))),
  };
}

export function calculateBaseline(input: {
  records: Measurement[];
  metric: string;
  unit: string;
  reference: DateWindow;
  recent: DateWindow;
  minimumReferenceDays?: number;
}) {
  const {
    records,
    metric,
    unit,
    reference,
    recent,
    minimumReferenceDays = 14,
  } = input;
  const referenceStats = statistics(records, metric, unit, reference);
  const recentStats = statistics(records, metric, unit, recent);
  if (referenceStats.end >= recentStats.start)
    throw new TypeError("Reference and recent windows must not overlap.");
  const sufficient =
    referenceStats.validDays >= minimumReferenceDays &&
    recentStats.validDays > 0;
  const difference = sufficient
    ? recentStats.median! - referenceStats.median!
    : null;
  return {
    status: sufficient
      ? ("provisional" as const)
      : ("insufficient_data" as const),
    metric,
    unit,
    reference: referenceStats,
    recent: recentStats,
    difference,
    percentageDifference:
      sufficient && referenceStats.median !== 0
        ? (difference! / referenceStats.median!) * 100
        : null,
    minimumReferenceDays,
  };
}

export function summarizeValues(
  referenceValues: number[],
  recentValues: number[],
  minimumReferenceDays = 14,
) {
  const reference = referenceValues.filter(Number.isFinite);
  const recent = recentValues.filter(Number.isFinite);
  if (reference.length < minimumReferenceDays || recent.length === 0)
    return { status: "insufficient" as const, availableDays: reference.length };
  const referenceMedian = median(reference);
  const recentMedian = median(recent);
  return {
    status: "provisional" as const,
    availableDays: reference.length,
    referenceMedian,
    recentMedian,
    difference: recentMedian - referenceMedian,
    percentDifference:
      referenceMedian === 0
        ? null
        : ((recentMedian - referenceMedian) / referenceMedian) * 100,
  };
}
