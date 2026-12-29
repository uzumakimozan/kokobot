"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ChangeEvent,
  type DragEvent,
} from "react";
import { LoaderCircle, RefreshCw } from "lucide-react";
import { CompareViewer } from "@/components/compare-viewer";
import { StudioControls } from "@/components/studio-controls";
import { UploadPrompt } from "@/components/upload-prompt";
import { cn } from "@/lib/cn";
import { decodeImage } from "@/lib/enhancer/decode";
import { buildFileName, downloadBlob } from "@/lib/enhancer/download";
import { enhanceImage } from "@/lib/enhancer/process";
import { getResolution, type ResolutionId } from "@/lib/enhancer/sizes";
import type {
  EnhancedOutput,
  OutputFormat,
  SourceImage,
} from "@/lib/enhancer/types";

type Phase = "idle" | "loading" | "processing" | "ready" | "error";

interface LoadedSource {
  name: string;
  url: string;
  width: number;
  height: number;
}

const DEBOUNCE_MS = 160;

const subscribeToNothing = () => () => {};

let shareSupportCache: boolean | undefined;

function detectShareSupport(): boolean {
  if (shareSupportCache !== undefined) return shareSupportCache;
  try {
    const probe = new File(["koko"], "koko.jpg", { type: "image/jpeg" });
    shareSupportCache =
      typeof navigator !== "undefined" &&
      typeof navigator.canShare === "function" &&
      navigator.canShare({ files: [probe] });
  } catch {
    shareSupportCache = false;
  }
  return shareSupportCache;
}

