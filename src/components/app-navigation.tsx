"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Brand } from "./site-header";

const links = [
  ["Overview", "/app"],
  ["Data", "/app/data"],
  ["Import", "/app/import"],
  ["Check-in", "/app/check-in"],
  ["Insights", "/app/insights"],
  ["Trends", "/app/trends"],
  ["Settings", "/app/settings"],
  ["Privacy", "/app/privacy"],
  ["Account", "/app/account"],
];

export function AppNavigation({ displayName }: { displayName: string }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  async function signOut() {
    const response = await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    });
    if (!response.ok) {
      setError("Sign out could not be confirmed. Try again.");
      return;
    }
    router.replace("/sign-in");
    router.refresh();
  }
  return (
    <header className="site-header">
      <Brand href="/" />
      <button
        className="menu-toggle"
        aria-expanded={open}
        aria-controls="app-nav"
        onClick={() => setOpen(!open)}
      >
        Navigation
      </button>
      <nav
        id="app-nav"
        className={`primary-nav${open ? " open" : ""}`}
        aria-label="Application preview navigation"
      >
        {links.map(([label, href]) => (
          <Link href={href} key={href} onClick={() => setOpen(false)}>
            {label}
          </Link>
        ))}
      </nav>
      <span className="text-link app-profile">{displayName}</span>
      <button
        type="button"
        className="text-link app-signout"
        onClick={() => void signOut()}
      >
        Sign out
      </button>
      {error && (
        <span className="auth-inline-error" role="alert">
          {error}
        </span>
      )}
    </header>
  );
}
