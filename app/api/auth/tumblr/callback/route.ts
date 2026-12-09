import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const STATE_COOKIE = "veloframe_tumblr_state";
const TOKEN_COOKIE = "veloframe_tumblr_access_token";

type TumblrTokenResponse = {
  access_token?: string;
  expires_in?: number;
  refresh_token?: string;
  scope?: string;
};

function resolveOrigin(request: NextRequest): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");
  return configured || new URL(request.url).origin;
}

function fail(origin: string, reason: string) {
  const response = NextResponse.redirect(new URL(`/?tumblr=${reason}`, origin));
  response.cookies.set(STATE_COOKIE, "", { path: "/", maxAge: 0 });
  return response;
}

export async function GET(request: NextRequest) {
  const origin = resolveOrigin(request);
  const clientId = process.env.TUMBLR_CLIENT_ID;
  const clientSecret = process.env.TUMBLR_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return fail(origin, "not_configured");
  }

  const params = request.nextUrl.searchParams;
  const code = params.get("code");
  const state = params.get("state");
  const oauthError = params.get("error");
  const expectedState = request.cookies.get(STATE_COOKIE)?.value;

  if (oauthError || !code || !state || !expectedState || state !== expectedState) {
    return fail(origin, "error");
  }

  const redirectUri =
    process.env.TUMBLR_REDIRECT_URI?.trim() || `${origin}/api/auth/tumblr/callback`;

  let tokenData: TumblrTokenResponse;
  try {
    const tokenResponse = await fetch("https://api.tumblr.com/v2/oauth2/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
      }),
      cache: "no-store",
    });

    if (!tokenResponse.ok) {
      return fail(origin, "error");
    }

    tokenData = (await tokenResponse.json()) as TumblrTokenResponse;
  } catch {
    return fail(origin, "error");
  }

  const accessToken = tokenData.access_token;
  if (!accessToken) {
    return fail(origin, "error");
  }

  let handle = "";
  try {
    const infoResponse = await fetch("https://api.tumblr.com/v2/user/info", {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    });

    if (infoResponse.ok) {
      const info = (await infoResponse.json()) as {
        response?: { user?: { name?: unknown } };
      };
      const name = info.response?.user?.name;
      if (typeof name === "string") handle = name;
    }
  } catch {
    // Login still succeeds even if the profile lookup fails.
  }

  const target = new URL("/", origin);
  target.searchParams.set("tumblr", "connected");
  if (handle) target.searchParams.set("handle", handle);

  const response = NextResponse.redirect(target);
  response.cookies.set(TOKEN_COOKIE, accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: typeof tokenData.expires_in === "number" ? tokenData.expires_in : 60 * 60 * 24 * 30,
  });
  response.cookies.set(STATE_COOKIE, "", { path: "/", maxAge: 0 });
  return response;
}
