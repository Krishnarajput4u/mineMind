"use client";

import { useState } from "react";
import {
  inspectImportText,
  metrics,
  validateImport,
  type ImportFile,
  type Metric,
} from "@/domain/importer";
import { summarizeValues } from "@/domain/baseline";

type View = "overview" | "trends" | "checkin" | "import";
const sample = {
  hrv: [
    48, 50, 53, 49, 51, 55, 52, 54, 50, 52, 56, 52, 51, 55, 53, 57, 52, 54, 51,
    55, 58, 54, 52, 56, 53, 57, 55, 52, 54, 56, 53, 55, 52, 56, 54, 55, 51,
  ],
  rhr: [
    60, 58, 59, 57, 61, 58, 59, 57, 58, 56, 59, 58, 57, 60, 58, 57, 59, 56, 58,
    57, 58, 56, 57, 59, 58, 57, 56, 58, 59, 57, 58, 56, 57, 58, 57, 58, 58,
  ],
  sleep: [
    7.1, 7.4, 7.8, 6.9, 7.3, 7.6, 7.5, 7.2, 7.7, 7.3, 7.9, 7.5, 7.1, 7.4, 7.8,
    7.2, 7.6, 7.4, 7.3, 7.7, 7.5, 7.2, 7.8, 7.6, 7.3, 7.4, 7.7, 7.5, 7.1, 7.6,
    7.4, 7.8, 7.5, 7.2, 7.6, 7.4, 7.4,
  ],
};

function MetricCard({
  label,
  value,
  unit,
  values,
  reference,
}: {
  label: string;
  value: string | number;
  unit: string;
  values: number[];
  reference: number;
}) {
  const points = values
    .map(
      (item, index) =>
        `${index ? "L" : "M"}${((index / (values.length - 1)) * 220).toFixed(1)} ${(40 - ((item - Math.min(...values)) / (Math.max(...values) - Math.min(...values) || 1)) * 34).toFixed(1)}`,
    )
    .join(" ");
  return (
    <article className="metric-card">
      <span>{label}</span>
      <div className="metric-main">
        <strong>{value}</strong>
        <small>{unit}</small>
      </div>
      <p>
        Personal reference {reference} {unit}
      </p>
      <svg viewBox="0 0 220 43" aria-hidden="true">
        <path d={points} />
      </svg>
    </article>
  );
}

function Overview() {
  const hrv = summarizeValues(sample.hrv.slice(0, 30), sample.hrv.slice(30));
  const rhr = summarizeValues(sample.rhr.slice(0, 30), sample.rhr.slice(30));
  const sleep = summarizeValues(
    sample.sleep.slice(0, 30),
    sample.sleep.slice(30),
  );
  return (
    <>
      <div className="demo-top">
        <div>
          <span className="demo-kicker">
            SYNTHETIC SAMPLE · 37 DAILY VALUES
          </span>
          <h1>A steady place to start.</h1>
        </div>
        <span className="demo-label">DEMO DATA</span>
      </div>
      <div className="dashboard-welcome">
        <div>
          <strong>A personal pattern takes time.</strong>
          <p>This view uses disclosed synthetic daily measurements.</p>
        </div>
        <span className="coverage-pill">30 reference days</span>
      </div>
      <div className="metric-grid">
        <MetricCard
          label="HEART RATE VARIABILITY"
          value={sample.hrv.at(-1)!}
          unit="ms"
          values={sample.hrv}
          reference={hrv.status === "provisional" ? hrv.referenceMedian : 0}
        />
        <MetricCard
          label="RESTING HEART RATE"
          value={sample.rhr.at(-1)!}
          unit="bpm"
          values={sample.rhr}
          reference={rhr.status === "provisional" ? rhr.referenceMedian : 0}
        />
        <MetricCard
          label="SLEEP DURATION"
          value={sample.sleep.at(-1)!.toFixed(1)}
          unit="hrs"
          values={sample.sleep}
          reference={sleep.status === "provisional" ? sleep.referenceMedian : 0}
        />
      </div>
      <div className="lower-card" style={{ marginTop: 12 }}>
        <h2>One thing to notice</h2>
        <p className="import-tip">
          Small day-to-day changes are visible in this synthetic sample. This is
          not a medical conclusion or a real person&apos;s health information.
        </p>
      </div>
    </>
  );
}

