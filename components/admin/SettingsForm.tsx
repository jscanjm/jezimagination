"use client";

import { useActionState, useRef, useState } from "react";
import type { LibraryAsset } from "@/lib/admin-data";
import type { SiteContent, SiteSettings, TimelineItem } from "@/lib/types";
import { saveSettings } from "@/app/admin/actions/settings";
import { Field, Panel, Spinner, TextArea } from "./ui";
import { MarkdownField } from "./MarkdownField";
import { MediaPicker } from "./MediaPicker";
import { ListEditor } from "./ListEditor";
import { useFormFeedback } from "./FormChrome";
import { cn } from "@/lib/utils";

const TABS = ["Profile", "Homepage", "About page", "SEO"] as const;
const csv = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);
const timelineFields = [
  { key: "title" as const, label: "Title / role" },
  { key: "place" as const, label: "Organisation / school" },
  { key: "period" as const, label: "Period", placeholder: "2022 — Present" },
  { key: "note" as const, label: "Notes", multiline: true },
];
const blankTimeline: TimelineItem = { title: "", place: "", period: "", note: "" };

export function SettingsForm({ initial, images }: { initial: SiteSettings; images: { hero: LibraryAsset | null; about: LibraryAsset | null; og: LibraryAsset | null } }) {
  const [state, action, pending] = useActionState(saveSettings, { ok: false, message: "" });
  const form = useRef<HTMLFormElement>(null);
  const { dirty, markDirty } = useFormFeedback(state, form);
  const [tab, setTab] = useState<(typeof TABS)[number]>("Profile");
  const [c, setC] = useState<SiteContent>(initial.content);
  const e = state.errors ?? {};

  // Typed nested updater: upd("hero", { headline: "…" })
  function upd<K extends keyof SiteContent>(key: K, patch: Partial<SiteContent[K]> | SiteContent[K]) {
    setC((prev) => ({ ...prev, [key]: typeof prev[key] === "object" && !Array.isArray(prev[key]) ? { ...(prev[key] as object), ...(patch as object) } : patch }));
    markDirty();
  }

  return (
    <form ref={form} action={action} onChange={markDirty} noValidate>
      <input type="hidden" name="content" value={JSON.stringify(c)} />
      <div className="sticky top-14 z-20 -mx-4 mb-6 flex flex-col gap-3 border-b border-line bg-cream/95 px-4 py-3 backdrop-blur md:-mx-8 md:flex-row md:items-center md:justify-between md:px-8 lg:top-0">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl">Settings</h1>
          {dirty && <span className="text-xs text-amber-800">Unsaved changes</span>}
        </div>
        <div className="flex items-center gap-3">
          <div role="tablist" aria-label="Settings sections" className="flex gap-1 overflow-x-auto rounded-full bg-beige/60 p-1 text-sm">
            {TABS.map((t) => (
              <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={cn("min-h-[36px] shrink-0 rounded-full px-4", tab === t ? "bg-white text-espresso shadow-sm" : "text-muted")}>{t}</button>
            ))}
          </div>
          <button type="submit" disabled={pending} className="btn-primary h-10 min-h-[40px] shrink-0 px-5">{pending && <Spinner />} Save</button>
        </div>
      </div>

      {/* All tabs stay mounted so every field is submitted together. */}
      <div className={cn("grid gap-6 lg:grid-cols-2", tab !== "Profile" && "hidden")}>
        <Panel title="Profile">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Display name" name="display_name" defaultValue={initial.display_name} required error={e.display_name} />
            <Field label="Full name" name="full_name" defaultValue={initial.full_name} required error={e.full_name} />
          </div>
          <Field label="Positioning" name="positioning" defaultValue={initial.positioning} required error={e.positioning} />
          <TextArea label="Short bio" name="bio_short" defaultValue={initial.bio_short} rows={2} maxLength={300} />
          <MarkdownField name="bio_long" label="Full bio (About page)" defaultValue={initial.bio_long} rows={8} onChange={markDirty} hint="Leave empty to use the homepage About text." />
        </Panel>
        <div className="space-y-6">
          <Panel title="Contact & social">
            <Field label="Public email" name="email" type="email" defaultValue={initial.email} error={e.email} />
            <Field label="Location" name="location" defaultValue={initial.location} placeholder="Manado, Indonesia" />
            {(["instagram", "tiktok", "linkedin", "youtube"] as const).map((k) => (
              <Field key={k} label={k[0].toUpperCase() + k.slice(1)} name={k} type="url" defaultValue={initial.social_links[k] ?? ""} placeholder="https://…" error={e[`social_links.${k}`]} />
            ))}
          </Panel>
          <Panel title="Photos" description="Leave empty to show a placeholder.">
            <MediaPicker name="hero_asset_id" label="Hero portrait" initial={images.hero} onChange={markDirty} hint="Portrait orientation (4:5) works best. Set the focal point in the Media Library." />
            <MediaPicker name="about_asset_id" label="About photo" initial={images.about} onChange={markDirty} />
          </Panel>
        </div>
      </div>

      <div className={cn("grid gap-6 lg:grid-cols-2", tab !== "Homepage" && "hidden")}>
        <Panel title="Hero">
          <Field label="Eyebrow" name="_h_eyebrow" value={c.hero.eyebrow} onChange={(ev) => upd("hero", { eyebrow: ev.target.value })} />
          <Field label="Headline" name="_h_headline" value={c.hero.headline} onChange={(ev) => upd("hero", { headline: ev.target.value })} />
          <Field label="Sub-headline" name="_h_sub" value={c.hero.subheadline} onChange={(ev) => upd("hero", { subheadline: ev.target.value })} />
          <TextArea label="Intro" name="_h_intro" value={c.hero.intro} rows={3} onChange={(ev) => upd("hero", { intro: ev.target.value })} />
          <Field label="Currently exploring" name="_h_exp" value={c.hero.currentlyExploring} onChange={(ev) => upd("hero", { currentlyExploring: ev.target.value })} />
          <Field label="Floating labels (max 3)" name="_h_chips" value={c.hero.chips.join(", ")} hint="Comma separated" onChange={(ev) => upd("hero", { chips: csv(ev.target.value).slice(0, 3) })} />
          <Field label="Work strip label" name="_m_label" value={c.marqueeLabel} onChange={(ev) => upd("marqueeLabel", ev.target.value)} />
        </Panel>
        <Panel title="About preview">
          <Field label="Eyebrow" name="_a_eyebrow" value={c.aboutPreview.eyebrow} onChange={(ev) => upd("aboutPreview", { eyebrow: ev.target.value })} />
          <Field label="Heading" name="_a_heading" value={c.aboutPreview.heading} onChange={(ev) => upd("aboutPreview", { heading: ev.target.value })} />
          <TextArea label="Text" name="_a_body" value={c.aboutPreview.body} rows={5} onChange={(ev) => upd("aboutPreview", { body: ev.target.value })} />
          <p className="label">Highlights (up to 3)</p>
          <ListEditor items={c.aboutPreview.highlights} max={3} blank={{ title: "", text: "" }} addLabel="Add highlight" fields={[{ key: "title", label: "Title" }, { key: "text", label: "Text" }]} onChange={(v) => upd("aboutPreview", { highlights: v })} />
        </Panel>
        <Panel title="Expertise" className="lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Heading" name="_e_heading" value={c.expertise.heading} onChange={(ev) => upd("expertise", { heading: ev.target.value })} />
            <Field label="Intro" name="_e_intro" value={c.expertise.intro} onChange={(ev) => upd("expertise", { intro: ev.target.value })} />
          </div>
          <p className="label">Main expertise (2 large cards)</p>
          <ListEditor
            items={c.expertise.primary.map((p) => ({ title: p.title, description: p.description, tags: p.tags.join(", ") }))}
            max={2}
            blank={{ title: "", description: "", tags: "" }}
            addLabel="Add main expertise"
            fields={[{ key: "title", label: "Title" }, { key: "tags", label: "Keywords (comma separated)" }, { key: "description", label: "Description", multiline: true }]}
            onChange={(v) => upd("expertise", { primary: v.map((x) => ({ title: x.title, description: x.description, tags: csv(x.tags) })) })}
          />
          <p className="label">Supporting skills (4 small cards)</p>
          <ListEditor items={c.expertise.supporting} max={4} blank={{ title: "", description: "" }} addLabel="Add skill" fields={[{ key: "title", label: "Title" }, { key: "description", label: "Description" }]} onChange={(v) => upd("expertise", { supporting: v })} />
        </Panel>
        <Panel title="Section headings">
          {(["works", "shop", "journal"] as const).map((k) => (
            <div key={k} className="grid gap-3 rounded-xl border border-line p-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-mocha">{k === "works" ? "Selected works" : k === "shop" ? "Digital shop" : "Journal"}</p>
              <Field label="Heading" name={`_${k}_h`} value={c[k].heading} onChange={(ev) => upd(k, { heading: ev.target.value })} />
              <TextArea label="Intro" name={`_${k}_i`} value={c[k].intro} rows={2} onChange={(ev) => upd(k, { intro: ev.target.value })} />
            </div>
          ))}
        </Panel>
        <div className="space-y-6">
          <Panel title="Toolkit" description="One line per tool: Name | note (note optional).">
            <Field label="Heading" name="_t_h" value={c.toolkit.heading} onChange={(ev) => upd("toolkit", { heading: ev.target.value })} />
            <TextArea label="Intro" name="_t_i" value={c.toolkit.intro} rows={2} onChange={(ev) => upd("toolkit", { intro: ev.target.value })} />
            <ListEditor
              items={c.toolkit.groups.map((g) => ({ name: g.name, tools: g.tools.map((t) => (t.note ? `${t.name} | ${t.note}` : t.name)).join("\n") }))}
              max={3}
              blank={{ name: "", tools: "" }}
              addLabel="Add group"
              fields={[{ key: "name", label: "Group name" }, { key: "tools", label: "Tools (one per line)", multiline: true }]}
              onChange={(v) => upd("toolkit", { groups: v.map((g) => ({ name: g.name, tools: g.tools.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => { const [n, note = ""] = l.split("|").map((s) => s.trim()); return { name: n, note }; }) })) })}
            />
          </Panel>
          <Panel title="Contact section & footer">
            <Field label="Heading line 1" name="_c_top" value={c.contact.headingTop} onChange={(ev) => upd("contact", { headingTop: ev.target.value })} />
            <Field label="Heading line 2" name="_c_bottom" value={c.contact.headingBottom} onChange={(ev) => upd("contact", { headingBottom: ev.target.value })} />
            <TextArea label="Text" name="_c_blurb" value={c.contact.blurb} rows={3} onChange={(ev) => upd("contact", { blurb: ev.target.value })} />
            <Field label="Footer tagline" name="_f_tag" value={c.footerTagline} onChange={(ev) => upd("footerTagline", ev.target.value)} />
          </Panel>
        </div>
      </div>

      <div className={cn("grid gap-6 lg:grid-cols-2", tab !== "About page" && "hidden")}>
        <Panel title="Intro">
          <Field label="Heading" name="_ab_h" value={c.about.heading} onChange={(ev) => upd("about", { heading: ev.target.value })} />
          <TextArea label="Intro line (optional)" name="_ab_i" value={c.about.intro} rows={2} onChange={(ev) => upd("about", { intro: ev.target.value })} />
          <TextArea label="Working philosophy (Markdown)" name="_ab_p" value={c.about.philosophy} rows={6} onChange={(ev) => upd("about", { philosophy: ev.target.value })} />
          <Field label="Interests" name="_ab_int" value={c.about.interests.join(", ")} hint="Comma separated" onChange={(ev) => upd("about", { interests: csv(ev.target.value) })} />
        </Panel>
        <Panel title="Experience timeline">
          <ListEditor items={c.about.experience} blank={blankTimeline} addLabel="Add experience" fields={timelineFields} onChange={(v) => upd("about", { experience: v })} />
        </Panel>
        <Panel title="Education">
          <ListEditor items={c.about.education} blank={blankTimeline} addLabel="Add education" fields={timelineFields} onChange={(v) => upd("about", { education: v })} />
        </Panel>
        <Panel title="Leadership">
          <ListEditor items={c.about.leadership} blank={blankTimeline} addLabel="Add leadership role" fields={timelineFields} onChange={(v) => upd("about", { leadership: v })} />
        </Panel>
      </div>

      <div className={cn("grid gap-6 lg:grid-cols-2", tab !== "SEO" && "hidden")}>
        <Panel title="Default SEO" description="Used on pages without their own SEO fields.">
          <Field label="Site title" name="seo_title" defaultValue={initial.seo_title} maxLength={70} error={e.seo_title} />
          <TextArea label="Meta description" name="seo_description" defaultValue={initial.seo_description} maxLength={170} rows={3} error={e.seo_description} />
        </Panel>
        <Panel title="Social share image" description="Shown when links are shared (1200 × 630 recommended).">
          <MediaPicker name="og_asset_id" label="Share image" initial={images.og} onChange={markDirty} />
        </Panel>
      </div>
    </form>
  );
}
