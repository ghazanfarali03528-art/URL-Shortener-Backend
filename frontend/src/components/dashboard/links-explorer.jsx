"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ArrowUpDownIcon, ChevronLeftIcon, ChevronRightIcon, ChartNoAxesColumnIcon, SearchIcon, SearchXIcon, XIcon } from "lucide-react";
import Link from "next/link";

import { CopyLinkButton } from "@/components/dashboard/copy-link-button";
import { LinkRowActions } from "@/components/dashboard/link-row-actions";
import { LinkStatusBadge } from "@/components/dashboard/link-status-badge";
import { QrCodeButton } from "@/components/shared/qr-code-button";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listLinks } from "@/lib/api";
import { shortLinkLabel, shortLinkUrl } from "@/lib/config";
import { formatNumber } from "@/lib/format";
import { qk } from "@/lib/query-keys";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 8;
const FILTERS = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "paused", label: "Paused" },
  { value: "expired", label: "Expired" },
];
const SORTS = [
  { value: "newest", label: "Newest" },
  { value: "clicks", label: "Most clicks" },
  { value: "az", label: "A–Z" },
];
const HEAD_CLASS = "h-10 px-4 text-[0.65rem] font-medium tracking-wider text-muted-foreground! uppercase";

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function LinksExplorer() {
  return (
    <React.Suspense fallback={<ExplorerFallback />}>
      <ExplorerWithParams />
    </React.Suspense>
  );
}

function ExplorerFallback() {
  return (
    <section aria-hidden="true" className="overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10">
      <div className="flex gap-3 p-4 sm:p-5">
        <div className="h-10 w-64 animate-pulse rounded-lg bg-muted" />
        <div className="ml-auto h-10 w-48 animate-pulse rounded-lg bg-muted" />
      </div>
      <div className="space-y-px border-t border-border/70">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="flex items-center gap-3 px-5 py-4">
            <div className="h-4 w-48 animate-pulse rounded bg-muted" />
            <div className="ml-auto h-4 w-16 animate-pulse rounded bg-muted" />
          </div>
        ))}
      </div>
    </section>
  );
}

function ExplorerWithParams() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";
  return <ExplorerInner key={initialQuery} initialQuery={initialQuery} />;
}

