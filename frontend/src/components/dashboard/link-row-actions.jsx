"use client";

import * as React from "react";
import { EllipsisIcon, ExternalLinkIcon, PauseIcon, PencilIcon, PlayIcon, TrashIcon } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { deleteLink, getApiErrorMessage, updateLink } from "@/lib/api";
import { shortLinkLabel, shortLinkUrl } from "@/lib/config";
import { qk } from "@/lib/query-keys";

function toDateTimeLocal(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function fromDateTimeLocal(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export function LinkRowActions({ link }) {
  const queryClient = useQueryClient();
  const [editOpen, setEditOpen] = React.useState(false);
  const [form, setForm] = React.useState({ url: "", slug: "", title: "", tags: "", expiry: "", clickLimit: "" });
  const isPaused = link.status === "paused";
  const label = shortLinkLabel(link.slug);
  const href = shortLinkUrl(link.slug);

  function openEdit() {
    setForm({
      url: link.url || "",
      slug: link.slug || "",
      title: link.title || "",
      tags: (link.tags || []).join(", "),
      expiry: toDateTimeLocal(link.expiry),
      clickLimit: link.click_limit ?? "",
    });
    setEditOpen(true);
  }

  const toggleMutation = useMutation({
    mutationFn: () => updateLink(link.id, { status: isPaused ? "active" : "paused" }),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: qk.linksRoot() });
      await queryClient.cancelQueries({ queryKey: qk.summary() });
      const previous = queryClient.getQueriesData({ queryKey: qk.linksRoot() });
      const previousSummary = queryClient.getQueryData(qk.summary());
      const nextStatus = isPaused ? "active" : "paused";
      queryClient.setQueriesData({ queryKey: qk.linksRoot() }, (old) => {
        if (!old?.items) return old;
        return { ...old, items: old.items.map((item) => (item.id === link.id ? { ...item, status: nextStatus } : item)) };
      });
      queryClient.setQueryData(qk.summary(), (old) => {
        if (!old) return old;
        const delta = nextStatus === "active" ? 1 : -1;
        return { ...old, active_links: Math.max(0, (old.active_links || 0) + delta) };
      });
      return { previous, previousSummary };
    },
    onError: (error, _v, context) => {
      for (const [key, data] of context?.previous || []) queryClient.setQueryData(key, data);
      if (context?.previousSummary !== undefined) queryClient.setQueryData(qk.summary(), context.previousSummary);
      toast.error(getApiErrorMessage(error, "Could not update link"));
    },
    onSuccess: () => toast.success(isPaused ? "Link resumed" : "Link paused"),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: qk.linksRoot() });
      queryClient.invalidateQueries({ queryKey: qk.summary() });
    },
  });

  const editMutation = useMutation({
    mutationFn: (payload) => updateLink(link.id, payload),
    onMutate: async (payload) => {
      await queryClient.cancelQueries({ queryKey: qk.linksRoot() });
      const previous = queryClient.getQueriesData({ queryKey: qk.linksRoot() });
      queryClient.setQueriesData({ queryKey: qk.linksRoot() }, (old) => {
        if (!old?.items) return old;
        return { ...old, items: old.items.map((item) => (item.id === link.id ? { ...item, ...payload } : item)) };
      });
      return { previous };
    },
    onError: (error, _v, context) => {
      for (const [key, data] of context?.previous || []) queryClient.setQueryData(key, data);
      toast.error(getApiErrorMessage(error, "Could not update link"));
    },
    onSuccess: () => {
      toast.success("Link updated");
      setEditOpen(false);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: qk.linksRoot() });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteLink(link.id),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: qk.linksRoot() });
      await queryClient.cancelQueries({ queryKey: qk.summary() });
      const previous = queryClient.getQueriesData({ queryKey: qk.linksRoot() });
      const previousSummary = queryClient.getQueryData(qk.summary());
      queryClient.setQueriesData({ queryKey: qk.linksRoot() }, (old) => {
        if (!old?.items) return old;
        return { ...old, items: old.items.filter((item) => item.id !== link.id), total: Math.max(0, (old.total || 1) - 1) };
      });
      queryClient.setQueryData(qk.summary(), (old) =>
        old ? { ...old, total_links: Math.max(0, (old.total_links || 1) - 1), active_links: Math.max(0, (old.active_links || 0) - (link.status === "active" ? 1 : 0)) } : old
      );
      return { previous, previousSummary };
    },
    onError: (error, _v, context) => {
      for (const [key, data] of context?.previous || []) queryClient.setQueryData(key, data);
      if (context?.previousSummary !== undefined) queryClient.setQueryData(qk.summary(), context.previousSummary);
      toast.error(getApiErrorMessage(error, "Could not delete link"));
    },
    onSuccess: () => toast.success("Link deleted"),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: qk.linksRoot() });
      queryClient.invalidateQueries({ queryKey: qk.summary() });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
    },
  });

  const busy = toggleMutation.isPending || deleteMutation.isPending || editMutation.isPending;

  function handleEditSubmit(event) {
    event.preventDefault();
    const payload = {
      url: form.url.trim() || undefined,
      custom_slug: form.slug.trim() || undefined,
      title: form.title.trim() || null,
      tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
      expiry: fromDateTimeLocal(form.expiry),
      click_limit: form.clickLimit === "" ? null : Number(form.clickLimit),
    };
    editMutation.mutate(payload);
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${link.title || link.slug}`} className="text-muted-foreground hover:text-foreground data-[state=open]:bg-muted data-[state=open]:text-foreground" disabled={busy}>
            <EllipsisIcon />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuLabel className="truncate font-mono text-[0.65rem] font-normal text-muted-foreground">{label}</DropdownMenuLabel>
          <DropdownMenuItem asChild>
            <a href={href} target="_blank" rel="noreferrer noopener"><ExternalLinkIcon />Open short link</a>
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={openEdit} disabled={busy}>
            <PencilIcon />
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => toggleMutation.mutate()} disabled={busy}>
            {isPaused ? <PlayIcon /> : <PauseIcon />}
            {isPaused ? "Resume" : "Pause"}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onClick={() => deleteMutation.mutate()} disabled={busy}>
            <TrashIcon />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit link</DialogTitle>
            <DialogDescription className="truncate font-mono text-xs">{label}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="flex flex-col gap-4">
            <FieldGroup className="gap-4">
              <Field>
                <FieldLabel htmlFor={`edit-url-${link.id}`}>Destination URL</FieldLabel>
                <Input id={`edit-url-${link.id}`} type="url" value={form.url} onChange={(e) => setForm((f) => ({ ...f, url: e.target.value }))} placeholder="https://example.com" />
              </Field>
              <Field>
                <FieldLabel htmlFor={`edit-slug-${link.id}`}>Short name</FieldLabel>
                <Input id={`edit-slug-${link.id}`} value={form.slug} onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))} placeholder="my-link" className="font-mono" />
              </Field>
              <Field>
                <FieldLabel htmlFor={`edit-title-${link.id}`}>Title</FieldLabel>
                <Input id={`edit-title-${link.id}`} value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="My link" />
              </Field>
              <Field>
                <FieldLabel htmlFor={`edit-tags-${link.id}`}>Tags</FieldLabel>
                <Input id={`edit-tags-${link.id}`} value={form.tags} onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))} placeholder="marketing, social" />
              </Field>
              <Field>
                <FieldLabel htmlFor={`edit-expiry-${link.id}`}>Expiry</FieldLabel>
                <Input id={`edit-expiry-${link.id}`} type="datetime-local" value={form.expiry} onChange={(e) => setForm((f) => ({ ...f, expiry: e.target.value }))} />
              </Field>
              <Field>
                <FieldLabel htmlFor={`edit-limit-${link.id}`}>Click limit</FieldLabel>
                <Input id={`edit-limit-${link.id}`} type="number" min="1" value={form.clickLimit} onChange={(e) => setForm((f) => ({ ...f, clickLimit: e.target.value }))} placeholder="Unlimited" />
              </Field>
            </FieldGroup>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={editMutation.isPending}>{editMutation.isPending ? "Saving…" : "Save"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
