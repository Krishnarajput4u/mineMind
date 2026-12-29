import type { Metadata } from "next";
import { AccountForm } from "@/components/account-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token = "" } = await searchParams;
  return (
    <>
      <SiteHeader />
      <main className="section-wrap auth-page">
        <AccountForm kind="verify-email" token={token} />
      </main>
      <SiteFooter />
    </>
  );
}
