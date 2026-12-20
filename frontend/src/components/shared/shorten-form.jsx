"use client";

import { useSyncExternalStore, useState } from "react";
import Link from "next/link";
import { ArrowRightIcon, CheckIcon, CopyIcon, LinkIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { createLink, getApiErrorMessage } from "@/lib/api";
import { shortLinkLabel, shortLinkUrl } from "@/lib/config";
import { getToken } from "@/lib/session";
import { cn } from "@/lib/utils";

export function ShortenForm({ className }) {
  const [url, setUrl] = useState("");
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);
  const [pending, setPending] = useState(false);
  const isSignedIn = useSyncExternalStore(
    (onStoreChange) => {
      if (typeof window === "undefined") return () => {};
      window.addEventListener("storage", onStoreChange);
      return () => window.removeEventListener("storage", onStoreChange);
    },
    () => Boolean(getToken()),
    () => false
  );

  async function handleSubmit(event) {
    event.preventDefault();

    if (!url.trim()) {
      toast.error("Paste a link first");
      return;
    }

    setPending(true);
    try {
      const data = await createLink({ url: url.trim() });
      const link = data.link;
      setResult({
        short: shortLinkLabel(link.slug),
        href: shortLinkUrl(link.slug),
        destination: link.url,
      });
      setCopied(false);
      setUrl("");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not shorten link"));
    } finally {
      setPending(false);
    }
  }

  async function copyLink() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.href);
      setCopied(true);
      toast.success("Copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy");
    }
  }

  return (
    <div className={cn("w-full", className)}>
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-foreground/12 bg-card p-2 shadow-hard-sm"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <InputGroup className="h-12 flex-1 rounded-xl border-transparent bg-transparent shadow-none dark:bg-transparent">
            <InputGroupAddon className="pl-3">
              <LinkIcon aria-hidden="true" />
            </InputGroupAddon>
            <InputGroupInput
              id="hero-url"
              type="url"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              placeholder="Paste a long link"
              aria-label="URL to shorten"
              className="h-12 text-[0.95rem] md:text-[0.95rem]"
            />
          </InputGroup>

          <Button type="submit" size="2xl" className="w-full sm:w-auto" disabled={pending}>
            {pending ? "Shortening…" : "Shorten"}
            {!pending ? <ArrowRightIcon data-icon="inline-end" aria-hidden="true" /> : null}
          </Button>
        </div>
      </form>

      {result ? (
        <div
          className="mt-3 flex flex-col gap-3 rounded-2xl border border-primary/60 bg-accent p-3"
          role="status"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Short link</p>
              <a
                href={result.href}
                target="_blank"
                rel="noreferrer noopener"
                className="block truncate font-mono text-sm font-semibold text-foreground underline-offset-4 hover:underline"
              >
                {result.short}
              </a>
            </div>
            <div className="flex shrink-0 gap-2">
              <Button type="button" variant="outline" size="lg" onClick={copyLink} className="bg-card">
                {copied ? <CheckIcon data-icon="inline-start" aria-hidden="true" /> : <CopyIcon data-icon="inline-start" aria-hidden="true" />}
                {copied ? "Copied" : "Copy"}
              </Button>
              {isSignedIn ? (
                <Button type="button" size="lg" asChild>
                  <Link href="/dashboard">
                    Dashboard
                    <ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
                  </Link>
                </Button>
              ) : null}
            </div>
          </div>

          {!isSignedIn ? (
            <div className="flex flex-col gap-2 border-t border-primary/20 pt-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-muted-foreground">
                Want analytics or a QR code for this link? Sign in to manage it.
              </p>
              <div className="flex gap-2">
                <Button type="button" size="sm" asChild>
                  <Link href={`/login?next=${encodeURIComponent("/dashboard")}`}>Sign in</Link>
                </Button>
                <Button type="button" size="sm" variant="outline" asChild>
                  <Link href="/register">Create account</Link>
                </Button>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
