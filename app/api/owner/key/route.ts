import { NextResponse, type NextRequest } from "next/server";
import {
  OWNER_COOKIE,
  createApiKey,
  verifySessionToken,
} from "@/lib/owner/security";

const NO_STORE = { "Cache-Control": "no-store" };

export async function POST(request: NextRequest) {
  const token = request.cookies.get(OWNER_COOKIE)?.value;
  if (!verifySessionToken(token)) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401, headers: NO_STORE });
  }

  return NextResponse.json(
    {
      ok: true,
      apiKey: createApiKey(),
      endpoint: "/api/bot/enhance",
      method: "POST",
      header: "Authorization: Bearer <API_KEY>",
      formFields: ["image (required)", "size: 4k | 2k | fhd", "format: jpeg | png | webp", "strength: 0-100"],
      maxUploadBytes: 12_000_000,
    },
    { headers: NO_STORE },
  );
}
