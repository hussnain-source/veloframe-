import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function resolveOrigin(request: NextRequest): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");
  return configured || new URL(request.url).origin;
}

export async function GET(request: NextRequest) {
  const response = NextResponse.redirect(new URL("/?tumblr=disconnected", resolveOrigin(request)));
  response.cookies.set("veloframe_tumblr_access_token", "", { path: "/", maxAge: 0 });
  response.cookies.set("veloframe_tumblr_state", "", { path: "/", maxAge: 0 });
  return response;
}
