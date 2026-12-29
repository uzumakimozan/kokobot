"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, LoaderCircle, LockKeyhole } from "lucide-react";

export function OwnerGate() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting || password.length === 0) return;
    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/owner/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
        cache: "no-store",
      });

      if (response.ok) {
        setPassword("");
        router.refresh();
        return;
      }

      if (response.status === 429) {
        setError("محاولات كثيرة. انتظر عشر دقائق وجرّب مرة ثانية.");
      } else if (response.status === 401) {
        setError("كلمة السر غلط. جرّب مرة ثانية.");
      } else {
        setError("صار خطأ غير متوقع. جرّب مرة ثانية.");
      }
      setSubmitting(false);
    } catch {
      setError("تعذّر الاتصال. تحقّق من الإنترنت وجرّب مرة ثانية.");
      setSubmitting(false);
    }
  }

  return (
    <div className="owner-scope flex min-h-dvh items-center justify-center bg-owner-bg px-5 py-12 text-owner-fg [color-scheme:dark]">
      <div className="owner-rise w-full max-w-sm">
        <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.28em] text-owner-muted">
          <span aria-hidden className="size-1.5 rounded-full bg-owner-red" />
          Koko / Owner access
        </p>

        <h1 className="mt-6 font-display text-4xl font-extrabold leading-tight text-owner-fg">
          For Owner
        </h1>
        <p className="mt-3 text-sm leading-6 text-owner-muted">
          هذه المنطقة مخصّصة لمالك الموقع فقط. أدخل كلمة السر عشان ندخّلك.
        </p>

        <form onSubmit={handleSubmit} className="mt-8" noValidate>
          <label htmlFor="owner-password" className="block text-sm font-semibold text-owner-fg">
            كلمة السر
          </label>
          <input
            id="owner-password"
            name="password"
            type="password"
            autoComplete="current-password"
            autoFocus
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "owner-login-error" : undefined}
            placeholder="••••••••"
            className="mt-2 w-full rounded-md border border-owner-line bg-owner-panel px-4 py-3 text-base text-owner-fg placeholder:text-owner-muted/70 focus:border-owner-red focus:outline-none"
          />
          {error ? (
            <p
              id="owner-login-error"
              role="alert"
              className="mt-2.5 text-sm font-medium text-owner-red"
            >
              {error}
            </p>
          ) : null}
          <button
            type="submit"
            disabled={submitting || password.length === 0}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-md bg-owner-red-solid px-5 py-3.5 text-base font-bold text-owner-fg transition-[transform,filter] duration-150 ease-snap hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <LoaderCircle className="size-4.5 animate-spin" aria-hidden />
            ) : (
              <LockKeyhole className="size-4.5" aria-hidden />
            )}
            {submitting ? "جارٍ التحقق..." : "دخول"}
          </button>
        </form>

        <Link
          href="/"
          className="mt-8 inline-flex items-center gap-1.5 rounded-full text-sm font-medium text-owner-muted transition-colors duration-150 ease-snap hover:text-owner-fg"
        >
          <ArrowRight className="size-4" aria-hidden />
          رجوع إلى كوكو
        </Link>
      </div>
    </div>
  );
}
