"use client";

import { useActionState, useRef, useState } from "react";
import type { LibraryAsset } from "@/lib/admin-data";
import type { JournalPost } from "@/lib/types";
import { savePost } from "@/app/admin/actions/content";
import { JOURNAL_CATEGORIES } from "@/lib/constants";
import { readingMinutes, slugify } from "@/lib/utils";
import { Field, Panel, Select, TextArea } from "./ui";
import { MarkdownField } from "./MarkdownField";
import { MediaPicker } from "./MediaPicker";
import { DangerZone, EditorHeader, useFormFeedback } from "./FormChrome";
import { DeletedToast } from "./DeletedToast";

function toLocalInput(iso?: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export function PostForm({ initial }: { initial: Partial<JournalPost> & { cover?: LibraryAsset | null } }) {
  const [state, action, pending] = useActionState(savePost, { ok: false, message: "" });
  const form = useRef<HTMLFormElement>(null);
  const { dirty, markDirty } = useFormFeedback(state, form);
  const [title, setTitle] = useState(initial.title ?? "");
  const [slug, setSlug] = useState(initial.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(!!initial.slug);
  const [words, setWords] = useState(readingMinutes(initial.body ?? ""));
  const [date, setDate] = useState(toLocalInput(initial.published_at));
  const e = state.errors ?? {};
  const isNew = !initial.id;
  const status = state.data?.status ?? initial.status ?? "draft";

  return (
    <form
      ref={form}
      action={(fd) => {
        // send the publish date as an absolute ISO timestamp (browser timezone)
        const local = fd.get("published_at_local");
        fd.set("published_at", local ? new Date(String(local)).toISOString() : "");
        return action(fd);
      }}
      onChange={(ev) => { markDirty(); if ((ev.target as HTMLElement).getAttribute("name") === "body") setWords(readingMinutes((ev.target as unknown as HTMLTextAreaElement).value)); }}
      noValidate
    >
      <DeletedToast />
      {initial.id && <input type="hidden" name="id" value={initial.id} />}
      <input type="hidden" name="status" value={status} />
      <EditorHeader backHref="/admin/journal" backLabel="Journal" title={isNew ? "New article" : title || "Untitled"} status={status} dirty={dirty} pending={pending} isNew={isNew} previewHref={initial.id ? `/admin/preview/post/${initial.id}` : undefined} allowArchive={false} />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Panel title="Article">
            <Field label="Title" name="title" required value={title} maxLength={200} error={e.title} onChange={(ev) => { setTitle(ev.target.value); if (!slugTouched) setSlug(slugify(ev.target.value)); }} />
            <Field label="URL slug" name="slug" value={slug} error={e.slug} hint={`jezka.com/journal/${slug || "…"}`} onChange={(ev) => { setSlugTouched(true); setSlug(ev.target.value); }} />
            <TextArea label="Excerpt" name="excerpt" defaultValue={initial.excerpt} maxLength={400} rows={3} error={e.excerpt} hint="Shown on cards and as the intro." />
            <MarkdownField name="body" label="Body" defaultValue={initial.body} rows={18} onChange={markDirty} hint={`≈ ${words} min read · Markdown supported`} />
          </Panel>
        </div>
        <div className="space-y-6">
          <Panel title="Cover">
            <MediaPicker name="cover_asset_id" label="Cover image (optional)" initial={initial.cover ?? null} onChange={markDirty} hint="Without one, a typographic cover in brand colours is used." />
          </Panel>
          <Panel title="Details">
            <Select label="Category" name="category" defaultValue={initial.category ?? JOURNAL_CATEGORIES[0]} error={e.category} options={JOURNAL_CATEGORIES.map((c) => ({ value: c, label: c }))} />
            <Field label="Publish date" name="published_at_local" type="datetime-local" value={date} onChange={(ev) => setDate(ev.target.value)} hint="Leave empty to use the moment you publish. A future date schedules it." />
            <label className="flex min-h-[44px] items-center gap-3 text-sm text-espresso">
              <input type="checkbox" name="featured" defaultChecked={initial.featured} className="h-5 w-5 accent-mocha" />
              Featured article (only one at a time)
            </label>
          </Panel>
          <Panel title="SEO" description="Leave blank to use the title and excerpt.">
            <Field label="SEO title" name="seo_title" defaultValue={initial.seo_title} maxLength={70} error={e.seo_title} />
            <TextArea label="Meta description" name="seo_description" defaultValue={initial.seo_description} maxLength={170} rows={3} error={e.seo_description} />
          </Panel>
          {initial.id && <DangerZone table="journal_posts" id={initial.id} title={initial.title ?? ""} />}
        </div>
      </div>
    </form>
  );
}