function Trends() {
  const values = sample.hrv;
  const points = values
    .map(
      (item, index) =>
        `${index ? "L" : "M"}${((index / (values.length - 1)) * 900).toFixed(1)} ${(150 - ((item - 48) / 10) * 130).toFixed(1)}`,
    )
    .join(" ");
  const baseline = summarizeValues(values.slice(0, 30), values.slice(30));
  return (
    <>
      <div className="demo-top">
        <div>
          <span className="demo-kicker">SYNTHETIC SAMPLE · HRV</span>
          <h1>Your history, in view.</h1>
        </div>
        <span className="demo-label">DEMO DATA</span>
      </div>
      <section className="trend-panel">
        <div className="panel-heading">
          <h2>Heart rate variability</h2>
          <span>ms · daily sample values</span>
        </div>
        <svg
          className="trend-svg"
          viewBox="0 0 900 160"
          preserveAspectRatio="none"
          role="img"
          aria-label="Synthetic HRV values over 37 days"
        >
          <rect className="range" x="0" y="34" width="900" height="92" rx="5" />
          <path d={points} />
        </svg>
        <div className="trend-x">
          <span>37 days ago</span>
          <span>30-day reference</span>
          <span>Today</span>
        </div>
        <p className="trend-note">
          Synthetic sample reference median:{" "}
          <strong>
            {baseline.status === "provisional"
              ? baseline.referenceMedian
              : "not available"}{" "}
            ms
          </strong>
          . The reference is personal to this sample and is not a medical range.
        </p>
      </section>
    </>
  );
}

function CheckIn() {
  const [message, setMessage] = useState("");
  return (
    <>
      <div className="demo-top">
        <div>
          <span className="demo-kicker">SELF-REPORTED · OPTIONAL</span>
          <h1>A little context, if useful.</h1>
        </div>
      </div>
      <form
        className="checkin-form"
        onSubmit={(event) => {
          event.preventDefault();
          setMessage("Preview only. Nothing was saved or sent.");
        }}
      >
        <div className="form-card">
          <label htmlFor="sleep-quality">
            How would you describe your sleep quality recently?
          </label>
          <select id="sleep-quality">
            <option>Skip this question</option>
            <option>Very restful</option>
            <option>Mostly restful</option>
            <option>Mixed</option>
            <option>Not very restful</option>
          </select>
        </div>
        <div className="form-card">
          <label htmlFor="activity">How active have you been recently?</label>
          <select id="activity">
            <option>Skip this question</option>
            <option>Less active</option>
            <option>About the same</option>
            <option>More active</option>
          </select>
        </div>
        <div className="form-card">
          <label htmlFor="stress">Perceived stress · optional</label>
          <input id="stress" type="range" min="1" max="5" defaultValue="3" />
        </div>
        <div className="form-card">
          <label htmlFor="context">Anything else about your routine?</label>
          <textarea id="context" maxLength={500} />
        </div>
        <div className="form-actions">
          <button className="button" type="submit">
            Review check-in
          </button>
          <span className="form-note">Not saved or sent</span>
        </div>
        {message && (
          <p className="preview-status" role="status">
            {message}
          </p>
        )}
      </form>
    </>
  );
}

