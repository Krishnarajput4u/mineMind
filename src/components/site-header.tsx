"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export function Brand({ href = "/" }: { href?: string }) {
  return (
    <Link className="brand" href={href}>
      <span className="brand-mark" aria-hidden="true">
        m
      </span>{" "}
      mineMind
    </Link>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 12);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  const links = [
    ["Product", "/product"],
    ["How it works", "/how-it-works"],
    ["Privacy", "/privacy"],
    ["About", "/about"],
  ];
  return (
    <header className={`site-header${scrolled ? " is-scrolled" : ""}`}>
      <Brand />
      <button
        className="menu-toggle"
        aria-expanded={open}
        aria-controls="primary-nav"
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        onClick={() => setOpen(!open)}
      >
        <span aria-hidden="true">{open ? "×" : "☰"}</span>
      </button>
      <nav
        id="primary-nav"
        className={`primary-nav${open ? " open" : ""}`}
        aria-label="Main navigation"
      >
        {links.map(([label, href]) => (
          <Link key={href} href={href} onClick={() => setOpen(false)}>
            {label}
          </Link>
        ))}
      </nav>
      <div className="header-actions">
        <Link className="text-link" href="/sign-in">
          Sign in
        </Link>
        <Link className="button button-small" href="/sign-up">
          Get started <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </header>
  );
}
