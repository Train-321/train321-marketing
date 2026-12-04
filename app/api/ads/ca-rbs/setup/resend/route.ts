import { NextResponse } from "next/server";
import { adsPost } from "@/lib/adsRbs";

// California RBS: email a fresh "finish your account" link. Always the same
// answer, so it can't be used to discover which emails have accounts.
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let email = "";
  try {
    email = String(((await request.json()) as { email?: string }).email ?? "").trim().slice(0, 190);
  } catch {
    /* fall through */
  }
  if (email) {
    try {
      await adsPost("setup/resend", { email });
    } catch {
      /* same answer either way */
    }
  }
  return NextResponse.json({ success: true, message: "If that email has an account to finish, a new link is on its way." });
}
