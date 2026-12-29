import { NextResponse, type NextRequest } from "next/server";
import {
  OWNER_COOKIE,
  OWNER_SESSION_MAX_AGE_SECONDS,
  clearPasswordFailures,
  createSessionToken,
  getClientId,
  isPasswordThrottled,
  ownerCookieOptions,
  recordPasswordFailure,
  verifyOwnerPassword,
} from "@/lib/owner/security";

const NO_STORE = { "Cache-Control": "no-store" };

function fail(status: number, error: string) {
  return NextResponse.json({ ok: false, error }, { status, headers: NO_STORE });
}

export async function POST(request: NextRequest) {
  let password: unknown;
  try {
    const body: unknown = await request.json();
    password = (body as { password?: unknown } | null)?.password;
  } catch {
    return fail(400, "invalid_request");
  }

  if (typeof password !== "string" || password.length === 0 || password.length > 200) {
    return fail(400, "invalid_request");
  }

  const clientId = getClientId(request);
  if (isPasswordThrottled(clientId)) {
    return fail(429, "too_many_attempts");
  }

  if (!verifyOwnerPassword(password)) {
    recordPasswordFailure(clientId);
    return fail(401, "wrong_password");
  }

  clearPasswordFailures(clientId);
  const response = NextResponse.json({ ok: true }, { headers: NO_STORE });
  response.cookies.set(OWNER_COOKIE, createSessionToken(), {
    ...ownerCookieOptions(request),
    maxAge: OWNER_SESSION_MAX_AGE_SECONDS,
  });
  return response;
}
