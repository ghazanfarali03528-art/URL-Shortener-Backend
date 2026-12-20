import { cn } from "@/lib/utils";

const STATUS_STYLES = {
  active: {
    label: "Active",
    pill: "bg-accent text-accent-foreground",
    dot: "bg-current opacity-70",
  },
  paused: {
    label: "Paused",
    pill: "bg-chart-4/20 text-foreground",
    dot: "bg-chart-4",
  },
  expired: {
    label: "Expired",
    pill: "bg-muted text-muted-foreground",
    dot: "bg-current opacity-60",
  },
};

export function LinkStatusBadge({ status, className }) {
  const style = STATUS_STYLES[status] ?? STATUS_STYLES.expired;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        style.pill,
        className
      )}
    >
      <span
        className={cn("size-1.5 rounded-full", style.dot)}
        aria-hidden="true"
      />
      {style.label}
    </span>
  );
}
