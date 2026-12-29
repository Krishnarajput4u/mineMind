import { notFound } from "next/navigation";
import { DemoWorkspace } from "@/components/demo-workspace";

const sections = [
  "data",
  "import",
  "check-in",
  "insights",
  "trends",
  "settings",
  "privacy",
  "account",
];
const titles: Record<string, string> = {
  data: "Your data",
  import: "Import preview",
  "check-in": "Contextual check-in",
  insights: "Insights",
  trends: "Trends",
  settings: "Settings",
  privacy: "Privacy centre",
  account: "Account",
};

export function generateStaticParams() {
  return sections.map((section) => ({ section }));
}

export default async function ApplicationSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  if (!sections.includes(section)) notFound();
  if (section === "import") return <DemoWorkspace initialView="import" />;
  if (section === "check-in") return <DemoWorkspace initialView="checkin" />;
  if (section === "trends") return <DemoWorkspace initialView="trends" />;
  return (
    <section className="feature-card" style={{ marginTop: 28 }}>
      <p className="eyebrow">Development placeholder</p>
      <h1>{titles[section]}</h1>
      <p>
        This route exists to establish the application structure. Its feature
        and any persistent data access are not implemented.
      </p>
    </section>
  );
}
