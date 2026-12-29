import Link from "next/link";
import type { ComponentProps } from "react";
import { accountAccessEnabled } from "@/server/auth/availability";
import { AuthForm } from "./auth-form";

export function AccountForm(props: ComponentProps<typeof AuthForm>) {
  if (accountAccessEnabled) return <AuthForm {...props} />;
  return (
    <section className="auth-form">
      <p className="eyebrow">Public showcase</p>
      <h1>Accounts are unavailable</h1>
      <p>
        Account access will open when production email and rate limiting are
        configured. Explore the synthetic demo in the meantime.
      </p>
      <Link className="button" href="/demo">
        Explore the demo
      </Link>
    </section>
  );
}
