import { NextResponse } from "next/server";
import { adsPost, lmsMessage } from "@/lib/adsRbs";
import { APP_BASE, handoffUrl, issueHandoffCode, login } from "@/lib/auth";

// California RBS "finish your account" page: save the password + address,
// then sign the new learner straight in (server-side, so the password and
// bearer never reach client JS) and hand them to their courses. Any sign-in
// hiccup falls back to the app's login page — the account is set up either way.
export const dynamic = "force-dynamic";

const MY_COURSES = "/employee_courses";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ message: "Invalid request." }, { status: 400 });
  }
  const str = (k: string, max: number) => String(body[k] ?? "").trim().slice(0, max);
  const password = String(body.password ?? "");

  try {
    const { status, data } = await adsPost("setup/complete", {
      token: str("token", 200),
      // Not trimmed — a password is exactly what was typed.
      password,
      address: str("address", 255),
      city: str("city", 80),
      state: str("state", 80),
      zip: str("zip", 20)
    });
    if (status >= 400 || !data?.success) {
      return NextResponse.json(
        {
          success: false,
          completed: Boolean(data?.completed),
          expired: Boolean(data?.expired),
          message: lmsMessage(data, "We couldn't finish setting up your account. Please try again.")
        },
        { status: status >= 400 ? status : 502 }
      );
    }
    const email = String(data.email ?? "");
    let url = `${APP_BASE}/#/login`;
    try {
      const auth = await login(email, password);
      url = handoffUrl(await issueHandoffCode(auth.token), MY_COURSES);
    } catch {
      /* fall back to the login page */
    }
    return NextResponse.json({ success: true, url });
  } catch {
    return NextResponse.json({ success: false, message: "We couldn't reach the server. Please try again." }, { status: 502 });
  }
}
