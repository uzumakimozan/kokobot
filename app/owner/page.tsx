import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { OwnerConsole } from "@/components/owner/owner-console";
import { OwnerGate } from "@/components/owner/owner-gate";
import { OWNER_COOKIE, verifySessionToken } from "@/lib/owner/security";

export const metadata: Metadata = {
  title: "For Owner — كوكو",
  description: "منطقة المالك الخاصة في كوكو.",
  robots: { index: false, follow: false },
};

async function OwnerArea() {
  // The session check reads cookies and the current clock, so it runs per request.
  await io();
  const cookieStore = await cookies();
  const authorized = verifySessionToken(cookieStore.get(OWNER_COOKIE)?.value);
  return authorized ? <OwnerConsole /> : <OwnerGate />;
}

function OwnerLoading() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-owner-bg px-5 text-owner-muted">
      <p dir="ltr" className="font-mono text-xs uppercase tracking-[0.24em]">
        Loading…
      </p>
    </div>
  );
}

export default function OwnerPage() {
  return (
    <main className="min-h-dvh bg-owner-bg">
      <Suspense fallback={<OwnerLoading />}>
        <OwnerArea />
      </Suspense>
    </main>
  );
}