export function EnhancerStudio() {
  const inputRef = useRef<HTMLInputElement>(null);
  const decodedRef = useRef<SourceImage | null>(null);
  const sourceUrlRef = useRef<string | null>(null);
  const resultUrlRef = useRef<string | null>(null);
  const runIdRef = useRef(0);

  const [source, setSource] = useState<LoadedSource | null>(null);
  const [result, setResult] = useState<EnhancedOutput | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [resolution, setResolution] = useState<ResolutionId>("4k");
  const [strength, setStrength] = useState(60);
  const [format, setFormat] = useState<OutputFormat>("jpeg");
  const canShare = useSyncExternalStore(subscribeToNothing, detectShareSupport, () => false);

  const disposeSource = useCallback(() => {
    decodedRef.current?.close();
    decodedRef.current = null;
    if (sourceUrlRef.current) {
      URL.revokeObjectURL(sourceUrlRef.current);
      sourceUrlRef.current = null;
    }
  }, []);

  const disposeResult = useCallback(() => {
    if (resultUrlRef.current) {
      URL.revokeObjectURL(resultUrlRef.current);
      resultUrlRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      runIdRef.current += 1;
      disposeSource();
      disposeResult();
    };
  }, [disposeSource, disposeResult]);

  const openFileDialog = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const handleFile = useCallback(
    async (file: File) => {
      if (!file.type.startsWith("image/")) {
        setError("هذا الملف ليس صورة. اختر صورة بصيغة JPG أو PNG أو WebP.");
        return;
      }

      const runId = ++runIdRef.current;
      setError(null);
      setPhase("loading");

      const url = URL.createObjectURL(file);
      try {
        const decoded = await decodeImage(file, url);
        if (runId !== runIdRef.current) {
          decoded.close();
          URL.revokeObjectURL(url);
          return;
        }
        disposeSource();
        disposeResult();
        decodedRef.current = decoded;
        sourceUrlRef.current = url;
        setSource({
          name: file.name,
          url,
          width: decoded.width,
          height: decoded.height,
        });
        setResult(null);
        setPhase("processing");
      } catch {
        URL.revokeObjectURL(url);
        if (runId !== runIdRef.current) return;
        setError("تعذّر قراءة هذه الصورة. جرّب صورة أخرى بصيغة JPG أو PNG أو WebP.");
        setPhase(decodedRef.current ? "ready" : "error");
      }
    },
    [disposeResult, disposeSource],
  );

  useEffect(() => {
    const decoded = decodedRef.current;
    if (!source || !decoded) return;

    const runId = ++runIdRef.current;
    let cancelled = false;
    setPhase("processing");
    setError(null);

    const timer = window.setTimeout(async () => {
      // Paint the "processing" state before the heavy synchronous render starts.
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      if (cancelled || runId !== runIdRef.current) return;

      try {
        const enhanced = await enhanceImage(decoded, {
          resolution,
          strength: strength / 100,
          format,
        });
        if (cancelled || runId !== runIdRef.current) return;

        const resultUrl = URL.createObjectURL(enhanced.blob);
        const previousUrl = resultUrlRef.current;
        resultUrlRef.current = resultUrl;
        setResult({ ...enhanced, url: resultUrl });
        if (previousUrl) URL.revokeObjectURL(previousUrl);
        setPhase("ready");
      } catch {
        if (cancelled || runId !== runIdRef.current) return;
        setError("تعذّر إتمام التحسين على هذا الجهاز. جرّب صورة أصغر أو دقة أقل.");
        setPhase("error");
      }
    }, DEBOUNCE_MS);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [source, resolution, strength, format]);

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) void handleFile(file);
    event.target.value = "";
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    if (!event.dataTransfer.types.includes("Files")) return;
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) {
      return;
    }
    setIsDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) void handleFile(file);
  };

  const handleDownload = useCallback(() => {
    if (!result || !source) return;
    const { longSide } = getResolution(resolution);
    downloadBlob(result.blob, buildFileName(source.name, longSide, format));
  }, [result, source, resolution, format]);

  const handleShare = useCallback(async () => {
    if (!result || !source || typeof navigator.share !== "function") return;
    const { longSide, label } = getResolution(resolution);
    const file = new File([result.blob], buildFileName(source.name, longSide, format), {
      type: result.blob.type,
    });
    try {
      await navigator.share({ files: [file], title: `صورة بدقة ${label} — كوكو` });
    } catch (shareError) {
      if ((shareError as DOMException | undefined)?.name !== "AbortError") {
        setError("تعذّرت المشاركة. استخدم زر التنزيل بدلًا منها.");
      }
    }
  }, [result, source, resolution, format]);

  const busy = phase === "loading" || phase === "processing";

  return (
    <section id="studio" aria-label="معمل تحسين الصور" className="scroll-mt-6">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        tabIndex={-1}
        aria-hidden="true"
        className="sr-only"
        onChange={handleInputChange}
      />

      <div className="rounded-[28px] border border-border bg-card p-2 shadow-[0_30px_70px_-40px_rgba(21,23,26,0.4)] sm:p-3">
        <div
          onDragOver={handleDragOver}
          onDragEnter={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={cn(
            "relative overflow-hidden rounded-[20px] bg-stage",
            isDragging && "ring-2 ring-inset ring-accent",
          )}
        >
          {source ? (
            <CompareViewer
              beforeUrl={source.url}
              afterUrl={result?.url ?? null}
              beforeSize={{ width: source.width, height: source.height }}
              afterSize={result ? { width: result.width, height: result.height } : null}
            />
          ) : (
            <UploadPrompt onPick={openFileDialog} isDragging={isDragging} />
          )}

          {source && (
            <button
              type="button"
              onClick={openFileDialog}
              disabled={phase === "loading"}
              className="absolute left-3 top-3 z-20 inline-flex items-center gap-1.5 rounded-full bg-stage/80 px-3.5 py-2 text-sm font-medium text-stage-foreground backdrop-blur-sm transition hover:bg-card/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50"
            >
              <RefreshCw className="h-4 w-4" aria-hidden />
              تغيير الصورة
            </button>
          )}

          {busy && (
            <div
              role="status"
              aria-live="polite"
              className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-stage/70 backdrop-blur-[2px]"
            >
              <LoaderCircle className="h-8 w-8 animate-spin text-accent" aria-hidden />
              <p className="text-sm font-medium text-stage-foreground">
                {phase === "loading" ? "جاري قراءة الصورة…" : "جاري تحسين الصورة…"}
              </p>
            </div>
          )}
        </div>

        <StudioControls
          resolution={resolution}
          onResolutionChange={setResolution}
          strength={strength}
          onStrengthChange={setStrength}
          format={format}
          onFormatChange={setFormat}
          sourceSize={source ? { width: source.width, height: source.height } : null}
          result={result}
          processing={busy}
          canShare={canShare}
          onDownload={handleDownload}
          onShare={handleShare}
        />
      </div>

      {error && (
        <p
          role="alert"
          className="mt-3 rounded-2xl border border-border bg-card px-4 py-3 text-sm font-medium text-accent"
        >
          {error}
        </p>
      )}
    </section>
  );
}
