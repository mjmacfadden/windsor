// Auth.js handles every request under /api/auth (sign-in callbacks, sign-out, the email link).
import type { NextRequest } from "next/server";
import { handlers } from "@/auth";

export const { GET } = handlers;

// Sign-in emails are only sent through the sign-in page's form (signInWithEmail),
// which checks for bots first. Auth.js's own endpoint for them is closed, so a
// bot can't skip those checks by posting here directly.
export async function POST(req: NextRequest) {
  if (req.nextUrl.pathname.endsWith("/signin/resend")) {
    return new Response("Use the sign-in page.", { status: 403 });
  }
  return handlers.POST(req);
}
