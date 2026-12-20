import Link from "next/link";

import { SiteFooter } from "@/components/marketing/site-footer";
import { SiteHeader } from "@/components/marketing/site-header";

export const metadata = {
  title: "Terms & Conditions",
  description: "Terms and conditions for the snip demo project.",
};

export default function TermsPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <p className="font-mono text-[0.68rem] tracking-wider text-muted-foreground uppercase">Legal</p>
          <h1 className="mt-3 font-heading text-4xl font-bold tracking-tight sm:text-5xl">Terms & Conditions</h1>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            snip is provided as a demonstration project for skills showcase and study purposes only.
          </p>

          <div className="mt-10 space-y-8 text-sm leading-relaxed text-muted-foreground">
            <div>
              <h2 className="font-heading text-lg font-semibold text-foreground">Demo use only</h2>
              <p className="mt-2">This app is intended for learning, testing, and portfolio demonstration. It is not offered as a production or commercial URL-shortening service.</p>
            </div>
            <div>
              <h2 className="font-heading text-lg font-semibold text-foreground">No warranties</h2>
              <p className="mt-2">The project is provided “as is” without warranties of availability, reliability, accuracy, or fitness for a particular purpose.</p>
            </div>
            <div>
              <h2 className="font-heading text-lg font-semibold text-foreground">Acceptable use</h2>
              <p className="mt-2">Do not use this demo for unlawful, harmful, abusive, or misleading content/links. The project owner may remove demo data or access at any time.</p>
            </div>
            <div>
              <h2 className="font-heading text-lg font-semibold text-foreground">Liability</h2>
              <p className="mt-2">Because this is a study/demo project, the creator is not responsible for loss or issues resulting from use of the demo.</p>
            </div>
          </div>

          <Link href="/" className="mt-10 inline-flex text-sm font-medium text-foreground underline-offset-4 hover:underline">
            Back to home
          </Link>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
