import Link from "next/link";

import { SiteFooter } from "@/components/marketing/site-footer";
import { SiteHeader } from "@/components/marketing/site-header";

export const metadata = {
  title: "Privacy Policy",
  description: "Privacy policy for the snip demo project.",
};

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <p className="font-mono text-[0.68rem] tracking-wider text-muted-foreground uppercase">Legal</p>
          <h1 className="mt-3 font-heading text-4xl font-bold tracking-tight sm:text-5xl">Privacy Policy</h1>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            snip is a demonstration project created for skills showcase and study purposes only. It is not a commercial service.
          </p>

          <div className="mt-10 space-y-8 text-sm leading-relaxed text-muted-foreground">
            <div>
              <h2 className="font-heading text-lg font-semibold text-foreground">Information used</h2>
              <p className="mt-2">This demo may process information you provide, such as account details, links you shorten, and basic usage data needed to show analytics features.</p>
            </div>
            <div>
              <h2 className="font-heading text-lg font-semibold text-foreground">How it is used</h2>
              <p className="mt-2">Information is used only to demonstrate app functionality like authentication, link management, and analytics. It is not sold or used for advertising.</p>
            </div>
            <div>
              <h2 className="font-heading text-lg font-semibold text-foreground">Data safety</h2>
              <p className="mt-2">This is a study project and may not provide production-grade security, retention, or compliance guarantees. Do not submit sensitive personal information.</p>
            </div>
            <div>
              <h2 className="font-heading text-lg font-semibold text-foreground">Contact</h2>
              <p className="mt-2">For questions about this demo, use the project repository owner/contact where this project is shared.</p>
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
