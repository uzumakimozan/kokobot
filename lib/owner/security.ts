import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const OWNER_COOKIE = "koko_owner_session";

const SESSION_TTL_MS = 1000 * 60 * 60 * 12;
export const OWNER_SESSION_MAX_AGE_SECONDS = SESSION_TTL_MS / 1000;

// Owner-requested default; set OWNER_PASSWORD in the project env to change it.
const DEFAULT_OWNER_PASSWORD = "I love nada";

const API_KEY_PREFIX = "kk_";
// Bump v to rotate every issued API key.
const API_KEY_PAYLOAD = { v: 2, scope: "bot:enhance", owner: "nada" } as const;

function ownerPassword(): string {
  return process.env.OWNER_PASSWORD?.trim() || DEFAULT_OWNER_PASSWORD;
}

// The password is a spoken phrase, so accept any capitalization or extra spacing.
function normalizePassword(value: string): string {
  return value.trim().replace(/\s+/g, " ").toLowerCase();
}

function signingKey(): Buffer {
  const configured = process.env.KOKO_SIGNING_SECRET?.trim();
  const material = configured
    ? `koko-owner-secret::${configured}`
    : `koko-owner-password::${ownerPassword()}`;
  return createHash("sha256").update(material, "utf8").digest();
}

function sign(value: string): string {
  return createHmac("sha256", signingKey()).update(value, "utf8").digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const left = createHash("sha256").update(a, "utf8").digest();
  const right = createHash("sha256").update(b, "utf8").digest();
  return timingSafeEqual(left, right);
}

export function verifyOwnerPassword(input: string): boolean {
  return safeEqual(normalizePassword(input), normalizePassword(ownerPassword()));
}

export function createSessionToken(now = Date.now()): string {
  const payload = Buffer.from(
    JSON.stringify({ scope: "owner-session", exp: now + SESSION_TTL_MS }),
    "utf8",
  ).toString("base64url");
  return `${payload}.${sign(`session::${payload}`)}`;
}

export function verifySessionToken(token: string | undefined | null): boolean {
  if (!token) return false;
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra !== undefined) return false;
  if (!safeEqual(signature, sign(`session::${payload}`))) return false;

  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      scope?: unknown;
      exp?: unknown;
    };
    return (
      data.scope === "owner-session" &&
      typeof data.exp === "number" &&
      data.exp > Date.now()
    );
  } catch {
    return false;
  }
}

export function createApiKey(): string {
  const payload = Buffer.from(JSON.stringify(API_KEY_PAYLOAD), "utf8").toString(
    "base64url",
  );
  return `${API_KEY_PREFIX}${payload}.${sign(`api-key::${payload}`)}`;
}

export function verifyApiKey(candidate: string | null | undefined): boolean {
  if (!candidate) return false;
  return safeEqual(candidate, createApiKey());
}

export function ownerCookieOptions(request: Request) {
  const forwardedProto = request.headers.get("x-forwarded-proto");
  let https = forwardedProto === "https";
  if (!https) {
    try {
      https = new URL(request.url).protocol === "https:";
    } catch {
      https = false;
    }
  }
  return {
    httpOnly: true,
    sameSite: https ? ("none" as const) : ("lax" as const),
    secure: https,
    path: "/",
  };
}

export function getClientId(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip =
    forwarded?.split(",")[0]?.trim() || request.headers.get("x-real-ip")?.trim();
  return ip || "local";
}

const THROTTLE_WINDOW_MS = 10 * 60 * 1000;
const THROTTLE_MAX_FAILURES = 5;

interface AttemptRecord {
  failures: number;
  resetAt: number;
}

const passwordAttempts = new Map<string, AttemptRecord>();

export function isPasswordThrottled(clientId: string): boolean {
  const record = passwordAttempts.get(clientId);
  if (!record) return false;
  if (record.resetAt <= Date.now()) {
    passwordAttempts.delete(clientId);
    return false;
  }
  return record.failures >= THROTTLE_MAX_FAILURES;
}

export function recordPasswordFailure(clientId: string): void {
  const now = Date.now();
  const record = passwordAttempts.get(clientId);
  if (!record || record.resetAt <= now) {
    passwordAttempts.set(clientId, { failures: 1, resetAt: now + THROTTLE_WINDOW_MS });
  } else {
    record.failures += 1;
  }

  if (passwordAttempts.size > 5000) {
    for (const [key, value] of passwordAttempts) {
      if (value.resetAt <= now) passwordAttempts.delete(key);
    }
  }
}

export function clearPasswordFailures(clientId: string): void {
  passwordAttempts.delete(clientId);
}
