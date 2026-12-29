import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

const pages: Record<string, { title: string; body: string }> = {
  product: {
    title: "Personal patterns, in perspective.",
    body: "mineMind is designed to bring measurements, your personal reference, and everyday context together. The dashboard in this preview uses synthetic values only.",
  },
  "how-it-works": {
    title: "A personal reference takes time.",
    body: "Bring measurements you choose to share, build a reference from enough historical days, add optional self-reported context, and explore what changed. A difference is an observation, not a diagnosis or proof of cause.",
  },
  privacy: {
    title: "Your data should stay in your control.",
    body: "This public showcase uses synthetic data. The local CSV and JSON preview stays in page memory. Account access is available only in the configured development environment. Export, deletion, and AI consent workflows are planned.",
  },
  safety: {
    title: "Wellness observations are not medical advice.",
    body: "mineMind provides personal wellness insights based on uploaded measurements and self-reported information. It is not a medical device and does not provide diagnoses, treatment, or medical advice. Its observations may be incomplete and should not replace professional healthcare.",
  },
  about: {
    title: "A more thoughtful way to explore your own patterns.",
    body: "mineMind is a product concept focused on making personal measurements easier to understand through historical context and user-controlled check-ins.",
  },
  contact: {
    title: "Contact",
    body: "Contact workflows are a development placeholder. No message is sent or stored from this page.",
  },
};

export function generateStaticParams() {
  return Object.keys(pages).map((slug) => ({ slug }));
}

export default async function PublicInfoPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = pages[slug];
  if (!page) notFound();
  return (
    <>
      <SiteHeader />
      <main
        id="main"
        className="section-wrap"
        style={{ minHeight: "60vh", paddingBlock: "100px" }}
      >
        <p className="eyebrow">mineMind · Product foundation</p>
        <h1>{page.title}</h1>
        <p className="hero-lede">{page.body}</p>
        <Link className="button" href="/">
          Back to home <span aria-hidden="true">↗</span>
        </Link>
      </main>
      <SiteFooter />
    </>
  );
}
