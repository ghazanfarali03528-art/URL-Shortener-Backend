"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRightIcon,
  ChevronDownIcon,
  CircleCheckIcon,
  ExternalLinkIcon,
  LinkIcon,
  PlusIcon,
  SlidersHorizontalIcon,
  TagIcon,
  XIcon,
} from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { CopyLinkButton } from "@/components/dashboard/copy-link-button";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createLink, getApiErrorMessage } from "@/lib/api";
import { shortLinkLabel, shortLinkUrl } from "@/lib/config";
import { slugify } from "@/lib/format";
import { qk } from "@/lib/query-keys";
import { cn } from "@/lib/utils";

const EXPIRY_OPTIONS = [
  { value: "never", label: "Never" },
  { value: "24h", label: "In 24 hours" },
  { value: "7d", label: "In 7 days" },
  { value: "30d", label: "In 30 days" },
];

function expiryToIso(value) {
  if (value === "never") return null;
  const now = new Date();
  const hours = value === "24h" ? 24 : value === "7d" ? 24 * 7 : 24 * 30;
  now.setHours(now.getHours() + hours);
  return now.toISOString();
}

export function CreateLinkForm() {
  const queryClient = useQueryClient();
  const [url, setUrl] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [title, setTitle] = React.useState("");
  const [tags, setTags] = React.useState("");
  const [expiry, setExpiry] = React.useState("never");
  const [clickLimit, setClickLimit] = React.useState("");
  const [advanced, setAdvanced] = React.useState(false);
  const [result, setResult] = React.useState(null);

  const typedSlug = slugify(slug).replace(/-+$/g, "");
  const preview = typedSlug ? shortLinkLabel(typedSlug) : shortLinkLabel("your-link");

  const createMutation = useMutation({
    mutationFn: (payload) => createLink(payload),
    onMutate: async (payload) => {
      await queryClient.cancelQueries({ queryKey: qk.linksRoot() });
      await queryClient.cancelQueries({ queryKey: qk.summary() });
      const previousLinks = queryClient.getQueriesData({ queryKey: qk.linksRoot() });
      const previousSummary = queryClient.getQueryData(qk.summary());
      const tempId = `temp-${Date.now()}`;
      const optimistic = {
        id: tempId,
        slug: payload.custom_slug || "new-link",
        url: payload.url,
        title: payload.title || null,
        tags: payload.tags || [],
        clicks: 0,
        status: "active",
        created_at: new Date().toISOString(),
        expiry: payload.expiry,
        click_limit: payload.click_limit,
        __optimistic: true,
      };

      queryClient.setQueriesData({ queryKey: qk.linksRoot() }, (old) => {
        if (!old?.items) return old;
        return { ...old, items: [optimistic, ...old.items].slice(0, old.page_size || old.items.length + 1), total: (old.total || 0) + 1 };
      });
      queryClient.setQueryData(qk.summary(), (old) =>
        old ? { ...old, total_links: (old.total_links || 0) + 1, active_links: (old.active_links || 0) + 1 } : old
      );

      return { previousLinks, previousSummary, tempId };
    },
    onError: (error, _payload, context) => {
      for (const [key, data] of context?.previousLinks || []) queryClient.setQueryData(key, data);
      if (context?.previousSummary !== undefined) queryClient.setQueryData(qk.summary(), context.previousSummary);
      toast.error(getApiErrorMessage(error, "Could not create link"));
    },
    onSuccess: (data, _payload, context) => {
      const link = data.link;
      queryClient.setQueriesData({ queryKey: qk.linksRoot() }, (old) => {
        if (!old?.items) return old;
        const items = old.items.map((item) => (item.id === context?.tempId ? link : item));
        const seen = new Set();
        return { ...old, items: items.filter((item) => (seen.has(item.id) ? false : (seen.add(item.id), true))) };
      });
      setResult({
        shortUrl: shortLinkUrl(link.slug),
        display: shortLinkLabel(link.slug),
        destination: link.url,
      });
      toast.success("Link created");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: qk.linksRoot() });
      queryClient.invalidateQueries({ queryKey: qk.summary() });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
    },
  });

  function resetAll() {
    setUrl("");
    setSlug("");
    setTitle("");
    setTags("");
    setExpiry("never");
    setClickLimit("");
    setAdvanced(false);
    setResult(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!url.trim()) {
      toast.error("Paste a URL first");
      document.getElementById("link-url")?.focus();
      return;
    }
    const payload = {
      url: url.trim(),
      custom_slug: typedSlug || null,
      title: title.trim() || null,
      tags: tags.split(",").map((tag) => tag.trim()).filter(Boolean),
      expiry: expiryToIso(expiry),
      click_limit: clickLimit ? Number(clickLimit) : null,
    };
    createMutation.mutate(payload);
  }

  if (result) {
    return (
      <div id="create-link" className="scroll-mt-24">
        <div className="flex flex-col gap-5 rounded-2xl bg-card p-5 ring-1 ring-foreground/10 sm:p-6">
          <div className="flex items-start gap-3">
            <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground ring-1 ring-foreground/10">
              <CircleCheckIcon className="size-5" />
            </span>
            <div className="min-w-0">
              <h2 className="font-heading text-lg font-semibold tracking-tight">Short link ready</h2>
              <a href={result.shortUrl} target="_blank" rel="noreferrer noopener" className="mt-1 block truncate font-mono text-sm text-foreground underline-offset-4 hover:underline">
                {result.display}
              </a>
              <p className="mt-1 truncate text-xs text-muted-foreground">{result.destination}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <CopyLinkButton value={result.shortUrl} label="Copy link" showLabel variant="default" size="lg" className="px-3.5 font-semibold" />
            <Button asChild variant="outline" size="lg" className="px-3.5">
              <a href={result.destination} target="_blank" rel="noreferrer noopener">
                <ExternalLinkIcon data-icon="inline-start" aria-hidden="true" />
                Open destination
              </a>
            </Button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-4">
            <Button type="button" variant="outline" size="lg" className="px-3.5" onClick={resetAll}>
              <PlusIcon data-icon="inline-start" aria-hidden="true" />
              Create another
            </Button>
            <Button asChild variant="ghost" size="lg" className="px-3.5">
              <Link href="/dashboard/links">
                View all links
                <ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div id="create-link" className="scroll-mt-24">
      <div className="rounded-2xl bg-card ring-1 ring-foreground/10">
        <div className="p-5 pb-0 sm:p-6 sm:pb-0">
          <div className="flex items-start gap-3">
            <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground ring-1 ring-foreground/10">
              <LinkIcon className="size-5" />
            </span>
            <div>
              <h2 className="font-heading text-lg font-semibold tracking-tight">New short link</h2>
              <p className="mt-0.5 text-sm text-muted-foreground">Paste a long URL. Add a custom name if you want.</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5 p-5 sm:p-6">
          <FieldGroup className="gap-4">
            <Field>
              <FieldLabel htmlFor="link-url">Destination URL</FieldLabel>
              <InputGroup className="h-11 rounded-xl bg-background">
                <InputGroupAddon><LinkIcon aria-hidden="true" /></InputGroupAddon>
                <InputGroupInput id="link-url" name="url" type="url" inputMode="url" autoComplete="off" spellCheck={false} placeholder="https://example.com/long-link" value={url} onChange={(event) => setUrl(event.target.value)} className="text-sm" />
                {url ? (
                  <InputGroupAddon align="inline-end">
                    <InputGroupButton size="icon-xs" aria-label="Clear URL" onClick={() => setUrl("")}><XIcon aria-hidden="true" /></InputGroupButton>
                  </InputGroupAddon>
                ) : null}
              </InputGroup>
            </Field>
            <Field>
              <FieldLabel htmlFor="link-slug">Custom name <span className="font-normal text-muted-foreground">(optional)</span></FieldLabel>
              <InputGroup className="h-11 rounded-xl bg-background">
                <InputGroupAddon><InputGroupText className="font-mono text-xs">/r/</InputGroupText></InputGroupAddon>
                <InputGroupInput id="link-slug" name="slug" autoComplete="off" spellCheck={false} placeholder="my-link" value={slug} onChange={(event) => setSlug(event.target.value)} className="font-mono text-sm" />
              </InputGroup>
              <FieldDescription className="text-xs">Letters, numbers, hyphens, underscores.</FieldDescription>
            </Field>
          </FieldGroup>

          <div className="rounded-xl border border-dashed border-foreground/20 bg-muted/40 px-4 py-3">
            <p className="font-mono text-[0.65rem] tracking-wider text-muted-foreground uppercase">Preview</p>
            <p className="mt-2 truncate font-mono text-sm font-semibold tracking-tight">{preview}</p>
          </div>

          <div className="border-t border-border/70 pt-4">
            <button type="button" onClick={() => setAdvanced((current) => !current)} aria-expanded={advanced} aria-controls="advanced-options" className="flex w-full items-center justify-between gap-3 rounded-lg text-left outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
              <span className="flex items-center gap-2 text-sm font-medium"><SlidersHorizontalIcon className="size-4 text-muted-foreground" aria-hidden="true" />Options</span>
              <ChevronDownIcon aria-hidden="true" className={cn("size-4 shrink-0 text-muted-foreground transition-transform duration-200", advanced && "rotate-180")} />
            </button>
            {advanced ? (
              <div id="advanced-options" className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="link-title">Title</FieldLabel>
                  <Input id="link-title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="My link" className="h-11 rounded-xl bg-background" />
                </Field>
                <Field>
                  <FieldLabel htmlFor="link-tags">Tags</FieldLabel>
                  <InputGroup className="h-11 rounded-xl bg-background">
                    <InputGroupAddon><TagIcon aria-hidden="true" /></InputGroupAddon>
                    <InputGroupInput id="link-tags" value={tags} onChange={(event) => setTags(event.target.value)} placeholder="marketing, social" className="text-sm" />
                  </InputGroup>
                </Field>
                <Field>
                  <FieldLabel htmlFor="link-expiry">Expiry</FieldLabel>
                  <Select value={expiry} onValueChange={setExpiry}>
                    <SelectTrigger id="link-expiry" className="h-11! w-full rounded-xl bg-background px-3"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {EXPIRY_OPTIONS.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field>
                  <FieldLabel htmlFor="link-limit">Click limit</FieldLabel>
                  <Input id="link-limit" type="number" min="1" inputMode="numeric" value={clickLimit} onChange={(event) => setClickLimit(event.target.value)} placeholder="Unlimited" className="h-11 rounded-xl bg-background" />
                </Field>
              </div>
            ) : null}
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-border/70 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground">You can pause or delete this link later.</p>
            <div className="flex flex-wrap items-center gap-2.5">
              <Button type="button" variant="ghost" size="xl" onClick={resetAll}>Clear</Button>
              <Button type="submit" size="xl" className="flex-1 px-5 font-semibold sm:flex-none" disabled={createMutation.isPending}>
                <PlusIcon data-icon="inline-start" aria-hidden="true" />
                {createMutation.isPending ? "Creating…" : "Create link"}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
