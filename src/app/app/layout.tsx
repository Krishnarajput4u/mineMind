import { AppNavigation } from "@/components/app-navigation";
import { requireUser } from "@/server/auth/sessions";

export default async function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await requireUser();
  return (
    <>
      <AppNavigation displayName={user.displayName ?? user.email} />
      <main
        id="main"
        className="section-wrap"
        style={{ paddingBlock: "36px", minHeight: "70vh" }}
      >
        <div role="status" className="development-notice">
          <strong>Development preview.</strong> This page is protected by a
          server-validated session. Health-data features are not implemented;
          values shown are synthetic.
        </div>
        {children}
      </main>
    </>
  );
}
