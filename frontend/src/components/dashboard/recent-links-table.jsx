"use client";

import * as React from "react";
import Link from "next/link";
import { ChartNoAxesColumnIcon } from "lucide-react";

import { CopyLinkButton } from "@/components/dashboard/copy-link-button";
import { LinkRowActions } from "@/components/dashboard/link-row-actions";
import { LinkStatusBadge } from "@/components/dashboard/link-status-badge";
import { QrCodeButton } from "@/components/shared/qr-code-button";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { shortLinkLabel, shortLinkUrl } from "@/lib/config";
import { formatNumber } from "@/lib/format";

const HEAD_CLASS =
  "h-10 px-4 text-[0.65rem] font-medium tracking-wider text-muted-foreground! uppercase";

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function RecentLinksTable({ links = [], loading = false }) {
  return (
    <section className="overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10">
      <Table>
        <TableHeader>
          <TableRow className="border-y border-border/70 bg-muted/40 hover:bg-muted/40">
            <TableHead className={`${HEAD_CLASS} px-5 sm:px-6`}>Link</TableHead>
            <TableHead className={HEAD_CLASS}>Clicks</TableHead>
            <TableHead className={`${HEAD_CLASS} hidden sm:table-cell`}>Status</TableHead>
            <TableHead className={`${HEAD_CLASS} hidden md:table-cell`}>Created</TableHead>
            <TableHead className={`${HEAD_CLASS} px-5 text-right sm:px-6`}>
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            <TableRow>
              <TableCell colSpan={5} className="px-5 py-8 text-sm text-muted-foreground sm:px-6">
                Loading links…
              </TableCell>
            </TableRow>
          ) : links.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="px-5 py-8 text-sm text-muted-foreground sm:px-6">
                No links yet.
              </TableCell>
            </TableRow>
          ) : (
            links.map((link) => (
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
                      <p className="mt-0.5 truncate font-mono text-[0.7rem] text-muted-foreground">
                        {shortLinkLabel(link.slug)}
                      </p>
                    </div>
                    <div className="hidden items-center gap-0.5 sm:inline-flex">
                      <QrCodeButton value={shortLinkUrl(link.slug)} />
                      <CopyLinkButton value={shortLinkUrl(link.slug)} />
                    </div>
                  </div>
                </TableCell>
                <TableCell className="px-4 py-3.5 font-mono text-sm font-semibold tabular-nums">
                  {formatNumber(link.clicks || 0)}
                </TableCell>
                <TableCell className="hidden px-4 py-3.5 sm:table-cell">
                  <LinkStatusBadge status={link.status} />
                </TableCell>
                <TableCell className="hidden px-4 py-3.5 text-sm whitespace-nowrap text-muted-foreground md:table-cell">
                  {formatDate(link.created_at)}
                </TableCell>
                <TableCell className="px-3 py-3.5 text-right sm:px-4">
                  <LinkRowActions link={link} />
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </section>
  );
}
