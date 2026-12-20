"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ChartNoAxesColumnIcon } from "lucide-react";

import { ClicksChart } from "@/components/dashboard/analytics-charts";
import { CountriesPanel, TopLinksPanel } from "@/components/dashboard/analytics-widgets";
import { StatCard } from "@/components/dashboard/stat-card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getClicks, getCountries, getOverview, getSummary, getTopLinks, listLinks } from "@/lib/api";
import { shortLinkLabel } from "@/lib/config";
import { formatNumber } from "@/lib/format";
import { qk } from "@/lib/query-keys";

export default function AnalyticsPage() {
  return (
    <React.Suspense fallback={<div className="text-sm text-muted-foreground">Loading analytics…</div>}>
      <AnalyticsInner />
    </React.Suspense>
  );
}

function AnalyticsInner() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const linkId = searchParams.get("linkId");

  const linksQuery = useQuery({
    queryKey: qk.links({ page: 1, page_size: 100, sort: "newest", scope: "analytics-picker" }),
    queryFn: () => listLinks({ page: 1, page_size: 100, sort: "newest" }),
  });
  const allLinks = linksQuery.data?.items || [];
  const selectedLink = allLinks.find((l) => l.id === linkId) || null;
  const filter = linkId ? { link_id: linkId } : {};

  const overviewQuery = useQuery({ queryKey: qk.analyticsOverview(linkId), queryFn: () => getOverview(filter) });
  const summaryQuery = useQuery({ queryKey: qk.summary(), queryFn: getSummary, enabled: !linkId });
  const clicksQuery = useQuery({ queryKey: qk.analyticsClicks(30, linkId), queryFn: () => getClicks(30, filter) });
  const topLinksQuery = useQuery({ queryKey: qk.analyticsTopLinks(6, linkId), queryFn: () => getTopLinks(6, filter) });
  const countriesQuery = useQuery({ queryKey: qk.analyticsCountries(6, linkId), queryFn: () => getCountries(6, filter) });

  const overview = overviewQuery.data || { total_clicks: 0, unique_visitors: 0 };
  const clicks = Array.isArray(clicksQuery.data) ? clicksQuery.data : clicksQuery.data?.points || [];
  const topLinks = Array.isArray(topLinksQuery.data) ? topLinksQuery.data : topLinksQuery.data?.items || [];
  const countries = Array.isArray(countriesQuery.data) ? countriesQuery.data : countriesQuery.data?.items || [];
  const clicks30d = clicks.reduce((sum, point) => sum + (point.clicks || 0), 0);

  function setLink(next) {
    const params = new URLSearchParams(searchParams.toString());
    if (!next || next === "all") params.delete("linkId");
    else params.set("linkId", next);
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname);
  }

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[0.65rem] tracking-wider text-muted-foreground uppercase">Analytics</p>
          <h1 className="mt-1.5 font-heading text-2xl font-bold tracking-tight sm:text-3xl">
            {selectedLink ? (selectedLink.title || selectedLink.slug) : "Performance"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {selectedLink ? <>Analytics for <span className="font-mono text-foreground/80">{shortLinkLabel(selectedLink.slug)}</span></> : "Clicks and top links across all your links."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={linkId || "all"} onValueChange={setLink}>
            <SelectTrigger className="h-10! w-full rounded-lg bg-background px-3 sm:w-64">
              <ChartNoAxesColumnIcon className="text-muted-foreground" aria-hidden="true" />
              <SelectValue placeholder="All links" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All links</SelectItem>
              {allLinks.map((l) => (
                <SelectItem key={l.id} value={l.id}>{l.title || shortLinkLabel(l.slug)}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {linkId ? <Button asChild variant="ghost" size="sm"><Link href="/dashboard/analytics">View all</Link></Button> : null}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total clicks" value={formatNumber(overview.total_clicks || 0)} />
        <StatCard label="Last 30 days" value={formatNumber(clicks30d)} />
        <StatCard label={linkId ? "Status" : "Links"} value={linkId ? (selectedLink?.status || "—") : formatNumber(summaryQuery.data?.total_links || 0)} />
      </div>

      <ClicksChart data={clicks} />

      <div className="grid gap-6 lg:grid-cols-2">
        <TopLinksPanel links={topLinks} />
        <CountriesPanel countries={countries} />
      </div>
    </>
  );
}
