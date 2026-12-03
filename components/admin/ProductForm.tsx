"use client";

import { useActionState, useRef, useState } from "react";
import type { LibraryAsset } from "@/lib/admin-data";
import type { Product } from "@/lib/types";
import { saveProduct } from "@/app/admin/actions/content";
import { slugify } from "@/lib/utils";
import { Field, Panel, Select, TextArea } from "./ui";
import { MarkdownField } from "./MarkdownField";
import { MediaPicker } from "./MediaPicker";
import { GalleryEditor, type GalleryEntry } from "./GalleryEditor";
import { DangerZone, EditorHeader, useFormFeedback } from "./FormChrome";
import { DeletedToast } from "./DeletedToast";

export function ProductForm({ initial }: { initial: Partial<Product> & { cover?: LibraryAsset | null; gallery?: GalleryEntry[] } }) {
  const [state, action, pending] = useActionState(saveProduct, { ok: false, message: "" });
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
      <EditorHeader backHref="/admin/products" backLabel="Products" title={isNew ? "New product" : title || "Untitled"} status={status} dirty={dirty} pending={pending} isNew={isNew} previewHref={initial.id ? `/admin/preview/product/${initial.id}` : undefined} />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Panel title="Product">
            <Field label="Product name" name="title" required value={title} maxLength={200} error={e.title} onChange={(ev) => { setTitle(ev.target.value); if (!slugTouched) setSlug(slugify(ev.target.value)); }} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="URL slug" name="slug" value={slug} error={e.slug} hint={`jezka.com/shop/${slug || "…"}`} onChange={(ev) => { setSlugTouched(true); setSlug(ev.target.value); }} />
              <Field label="Category" name="category" defaultValue={initial.category} maxLength={60} placeholder="e.g. Templates" />
            </div>
            <Field label="Tagline" name="tagline" defaultValue={initial.tagline} maxLength={200} />
            <MarkdownField name="description" label="Description" defaultValue={initial.description} rows={8} onChange={markDirty} />
            <TextArea label="What’s included" name="included_items" defaultValue={initial.included_items?.join("\n")} rows={4} hint="One item per line. Describe only what is actually in the product." />
            <TextArea label="Benefits" name="benefits" defaultValue={initial.benefits?.join("\n")} rows={4} hint="One per line." />
          </Panel>
          <Panel title="Preview images" description="Mockups or screenshots of the real product.">
            <GalleryEditor name="gallery" initial={initial.gallery ?? []} onChange={markDirty} />
          </Panel>
        </div>
        <div className="space-y-6">
          <Panel title="Purchase">
            <div className="grid grid-cols-[1fr_96px] gap-3">
              <Field label="Price" name="price" inputMode="decimal" defaultValue={initial.price ?? ""} error={e.price} hint="0 = Free" />
              <Select label="Currency" name="currency" defaultValue={initial.currency ?? "IDR"} options={[{ value: "IDR", label: "IDR" }, { value: "USD", label: "USD" }]} />
            </div>
            <Field label="Lynk product URL" name="lynk_url" type="url" defaultValue={initial.lynk_url} placeholder="https://lynk.id/…" error={e.lynk_url} hint="The Buy button opens this in a new tab." />
            <Select label="Availability" name="availability" defaultValue={initial.availability ?? "available"} options={[{ value: "available", label: "Available" }, { value: "coming_soon", label: "Coming soon" }, { value: "sold_out", label: "Sold out" }]} />
            <Field label="Display order" name="sort_order" type="number" defaultValue={initial.sort_order ?? 0} hint="Lower shows first" />
          </Panel>
          <Panel title="Cover">
            <MediaPicker name="cover_asset_id" label="Cover image" initial={initial.cover ?? null} onChange={markDirty} />
          </Panel>
          <Panel title="SEO" description="Leave blank to use the name and tagline.">
            <Field label="SEO title" name="seo_title" defaultValue={initial.seo_title} maxLength={70} error={e.seo_title} />
            <TextArea label="Meta description" name="seo_description" defaultValue={initial.seo_description} maxLength={170} rows={3} error={e.seo_description} />
          </Panel>
          {initial.id && <DangerZone table="products" id={initial.id} title={initial.title ?? ""} />}
        </div>
      </div>
    </form>
  );
}
