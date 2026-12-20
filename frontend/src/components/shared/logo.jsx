import { ScissorsIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export function Logo({
  className,
  markClassName,
  wordmarkClassName,
  showWordmark = true,
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        aria-hidden="true"
        className={cn(
          "grid size-9 shrink-0 place-items-center rounded-[11px] bg-primary text-primary-foreground ring-1 ring-foreground/15 shadow-hard-sm",
          markClassName
        )}
      >
        <ScissorsIcon className="size-4.5 -rotate-45" strokeWidth={2.5} />
      </span>
      {showWordmark ? (
        <span
          className={cn(
            "font-heading text-[1.35rem] leading-none font-bold tracking-tight",
            wordmarkClassName
          )}
        >
          snip
          <span className="text-primary">.</span>
        </span>
      ) : null}
    </span>
  );
}
