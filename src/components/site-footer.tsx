import Link from "next/link";
import { Brand } from "./site-header";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <Brand />
        <p>
          Your body has a baseline.
          <br />
          Understand when it changes.
        </p>
        <div className="footer-links">
          <Link href="/product">Product</Link>
          <Link href="/how-it-works">How it works</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/safety">Safety</Link>
          <Link href="/about">About</Link>
          <Link href="/contact">Contact</Link>
        </div>
        <div className="footer-account">
          <span>Account</span>
          <Link href="/sign-in">Sign in</Link>
          <Link href="/sign-up">Create account</Link>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© mineMind · Product concept</span>
        <p>
          mineMind provides personal wellness insights based on uploaded
          measurements and self-reported information. It is not a medical device
          and does not provide diagnoses, treatment, or medical advice. Its
          observations may be incomplete and should not replace professional
          healthcare.
        </p>
      </div>
    </footer>
  );
}
