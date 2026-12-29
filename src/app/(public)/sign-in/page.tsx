import { AccountForm } from "@/components/account-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function SignInPage() {
  return (
    <>
      <SiteHeader />
      <main className="section-wrap auth-page">
        <AccountForm kind="sign-in" />
      </main>
      <SiteFooter />
    </>
  );
}
