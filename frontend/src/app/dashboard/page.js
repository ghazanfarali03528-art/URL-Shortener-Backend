"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

import { CreateLinkForm } from "@/components/dashboard/create-link-form";
import { RecentLinksTable } from "@/components/dashboard/recent-links-table";
import { getSummary, listLinks } from "@/lib/api";
import { formatNumber } from "@/lib/format";
import { qk } from "@/lib/query-keys";

const EMPTY_SUMMARY = { total_links: 0, total_clicks: 0, active_links: 0 };

export default function DashboardPage() {
  const summaryQuery = useQuery({
    queryKey: qk.summary(),
    queryFn: getSummary,
  });
  const linksQuery = useQuery({
    queryKey: qk.links({ page: 1, page_size: 6, sort: "newest" }),
    queryFn: () => listLinks({ page: 1, page_size: 6, sort: "newest" }),
  });

  const summary = summaryQuery.data || EMPTY_SUMMARY;
  const links = linksQuery.data?.items || [];
  const stats = [
    { label: "Links", value: formatNumber(summary.total_links) },
    { label: "Clicks", value: formatNumber(summary.total_clicks) },
    { label: "Active", value: formatNumber(summary.active_links) },
  ];

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[0.65rem] tracking-wider text-muted-foreground uppercase">
            Overview
          </p>
          <h1 className="mt-1.5 font-heading text-2xl font-bold tracking-tight sm:text-3xl">
            Create a short link
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Paste a long URL, then share the short one.
          </p>
        </div>
        <dl className="flex flex-wrap gap-x-5 gap-y-2">
          {stats.map((item) => (
            <div key={item.label} className="flex items-baseline gap-1.5">
              <dt className="text-xs text-muted-foreground">{item.label}</dt>
              <dd className="font-mono text-sm font-semibold tabular-nums">{item.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <CreateLinkForm />

      <div className="flex items-center justify-between gap-3">
        <h2 className="font-heading text-base font-semibold tracking-tight">Recent links</h2>
        <Link
          href="/dashboard/links"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          View all
          <ArrowRightIcon className="size-4" aria-hidden="true" />
        </Link>
      </div>

      <RecentLinksTable links={links} loading={linksQuery.isPending} />
    </>
  );
}
