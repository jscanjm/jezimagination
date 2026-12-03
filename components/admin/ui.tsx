"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type Common = { label: string; name: string; error?: string; hint?: string; className?: string };

export function Field({ label, name, error, hint, className, ...rest }: Common & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="label">{label}{rest.required && <span className="text-red-800"> *</span>}</label>
      <input id={id} name={name} aria-invalid={!!error || undefined} aria-describedby={error || hint ? `${id}-d` : undefined} className={cn("field", error && "field-error")} {...rest} />
      <Help id={`${id}-d`} error={error} hint={hint} />
    </div>
  );
}

export function TextArea({ label, name, error, hint, className, ...rest }: Common & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="label">{label}</label>
      <textarea id={id} name={name} aria-invalid={!!error || undefined} aria-describedby={error || hint ? `${id}-d` : undefined} className={cn("field min-h-[96px] resize-y", error && "field-error")} {...rest} />
      <Help id={`${id}-d`} error={error} hint={hint} />
    </div>
  );
}

export function Select({ label, name, error, hint, className, options, ...rest }: Common & React.SelectHTMLAttributes<HTMLSelectElement> & { options: { value: string; label: string }[] }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="label">{label}</label>
      <select id={id} name={name} aria-invalid={!!error || undefined} className={cn("field appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%2212%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%2375543D%22 stroke-width=%222%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[right_1rem_center] bg-no-repeat pr-10", error && "field-error")} {...rest}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <Help id={`${id}-d`} error={error} hint={hint} />
    </div>
  );
}

function Help({ id, error, hint }: { id: string; error?: string; hint?: string }) {
  if (error) return <p id={id} className="mt-1 text-xs text-red-800">{error}</p>;
  if (hint) return <p id={id} className="mt-1 text-xs text-muted">{hint}</p>;
  return null;
}

export function Panel({ title, description, children, className }: { title: string; description?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-card border border-line bg-white/70 p-5 md:p-6", className)}>
      <h2 className="font-sans text-sm font-semibold text-espresso">{title}</h2>
      {description && <p className="mt-0.5 text-xs text-muted">{description}</p>}
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

const BADGE: Record<string, string> = {
  published: "bg-emerald-50 text-emerald-800 border-emerald-200",
  draft: "bg-amber-50 text-amber-800 border-amber-200",
  archived: "bg-stone-100 text-stone-600 border-stone-200",
  unread: "bg-espresso text-cream border-espresso",
  read: "bg-white text-muted border-line",
  scheduled: "bg-sky-50 text-sky-800 border-sky-200",
};
export function StatusBadge({ status }: { status: string }) {
  return <span className={cn("inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize", BADGE[status] ?? BADGE.read)}>{status}</span>;
}

export function Spinner({ className = "h-4 w-4" }: { className?: string }) {
  return <Loader2 className={cn("animate-spin", className)} aria-hidden />;
}

/** Accessible confirmation dialog. With `confirmText`, the user must type it to proceed. */
export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel = "Confirm",
  confirmText,
  danger,
  busy,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  body?: React.ReactNode;
  confirmLabel?: string;
  confirmText?: string;
  danger?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [typed, setTyped] = useState("");
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) { setTyped(""); d.showModal(); }
    if (!open && d.open) d.close();
  }, [open]);
  const blocked = confirmText !== undefined && typed.trim() !== confirmText.trim();
  return (
    <dialog ref={ref} onClose={onClose} className="w-[min(460px,calc(100vw-2rem))] rounded-card border border-line bg-cream p-0 text-ink shadow-lift backdrop:bg-espresso/40">
      <div className="p-6">
        <h2 className="font-serif text-xl text-espresso">{title}</h2>
        {body && <div className="mt-2 text-sm text-muted">{body}</div>}
        {confirmText !== undefined && (
          <label className="mt-4 block text-sm">
            Type <strong className="text-espresso">{confirmText}</strong> to confirm
            <input className="field mt-2" value={typed} onChange={(e) => setTyped(e.target.value)} autoFocus />
          </label>
        )}
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
          <button type="button" disabled={blocked || busy} onClick={onConfirm} className={cn("btn", danger ? "bg-red-800 text-white hover:bg-red-900" : "bg-espresso text-cream hover:bg-mocha")}>
            {busy && <Spinner />} {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}

/** Warn before leaving a form with unsaved edits. */
export function useUnsavedWarning(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);
}
