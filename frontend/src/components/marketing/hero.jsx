import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";

import { ShortenForm } from "@/components/shared/shorten-form";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-grid opacity-70 [mask-image:radial-gradient(ellipse_70%_65%_at_50%_0%,black,transparent)] dark:opacity-35" />
      </div>

      <div className="relative mx-auto w-full max-w-7xl px-4 pt-16 pb-20 sm:px-6 sm:pt-22 lg:px-8 lg:pt-28 lg:pb-24">
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <h1 className="font-heading text-[2.85rem] leading-[0.96] font-bold tracking-[-0.04em] text-balance sm:text-6xl lg:text-7xl">
            Long links
            <br />
            <span className="mt-1 inline-block text-primary dark:text-primary">
              cut short
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-balance text-base leading-relaxed text-muted-foreground sm:text-lg">
            Shorten a link, share it, and see where clicks come from.
          </p>

          <div className="mt-9 w-full max-w-2xl">
            <ShortenForm />
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button
              asChild
              variant="ghost"
              className="text-muted-foreground hover:text-foreground"
            >
              <Link href="/#how-it-works">
                See how it works
                <ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
