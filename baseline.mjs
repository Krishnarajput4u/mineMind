const DAY = 86_400_000;

function utcDay(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(value))
    return null;
  const datePart = value.slice(0, 10);
  const time = Date.parse(value);
  if (
    !Number.isFinite(time) ||
    new Date(`${datePart}T00:00:00Z`).toISOString().slice(0, 10) !== datePart
  )
    return null;
  return datePart;
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2
    ? sorted[middle]
    : (sorted[middle - 1] + sorted[middle]) / 2;
}

function mean(values) {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}
function quantile(values, fraction) {
  const sorted = [...values].sort((a, b) => a - b);
  const index = (sorted.length - 1) * fraction;
  const lower = Math.floor(index);
  return (
    sorted[lower] + (sorted[Math.ceil(index)] - sorted[lower]) * (index - lower)
  );
}

function windowStats(records, metric, unit, start, end) {
  const startDay = utcDay(start);
  const endDay = utcDay(end);
  if (!startDay || !endDay || startDay > endDay)
    throw new TypeError("Baseline windows need valid, ordered ISO dates.");
  const daily = new Map();
  let observationCount = 0;
  for (const record of records) {
    if (
      record.metric !== metric ||
      record.unit !== unit ||
      !Number.isFinite(record.value)
    )
      continue;
    const date = utcDay(record.date);
    if (!date || date < startDay || date > endDay) continue;
    daily.set(date, [...(daily.get(date) ?? []), record.value]);
    observationCount++;
  }
  const days = [...daily.values()].map(mean);
  const calendarDays =
    Math.floor(
      (Date.parse(`${endDay}T00:00:00Z`) -
        Date.parse(`${startDay}T00:00:00Z`)) /
        DAY,
    ) + 1;
  if (!days.length)
    return {
      start: startDay,
      end: endDay,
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
  const center = median(days);
  return {
    start: startDay,
    end: endDay,
    observationCount,
    validDays: days.length,
    coverage: days.length / calendarDays,
    missingDays: calendarDays - days.length,
    median: center,
    mean: mean(days),
    min: Math.min(...days),
    max: Math.max(...days),
    q1: quantile(days, 0.25),
    q3: quantile(days, 0.75),
    iqr: quantile(days, 0.75) - quantile(days, 0.25),
    mad: median(days.map((value) => Math.abs(value - center))),
  };
}

export function calculateBaseline({
  records,
  metric,
  unit,
  reference,
  recent,
  minimumReferenceDays = 14,
}) {
  if (!Array.isArray(records) || !metric || !unit)
    throw new TypeError("Records, metric, and unit are required.");
  if (!reference?.start || !reference?.end || !recent?.start || !recent?.end)
    throw new TypeError("Reference and recent date windows are required.");
  const referenceStats = windowStats(
    records,
    metric,
    unit,
    reference.start,
    reference.end,
  );
  const recentStats = windowStats(
    records,
    metric,
    unit,
    recent.start,
    recent.end,
  );
  if (referenceStats.end >= recentStats.start)
    throw new TypeError("Reference and recent windows must not overlap.");
  const sufficient =
    referenceStats.validDays >= minimumReferenceDays &&
    recentStats.validDays > 0;
  const difference = sufficient
    ? recentStats.median - referenceStats.median
    : null;
  return {
    status: sufficient ? "provisional" : "insufficient_data",
    metric,
    unit,
    reference: referenceStats,
    recent: recentStats,
    difference,
    percentageDifference:
      sufficient && referenceStats.median !== 0
        ? (difference / referenceStats.median) * 100
        : null,
    minimumReferenceDays,
  };
}

// UI helper for the synthetic demo's already-separated daily values.
export function summarizeValues(
  referenceValues,
  recentValues,
  minimumReferenceDays = 14,
) {
  const reference = referenceValues.filter(Number.isFinite);
  const recent = recentValues.filter(Number.isFinite);
  if (reference.length < minimumReferenceDays || recent.length === 0)
    return { status: "insufficient", availableDays: reference.length };
  const referenceMedian = median(reference);
  const recentMedian = median(recent);
  return {
    status: "provisional",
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
