import Link from "next/link";
import { ContextCheckinDemo, PatternExplorer } from "./landing-interactions";
import { ScrollReveal } from "./scroll-reveal";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

function TrendLine({
  className = "",
  label,
}: {
  className?: string;
  label: string;
}) {
  return (
    <svg
      className={`trend-line ${className}`}
      viewBox="0 0 320 100"
      role="img"
      aria-label={label}
      preserveAspectRatio="none"
    >
      <path className="trend-gridline" d="M0 20H320M0 50H320M0 80H320" />
      <path
        className="trend-band"
        d="M0 38 C30 34 48 44 78 38 S125 42 160 36 205 44 242 35 282 41 320 34L320 57C280 60 265 52 242 59S194 54 160 62 112 54 78 61 34 52 0 62Z"
      />
      <path
        className="trend-reference"
        d="M0 50C30 45 48 55 78 49S125 53 160 49 205 56 242 47 282 53 320 45"
      />
      <path
        className="trend-value"
        d="M0 66C23 62 39 38 60 50S96 69 119 52 154 39 178 46 215 68 239 51 279 37 299 44 311 39 320 31"
      />
      <circle cx="320" cy="31" r="4" className="trend-point" />
    </svg>
  );
}

function MiniReferenceChart() {
  return (
    <div
      className="mini-reference"
      role="img"
      aria-label="Illustrative 30-day history gradually forming a personal reference"
    >
      <div className="mini-reference-meta">
        <span>YOUR HISTORY · 30 DAYS</span>
        <strong>Reference taking shape</strong>
      </div>
      <div className="mini-reference-bars" aria-hidden="true">
        {[
          38, 52, 45, 64, 49, 57, 42, 69, 54, 62, 48, 73, 58, 65, 51, 70, 59,
          78, 62, 74,
        ].map((height, index) => (
          <i key={index} style={{ height: `${height}%` }} />
        ))}
      </div>
      <div className="mini-reference-axis">
        <span>Day 1</span>
        <span>Day 30</span>
      </div>
    </div>
  );
}

