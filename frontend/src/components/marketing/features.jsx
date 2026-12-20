import { ChartNoAxesColumnIcon, LinkIcon, PenLineIcon, QrCodeIcon } from "lucide-react";

import { AreaChartSvg } from "@/components/shared/charts";
import { SectionHeading } from "@/components/shared/section-heading";

const CLICK_VALUES = [5240, 5980, 5610, 6840, 7420, 7010, 8120, 8940, 8460, 9620, 10480, 9860, 11240, 12180, 11640, 13240];

const FEATURES = [
  {
    icon: LinkIcon,
    title: "Short links",
    description: "Paste any long URL and get a clean short link you can share anywhere.",
    points: ["Instant redirect links", "Copy and share in one click"],
  },
  {
    icon: PenLineIcon,
    title: "Custom names",
    description: "Give important links a name people can read and remember.",
    points: ["Choose your own slug", "Edit details anytime"],
  },
  {
    icon: QrCodeIcon,
    title: "QR codes",
    description: "Generate a QR code for any short link when you need it offline.",
    points: ["Download as PNG", "Share from the dashboard"],
  },
  {
    icon: ChartNoAxesColumnIcon,
    title: "Click analytics",
    description: "See how your links perform with simple, useful analytics.",
    points: ["Total and recent clicks", "Top links and countries"],
  },
];

export function Features() {
  return (
    <section id="features" className="scroll-mt-24 py-20 sm:py-24 lg:py-28">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title="Everything you need"
          description="Create short links, manage them in one place, and understand what gets clicked."
        />

        <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {FEATURES.map((feature) => (
            <article
              key={feature.title}
              className="flex flex-col gap-5 rounded-2xl border border-foreground/10 bg-card p-6"
            >
              <span className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground ring-1 ring-foreground/10">
                <feature.icon className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-heading text-lg font-semibold tracking-tight">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>
              </div>

              <ul className="mt-auto space-y-2">
                {feature.points.map((point) => (
                  <li key={point} className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
                    {point}
                  </li>
                ))}
              </ul>

              {feature.title === "Click analytics" ? (
                <div className="rounded-xl border bg-muted/40 p-4">
                  <p className="text-xs text-muted-foreground">Clicks (last 30 days)</p>
                  <div className="mt-3 h-20">
                    <AreaChartSvg
                      values={CLICK_VALUES}
                      id="features-clicks"
                      lineClassName="stroke-foreground"
                      gradientFrom="var(--color-primary)"
                      gradientTo="var(--color-primary)"
                      gridClassName="stroke-foreground/10"
                    />
                  </div>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
