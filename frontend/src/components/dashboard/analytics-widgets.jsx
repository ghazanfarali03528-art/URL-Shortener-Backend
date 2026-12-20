import * as React from "react";

import { shortLinkLabel } from "@/lib/config";
import { formatNumber } from "@/lib/format";

const PANEL_CLASS = "flex h-full flex-col gap-5 rounded-2xl bg-card p-5 ring-1 ring-foreground/10 sm:p-6";

export function TopLinksPanel({ links = [] }) {
  const max = Math.max(1, ...links.map((link) => link.clicks || 0));
  return (
    <section className={PANEL_CLASS}>
      <div>
        <h2 className="font-heading text-base font-semibold tracking-tight">Top links</h2>
        <p className="mt-0.5 text-sm text-muted-foreground">By clicks</p>
      </div>

      {links.length === 0 ? (
        <p className="text-sm text-muted-foreground">No link data yet.</p>
      ) : (
        <ol className="flex flex-col gap-4">
          {links.map((link, index) => (
            <li key={link.slug} className="flex flex-col gap-2">
              <div className="flex items-center gap-3">
                <span className="w-4 shrink-0 font-mono text-[0.7rem] text-muted-foreground">{index + 1}</span>
                <span className="min-w-0 flex-1 truncate font-mono text-xs">{shortLinkLabel(link.slug)}</span>
                <span className="shrink-0 font-mono text-xs font-semibold tabular-nums">{formatNumber(link.clicks || 0)}</span>
              </div>
              <div className="ml-7 h-1.5 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-foreground/80" style={{ width: `${((link.clicks || 0) / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

export function CountriesPanel({ countries = [] }) {
  const max = Math.max(1, ...countries.map((country) => country.clicks || 0));
  return (
    <section className={PANEL_CLASS}>
      <div>
        <h2 className="font-heading text-base font-semibold tracking-tight">Top countries</h2>
        <p className="mt-0.5 text-sm text-muted-foreground">By clicks</p>
      </div>

      {countries.length === 0 ? (
        <p className="text-sm text-muted-foreground">No country data yet.</p>
      ) : (
        <ul className="flex flex-col gap-3.5">
          {countries.map((country) => (
            <li key={country.country} className="flex items-center gap-3">
              <span className="grid h-6 min-w-9 shrink-0 place-items-center rounded-md bg-muted px-1 font-mono text-[0.65rem] font-semibold text-muted-foreground">
                {(country.country || "??").slice(0, 3).toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="truncate text-sm">{country.country || "Unknown"}</span>
                  <span className="shrink-0 font-mono text-xs font-semibold tabular-nums">{formatNumber(country.clicks || 0)}</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-chart-1" style={{ width: `${((country.clicks || 0) / max) * 100}%` }} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function heatColor(value, max) {
  if (!max || !value) return "bg-muted";
  const ratio = value / max;
  if (ratio > 0.75) return "bg-chart-1";
  if (ratio > 0.5) return "bg-chart-1/70";
  if (ratio > 0.25) return "bg-chart-1/45";
  return "bg-chart-1/20";
}

export function HeatmapPanel({ heatmap }) {
  const days = heatmap?.days || ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const hours = heatmap?.hours || ["12a", "3a", "6a", "9a", "12p", "3p", "6p", "9p"];
  const values = heatmap?.values || days.map(() => hours.map(() => 0));
  const max = Math.max(0, ...values.flat());
  const hasData = max > 0;

  return (
    <section className={PANEL_CLASS}>
      <div>
        <h2 className="font-heading text-base font-semibold tracking-tight">Activity heatmap</h2>
        <p className="mt-0.5 text-sm text-muted-foreground">Clicks by day and time (UTC)</p>
      </div>

      {!hasData ? (
        <p className="text-sm text-muted-foreground">No click activity yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <div className="min-w-[420px]">
            <div className="grid grid-cols-[40px_repeat(8,minmax(0,1fr))] gap-1.5">
              <div />
              {hours.map((hour) => (
                <div key={hour} className="text-center font-mono text-[0.6rem] text-muted-foreground">{hour}</div>
              ))}
              {days.map((day, rowIndex) => (
                <React.Fragment key={day}>
                  <div className="flex items-center font-mono text-[0.6rem] text-muted-foreground">{day}</div>
                  {hours.map((hour, colIndex) => {
                    const value = values?.[rowIndex]?.[colIndex] || 0;
                    return (
                      <div
                        key={`${day}-${hour}`}
                        title={`${day} ${hour}: ${value} clicks`}
                        className={`h-6 rounded-md ring-1 ring-foreground/5 ${heatColor(value, max)}`}
                      />
                    );
                  })}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