export function PublicHome() {
  return (
    <>
      <ScrollReveal />
      <SiteHeader />
      <main id="main">
        <section className="hero-v2 section-wrap" id="home">
          <div className="hero-copy-v2" data-reveal>
            <p className="eyebrow">
              <span className="eyebrow-dot" /> A clearer view of your everyday
              patterns
            </p>
            <h1>
              Understand what your body is <em>telling you.</em>
            </h1>
            <p className="hero-lede">
              Your wearable collects the data. mineMind helps you understand the
              patterns behind it by connecting your personal baseline with the
              context of your everyday life.
            </p>
            <div className="hero-actions">
              <Link className="button" href="/demo">
                Explore the demo <span aria-hidden="true">↗</span>
              </Link>
              <Link className="button button-quiet" href="#how">
                See how it works <span aria-hidden="true">↓</span>
              </Link>
            </div>
            <div className="hero-trust">
              <span className="hero-trust-mark" aria-hidden="true">
                ✳
              </span>
              <span>
                <strong>Personal patterns, thoughtfully explained.</strong>
                <small>
                  Demonstration data · not a real person&apos;s health
                  information
                </small>
              </span>
            </div>
          </div>
          <div
            className="hero-stage"
            data-reveal
            role="img"
            aria-label="Synthetic mineMind product example showing HRV 52 milliseconds with a personal reference of 50 milliseconds, resting heart rate 58 beats per minute, and 7.4 hours of sleep"
          >
            <div className="hero-glow" />
            <div className="hero-orbit hero-orbit-a" />
            <div className="hero-orbit hero-orbit-b" />
            <div className="hero-float-card float-reference">
              <span className="float-icon">⌁</span>
              <span>
                <small>Personal reference</small>
                <strong>
                  50 <i>ms</i>
                </strong>
              </span>
              <span className="float-spark">↗</span>
            </div>
            <div className="hero-float-card float-sleep">
              <span className="float-moon">◒</span>
              <span>
                <small>Sleep</small>
                <strong>7h 24m</strong>
              </span>
            </div>
            <div className="hero-float-card float-change">
              <span>
                <small>Recent pattern</small>
                <strong>+4%</strong>
              </span>
              <span className="change-label">HRV</span>
            </div>
            <div className="phone-v2">
              <div className="phone-island" />
              <div className="phone-status">
                <span>9:41</span>
                <span aria-hidden="true">●●● ◖</span>
              </div>
              <div className="phone-appbar">
                <span className="mini-mark">m</span>
                <span>Good morning</span>
                <span className="phone-more">•••</span>
              </div>
              <p className="phone-title">
                Your patterns,
                <br />
                <strong>in perspective.</strong>
              </p>
              <div className="phone-metric-v2">
                <div className="phone-metric-top">
                  <span>
                    HRV <i>DEMO</i>
                  </span>
                  <span className="phone-trend">↗ 4%</span>
                </div>
                <strong>
                  52 <small>ms</small>
                </strong>
                <svg
                  viewBox="0 0 240 48"
                  role="img"
                  aria-label="Synthetic HRV trend, gradually rising around a personal reference"
                >
                  <path d="M2 36 C22 31 29 42 49 29S79 37 96 22 120 31 139 18 164 28 183 13 210 22 238 7" />
                </svg>
                <div className="phone-reference">
                  <span>Personal reference</span>
                  <b>50 ms</b>
                </div>
              </div>
              <div className="phone-duo">
                <div>
                  <small>Resting heart rate</small>
                  <b>
                    58 <i>bpm</i>
                  </b>
                </div>
                <div>
                  <small>Sleep duration</small>
                  <b>
                    7.4 <i>hrs</i>
                  </b>
                </div>
              </div>
              <div className="phone-context">
                <span>✳</span>
                <div>
                  <b>A little more context</b>
                  <small>Measurements alongside everyday life.</small>
                </div>
              </div>
              <div className="phone-tabs">
                <span className="is-current">
                  ⌂<small>Today</small>
                </span>
                <span>
                  ⌁<small>Trends</small>
                </span>
                <span>
                  ◷<small>Check-in</small>
                </span>
              </div>
            </div>
            <div className="watch-v2">
              <div className="watch-strap" />
              <div className="watch-face-v2">
                <span>♥</span>
                <strong>58</strong>
                <small>bpm</small>
                <svg viewBox="0 0 80 20" aria-hidden="true">
                  <path d="M0 11h13l5-7 7 13 7-11 6 8h12l6-6 7 8h17" />
                </svg>
              </div>
            </div>
            <div className="hero-visual-caption">
              <span /> A synthetic product example
            </div>
          </div>
        </section>

        <section
          className="principle-ribbon"
          aria-label="How mineMind looks at personal measurements"
        >
          <p>What changed?</p>
          <span className="ribbon-separator" aria-hidden="true">
            ✳
          </span>
          <p>What was happening?</p>
          <span className="ribbon-separator" aria-hidden="true">
            ✳
          </span>
          <p>What is worth watching?</p>
        </section>

        <section className="story-v2 section-wrap" id="product">
          <div className="story-copy-v2" data-reveal>
            <p className="eyebrow">The missing piece</p>
            <h2>
              Your data tells a story.
              <br />
              <em>But it needs context.</em>
            </h2>
            <p>
              One reading rarely says much on its own. See how recent
              measurements compare with your own history, then bring in the
              everyday details you choose to share.
            </p>
            <p className="story-guardrail">
              A pattern is an observation — not a diagnosis.
            </p>
          </div>
          <div className="context-visual" data-reveal>
            <div className="context-visual-top">
              <div>
                <span className="eyebrow">SAMPLE SLEEP PATTERN</span>
                <h3>Recent and personal reference</h3>
              </div>
              <span className="synthetic-tag">Illustrative</span>
            </div>
            <div className="context-chart-area">
              <div className="context-y-labels">
                <span>8.5 h</span>
                <span>7.5 h</span>
                <span>6.5 h</span>
              </div>
              <div className="context-chart">
                <div className="context-band-label">
                  Personal reference range
                </div>
                <svg
                  viewBox="0 0 480 190"
                  role="img"
                  aria-label="Illustrative sleep chart. Personal reference is 7.5 hours, recent measurements trend below it, with a late nights context marker."
                >
                  <path
                    className="context-grid"
                    d="M0 30H480M0 90H480M0 150H480"
                  />
                  <path
                    className="context-band"
                    d="M0 51C55 47 75 53 115 49S180 53 225 48 290 52 340 48 420 51 480 47V91C425 95 390 88 340 94S270 89 225 95 160 87 115 94 54 88 0 96Z"
                  />
                  <path
                    className="context-reference"
                    d="M0 72C55 69 75 74 115 71S180 75 225 70 290 74 340 70 420 73 480 68"
                  />
                  <path
                    className="context-recent"
                    d="M0 79C42 77 69 82 104 78S154 88 189 83 239 97 272 93 315 112 349 107 390 123 421 119 454 132 480 127"
                  />
                  <path className="context-event-stem" d="M349 15V167" />
                  <circle
                    className="context-event-dot"
                    cx="349"
                    cy="107"
                    r="5"
                  />
                </svg>
                <div className="context-x-labels">
                  <span>May 01</span>
                  <span>May 08</span>
                  <span>May 15</span>
                  <span>May 22</span>
                  <span>May 30</span>
                </div>
                <div className="context-event">
                  <i /> Late nights reported
                </div>
              </div>
            </div>
            <div className="context-summary">
              <div>
                <small>Recent sleep</small>
                <strong>
                  6.8 <i>h</i>
                </strong>
              </div>
              <div>
                <small>Personal reference</small>
                <strong>
                  7.5 <i>h</i>
                </strong>
              </div>
              <div>
                <small>Difference</small>
                <strong className="difference-value">
                  −0.7 <i>h</i>
                </strong>
              </div>
            </div>
            <div className="context-explanation">
              <span className="context-spark">✳</span>
              <p>
                Your recent sleep duration is lower than your recorded reference
                period. You also reported several late nights.
              </p>
              <strong>Context, not causation.</strong>
            </div>
            <p className="visual-disclosure">
              Demonstration data — not a real person&apos;s health information.
            </p>
          </div>
        </section>

        <section className="journey-v2" id="how">
          <div className="section-wrap">
            <div className="section-heading journey-heading" data-reveal>
              <div>
                <p className="eyebrow">A calmer way to explore</p>
                <h2>
                  From readings to <em>understanding.</em>
                </h2>
              </div>
              <p>
                Start with what you have. Add context when it feels useful. Let
                your own history lead.
              </p>
            </div>
            <div className="journey-track">
              <article className="journey-step" data-reveal>
                <div className="journey-step-head">
                  <span>01</span>
                  <i>↗</i>
                </div>
                <h3>Bring your data</h3>
                <p>Begin with an export from a device you already use.</p>
                <div className="upload-mini">
                  <span className="upload-mini-icon">↥</span>
                  <div>
                    <b>health-data.csv</b>
                    <small>CSV · 30 days detected</small>
                  </div>
                  <span className="upload-check">✓</span>
                </div>
              </article>
              <article className="journey-step" data-reveal>
                <div className="journey-step-head">
                  <span>02</span>
                  <i>⌁</i>
                </div>
                <h3>Build your reference</h3>
                <p>
                  Your recorded history creates a useful point of comparison.
                </p>
                <MiniReferenceChart />
              </article>
              <article className="journey-step" data-reveal>
                <div className="journey-step-head">
                  <span>03</span>
                  <i>◷</i>
                </div>
                <h3>Add everyday context</h3>
                <p>Note routine changes that may be relevant to you.</p>
                <div className="journey-context">
                  <span>Late nights</span>
                  <span>High workload</span>
                  <span>Travel</span>
                  <span>More exercise</span>
                </div>
              </article>
              <article className="journey-step" data-reveal>
                <div className="journey-step-head">
                  <span>04</span>
                  <i>✳</i>
                </div>
                <h3>Explore what changed</h3>
                <div className="journey-insight">
                  <small>EXAMPLE OBSERVATION</small>
                  <strong>Sleep duration changed</strong>
                  <div>
                    <span>
                      Reference <b>7.5 h</b>
                    </span>
                    <span>
                      Recent <b>6.8 h</b>
                    </span>
                  </div>
                  <p>Reported context · Late nights</p>
                </div>
                <p className="journey-caveat">
                  Possible context — not proof of causation.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section className="features-v2 section-wrap" id="features">
          <div className="section-heading features-heading" data-reveal>
            <div>
              <p className="eyebrow">Made for your own patterns</p>
              <h2>
                Useful perspective,
                <br />
                <em>without the noise.</em>
              </h2>
            </div>
            <p>
              Thoughtful tools to make your measurements easier to explore and
              understand.
            </p>
          </div>
          <div className="bento-grid">
            <article className="bento-card baseline-card" data-reveal>
              <div className="bento-copy">
                <p className="eyebrow">01 · Your own history</p>
                <h3>Personal baseline</h3>
                <p>
                  Your history, not a population score. Compare a recent period
                  with the reference your own data establishes.
                </p>
                <span className="bento-meta">
                  30 days reference <i /> 7 days recent
                </span>
              </div>
              <PatternExplorer />
            </article>
            <article className="bento-card checkin-card" data-reveal>
              <div>
                <p className="eyebrow">02 · Your routine</p>
                <h3>Contextual check-ins</h3>
                <p>Add a little everyday context, only when it feels useful.</p>
              </div>
              <ContextCheckinDemo />
            </article>
            <article className="bento-card explore-card" data-reveal>
              <div>
                <p className="eyebrow">03 · Over time</p>
                <h3>Pattern exploration</h3>
                <p>
                  Choose a measure and a time range to explore this synthetic
                  example.
                </p>
              </div>
              <PatternExplorer />
            </article>
            <article className="bento-card ai-card" data-reveal>
              <div>
                <p className="eyebrow">04 · Optional assistance</p>
                <h3>AI-assisted explanations</h3>
                <p>
                  Designed as an optional interpretation layer with explicit
                  consent before eligible information is shared.
                </p>
              </div>
              <div className="example-explanation">
                <span className="example-chip">
                  EXAMPLE EXPLANATION · NOT LIVE AI
                </span>
                <p>
                  “Your recent sleep duration is below your own reference. You
                  noted several late nights during this period.”
                </p>
                <small>AI explains. It doesn&apos;t invent measurements.</small>
              </div>
            </article>
          </div>
        </section>

        <section className="product-showcase" id="product-demo">
          <div className="section-wrap product-showcase-inner">
            <div className="showcase-intro" data-reveal>
              <p className="eyebrow">A closer look</p>
              <h2>
                A product view built around <em>your own history.</em>
              </h2>
              <p>
                Bring measurements and context into one calm place. Every value
                shown here is synthetic.
              </p>
              <span className="showcase-synthetic">
                ✳ &nbsp;Demonstration workspace
              </span>
            </div>
            <div className="dashboard-window" data-reveal>
              <div className="dashboard-window-top">
                <div className="dashboard-brand">
                  <span className="mini-mark">m</span> mineMind
                </div>
                <div className="dashboard-window-caption">
                  PERSONAL OVERVIEW · SAMPLE
                </div>
                <div className="dashboard-avatar" aria-hidden="true">
                  m
                </div>
              </div>
              <div className="dashboard-overview">
                <div>
                  <p className="dashboard-greeting">Good morning</p>
                  <h3>Your patterns, in perspective.</h3>
                </div>
                <span className="dashboard-date">DEMONSTRATION DATA</span>
              </div>
              <div className="dashboard-metrics">
                <div>
                  <small>HRV</small>
                  <strong>
                    52 <i>ms</i>
                  </strong>
                  <span>
                    Ref. 50 ms <b>↗ 4%</b>
                  </span>
                </div>
                <div>
                  <small>Resting heart rate</small>
                  <strong>
                    58 <i>bpm</i>
                  </strong>
                  <span>
                    Ref. 60 bpm <b>−2 bpm</b>
                  </span>
                </div>
                <div>
                  <small>Sleep duration</small>
                  <strong>
                    7.4 <i>hrs</i>
                  </strong>
                  <span>Ref. 7.5 hrs</span>
                </div>
                <div>
                  <small>Activity</small>
                  <strong>
                    42 <i>min</i>
                  </strong>
                  <span>Daily movement</span>
                </div>
              </div>
              <div className="dashboard-lower-v2">
                <div className="dashboard-chart-card">
                  <div className="dashboard-panel-head">
                    <div>
                      <small>PERSONAL PATTERN · HRV</small>
                      <strong>Recent measurements</strong>
                    </div>
                    <div className="dashboard-legend">
                      <span>
                        <i /> Recent
                      </span>
                      <span>
                        <i /> Reference
                      </span>
                    </div>
                  </div>
                  <div className="dashboard-chart-layout">
                    <div className="dashboard-chart-y">
                      <span>60</span>
                      <span>50</span>
                      <span>40</span>
                    </div>
                    <div className="dashboard-chart-plot">
                      <TrendLine label="Synthetic HRV measurements around a personal reference band across May" />
                      <div className="dashboard-chart-x">
                        <span>May 01</span>
                        <span>May 08</span>
                        <span>May 15</span>
                        <span>May 22</span>
                        <span>May 30</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="dashboard-note-card">
                  <div className="dashboard-panel-head">
                    <div>
                      <small>CONTEXT · EXAMPLE</small>
                      <strong>Worth noticing</strong>
                    </div>
                    <span className="dashboard-note-star">✳</span>
                  </div>
                  <p>Sleep duration was lower than your reference this week.</p>
                  <div className="dashboard-note-context">
                    <span>Reported context</span>
                    <b>Late nights</b>
                  </div>
                  <small className="dashboard-note-caveat">
                    A pattern to explore, not a cause or diagnosis.
                  </small>
                </div>
              </div>
              <div className="dashboard-coverage">
                <span>
                  <i /> Reference coverage <b>30 days</b>
                </span>
                <span>
                  Recent comparison <b>7 days</b>
                </span>
                <span className="coverage-good">
                  Enough sample for this example
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="privacy-v2 section-wrap" id="privacy">
          <div className="privacy-copy-v2" data-reveal>
            <p className="eyebrow">Privacy by intention</p>
            <h2>
              Your data.
              <br />
              <em>Your control.</em>
            </h2>
            <p>
              Personal wellness records deserve care. mineMind is being built
              around clear choices and private access.
            </p>
            <Link href="/privacy" className="inline-link">
              Read the privacy approach <span aria-hidden="true">↗</span>
            </Link>
          </div>
          <div className="privacy-principles-v2">
            <article data-reveal>
              <span className="privacy-principle-icon">⌑</span>
              <div>
                <p className="eyebrow">01 · Account access</p>
                <h3>Private account access</h3>
                <p>
                  Your account and application areas are protected through
                  server-side authentication.
                </p>
              </div>
              <span className="privacy-principle-mark">✓</span>
            </article>
            <article data-reveal>
              <span className="privacy-principle-icon">✳</span>
              <div>
                <p className="eyebrow">02 · Clear choices</p>
                <h3>Clear AI choices</h3>
                <p>
                  External AI processing is designed to require explicit
                  permission before eligible information is shared.
                </p>
              </div>
              <span className="privacy-principle-mark">○</span>
            </article>
            <article data-reveal>
              <span className="privacy-principle-icon">↗</span>
              <div>
                <p className="eyebrow">03 · User control</p>
                <h3>Planned data controls</h3>
                <p>
                  mineMind is being designed to support transparent access,
                  export, and deletion controls.
                </p>
              </div>
              <span className="privacy-principle-mark">○</span>
            </article>
          </div>
        </section>

        <section className="philosophy-strip">
          <div className="section-wrap philosophy-inner">
            <p className="eyebrow">The mineMind point of view</p>
            <div>
              <span>Personal patterns over population scores.</span>
              <span>Context without claiming causation.</span>
              <span>AI explains. It doesn&apos;t invent measurements.</span>
              <span>Your records remain yours.</span>
            </div>
          </div>
        </section>

        <section className="final-cta-v2">
          <div className="section-wrap final-cta-inner-v2">
            <div className="final-copy-v2" data-reveal>
              <p className="eyebrow">A little more perspective</p>
              <h2>
                Your measurements already tell a story.
                <br />
                <em>mineMind helps you read it.</em>
              </h2>
              <div className="hero-actions">
                <Link className="button button-light" href="/demo">
                  Explore the demo <span aria-hidden="true">↗</span>
                </Link>
                <Link className="button button-dark-quiet" href="/sign-up">
                  Create your account <span aria-hidden="true">→</span>
                </Link>
              </div>
              <p className="final-disclosure">
                Demonstration data only · Not medical advice
              </p>
            </div>
            <div className="cta-dashboard-fragment" aria-hidden="true">
              <div className="cta-fragment-head">
                <span className="mini-mark">m</span>
                <span>Personal overview</span>
                <span>•••</span>
              </div>
              <div className="cta-fragment-title">
                Your patterns,
                <br />
                <strong>in perspective.</strong>
              </div>
              <div className="cta-fragment-chart">
                <TrendLine label="Decorative synthetic trend" />
              </div>
              <div className="cta-fragment-foot">
                <span>
                  HRV <b>52 ms</b>
                </span>
                <span>
                  Reference <b>50 ms</b>
                </span>
                <i>↗ 4%</i>
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
