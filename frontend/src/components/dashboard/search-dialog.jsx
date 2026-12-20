"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  ChartNoAxesColumnIcon,
  CornerDownLeftIcon,
  LayoutDashboardIcon,
  LinkIcon,
  PlusIcon,
  SearchIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Kbd } from "@/components/ui/kbd";
import { listLinks } from "@/lib/api";
import { shortLinkLabel } from "@/lib/config";
import { formatNumber } from "@/lib/format";
import { qk } from "@/lib/query-keys";

const QUICK_ACTIONS = [
  { label: "Create link", href: "/dashboard#create-link", icon: PlusIcon },
  { label: "Overview", href: "/dashboard", icon: LayoutDashboardIcon },
  { label: "All links", href: "/dashboard/links", icon: LinkIcon },
  { label: "Analytics", href: "/dashboard/analytics", icon: ChartNoAxesColumnIcon },
];

export function SearchDialog() {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [debounced, setDebounced] = React.useState("");
  const openRef = React.useRef(false);

  React.useEffect(() => { openRef.current = open; }, [open]);

  React.useEffect(() => {
    function handleKeyDown(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (openRef.current) setOpen(false);
        else { setQuery(""); setOpen(true); }
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  React.useEffect(() => {
    const t = setTimeout(() => setDebounced(query.trim()), 200);
    return () => clearTimeout(t);
  }, [query]);

  const linksQuery = useQuery({
    queryKey: qk.links({ q: debounced, page: 1, page_size: 5, sort: "newest", scope: "search-dialog" }),
    queryFn: () => listLinks({ q: debounced, page: 1, page_size: 5, sort: "newest" }),
    enabled: open,
  });

  const links = linksQuery.data?.items || [];
  function openSearch() { setQuery(""); setOpen(true); }
  function handleOpenChange(next) { if (next) setQuery(""); setOpen(next); }

  const normalized = query.trim().toLowerCase();
  const actions = QUICK_ACTIONS.filter((action) => !normalized || action.label.toLowerCase().includes(normalized));
  const hasResults = actions.length > 0 || links.length > 0;

  function go(href) { setOpen(false); router.push(href); }

  function handleInputKeyDown(event) {
    if (event.key !== "Enter" || !normalized || !hasResults) return;
    event.preventDefault();
    if (actions.length > 0) go(actions[0].href);
    else if (links.length > 0) go(`/dashboard/links?q=${encodeURIComponent(links[0].slug)}`);
  }

  return (
    <>
      <button
        type="button"
        onClick={openSearch}
        className="hidden h-9 w-52 items-center gap-2 rounded-lg border border-border bg-card px-3 text-sm text-muted-foreground shadow-xs transition-colors outline-none hover:border-foreground/20 hover:text-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 lg:flex"
      >
        <SearchIcon className="size-4 shrink-0" aria-hidden="true" />
        <span className="flex-1 truncate text-left">Search links…</span>
        <Kbd className="bg-muted">⌘K</Kbd>
      </button>
      <Button type="button" variant="ghost" size="icon-lg" className="text-muted-foreground lg:hidden" aria-label="Search links" onClick={openSearch}>
        <SearchIcon />
      </Button>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent showCloseButton={false} className="gap-0 overflow-hidden p-0 sm:max-w-xl">
          <DialogTitle className="sr-only">Search</DialogTitle>
          <DialogDescription className="sr-only">Search links or jump to a page.</DialogDescription>

          <div className="flex items-center gap-2.5 border-b px-4">
            <SearchIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={handleInputKeyDown}
              placeholder="Search links…"
              aria-label="Search links"
              className="h-12 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
            <Kbd>Esc</Kbd>
          </div>

          <div className="max-h-[min(60vh,26rem)] overflow-y-auto p-2">
            {actions.length > 0 ? (
              <section aria-label="Quick actions">
                <p className="px-2.5 pt-2 pb-1.5 font-mono text-[0.65rem] tracking-wider text-muted-foreground uppercase">Jump to</p>
                <ul>
                  {actions.map((action) => (
                    <li key={action.href}>
                      <button type="button" onClick={() => go(action.href)} className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm outline-none transition-colors hover:bg-muted focus-visible:bg-muted">
                        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted text-foreground"><action.icon className="size-4" aria-hidden="true" /></span>
                        <span className="flex-1 truncate font-medium">{action.label}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {links.length > 0 ? (
              <section aria-label="Links" className="mt-2">
                <p className="px-2.5 pt-2 pb-1.5 font-mono text-[0.65rem] tracking-wider text-muted-foreground uppercase">{normalized ? "Links" : "Recent links"}</p>
                <ul>
                  {links.map((link) => (
                    <li key={link.id}>
                      <button type="button" onClick={() => go(`/dashboard/links?q=${encodeURIComponent(link.slug)}`)} className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left outline-none transition-colors hover:bg-muted focus-visible:bg-muted">
                        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground"><LinkIcon className="size-4" aria-hidden="true" /></span>
                        <span className="grid min-w-0 flex-1 leading-tight">
                          <span className="truncate text-sm font-medium">{link.title || link.slug}</span>
                          <span className="truncate font-mono text-[0.7rem] text-muted-foreground">{shortLinkLabel(link.slug)}</span>
                        </span>
                        <span className="shrink-0 font-mono text-xs text-muted-foreground tabular-nums">{formatNumber(link.clicks || 0)}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {!hasResults ? (
              <div className="flex flex-col items-center gap-1 px-4 py-10 text-center">
                <p className="text-sm font-medium">{linksQuery.isFetching ? "Searching…" : "No results"}</p>
                <p className="text-xs text-muted-foreground">Try a title or slug.</p>
              </div>
            ) : null}
          </div>

          <div className="border-t bg-muted/40 px-4 py-2 text-[0.7rem] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5"><Kbd><CornerDownLeftIcon aria-hidden="true" /></Kbd>open</span>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
