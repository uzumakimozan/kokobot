import { NextResponse, type NextRequest } from "next/server";
import { OWNER_COOKIE, ownerCookieOptions } from "@/lib/owner/security";

export async function POST(request: NextRequest) {
  const response = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  response.cookies.set(OWNER_COOKIE, "", {
    ...ownerCookieOptions(request),
    maxAge: 0,
  });
  return response;
}
