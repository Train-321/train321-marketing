import type { Metadata } from "next";
import Link from "next/link";
import { getSiteSettings } from "@/lib/sanity";
import FinishAccount from "./FinishAccount";
import "../rbs.css";

// California RBS ad page — "Finish your account". New customers who paid with
// just a name, email and card land here from the emailed link: opening it
// verifies their email, then they choose a password and add their address
// and go straight to their course. The paid order is already on their email.
export const metadata: Metadata = {
  title: "Finish setting up your account",
  robots: { index: false, follow: false }
};

export default async function FinishPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const t = Array.isArray(sp.t) ? sp.t[0] : sp.t;
  const settings = await getSiteSettings().catch(() => null);
  const supportEmail = settings?.supportEmail || "info@train321.com";

  return (
    <div className="t321-rbs">
      {/* Like the landing page: no site header/footer to wander off into. */}
      <style>{`.t321-mkt-header,.t321-mkt-footer{display:none !important;}`}</style>
      <header className="rbs-top">
        <div className="rbs-wrap rbs-top__inner">
          <Link href="/" className="rbs-top__logo" aria-label="Train 321 home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/logos/train321_logo.png" alt="Train 321" />
          </Link>
          <a href={`mailto:${supportEmail}`} className="rbs-top__phone">
            <span className="rbs-top__phone-label">Questions?</span>
            <i className="fas fa-envelope" aria-hidden="true" /> {supportEmail}
          </a>
        </div>
      </header>
      <main className="rbs-finish">
        <div className="rbs-wrap">
          <FinishAccount token={t || ""} />
        </div>
      </main>
    </div>
  );
}
