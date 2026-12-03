"use client";

import { useActionState, useRef, useState } from "react";
import type { LibraryAsset } from "@/lib/admin-data";
import type { Project } from "@/lib/types";
import { saveProject } from "@/app/admin/actions/content";
import { PROJECT_CATEGORIES } from "@/lib/constants";
import { slugify } from "@/lib/utils";
import { Field, Panel, Select, TextArea } from "./ui";
import { MarkdownField } from "./MarkdownField";
import { MediaPicker } from "./MediaPicker";
import { GalleryEditor, type GalleryEntry } from "./GalleryEditor";
import { DangerZone, EditorHeader, useFormFeedback } from "./FormChrome";
import { DeletedToast } from "./DeletedToast";

export type ProjectFormData = Partial<Project> & { cover?: LibraryAsset | null; video?: LibraryAsset | null; poster?: LibraryAsset | null; gallery?: GalleryEntry[] };

export function ProjectForm({ initial }: { initial: ProjectFormData }) {
  const [state, action, pending] = useActionState(saveProject, { ok: false, message: "" });
  const form = useRef<HTMLFormElement>(null);
  const { dirty, markDirty } = useFormFeedback(state, form);
  const [title, setTitle] = useState(initial.title ?? "");
  const [slug, setSlug] = useState(initial.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(!!initial.slug);
  const e = state.errors ?? {};
  const isNew = !initial.id;
  const status = state.data?.status ?? initial.status ?? "draft";

  return (
    <form ref={form} action={action} onChange={markDirty} noValidate>
      <DeletedToast />
      {initial.id && <input type="hidden" name="id" value={initial.id} />}
      <input type="hidden" name="status" value={status} />
      <EditorHeader backHref="/admin/portfolio" backLabel="Portfolio" title={isNew ? "New project" : title || "Untitled"} status={status} dirty={dirty} pending={pending} isNew={isNew} previewHref={initial.id ? `/admin/preview/project/${initial.id}` : undefined} />

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Panel title="Basics">
            <Field label="Project title" name="title" required value={title} maxLength={200} error={e.title} onChange={(ev) => { setTitle(ev.target.value); if (!slugTouched) setSlug(slugify(ev.target.value)); }} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="URL slug" name="slug" value={slug} error={e.slug} hint={`jezka.com/work/${slug || "…"}`} onChange={(ev) => { setSlugTouched(true); setSlug(ev.target.value); }} />
              <Field label="Short subtitle (optional)" name="subtitle" defaultValue={initial.subtitle} maxLength={200} error={e.subtitle} />
            </div>
            <TextArea label="Card summary" name="summary" defaultValue={initial.summary} maxLength={300} rows={2} error={e.summary} hint="One or two sentences shown on project cards." />
          </Panel>

          <Panel title="Case study" description="Write in Markdown. Empty sections are hidden on the website. Only include results you can verify.">
            <MarkdownField name="overview" label="Overview" defaultValue={initial.overview} onChange={markDirty} rows={6} />
            <MarkdownField name="challenge" label="Challenge" defaultValue={initial.challenge} onChange={markDirty} rows={5} />
            <MarkdownField name="objectives" label="Objectives" defaultValue={initial.objectives} onChange={markDirty} rows={4} />
            <MarkdownField name="strategy" label="Strategy" defaultValue={initial.strategy} onChange={markDirty} rows={5} />
            <MarkdownField name="execution" label="Process / execution" defaultValue={initial.execution} onChange={markDirty} rows={6} />
            <MarkdownField name="deliverables" label="Deliverables" defaultValue={initial.deliverables} onChange={markDirty} rows={4} />
            <MarkdownField name="results" label="Results / metrics (optional)" defaultValue={initial.results} onChange={markDirty} rows={4} hint="Only real, verifiable outcomes." />
          </Panel>

          <Panel title="Gallery" description="Images shown at the bottom of the case study, in this order.">
            <GalleryEditor name="gallery" initial={initial.gallery ?? []} onChange={markDirty} />
          </Panel>

          <Panel title="Video (optional)" description="Upload a video file, or paste a YouTube/Vimeo link. Videos never autoplay.">
            <MediaPicker name="video_asset_id" label="Video file" kind="video" initial={initial.video ?? null} onChange={markDirty} />
            <Field label="…or video link" name="video_url" type="url" defaultValue={initial.video_url} placeholder="https://www.youtube.com/watch?v=…" error={e.video_url} />
            <div className="grid gap-4 sm:grid-cols-2">
              <MediaPicker name="video_poster_asset_id" label="Poster image" initial={initial.poster ?? null} onChange={markDirty} />
              <Select label="Aspect ratio" name="video_aspect" defaultValue={initial.video_aspect ?? "16:9"} options={[{ value: "16:9", label: "16:9 — landscape" }, { value: "9:16", label: "9:16 — vertical" }]} />
            </div>
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title="Cover image">
            <MediaPicker name="cover_asset_id" label="Cover" initial={initial.cover ?? null} hint="Used on cards, the marquee and the page header." onChange={markDirty} />
          </Panel>
          <Panel title="Details">
            <Select label="Category" name="category" defaultValue={initial.category ?? PROJECT_CATEGORIES[0]} error={e.category} options={PROJECT_CATEGORIES.map((c) => ({ value: c, label: c }))} />
            <Field label="Tags" name="tags" defaultValue={initial.tags?.join(", ")} hint="Comma separated, e.g. Strategy, Instagram" />
            <Field label="Client / brand (optional)" name="client" defaultValue={initial.client} maxLength={120} />
            <div className="grid grid-cols-2 gap-3">
              <Field label="Year" name="year" type="number" inputMode="numeric" min={1990} max={2100} defaultValue={initial.year ?? ""} error={e.year} />
              <Field label="Display order" name="sort_order" type="number" defaultValue={initial.sort_order ?? 0} hint="Lower shows first" />
            </div>
            <Field label="My role" name="role" defaultValue={initial.role} maxLength={120} />
            <Field label="Services" name="services" defaultValue={initial.services?.join(", ")} hint="Comma separated" />
            <TextArea label="Collaboration credits (optional)" name="credits" defaultValue={initial.credits} rows={2} />
            <label className="flex min-h-[44px] items-center gap-3 text-sm text-espresso">
              <input type="checkbox" name="featured" defaultChecked={initial.featured} className="h-5 w-5 accent-mocha" />
              Feature on the homepage
            </label>
          </Panel>
          <Panel title="SEO" description="Leave blank to use the title and summary.">
            <Field label="SEO title" name="seo_title" defaultValue={initial.seo_title} maxLength={70} error={e.seo_title} />
            <TextArea label="Meta description" name="seo_description" defaultValue={initial.seo_description} maxLength={170} rows={3} error={e.seo_description} />
          </Panel>
          {initial.id && <DangerZone table="projects" id={initial.id} title={initial.title ?? ""} />}
        </div>
      </div>
    </form>
  );
}
