import { TrendingDownIcon, TrendingUpIcon } from "lucide-react";

import { Sparkline } from "@/components/shared/charts";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  change,
  trend,
  hint,
  icon: Icon,
  spark,
  sparkLineClassName,
  sparkFillClassName,
  className,
}) {
  const TrendIcon = trend === "down" ? TrendingDownIcon : TrendingUpIcon;
  const showTrendIcon = trend === "up" || trend === "down";

  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-2xl bg-card p-5 ring-1 ring-foreground/10",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="pt-0.5 text-xs font-medium text-muted-foreground">
          {label}
        </p>
        {Icon ? (
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted text-foreground">
            <Icon className="size-4" aria-hidden="true" />
          </span>
        ) : null}
      </div>

      <div className="flex items-end justify-between gap-3">
        <p className="font-heading text-[1.75rem] leading-tight font-bold tracking-tight text-balance sm:text-3xl">
          {value}
        </p>
        {spark ? (
          <Sparkline
            values={spark}
            className="h-7 w-16 shrink-0"
            lineClassName={sparkLineClassName}
            fillClassName={sparkFillClassName}
          />
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {change ? (
          <span
            className={cn(
              "inline-flex h-5 items-center gap-1 rounded-full px-2 text-[0.7rem] font-semibold",
              trend === "down"
                ? "bg-chart-3/15 text-foreground"
                : "bg-accent text-accent-foreground"
            )}
          >
            {showTrendIcon ? (
              <TrendIcon className="size-3" aria-hidden="true" />
            ) : null}
            {change}
          </span>
        ) : null}
        {hint ? (
          <span className="text-xs text-muted-foreground">{hint}</span>
        ) : null}
      </div>
    </div>
  );
}
