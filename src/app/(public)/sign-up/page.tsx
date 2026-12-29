import { AccountForm } from "@/components/account-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function SignUpPage() {
  return (
    <>
      <SiteHeader />
      <main className="section-wrap auth-page">
        <AccountForm kind="sign-up" />
      </main>
      <SiteFooter />
    </>
  );
}
