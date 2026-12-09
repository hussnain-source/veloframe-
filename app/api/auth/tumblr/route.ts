import { randomUUID } from "crypto";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const STATE_COOKIE = "veloframe_tumblr_state";

function resolveOrigin(request: NextRequest): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");
  return configured || new URL(request.url).origin;
}

export async function GET(request: NextRequest) {
  const origin = resolveOrigin(request);
  const clientId = process.env.TUMBLR_CLIENT_ID;
  const clientSecret = process.env.TUMBLR_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return NextResponse.redirect(new URL("/?tumblr=not_configured", origin));
  }

  const state = randomUUID();
  const redirectUri =
    process.env.TUMBLR_REDIRECT_URI?.trim() || `${origin}/api/auth/tumblr/callback`;

  const authorizeUrl = new URL("https://www.tumblr.com/oauth2/authorize");
  authorizeUrl.searchParams.set("client_id", clientId);
  authorizeUrl.searchParams.set("response_type", "code");
  authorizeUrl.searchParams.set("scope", process.env.TUMBLR_SCOPES?.trim() || "basic");
  authorizeUrl.searchParams.set("state", state);
  authorizeUrl.searchParams.set("redirect_uri", redirectUri);

  const response = NextResponse.redirect(authorizeUrl);
  response.cookies.set(STATE_COOKIE, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });
  return response;
}
