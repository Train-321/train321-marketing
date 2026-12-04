import { NextResponse } from "next/server";
import { adsPost, lmsMessage } from "@/lib/adsRbs";

// California RBS "finish your account" page: check the emailed link. Opening
// it verifies the email (only the inbox owner has the link).
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let token = "";
  try {
    token = String(((await request.json()) as { token?: string }).token ?? "").trim().slice(0, 200);
  } catch {
    /* fall through */
  }
  if (!token) return NextResponse.json({ success: false, invalid: true, message: "This link is not valid." }, { status: 400 });
  try {
    const { status, data } = await adsPost("setup/status", { token });
    if (status >= 400 || !data?.success) {
      // Only the LMS's own link answers (invalid / expired) are shown as-is;
      // anything else gets the plain message, never a technical one.
      const known = Boolean(data?.invalid || data?.expired);
      return NextResponse.json(
        {
          success: false,
          invalid: Boolean(data?.invalid),
          expired: Boolean(data?.expired),
          email: typeof data?.email === "string" ? data.email : "",
          message: known
            ? lmsMessage(data, "This link is not valid. Request a new one below.")
            : "We couldn't check this link right now. Request a new one below, or try again shortly."
        },
        { status: status >= 400 ? status : 502 }
      );
    }
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ success: false, message: "We couldn't reach the server. Please try again." }, { status: 502 });
  }
}
