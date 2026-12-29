import {
  ContextCheckinDemo,
  PatternExplorer,
} from "@/components/landing-interactions";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function DemoPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="section-wrap features-v2">
        <div className="section-heading features-heading">
          <div>
            <p className="eyebrow">Public showcase</p>
            <h1>Explore the synthetic demo</h1>
          </div>
          <p>
            Demonstration data — not a real person’s health information. Choices
            stay on this page and are never saved.
          </p>
        </div>
        <div className="bento-grid showcase-demo-grid">
          <section className="bento-card baseline-card">
            <div>
              <p className="eyebrow">Personal patterns</p>
              <h2>Explore a reference</h2>
            </div>
            <PatternExplorer />
          </section>
          <section className="bento-card explore-card">
            <p className="eyebrow">Everyday context</p>
            <h2>Try a check-in</h2>
            <ContextCheckinDemo />
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
