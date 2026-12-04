import { NextResponse } from "next/server";
import { adsPost, cleanAttribution, cleanCourseIds, lmsMessage } from "@/lib/adsRbs";

// California RBS ad page — QUICK checkout: pay with just a name, an email and
// a card (no password, no account check first). The LMS matches the email:
// an existing account gets the course; a new email gets an account plus a
// "finish your account" email. The card was tokenised by Stripe.js in the
// browser, so only an opaque token id crosses this route. The LMS re-checks
// the courses and re-prices everything.
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ message: "Invalid request." }, { status: 400 });
  }
  const str = (k: string, max = 190) => String(body[k] ?? "").trim().slice(0, max);

  try {
    const { status, data } = await adsPost("quick-checkout", {
      first_name: str("first_name", 120),
      last_name: str("last_name", 120),
      email: str("email"),
      card_token: str("card_token", 120),
      card_name: str("card_name", 120),
      promo_code: str("promo_code", 120),
      state: str("state", 80),
      attribution: cleanAttribution(body.attribution),
      course_ids: cleanCourseIds(body.course_ids)
    });
    if (status >= 400 || !data?.success) {
      return NextResponse.json(
        {
          message: lmsMessage(data, "We couldn't complete your enrollment. Your card has not been charged."),
          ...(data?.already_enrolled
            ? {
                already_enrolled: true,
                refused_course_ids: Array.isArray(data.refused_course_ids)
                  ? (data.refused_course_ids as unknown[]).map(Number).filter((n) => Number.isInteger(n) && n > 0)
                  : []
              }
            : {})
        },
        { status: status >= 400 ? status : 502 }
      );
    }
    return NextResponse.json({
      success: true,
      account: data.account === "existing" ? "existing" : "new",
      email: String(data.email ?? ""),
      chargeId: (data.charge_id as string | null) ?? null,
      amount: Number(data.amount ?? 0)
    });
  } catch {
    return NextResponse.json(
      { message: "We couldn't reach the enrollment service. Your card has not been charged." },
      { status: 502 }
    );
  }
}
