import * as React from "react";

import { AuthGuard } from "@/components/auth/auth-guard";
import { AppSidebar } from "@/components/dashboard/app-sidebar";
import { DashboardTopbar } from "@/components/dashboard/dashboard-topbar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

export const instant = false;

export const metadata = {
  title: "Dashboard",
  description: "Create and manage short links.",
};

export default function DashboardLayout({ children }) {
  return (
    <React.Suspense fallback={<div className="flex min-h-svh items-center justify-center bg-background px-6 text-sm text-muted-foreground">Loading…</div>}>
      <AuthGuard>
        <SidebarProvider
          defaultOpen
          className="bg-background"
          style={{ "--sidebar-width": "16.5rem" }}
        >
          <AppSidebar />
          <SidebarInset className="min-w-0">
            <DashboardTopbar />
            <div className="flex flex-1 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
              {children}
            </div>
          </SidebarInset>
        </SidebarProvider>
      </AuthGuard>
    </React.Suspense>
  );
}
