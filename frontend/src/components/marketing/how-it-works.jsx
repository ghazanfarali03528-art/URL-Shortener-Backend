import { ChartLineIcon, LinkIcon, PenLineIcon } from "lucide-react";

import { SectionHeading } from "@/components/shared/section-heading";

const STEPS = [
  {
    number: "01",
    icon: LinkIcon,
    title: "Paste your long link",
    description: "Drop in any URL you want to share — a product page, form, profile, or campaign link.",
    detail: "Works with any valid https link.",
  },
  {
    number: "02",
    icon: PenLineIcon,
    title: "Create a short link",
    description: "snip generates a short link instantly. Add a custom name when you want something memorable.",
    detail: "You can also edit, pause, or delete it later.",
  },
  {
    number: "03",
    icon: ChartLineIcon,
    title: "Share and track clicks",
    description: "Share your link anywhere and watch performance from your dashboard.",
    detail: "See total clicks, top links, and countries.",
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-24 border-y border-border/70 bg-muted/35 py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title="Simple from start to share"
          description="Shorten a link in seconds, then keep track of how it performs."
        />

        <ol className="mt-12 grid gap-5 lg:grid-cols-3">
          {STEPS.map((step) => (
            <li
              key={step.number}
              className="rounded-2xl border border-foreground/10 bg-card p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <span className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground ring-1 ring-foreground/10">
                  <step.icon className="size-5" aria-hidden="true" />
                </span>
                <span className="font-mono text-xs text-muted-foreground">
                  {step.number}
                </span>
              </div>
              <h3 className="mt-5 font-heading text-lg font-semibold tracking-tight">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {step.description}
              </p>
              <p className="mt-4 border-t border-border/70 pt-4 text-xs text-foreground/75">
                {step.detail}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
