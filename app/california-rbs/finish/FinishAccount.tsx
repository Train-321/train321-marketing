"use client";

// "Finish your account" for new California RBS customers (quick checkout).
// 1. Opening the emailed link verifies the email (the page checks the link).
// 2. They choose a password and add their address.
// 3. They're signed straight into their course.
// An old/used link offers a fresh one by email; a finished account just signs in.

import { useEffect, useState } from "react";

type Status =
  | { kind: "loading" }
  | { kind: "ready"; email: string; firstName: string; courses: string[] }
  | { kind: "done"; email: string }
  | { kind: "bad"; expired: boolean; email: string; message: string };

const APP_LOGIN = `${(process.env.NEXT_PUBLIC_APP_BASE || "https://lms.train321.com").replace(/\/+$/, "")}/#/login`;

export default function FinishAccount({ token }: { token: string }) {
  const [status, setStatus] = useState<Status>({ kind: "loading" });

  // Address + password.
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("CA");
  const [zip, setZip] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Resend a link.
  const [resendEmail, setResendEmail] = useState("");
  const [resent, setResent] = useState<"idle" | "sending" | "sent">("idle");

  useEffect(() => {
    if (!token) {
      setStatus({ kind: "bad", expired: false, email: "", message: "This link is missing its code. Request a new one below." });
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/ads/ca-rbs/setup/status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token })
        });
        const d = (await res.json().catch(() => null)) as Record<string, unknown> | null;
        if (cancelled) return;
        if (res.ok && d?.success && d.completed) {
          setStatus({ kind: "done", email: String(d.email || "") });
        } else if (res.ok && d?.success) {
          const a = (d.address || {}) as Record<string, string>;
          setAddress(a.address || "");
          setCity(a.city || "");
          setState(a.state || "CA");
          setZip(a.zip || "");
          setStatus({
            kind: "ready",
            email: String(d.email || ""),
            firstName: String(d.first_name || ""),
            courses: Array.isArray(d.courses) ? (d.courses as string[]) : []
          });
        } else {
          const email = typeof d?.email === "string" ? d.email : "";
          setResendEmail(email);
          setStatus({
            kind: "bad",
            expired: Boolean(d?.expired),
            email,
            message: (typeof d?.message === "string" && d.message) || "This link is not valid. Request a new one below."
          });
        }
      } catch {
        if (!cancelled) setStatus({ kind: "bad", expired: false, email: "", message: "We couldn't check your link. Please refresh to try again." });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token]);

  const missing =
    password.length < 8
      ? "Choose a password with at least 8 characters."
      : password.length > 20
        ? "Use 20 characters or fewer for your password."
        : !address.trim() || !city.trim() || !state.trim() || !zip.trim()
          ? "Add your street address, city and ZIP."
          : null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || missing) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/ads/ca-rbs/setup/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password, address, city, state, zip })
      });
      const d = (await res.json().catch(() => null)) as Record<string, unknown> | null;
      if (res.ok && d?.success && typeof d.url === "string") {
        window.location.href = d.url; // signed straight into their course
        return;
      }
      if (d?.completed && status.kind === "ready") {
        setStatus({ kind: "done", email: status.email });
      } else {
        setError((typeof d?.message === "string" && d.message) || "We couldn't finish setting up your account. Please try again.");
      }
    } catch {
      setError("We couldn't reach the server. Please try again.");
    }
    setBusy(false);
  };

  const resend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resendEmail.trim()) return;
    setResent("sending");
    try {
      await fetch("/api/ads/ca-rbs/setup/resend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: resendEmail.trim() })
      });
    } catch {
      /* same message either way */
    }
    setResent("sent");
  };

  if (status.kind === "loading") {
    return (
      <div className="rbs-card rbs-done" role="status">
        <span className="rbs-spin rbs-spin--dark" aria-hidden="true" />
        <p>Checking your link…</p>
      </div>
    );
  }

  if (status.kind === "done") {
    return (
      <div className="rbs-card rbs-done" role="status">
        <span className="rbs-done__ic" aria-hidden="true">
          <i className="fas fa-check" />
        </span>
        <h2>Your account is ready</h2>
        <p>
          Sign in with <strong>{status.email}</strong> and the password you chose to start your course.
        </p>
        <a className="rbs-btn rbs-btn--pay" href={APP_LOGIN}>
          Sign in <i className="fas fa-arrow-right" aria-hidden="true" />
        </a>
      </div>
    );
  }

  if (status.kind === "bad") {
    return (
      <div className="rbs-card rbs-finish__card">
        <h2 className="rbs-finish__h">{status.expired ? "This link has expired" : "This link doesn’t work"}</h2>
        <p className="rbs-finish__sub">{status.message}</p>
        {resent === "sent" ? (
          <p className="rbs-note rbs-note--ok">
            <i className="fas fa-check" aria-hidden="true" /> If that email has an account to finish, a new link is on its way.
          </p>
        ) : (
          <form className="rbs-finish__form" onSubmit={resend} noValidate>
            <label className="rbs-field">
              <span>Email you paid with</span>
              <input type="email" autoComplete="email" value={resendEmail} onChange={(e) => setResendEmail(e.target.value)} required />
            </label>
            <button type="submit" className="rbs-btn rbs-btn--pay" disabled={resent === "sending" || !resendEmail.trim()}>
              {resent === "sending" ? <span className="rbs-spin" aria-hidden="true" /> : null}
              Email me a new link
            </button>
          </form>
        )}
      </div>
    );
  }

  return (
    <form className="rbs-card rbs-finish__card" onSubmit={submit} noValidate aria-busy={busy}>
      <p className="rbs-finish__verified">
        <i className="fas fa-circle-check" aria-hidden="true" /> Email verified · {status.email}
      </p>
      <h2 className="rbs-finish__h">
        {status.firstName ? `Welcome, ${status.firstName}!` : "Welcome!"} Finish your account
      </h2>
      <p className="rbs-finish__sub">
        Your payment is complete
        {status.courses.length ? (
          <>
            {" "}
            and <strong>{status.courses.join(", ")}</strong> is waiting for you
          </>
        ) : null}
        . Choose a password and add your address — then you&rsquo;ll go straight to your course.
      </p>

      <h3 className="rbs-split__h">Password</h3>
      <label className="rbs-field">
        <span>Create a password</span>
        <span className="rbs-field__wrap">
          <input
            type={showPw ? "text" : "password"}
            autoComplete="new-password"
            value={password}
            maxLength={20}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="8–20 characters"
            required
          />
          <button type="button" className="rbs-textbtn" onClick={() => setShowPw((v) => !v)} aria-pressed={showPw}>
            {showPw ? "Hide" : "Show"}
          </button>
        </span>
      </label>

      <h3 className="rbs-split__h">Address</h3>
      <label className="rbs-field">
        <span>Street address</span>
        <input autoComplete="address-line1" value={address} onChange={(e) => setAddress(e.target.value)} required />
      </label>
      <div className="rbs-row rbs-row--bill">
        <label className="rbs-field">
          <span>City</span>
          <input autoComplete="address-level2" value={city} onChange={(e) => setCity(e.target.value)} required />
        </label>
        <label className="rbs-field">
          <span>ZIP</span>
          <input autoComplete="postal-code" inputMode="numeric" value={zip} maxLength={10} onChange={(e) => setZip(e.target.value)} required />
        </label>
        <label className="rbs-field">
          <span>State</span>
          <input
            autoComplete="address-level1"
            value={state}
            maxLength={2}
            onChange={(e) => setState(e.target.value.toUpperCase())}
            required
          />
        </label>
      </div>

      {error && (
        <p className="rbs-err" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="rbs-btn rbs-btn--pay" disabled={busy || missing !== null}>
        {busy ? <span className="rbs-spin" aria-hidden="true" /> : null}
        Finish &amp; start my course <i className="fas fa-arrow-right" aria-hidden="true" />
      </button>
      <p className="rbs-pay-note">{missing && !busy ? missing : "You’ll sign in with your email and this password."}</p>
    </form>
  );
}