function ImportPreview() {
  const [file, setFile] = useState<ImportFile | null>(null);
  const [dateColumn, setDateColumn] = useState("");
  const [selected, setSelected] = useState<Partial<Record<Metric, string>>>({});
  const [selectedUnits, setSelectedUnits] = useState<
    Partial<Record<Metric, string>>
  >({});
  const [result, setResult] = useState<ReturnType<
    typeof validateImport
  > | null>(null);
  const [error, setError] = useState("");
  async function onFileChange(input: HTMLInputElement) {
    const chosen = input.files?.[0];
    if (!chosen) return;
    if (chosen.size > 5 * 1024 * 1024) {
      setError("File is larger than the 5 MB preview limit.");
      return;
    }
    try {
      const inspected = inspectImportText(await chosen.text(), chosen.name);
      if (!inspected.records.length) throw new Error("No records were found.");
      setFile(inspected);
      setDateColumn("");
      setSelected({});
      setSelectedUnits({});
      setResult(null);
      setError("");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not read the file.",
      );
    }
  }
  function validate() {
    if (!file) return;
    const mapped = Object.entries(selected).flatMap(([metric, column]) =>
      column
        ? [
            {
              metric: metric as Metric,
              column,
              unit: selectedUnits[metric as Metric] ?? "",
            },
          ]
        : [],
    );
    try {
      setResult(validateImport(file, { dateColumn, metrics: mapped }));
      setError("");
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Could not validate the mapping.",
      );
    }
  }
  return (
    <>
      <div className="demo-top">
        <div>
          <span className="demo-kicker">LOCAL FILE PREVIEW</span>
          <h1>Map and check your file.</h1>
        </div>
        <span className="demo-label">NOT SAVED</span>
      </div>
      <div className="upload-zone">
        <span className="upload-icon">↥</span>
        <strong>Choose a CSV or JSON file</strong>
        <p>Read in this page only. Never uploaded or retained.</p>
        <input
          aria-label="Choose a CSV or JSON file"
          type="file"
          accept=".csv,.json,text/csv,application/json"
          onChange={(event) => void onFileChange(event.currentTarget)}
        />
      </div>
      {file && (
        <section className="mapping-form">
          <div className="mapping-row">
            <label htmlFor="import-date">Record date</label>
            <select
              id="import-date"
              value={dateColumn}
              onChange={(event) => setDateColumn(event.target.value)}
            >
              <option value="">Choose column</option>
              {file.headers.map((header) => (
                <option key={header} value={header}>
                  {header}
                </option>
              ))}
            </select>
            <span className="mapping-unit">ISO date/time</span>
          </div>
          {Object.entries(metrics).map(([metric, definition]) => (
            <div className="mapping-row" key={metric}>
              <label htmlFor={`map-${metric}`}>{definition.label}</label>
              <select
                id={`map-${metric}`}
                value={selected[metric as Metric] ?? ""}
                onChange={(event) =>
                  setSelected({ ...selected, [metric]: event.target.value })
                }
              >
                <option value="">Skip</option>
                {file.headers.map((header) => (
                  <option key={header} value={header}>
                    {header}
                  </option>
                ))}
              </select>
              <select
                aria-label={`Confirm unit for ${definition.label}`}
                value={selectedUnits[metric as Metric] ?? ""}
                onChange={(event) =>
                  setSelectedUnits({
                    ...selectedUnits,
                    [metric]: event.target.value,
                  })
                }
              >
                <option value="">Confirm unit</option>
                <option value={definition.unit}>{definition.unit}</option>
              </select>
            </div>
          ))}
          <button className="button" type="button" onClick={validate}>
            Validate preview
          </button>
        </section>
      )}
      {error && (
        <p className="preview-status" role="alert">
          {error}
        </p>
      )}
      {result && (
        <>
          <p className="preview-status" role="status">
            {result.importedRecords} normalized measurement(s) ·{" "}
            {result.rejectedRows} rejected row(s) · {result.duplicateRecords}{" "}
            exact duplicate(s) skipped · {result.missingMeasurements} missing
            value(s). Nothing was saved.
          </p>
          <div className="preview-wrap">
            <table className="preview-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Metric</th>
                  <th>Value</th>
                  <th>Unit</th>
                </tr>
              </thead>
              <tbody>
                {result.records.slice(0, 8).map((record, index) => (
                  <tr key={`${record.date}-${record.metric}-${index}`}>
                    <td>{record.date}</td>
                    <td>{metrics[record.metric].label}</td>
                    <td>{record.value}</td>
                    <td>{record.unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {result.rejected.slice(0, 5).map((item) => (
            <p className="import-tip" key={item.row}>
              Row {item.row}: {item.reason}
            </p>
          ))}
        </>
      )}
    </>
  );
}

const viewTitles: Record<View, string> = {
  overview: "Overview",
  trends: "Trends",
  checkin: "Check-in",
  import: "Import data",
};

export function DemoWorkspace({ initialView }: { initialView: View }) {
  const [view, setView] = useState(initialView);
  return (
    <section className="demo-shell" aria-label="Synthetic demo workspace">
      <aside className="demo-sidebar">
        <p className="sidebar-caption">DEMO WORKSPACE</p>
        {(Object.keys(viewTitles) as View[]).map((key) => (
          <button
            key={key}
            className={`side-link${view === key ? " active" : ""}`}
            aria-current={view === key ? "page" : undefined}
            onClick={() => setView(key)}
          >
            {viewTitles[key]}
          </button>
        ))}
        <p className="sidebar-bottom form-note">Synthetic sample only</p>
      </aside>
      <div className="demo-main">
        {view === "overview" ? (
          <Overview />
        ) : view === "trends" ? (
          <Trends />
        ) : view === "checkin" ? (
          <CheckIn />
        ) : (
          <ImportPreview />
        )}
      </div>
    </section>
  );
}
