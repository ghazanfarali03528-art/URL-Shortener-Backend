"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowUpRightIcon,
  ChartNoAxesColumnIcon,
  LayoutDashboardIcon,
  LinkIcon,
  LogOutIcon,
  PlusIcon,
} from "lucide-react";

import { Logo } from "@/components/shared/logo";
import { clearToken } from "@/lib/session";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";

const NAV_ITEMS = [
  { title: "Overview", href: "/dashboard", icon: LayoutDashboardIcon },
  { title: "Links", href: "/dashboard/links", icon: LinkIcon },
  { title: "Analytics", href: "/dashboard/analytics", icon: ChartNoAxesColumnIcon },
];

const ITEM_CLASS =
  "h-10 rounded-lg px-3 text-sidebar-foreground/72 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground data-active:bg-primary! data-active:text-primary-foreground! data-active:hover:bg-primary/90! group-data-[collapsible=icon]:size-10! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0!";

export function AppSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { isMobile, setOpenMobile } = useSidebar();

  function closeMobile() {
    if (isMobile) setOpenMobile(false);
  }

  function handleSignOut() {
    clearToken();
    closeMobile();
    router.replace("/login");
    router.refresh();
  }

  function isActive(href) {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <Sidebar collapsible="icon" className="border-sidebar-border">
      <SidebarHeader className="px-3 pt-4 pb-3 group-data-[collapsible=icon]:px-2">
        <Link
          href="/dashboard"
          onClick={closeMobile}
          aria-label="snip dashboard"
          className="flex items-center rounded-lg px-1 outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
        >
          <Logo
            wordmarkClassName="text-sidebar-foreground group-data-[collapsible=icon]:hidden"
            markClassName="shadow-none ring-white/20 group-data-[collapsible=icon]:size-9!"
          />
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-2">
        <SidebarGroup className="p-0 pt-1">
          <p className="px-3 pb-2 font-mono text-[0.62rem] tracking-wider text-sidebar-foreground/45 uppercase group-data-[collapsible=icon]:hidden">
            Workspace
          </p>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1.5">
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  tooltip="Create link"
                  className="h-10 rounded-lg border border-primary/25 bg-primary/12 px-3 text-sidebar-foreground hover:bg-primary/18 group-data-[collapsible=icon]:size-10! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0!"
                >
                  <Link href="/dashboard#create-link" onClick={closeMobile}>
                    <PlusIcon aria-hidden="true" />
                    <span>Create link</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              {NAV_ITEMS.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={isActive(item.href)}
                    tooltip={item.title}
                    className={ITEM_CLASS}
                  >
                    <Link href={item.href} onClick={closeMobile}>
                      <item.icon aria-hidden="true" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-2">
        <SidebarMenu className="gap-1.5">
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              tooltip="Back to site"
              className={ITEM_CLASS}
            >
              <Link href="/" onClick={closeMobile}>
                <ArrowUpRightIcon aria-hidden="true" />
                <span>Back to site</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="Sign out"
              onClick={handleSignOut}
              className={ITEM_CLASS}
            >
              <LogOutIcon aria-hidden="true" />
              <span>Sign out</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
