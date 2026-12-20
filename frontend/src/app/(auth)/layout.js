import Link from "next/link";

import { Logo } from "@/components/shared/logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";

export default function AuthLayout({ children }) {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <header className="flex items-center justify-between gap-4 px-4 py-5 sm:px-8">
        <Link
          href="/"
          aria-label="snip — home"
          className="rounded-md focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <Logo />
        </Link>
        <ThemeToggle />
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-8">
        <div className="w-full max-w-md">{children}</div>
      </main>

      <footer className="px-4 py-5 text-center text-xs text-muted-foreground sm:px-8">
        © 2026 snip
      </footer>
    </div>
  );
}
