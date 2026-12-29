import { AccountForm } from "@/components/account-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token = "" } = await searchParams;
  return (
    <>
      <SiteHeader />
      <main className="section-wrap auth-page">
        <AccountForm kind="reset-password" token={token} />
      </main>
      <SiteFooter />
    </>
  );
}
