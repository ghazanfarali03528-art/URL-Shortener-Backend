"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRightIcon, CheckIcon } from "lucide-react";

import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import { pricingPlans } from "@/lib/demo-data";
import { cn } from "@/lib/utils";

const BILLING_OPTIONS = [
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
];

export function Pricing() {
  const [billing, setBilling] = useState("monthly");

  return (
    <section id="pricing" className="scroll-mt-24 py-20 sm:py-24 lg:py-28">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title="Simple pricing."
          description="This is a demo project. All plans are free for study use."
        />

        <div className="mt-8 flex justify-center">
          <div
            role="group"
            aria-label="Billing period"
            className="inline-flex items-center rounded-full border border-foreground/10 bg-card p-1"
          >
            {BILLING_OPTIONS.map((option) => {
              const active = billing === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setBilling(option.value)}
                  className={cn(
                    "inline-flex h-9 items-center rounded-full px-4 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                    active
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-12 grid items-stretch gap-5 lg:grid-cols-3">
          {pricingPlans.map((plan) => {
            const featured = Boolean(plan.popular);
            const price = billing === "monthly" ? plan.monthly : plan.yearly;

            return (
              <article
                key={plan.name}
                className={cn(
                  "flex flex-col rounded-2xl p-6 sm:p-7",
                  featured
                    ? "bg-sidebar text-sidebar-foreground ring-1 ring-white/15"
                    : "border border-foreground/10 bg-card"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-heading text-lg font-semibold tracking-tight">
                    {plan.name}
                  </h3>
                  {featured ? (
                    <span className="rounded-full bg-primary px-2.5 py-1 font-mono text-[0.6rem] font-semibold tracking-wider text-primary-foreground uppercase">
                      Popular
                    </span>
                  ) : null}
                </div>

                <p
                  className={cn(
                    "mt-2 text-sm",
                    featured ? "text-sidebar-foreground/65" : "text-muted-foreground"
                  )}
                >
                  {plan.description}
                </p>

                <div className="mt-7 flex items-end gap-1.5">
                  <span className="font-heading text-4xl font-bold tracking-tight">
                    $00
                  </span>
                  <span
                    className={cn(
                      "pb-1 text-sm",
                      featured ? "text-sidebar-foreground/60" : "text-muted-foreground"
                    )}
                  >
                    {price === 0 ? "forever" : "/ month"}
                  </span>
                </div>

                <ul className="mt-7 mb-8 flex flex-col gap-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-sm">
                      <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
                        <CheckIcon className="size-3" strokeWidth={3} aria-hidden="true" />
                      </span>
                      <span
                        className={
                          featured ? "text-sidebar-foreground/85" : "text-foreground/85"
                        }
                      >
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto">
                  <Button
                    asChild
                    size="xl"
                    variant={featured ? "default" : "outline"}
                    className="w-full"
                  >
                    <Link href="/register">
                      {plan.cta}
                      <ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
