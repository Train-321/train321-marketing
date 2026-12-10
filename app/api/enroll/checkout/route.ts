import { NextResponse } from "next/server";
import { randomInt } from "node:crypto";
import {
  checkout,
  EnrollApiError,
  type BillingContact,
  type BuyerAudience,
  type CheckoutDetails,
  type EnrollCartLine,
  type InvoiceCadence,
  purchasePageOf
} from "@/lib/enroll";
import { login, TOKEN_COOKIE, USER_COOKIE } from "@/lib/auth";
import { withStageApi } from "@/app/enrollment/stageApi";

/**
 * A first password for a buyer who wasn't asked to choose one. Eight
 * characters, the length every Train 321 checkout uses, from letters and
 * digits that can't be mistaken for each other when read out of an email.
 */
const PASSWORD_ALPHABET = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789";
function makePassword(): string {
  let out = "";
  for (let i = 0; i < 8; i++) out += PASSWORD_ALPHABET[randomInt(PASSWORD_ALPHABET.length)];
  return out;
}

// Creates the account + takes the payment. The card was already tokenised in
// the browser by Stripe.js, so the only payment data crossing this route is an
// opaque token id — no PAN, no CVC, ever. Individual carts become a one-time
// charge; company carts with compliance courses become a Stripe subscription.
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      lines?: EnrollCartLine[];
      details?: CheckoutDetails;
      promoCode?: string;
      stripeTokenId?: string | null;
      cardholderName?: string;
      audience?: BuyerAudience;
      employees?: number;
      locations?: number;
      cadence?: InvoiceCadence;
      companyName?: string;
      billing?: BillingContact | null;
      /** From ?test=true on the page: ask the LMS for Stripe developer (test-key) mode. */
      test_mode?: boolean;
      /** A staging test link: run against the staging LMS instead of production. */
      stage?: boolean;
      /** Page the purchase started on (Purchase History label only). */
      purchasePage?: string;
    };

    const lines = Array.isArray(body.lines) ? body.lines : [];
    if (!lines.length) {
      return NextResponse.json(
        { message: "Your cart is empty — please add a course before checkout." },
        { status: 422 }
      );
    }
    if (!body.details) {
      return NextResponse.json({ message: "Your details are missing." }, { status: 422 });
    }
    if (body.audience === "company" && !body.companyName?.trim()) {
      return NextResponse.json({ message: "Please enter your company name." }, { status: 422 });
    }

    // The main checkout no longer asks an individual to choose a password
    // before paying. When none arrives, one is made here and the LMS welcome
    // email (which has always carried the sign-in details) delivers it.
    // Pages that still send a password, and every company checkout, are
    // untouched: the LMS goes on requiring one from them.
    const passwordEmailed =
      body.audience !== "company" && !String(body.details.password || "");
    const details: CheckoutDetails = passwordEmailed
      ? { ...body.details, password: makePassword() }
      : body.details;
    // Two independent flags from the /enrollment page's ?test=true:
    //   test_mode — charge with Stripe TEST keys (LMS developer mode);
    //   stage     — a staging test link: run the purchase on the staging LMS.
    // A test link made by production sends test_mode alone, so the account
    // and enrollment land on production and only the charge is a test one.
    // With neither, this is the production checkout exactly as before.
    const result = await withStageApi(body.stage === true, () =>
      checkout({
        lines,
        details,
        promoCode: body.promoCode,
        stripeTokenId: body.stripeTokenId ?? null,
        cardholderName: body.cardholderName,
        audience: body.audience,
        employees: body.employees,
        locations: body.locations,
        cadence: body.cadence,
        companyName: body.companyName,
        billing: body.billing ?? null,
        // The dev token is added here, server-side; it never reaches the browser.
        devMode: body.test_mode === true,
        purchasePage: purchasePageOf(body.purchasePage)
      })
    );

    const res = NextResponse.json({ ...result, passwordEmailed, signedIn: false });
    if (!passwordEmailed || body.stage === true) return res;

    // The buyer doesn't know that password yet, so start their session for
    // them: the confirmation screen's button then opens the learner app
    // already signed in (via /api/auth/handoff). Same cookies as
    // /api/auth/login. Best-effort — the order is placed either way, and
    // without a session the button goes to the sign-in page.
    try {
      const auth = await login(details.email, details.password);
      const signedInRes = NextResponse.json({ ...result, passwordEmailed, signedIn: true });
      const secure = process.env.NODE_ENV === "production";
      const maxAge = 60 * 60 * 24 * 7;
      signedInRes.cookies.set(TOKEN_COOKIE, auth.token, {
        httpOnly: true,
        secure,
        sameSite: "lax",
        path: "/",
        maxAge
      });
      signedInRes.cookies.set(
        USER_COOKIE,
        JSON.stringify({ name: auth.fullName, role: auth.role, id: auth.userId }),
        { httpOnly: false, secure, sameSite: "lax", path: "/", maxAge }
      );
      return signedInRes;
    } catch {
      return res;
    }
  } catch (err) {
    const status = err instanceof EnrollApiError ? err.status : 500;
    const message =
      err instanceof EnrollApiError
        ? err.message
        : "We couldn't complete your enrollment. Your card has not been charged.";
    return NextResponse.json({ message }, { status });
  }
}
