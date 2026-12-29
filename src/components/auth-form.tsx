"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

type AuthKind =
  "sign-up" | "sign-in" | "forgot-password" | "reset-password" | "verify-email";

const config: Record<
  AuthKind,
  { title: string; button: string; endpoint: string }
> = {
  "sign-up": {
    title: "Create your account",
    button: "Create account",
    endpoint: "/api/auth/register",
  },
  "sign-in": {
    title: "Welcome back",
    button: "Sign in",
    endpoint: "/api/auth/login",
  },
  "forgot-password": {
    title: "Reset your password",
    button: "Send reset instructions",
    endpoint: "/api/auth/password/forgot",
  },
  "reset-password": {
    title: "Choose a new password",
    button: "Set new password",
    endpoint: "/api/auth/password/reset",
  },
  "verify-email": {
    title: "Verify your email",
    button: "Verify email",
    endpoint: "/api/auth/verify",
  },
};

export function AuthForm({
  kind,
  token = "",
}: {
  kind: AuthKind;
  token?: string;
}) {
  const [message, setMessage] = useState("");
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState("");
  const [canResend, setCanResend] = useState(false);
  const router = useRouter();
  const current = config[kind];

  async function send(endpoint: string, body: Record<string, string>) {
    const response = await fetch(endpoint, {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const result = (await response.json()) as {
      message?: string;
      error?: string;
      developmentLink?: string;
      code?: string;
    };
    if (result.developmentLink) setLink(result.developmentLink);
    setMessage(result.error ?? result.message ?? "Request completed.");
    if (result.code === "email_unverified") setCanResend(true);
    return { response, result };
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setLink("");
    try {
      const data = new FormData(event.currentTarget);
      const body: Record<string, string> = {};
      for (const key of ["displayName", "email", "password"]) {
        const value = data.get(key);
        if (typeof value === "string") body[key] = value;
      }
      if (kind === "reset-password") body.token = token;
      if (kind === "verify-email") body.token = token;
      const { response } = await send(current.endpoint, body);
      if (response.ok && kind === "sign-in") {
        router.replace("/app");
        router.refresh();
      }
    } catch {
      setMessage("The request could not be completed. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function resendVerification() {
    setBusy(true);
    try {
      await send("/api/auth/verification/resend", { email });
    } catch {
      setMessage("The request could not be completed. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={(event) => void submit(event)}>
      <p className="eyebrow">mineMind account</p>
      <h1>{current.title}</h1>
      {kind === "sign-up" && (
        <label>
          Display name
          <input
            name="displayName"
            autoComplete="name"
            maxLength={80}
            required
          />
        </label>
      )}
      {(kind === "sign-up" ||
        kind === "sign-in" ||
        kind === "forgot-password") && (
        <label>
          Email
          <input
            name="email"
            type="email"
            autoComplete="email"
            maxLength={320}
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>
      )}
      {(kind === "sign-up" ||
        kind === "sign-in" ||
        kind === "reset-password") && (
        <label>
          {kind === "reset-password" ? "New password" : "Password"}
          <input
            name="password"
            type="password"
            autoComplete={
              kind === "sign-in" ? "current-password" : "new-password"
            }
            minLength={kind === "sign-in" ? 1 : 12}
            maxLength={128}
            required
          />
        </label>
      )}
      {(kind === "verify-email" || kind === "reset-password") && (
        <p className="form-note">
          The link is single-use and expires. If it has expired, request a new
          one.
        </p>
      )}
      <button className="button" type="submit" disabled={busy}>
        {busy ? "Please wait…" : current.button}
      </button>
      {message && (
        <p className="auth-message" role="status">
          {message}
        </p>
      )}
      {link && (
        <p className="auth-message">
          Development-only link: <a href={link}>{link}</a>
        </p>
      )}
      {canResend && (
        <button
          className="text-link"
          type="button"
          disabled={busy}
          onClick={() => void resendVerification()}
        >
          Request another verification link
        </button>
      )}
      {kind === "sign-in" && (
        <Link className="inline-link" href="/forgot-password">
          Forgot password?
        </Link>
      )}
      {kind === "sign-in" && (
        <p className="form-note">
          New here? <Link href="/sign-up">Create an account</Link>
        </p>
      )}
      {kind === "sign-up" && (
        <p className="form-note">
          Already registered? <Link href="/sign-in">Sign in</Link>
        </p>
      )}
      {(kind === "forgot-password" ||
        kind === "reset-password" ||
        kind === "verify-email") && (
        <p className="form-note">
          <Link href="/sign-in">Return to sign in</Link>
        </p>
      )}
      <p className="form-note">
        This development service is not for real health data. Use a unique
        password that you do not use elsewhere.
      </p>
    </form>
  );
}
