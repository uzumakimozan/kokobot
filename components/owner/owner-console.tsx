"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { KeyRound, LoaderCircle, LogOut, Terminal } from "lucide-react";
import { CopyButton } from "@/components/owner/copy-button";

const subscribeToNothing = () => () => {};

export function OwnerConsole() {
  const router = useRouter();
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [loadingKey, setLoadingKey] = useState(false);
  const [keyError, setKeyError] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const origin = useSyncExternalStore(
    subscribeToNothing,
    () => window.location.origin,
    () => "",
  );

  async function handleGetKey() {
    if (loadingKey) return;
    setLoadingKey(true);
    setKeyError(null);
    try {
      const response = await fetch("/api/owner/key", { method: "POST", cache: "no-store" });
      if (response.status === 401) {
        setLoadingKey(false);
        router.refresh();
        return;
      }
      const data = (await response.json()) as { ok?: boolean; apiKey?: string };
      if (!response.ok || typeof data.apiKey !== "string") {
        throw new Error("key_request_failed");
      }
      setApiKey(data.apiKey);
    } catch {
      setKeyError("تعذّر جلب المفتاح. جرّب مرة ثانية.");
    } finally {
      setLoadingKey(false);
    }
  }

  async function handleSignOut() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await fetch("/api/owner/logout", { method: "POST", cache: "no-store" });
    } finally {
      router.refresh();
    }
  }

  const endpoint = `${origin || "https://your-koko-site"}/api/bot/enhance`;

  const snippet = useMemo(() => {
    return [
      'import { downloadMediaMessage } from "@whiskeysockets/baileys";',
      "",
      `const KOKO_URL = "${endpoint}";`,
      `const KOKO_KEY = "${apiKey ?? "PASTE_YOUR_API_KEY_HERE"}";`,
      "",
      "export async function sendEnhancedImage(sock, msg) {",
      '  const photo = await downloadMediaMessage(msg, "buffer", {});',
      "  const form = new FormData();",
      '  form.append("image", new Blob([photo], { type: "image/jpeg" }), "photo.jpg");',
      '  form.append("size", "4k"); // 4k | 2k | fhd',
      "",
      "  const res = await fetch(KOKO_URL, {",
      '    method: "POST",',
      '    headers: { Authorization: "Bearer " + KOKO_KEY },',
      "    body: form,",
      "  });",
      '  if (!res.ok) throw new Error("KOKO failed: " + res.status);',
      "",
      "  const enhanced = Buffer.from(await res.arrayBuffer());",
      '  await sock.sendMessage(msg.key.remoteJid, { image: enhanced, caption: "KOKO 4K" });',
      "}",
    ].join("\n");
  }, [endpoint, apiKey]);

  return (
    <div className="owner-scope min-h-dvh bg-owner-bg text-owner-fg [color-scheme:dark]">
      <div className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col px-5 pb-16 pt-5 sm:px-8 sm:pt-7">
        <header className="flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full font-display text-lg font-extrabold leading-none text-owner-fg"
          >
            <span
              aria-hidden
              className="grid size-6 place-items-center rounded-md bg-owner-red-solid text-[11px] font-bold text-owner-fg"
            >
              K
            </span>
            كوكو
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-2 font-mono text-[11px] uppercase tracking-[0.24em] text-owner-muted sm:inline-flex">
              <span aria-hidden className="size-1.5 rounded-full bg-owner-red" />
              Owner console
            </span>
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="inline-flex items-center gap-1.5 rounded-full border border-owner-line px-3 py-1.5 text-xs font-semibold text-owner-muted transition-colors duration-150 ease-snap hover:border-owner-red hover:text-owner-red disabled:opacity-60"
            >
              <LogOut className="size-3.5" aria-hidden />
              {signingOut ? "جارٍ الخروج..." : "تسجيل الخروج"}
            </button>
          </div>
        </header>

        <main className="flex flex-1 flex-col justify-center py-10 sm:py-14">
          <p className="owner-rise flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.28em] text-owner-muted">
            <span aria-hidden className="size-1.5 rounded-full bg-owner-red" />
            Welcome back
          </p>

          <h1
            className="owner-rise mt-5 font-display text-[2.25rem] font-extrabold leading-[1.15] tracking-tight sm:text-6xl sm:leading-[1.1]"
            style={{ animationDelay: "80ms" }}
          >
            <span className="block text-owner-red">good evening</span>{" "}
            <span
              dir="ltr"
              className="owner-glow mt-3 block text-right font-decor text-[1.9rem] font-normal leading-[1.3] tracking-normal text-owner-fg sm:mt-4 sm:text-[2.7rem] sm:leading-[1.2]"
            >
              <span className="sr-only">poppy husband/nada lover</span>
              <span aria-hidden="true" className="text-balance">
                <span className="inline-block whitespace-nowrap">
                  <span className="text-owner-red">❦</span> 𝓹𝓸𝓹𝓹𝔂 𝓱𝓾𝓼𝓫𝓪𝓷𝓭
                  <span className="mx-1 text-owner-red">/</span>
                </span>{" "}
                <span className="inline-block whitespace-nowrap">
                  𝓷𝓪𝓭𝓪 𝓵𝓸𝓿𝓮𝓻{" "}
                  <span className="text-owner-red">❦</span>
                </span>
              </span>
            </span>
          </h1>

          <div
            className="owner-rise mt-9 flex flex-wrap items-start gap-4"
            style={{ animationDelay: "160ms" }}
          >
            <button
              type="button"
              onClick={handleGetKey}
              disabled={loadingKey}
              className="group inline-flex items-center gap-2.5 rounded-lg bg-owner-red-solid px-6 py-4 text-base font-bold text-owner-fg transition-[transform,filter] duration-150 ease-snap hover:brightness-110 active:scale-[0.98] disabled:cursor-wait disabled:opacity-70 sm:text-lg"
            >
              {loadingKey ? (
                <LoaderCircle className="size-5 animate-spin" aria-hidden />
              ) : (
                <KeyRound className="size-5" aria-hidden />
              )}
              Get API Key
            </button>
            {keyError ? (
              <p role="alert" className="self-center text-sm font-medium text-owner-red">
                {keyError}
              </p>
            ) : null}
          </div>

          {apiKey ? (
            <section
              aria-label="API key"
              className="owner-rise mt-8"
              style={{ animationDelay: "60ms" }}
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-mono text-[11px] uppercase tracking-[0.24em] text-owner-red">
                  API key
                </h2>
                <CopyButton value={apiKey} label="نسخ المفتاح" />
              </div>
              <p
                dir="ltr"
                className="mt-2.5 break-all rounded-lg border border-owner-line bg-owner-panel px-4 py-3.5 text-start font-mono text-sm leading-6 text-owner-fg selection:bg-owner-red selection:text-owner-bg"
              >
                {apiKey}
              </p>
              <p className="mt-2.5 text-xs leading-5 text-owner-muted">
                مفتاحك ثابت وخاص فيك. لا تشاركه مع أحد — وإذا غيّرت كلمة السر يتوقّف
                المفتاح القديم فورًا.
              </p>
            </section>
          ) : null}

          {apiKey ? (
            <section className="mt-10 border-t border-owner-line pt-8">
              <div className="flex items-center gap-2">
                <Terminal className="size-4 text-owner-red" aria-hidden />
                <h2 className="font-mono text-[11px] uppercase tracking-[0.24em] text-owner-muted">
                  Connect the bot
                </h2>
              </div>

              <dl className="mt-4 grid gap-2.5 text-sm sm:grid-cols-[6.5rem_1fr] sm:gap-x-4 sm:gap-y-2">
                <dt className="text-owner-muted">Endpoint</dt>
                <dd
                  dir="ltr"
                  className="break-all font-mono text-xs leading-5 text-owner-fg sm:text-[13px]"
                >
                  POST {endpoint}
                </dd>
                <dt className="text-owner-muted">Auth</dt>
                <dd
                  dir="ltr"
                  className="break-all font-mono text-xs leading-5 text-owner-fg sm:text-[13px]"
                >
                  Authorization: Bearer {apiKey}
                </dd>
                <dt className="text-owner-muted">الحقول</dt>
                <dd className="leading-6 text-owner-fg">
                  <span
                    dir="ltr"
                    className="block font-mono text-xs leading-5 sm:text-[13px]"
                  >
                    image (required) · size: 4k | 2k | fhd · format: jpeg | png | webp ·
                    strength: 0-100
                  </span>
                </dd>
              </dl>

              <div className="mt-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-owner-muted">
                    Baileys example
                  </p>
                  <CopyButton value={snippet} label="نسخ الكود" />
                </div>
                <pre
                  dir="ltr"
                  className="mt-2.5 overflow-x-auto rounded-lg border border-owner-line bg-owner-panel px-4 py-3.5 text-start font-mono text-xs leading-5 text-owner-fg"
                >
                  <code>{snippet}</code>
                </pre>
              </div>

              <p className="mt-3 text-xs leading-5 text-owner-muted">
                الردّ يرجع صورة مباشرة (image/jpeg افتراضيًا) بنفس أسلوب استوديو كوكو:
                تكبير إلى 4K، موازنة مستويات، تشبّع خفيف، وتوضيح تفاصيل. حد الرفع 12MB،
                وعلى Vercel خلّ حجم الطلب تحت 4.5MB. وإذا طلبت PNG وكبر حجمه عن حد
                الاستجابة يتحوّل تلقائيًا إلى JPEG.
              </p>
            </section>
          ) : null}
        </main>
      </div>
    </div>
  );
}
