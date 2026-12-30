"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/cn";

interface CopyButtonProps {
  value: string;
  label?: string;
  copiedLabel?: string;
  className?: string;
}

export function CopyButton({
  value,
  label = "نسخ",
  copiedLabel = "تم النسخ",
  className,
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!copied && !failed) return;
    const timer = setTimeout(() => {
      setCopied(false);
      setFailed(false);
    }, 2000);
    return () => clearTimeout(timer);
  }, [copied, failed]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setFailed(false);
    } catch {
      setCopied(false);
      setFailed(true);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-md border border-owner-line bg-owner-panel px-3 py-1.5 text-xs font-semibold text-owner-fg transition-colors duration-150 ease-snap hover:border-owner-red hover:text-owner-red active:scale-[0.98]",
        className,
      )}
    >
      {copied ? (
        <Check className="size-3.5 text-owner-red" aria-hidden />
      ) : (
        <Copy className="size-3.5" aria-hidden />
      )}
      {failed ? "انسخ يدويًا" : copied ? copiedLabel : label}
    </button>
  );
}
