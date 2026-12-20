"use client";

import { usePathname } from "next/navigation";

import { SearchDialog } from "@/components/dashboard/search-dialog";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";

const PAGE_META = {
  "/dashboard": "Overview",
  "/dashboard/links": "Links",
  "/dashboard/analytics": "Analytics",
};

export function DashboardTopbar() {
  const pathname = usePathname();
  const title = PAGE_META[pathname] ?? "Overview";

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-2 border-b border-border/70 bg-background/80 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
      <SidebarTrigger className="size-9 shrink-0 rounded-lg border border-border bg-card text-foreground shadow-xs" />
      <Separator orientation="vertical" className="mx-0.5 hidden h-5! sm:block" />
      <p className="min-w-0 flex-1 truncate font-heading text-sm font-semibold sm:text-base">
        {title}
      </p>
      <div className="flex shrink-0 items-center gap-1.5">
        <SearchDialog />
        <ThemeToggle className="text-muted-foreground hover:text-foreground" />
      </div>
    </header>
  );
}