function ExplorerInner({ initialQuery }) {
  const [status, setStatus] = React.useState("all");
  const [query, setQuery] = React.useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = React.useState(initialQuery);
  const [sort, setSort] = React.useState("newest");
  const [page, setPage] = React.useState(1);

  React.useEffect(() => {
    const timeout = setTimeout(() => setDebouncedQuery(query.trim()), 250);
    return () => clearTimeout(timeout);
  }, [query]);

  const params = { q: debouncedQuery, status, sort, page, page_size: PAGE_SIZE };
  const listQuery = useQuery({
    queryKey: qk.links(params),
    queryFn: () => listLinks(params),
    placeholderData: keepPreviousData,
  });

  const countsQuery = useQuery({
    queryKey: qk.linkCounts(),
    queryFn: async () => {
      const [all, active, paused, expired] = await Promise.all([
        listLinks({ page: 1, page_size: 1, status: "all" }),
        listLinks({ page: 1, page_size: 1, status: "active" }),
        listLinks({ page: 1, page_size: 1, status: "paused" }),
        listLinks({ page: 1, page_size: 1, status: "expired" }),
      ]);
      return {
        all: all?.total || 0,
        active: active?.total || 0,
        paused: paused?.total || 0,
        expired: expired?.total || 0,
      };
    },
  });

  const items = listQuery.data?.items || [];
  const total = listQuery.data?.total || 0;
  const counts = countsQuery.data || { all: 0, active: 0, paused: 0, expired: 0 };
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const loading = listQuery.isPending;
  const fetching = listQuery.isFetching && !listQuery.isPending;

  function changeStatus(next) { setStatus(next); setPage(1); }
  function changeQuery(next) { setQuery(next); setPage(1); }
  function changeSort(next) { setSort(next); setPage(1); }
  function clearFilters() { setStatus("all"); setQuery(""); setSort("newest"); setPage(1); }

  return (
    <section className="overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10">
      <div className="flex flex-col gap-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div role="group" aria-label="Filter by status" className="inline-flex h-10 items-center rounded-lg bg-muted p-1">
            {FILTERS.map((filter) => {
              const active = status === filter.value;
              return (
                <button
                  key={filter.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => changeStatus(filter.value)}
                  className={cn(
                    "inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/50 sm:px-3",
                    active ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {filter.label}
                  <span className="font-mono text-[0.65rem] tabular-nums opacity-70">{counts[filter.value]}</span>
                </button>
              );
            })}
          </div>

          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
            <InputGroup className="h-10 w-full rounded-lg bg-background sm:w-56">
              <InputGroupAddon><SearchIcon aria-hidden="true" /></InputGroupAddon>
              <InputGroupInput
                type="text"
                inputMode="search"
                autoComplete="off"
                spellCheck={false}
                placeholder="Search links"
                value={query}
                onChange={(event) => changeQuery(event.target.value)}
                aria-label="Search links"
                className="text-sm"
              />
              {query ? (
                <InputGroupAddon align="inline-end">
                  <InputGroupButton size="icon-xs" aria-label="Clear search" onClick={() => changeQuery("")}>
                    <XIcon aria-hidden="true" />
                  </InputGroupButton>
                </InputGroupAddon>
              ) : null}
            </InputGroup>

            <Select value={sort} onValueChange={changeSort}>
              <SelectTrigger aria-label="Sort" className="h-10! w-full rounded-lg bg-background px-3 sm:w-40">
                <ArrowUpDownIcon className="text-muted-foreground" aria-hidden="true" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SORTS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        {fetching ? <p className="text-xs text-muted-foreground">Updating…</p> : null}
      </div>

      {loading ? (
        <div className="border-t border-border/70 px-5 py-10 text-sm text-muted-foreground">Loading links…</div>
      ) : items.length === 0 ? (
        <div className="border-t border-border/70 px-4 py-10 sm:px-6">
          <Empty className="border-0 py-6">
            <EmptyHeader>
              <EmptyMedia variant="icon"><SearchXIcon aria-hidden="true" /></EmptyMedia>
              <EmptyTitle>No links found</EmptyTitle>
              <EmptyDescription>Try a different search or filter.</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button type="button" variant="outline" size="sm" onClick={clearFilters}>Clear filters</Button>
            </EmptyContent>
          </Empty>
        </div>
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow className="border-y border-border/70 bg-muted/40 hover:bg-muted/40">
                <TableHead className={`${HEAD_CLASS} px-5 sm:px-6`}>Link</TableHead>
                <TableHead className={HEAD_CLASS}>Clicks</TableHead>
                <TableHead className={`${HEAD_CLASS} hidden sm:table-cell`}>Status</TableHead>
                <TableHead className={`${HEAD_CLASS} hidden md:table-cell`}>Created</TableHead>
                <TableHead className={`${HEAD_CLASS} px-5 text-right sm:px-6`}><span className="sr-only">Actions</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((link) => (
                <TableRow key={link.id} className="border-border/60">
                  <TableCell className="px-5 py-3.5 sm:px-6">
                    <div className="flex items-center gap-3">
                      <Button asChild variant="ghost" size="icon-sm" className="shrink-0 text-muted-foreground hover:text-foreground" aria-label={`View analytics for ${link.title || link.slug}`}>
                        <Link href={`/dashboard/analytics?linkId=${encodeURIComponent(link.id)}`}>
                          <ChartNoAxesColumnIcon aria-hidden="true" />
                        </Link>
                      </Button>
                      <div className="min-w-0">
                        <Link href={`/dashboard/analytics?linkId=${encodeURIComponent(link.id)}`} className="block max-w-56 truncate text-sm font-medium hover:underline">
                          {link.title || link.slug}
                        </Link>
                        <p className="mt-0.5 max-w-56 truncate font-mono text-[0.7rem] text-muted-foreground">{shortLinkLabel(link.slug)}</p>
                      </div>
                      <div className="flex items-center gap-0.5">
                        <QrCodeButton value={shortLinkUrl(link.slug)} />
                        <CopyLinkButton value={shortLinkUrl(link.slug)} />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="px-4 py-3.5 font-mono text-sm font-semibold tabular-nums">{formatNumber(link.clicks || 0)}</TableCell>
                  <TableCell className="hidden px-4 py-3.5 sm:table-cell"><LinkStatusBadge status={link.status} /></TableCell>
                  <TableCell className="hidden px-4 py-3.5 text-sm whitespace-nowrap text-muted-foreground md:table-cell">{formatDate(link.created_at)}</TableCell>
                  <TableCell className="px-3 py-3.5 text-right sm:px-4"><LinkRowActions link={link} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 px-4 py-3 sm:px-5">
            <p className="text-xs text-muted-foreground">{total} {total === 1 ? "link" : "links"}</p>
            <div className="flex items-center gap-2">
              <Button type="button" variant="outline" size="icon-sm" aria-label="Previous page" disabled={currentPage === 1} onClick={() => setPage(Math.max(1, currentPage - 1))}>
                <ChevronLeftIcon />
              </Button>
              <span className="font-mono text-xs text-muted-foreground tabular-nums">{currentPage} / {totalPages}</span>
              <Button type="button" variant="outline" size="icon-sm" aria-label="Next page" disabled={currentPage === totalPages} onClick={() => setPage(Math.min(totalPages, currentPage + 1))}>
                <ChevronRightIcon />
              </Button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
