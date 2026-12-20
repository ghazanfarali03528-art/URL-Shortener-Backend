import { cn } from "@/lib/utils";

function buildPoints(values, width, height, pad = 4) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const stepX = (width - pad * 2) / (values.length - 1 || 1);

  return values.map((value, index) => ({
    x: pad + index * stepX,
    y: pad + (1 - (value - min) / range) * (height - pad * 2),
  }));
}

function smoothLine(points) {
  if (!points.length) return "";

  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cx = ((p0.x + p1.x) / 2).toFixed(2);
    d += ` C ${cx} ${p0.y.toFixed(2)}, ${cx} ${p1.y.toFixed(2)}, ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
  }
  return d;
}

export function Sparkline({
  values,
  className,
  lineClassName = "stroke-primary",
  fillClassName = "fill-primary",
  strokeWidth = 1.75,
}) {
  const width = 96;
  const height = 32;
  const points = buildPoints(values, width, height, 3);
  const line = smoothLine(points);
  const last = points[points.length - 1];
  const first = points[0];
  const area = `${line} L ${last.x.toFixed(2)} ${height - 1} L ${first.x.toFixed(2)} ${height - 1} Z`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      className={cn("h-8 w-20", className)}
      preserveAspectRatio="none"
    >
      <path d={area} className={cn(fillClassName, "opacity-15")} />
      <path
        d={line}
        fill="none"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        className={lineClassName}
      />
      <circle
        cx={last.x}
        cy={last.y}
        r="2.2"
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
        className={cn(fillClassName, "stroke-background")}
      />
    </svg>
  );
}

export function AreaChartSvg({
  values,
  id,
  className,
  lineClassName = "stroke-foreground",
  gridClassName = "stroke-foreground/10",
  gradientFrom = "var(--color-chart-1)",
  gradientTo = "var(--color-chart-1)",
  showGrid = true,
  gridRows = 4,
  strokeWidth = 2,
}) {
  const width = 600;
  const height = 200;
  const pad = 10;
  const points = buildPoints(values, width, height, pad);
  const line = smoothLine(points);
  const last = points[points.length - 1];
  const first = points[0];
  const area = `${line} L ${last.x.toFixed(2)} ${height} L ${first.x.toFixed(2)} ${height} Z`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      className={cn("h-full w-full overflow-visible", className)}
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={gradientFrom} stopOpacity="0.32" />
          <stop offset="100%" stopColor={gradientTo} stopOpacity="0" />
        </linearGradient>
      </defs>

      {showGrid
        ? Array.from({ length: gridRows }).map((_, index) => {
            const y = ((index + 1) / gridRows) * (height - pad);
            return (
              <line
                key={index}
                x1="0"
                x2={width}
                y1={y}
                y2={y}
                strokeWidth="1"
                strokeDasharray="4 6"
                vectorEffect="non-scaling-stroke"
                className={gridClassName}
              />
            );
          })
        : null}

      <path d={area} fill={`url(#${id})`} />
      <path
        d={line}
        fill="none"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        className={lineClassName}
      />
    </svg>
  );
}
