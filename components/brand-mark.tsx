import { cn } from "@/lib/cn";

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative grid size-8 shrink-0 place-items-center rounded-full bg-foreground",
        className,
      )}
    >
      <span className="size-[17px] rounded-full border-[1.5px] border-stage-foreground/75" />
      <span className="absolute size-1.5 rounded-full bg-accent" />
    </span>
  );
}
