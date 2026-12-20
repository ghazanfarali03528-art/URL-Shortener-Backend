"use client";

import * as React from "react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { formatCompact, formatNumber } from "@/lib/format";

const CHART_CONFIG = {
  clicks: { label: "Clicks", color: "var(--color-chart-1)" },
};

export function ClicksChart({ data = [] }) {
  const gradientId = `clicks-fill-${React.useId().replace(/:/g, "")}`;

  return (
    <section className="flex flex-col gap-5 rounded-2xl bg-card p-5 ring-1 ring-foreground/10 sm:p-6">
      <div>
        <h2 className="font-heading text-base font-semibold tracking-tight">Clicks over time</h2>
        <p className="mt-0.5 text-sm text-muted-foreground">Last 30 days</p>
      </div>

      {data.length === 0 ? (
        <div className="flex h-[280px] items-center justify-center rounded-xl border border-dashed border-border/70 text-sm text-muted-foreground">
          No click data yet.
        </div>
      ) : (
      <ChartContainer config={CHART_CONFIG} className="aspect-auto h-[280px] w-full">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--color-clicks)" stopOpacity={0.28} />
              <stop offset="95%" stopColor="var(--color-clicks)" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} strokeDasharray="4 6" />
          <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={10} minTickGap={28} tick={{ fontSize: 11 }} />
          <YAxis tickLine={false} axisLine={false} width={44} tickMargin={6} tickFormatter={(value) => formatCompact(value)} tick={{ fontSize: 11 }} />
          <ChartTooltip
            cursor={false}
            content={
              <ChartTooltipContent
                indicator="line"
                formatter={(value, name) => (
                  <div className="flex w-full items-center justify-between gap-3">
                    <span className="text-muted-foreground">{CHART_CONFIG[name]?.label ?? name}</span>
                    <span className="font-mono font-medium text-foreground tabular-nums">{formatNumber(value)}</span>
                  </div>
                )}
              />
            }
          />
          <Area type="monotone" dataKey="clicks" stroke="var(--color-clicks)" strokeWidth={2.25} fill={`url(#${gradientId})`} dot={false} activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--color-background)" }} />
        </AreaChart>
      </ChartContainer>
      )}
    </section>
  );
}
