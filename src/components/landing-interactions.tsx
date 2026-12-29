"use client";

import { useState } from "react";

const patterns = {
  HRV: {
    unit: "ms",
    reference: "50",
    recent: "52",
    paths: {
      "7D": "M3 70 C30 68 36 44 62 53 S97 62 120 38 155 49 178 24 216 34 239 19 278 31 317 13",
      "30D":
        "M3 76 C26 63 36 72 59 49 S94 69 117 43 152 52 176 34 212 51 238 24 278 43 317 16",
      "90D":
        "M3 68 C25 72 35 52 59 59 S93 44 117 56 152 37 176 46 213 29 239 42 278 24 317 18",
    },
  },
  Sleep: {
    unit: "h",
    reference: "7.5",
    recent: "6.8",
    paths: {
      "7D": "M3 28 C28 22 39 39 62 31 S96 26 119 45 154 38 178 50 214 41 240 59 278 52 317 63",
      "30D":
        "M3 24 C27 31 37 20 60 33 S97 27 120 40 155 32 179 47 214 38 240 56 279 48 317 60",
      "90D":
        "M3 36 C27 27 38 44 61 33 S97 49 119 37 154 44 179 32 214 46 240 31 279 43 317 27",
    },
  },
} as const;

type Metric = keyof typeof patterns;
type Range = keyof (typeof patterns)[Metric]["paths"];

export function PatternExplorer() {
  const [metric, setMetric] = useState<Metric>("HRV");
  const [range, setRange] = useState<Range>("30D");
  const selected = patterns[metric];

  return (
    <div className="pattern-demo">
      <div className="pattern-controls">
        <div
          className="segmented"
          role="group"
          aria-label="Choose a demonstration measurement"
        >
          {(Object.keys(patterns) as Metric[]).map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={metric === item}
              onClick={() => setMetric(item)}
            >
              {item === "HRV" ? "HRV" : "Sleep"}
            </button>
          ))}
        </div>
        <div
          className="segmented"
          role="group"
          aria-label="Choose demonstration time range"
        >
          {(["7D", "30D", "90D"] as const).map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={range === item}
              onClick={() => setRange(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      <div className="pattern-values" aria-live="polite">
        <span>
          <i className="legend-dot reference-dot" /> Personal reference{" "}
          <strong>
            {selected.reference} {selected.unit}
          </strong>
        </span>
        <span>
          <i className="legend-dot recent-dot" /> Recent period{" "}
          <strong>
            {selected.recent} {selected.unit}
          </strong>
        </span>
      </div>
      <figure className="pattern-chart">
        <svg
          viewBox="0 0 320 92"
          role="img"
          aria-label={`${metric} demonstration trend over ${range}; a sage reference band with a recent synthetic measurement line`}
          preserveAspectRatio="none"
        >
          <path
            className="chart-reference-band"
            d="M3 30 C35 29 50 38 80 31 S130 37 160 30 214 38 244 29 288 34 317 27 L317 54 C288 59 270 52 244 58 S190 50 160 57 105 50 80 56 33 48 3 57Z"
          />
          <path
            className="chart-reference-line"
            d="M3 43 C35 42 50 47 80 43 S130 48 160 43 214 48 244 43 288 46 317 41"
          />
          <path className="chart-measure-line" d={selected.paths[range]} />
          <circle
            cx="317"
            cy={
              metric === "HRV"
                ? range === "30D"
                  ? "16"
                  : "13"
                : range === "30D"
                  ? "60"
                  : "27"
            }
            r="4"
            className="chart-endpoint"
          />
        </svg>
        <figcaption>
          <span>{range === "7D" ? "May 24" : "May 01"}</span>
          <span>{range} · illustrative</span>
          <span>Today</span>
        </figcaption>
      </figure>
      <p className="pattern-footnote">
        Demonstration data only. A visual comparison is not a diagnosis.
      </p>
    </div>
  );
}

const contextChoices = ["Late nights", "Travel", "Workload", "More exercise"];

export function ContextCheckinDemo() {
  const [sleep, setSleep] = useState("Okay");
  const [context, setContext] = useState<string[]>(["Late nights"]);
  const [stress, setStress] = useState(3);

  function toggle(choice: string) {
    setContext((current) =>
      current.includes(choice)
        ? current.filter((item) => item !== choice)
        : [...current, choice],
    );
  }

  return (
    <div className="checkin-demo">
      <p className="checkin-question">How has your sleep felt recently?</p>
      <div className="choice-row" aria-label="Sleep check-in example">
        {["Good", "Okay", "Poor"].map((choice) => (
          <button
            key={choice}
            type="button"
            aria-pressed={sleep === choice}
            onClick={() => setSleep(choice)}
          >
            {choice}
          </button>
        ))}
      </div>
      <div className="stress-row">
        <span>Stress</span>
        <div role="group" aria-label="Demonstration stress rating">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              aria-label={`Stress ${value} of 5`}
              aria-pressed={stress === value}
              onClick={() => setStress(value)}
            >
              {value}
            </button>
          ))}
        </div>
      </div>
      <p className="checkin-caption">Routine changes</p>
      <div
        className="choice-row context-chips"
        aria-label="Demonstration routine context"
      >
        {contextChoices.map((choice) => (
          <button
            key={choice}
            type="button"
            aria-pressed={context.includes(choice)}
            onClick={() => toggle(choice)}
          >
            {choice}
          </button>
        ))}
      </div>
      <p className="pattern-footnote">
        Choices are temporary page state. Nothing is saved.
      </p>
    </div>
  );
}
