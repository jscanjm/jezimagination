"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Archive, Mail, MailOpen, Reply, Trash2 } from "lucide-react";
import type { ContactMessage } from "@/lib/types";
import { deleteMessage, setMessageStatus } from "@/app/admin/actions/messages";
import { useToast } from "./Toast";
import { ConfirmDialog, StatusBadge } from "./ui";
import { cn } from "@/lib/utils";

const TABS = [
  { key: "inbox", label: "Inbox" },
  { key: "unread", label: "Unread" },
  { key: "archived", label: "Archived" },
];

export function Inbox({ messages, tab, openId }: { messages: ContactMessage[]; tab: string; openId?: string }) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const [open, setOpen] = useState<string | null>(openId ?? null);
  const [confirm, setConfirm] = useState<string | null>(null);
  const current = messages.find((m) => m.id === open) ?? null;

  const act = (fn: () => Promise<{ ok: boolean; message: string }>, after?: () => void) =>
    start(async () => {
      const r = await fn();
      toast(r.ok, r.message);
      if (r.ok) { after?.(); router.refresh(); }
    });

  useEffect(() => {
    if (current && current.status === "unread") start(async () => { await setMessageStatus(current.id, "read"); router.refresh(); });
  }, [current, router]);

  return (
    <div>
      <nav aria-label="Message folders" className="mb-5 flex gap-1 rounded-full bg-beige/60 p-1 text-sm sm:w-fit">
        {TABS.map((t) => (
          <Link key={t.key} href={`/admin/messages?tab=${t.key}`} aria-current={tab === t.key ? "page" : undefined} className={cn("flex min-h-[36px] flex-1 items-center justify-center rounded-full px-4", tab === t.key ? "bg-white text-espresso shadow-sm" : "text-muted")}>{t.label}</Link>
        ))}
      </nav>
      {messages.length === 0 ? (
        <p className="rounded-card border border-dashed border-line p-10 text-center text-sm text-muted">No messages here.</p>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[380px_1fr]">
          <ul className="divide-y divide-line overflow-hidden rounded-card border border-line bg-white/70">
            {messages.map((m) => (
              <li key={m.id}>
                <button type="button" onClick={() => setOpen(m.id)} aria-current={open === m.id || undefined} className={cn("block w-full px-4 py-3 text-left hover:bg-sand/50", open === m.id && "bg-sand")}>
                  <span className="flex items-center justify-between gap-2">
                    <span className={cn("truncate text-sm", m.status === "unread" ? "font-semibold text-espresso" : "text-ink")}>{m.name}</span>
                    <span className="shrink-0 text-[11px] text-muted">{new Date(m.created_at).toLocaleDateString()}</span>
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-muted">{m.subject || m.message}</span>
                </button>
              </li>
            ))}
          </ul>
          <section aria-live="polite" className="rounded-card border border-line bg-white/70 p-6">
            {!current ? (
              <p className="text-sm text-muted">Select a message to read it.</p>
            ) : (
              <article>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-serif text-xl text-espresso">{current.subject || "No subject"}</h2>
                    <p className="mt-1 text-sm text-muted">From <strong className="text-espresso">{current.name}</strong> · <a href={`mailto:${current.email}`} className="underline underline-offset-4">{current.email}</a></p>
                    <p className="text-xs text-muted">{new Date(current.created_at).toLocaleString()}</p>
                  </div>
                  <StatusBadge status={current.status} />
                </div>
                <p className="mt-6 whitespace-pre-wrap text-sm leading-relaxed text-ink">{current.message}</p>
                <div className="mt-8 flex flex-wrap gap-2 border-t border-line pt-5">
                  <a href={`mailto:${current.email}?subject=${encodeURIComponent(`Re: ${current.subject || "Your message"}`)}`} className="btn-primary h-10 min-h-[40px] px-4"><Reply className="h-4 w-4" /> Reply by email</a>
                  {current.status !== "unread" ? (
                    <button type="button" disabled={pending} onClick={() => act(() => setMessageStatus(current.id, "unread"), () => setOpen(null))} className="btn-outline h-10 min-h-[40px] px-4"><Mail className="h-4 w-4" /> Mark unread</button>
                  ) : (
                    <button type="button" disabled={pending} onClick={() => act(() => setMessageStatus(current.id, "read"))} className="btn-outline h-10 min-h-[40px] px-4"><MailOpen className="h-4 w-4" /> Mark read</button>
                  )}
                  {current.status !== "archived" ? (
                    <button type="button" disabled={pending} onClick={() => act(() => setMessageStatus(current.id, "archived"), () => setOpen(null))} className="btn-outline h-10 min-h-[40px] px-4"><Archive className="h-4 w-4" /> Archive</button>
                  ) : (
                    <button type="button" disabled={pending} onClick={() => act(() => setMessageStatus(current.id, "read"), () => setOpen(null))} className="btn-outline h-10 min-h-[40px] px-4">Move to inbox</button>
                  )}
                  <button type="button" disabled={pending} onClick={() => setConfirm(current.id)} className="btn h-10 min-h-[40px] border border-red-300 px-4 text-red-800 hover:bg-red-50"><Trash2 className="h-4 w-4" /> Delete</button>
                </div>
              </article>
            )}
          </section>
        </div>
      )}
      <ConfirmDialog open={!!confirm} danger busy={pending} title="Delete this message permanently?" body="Archiving keeps it out of the inbox without deleting it." confirmLabel="Delete" onClose={() => setConfirm(null)} onConfirm={() => { const id = confirm!; setConfirm(null); act(() => deleteMessage(id), () => setOpen(null)); }} />
    </div>
  );
}
