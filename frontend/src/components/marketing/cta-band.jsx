import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

export function CtaBand() {
  return (
    <section className="pb-20 sm:pb-24 lg:pb-28">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-primary p-8 text-primary-foreground ring-1 ring-foreground/15 sm:p-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-dots-lime opacity-60"
          />
          <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-xl">
              <h2 className="text-balance font-heading text-3xl font-bold tracking-tight sm:text-4xl">
                Ready to shorten your first link?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-primary-foreground/75 sm:text-base">
                Create an account and start sharing cleaner links.
              </p>
            </div>
            <Button
              asChild
              size="2xl"
              className="bg-sidebar text-sidebar-foreground hover:bg-sidebar/90"
            >
              <Link href="/register">
                Get started
                <ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
