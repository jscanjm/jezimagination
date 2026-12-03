"use client";

import { useActionState } from "react";
import { ArrowUpRight, CheckCircle2, Loader2 } from "lucide-react";
import { sendContactMessage, type ContactState } from "@/app/actions/contact";
import { cn } from "@/lib/utils";

const initial: ContactState = { ok: false, message: "" };

export function ContactForm({ compact = false }: { compact?: boolean }) {
  const [state, action, pending] = useActionState(sendContactMessage, initial);

  if (state.ok) {
    return (
      <div role="status" className="flex items-start gap-3 rounded-card border border-line bg-white/70 p-6">
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-mocha" aria-hidden />
        <div>
          <p className="font-serif text-lg text-espresso">Message sent</p>
          <p className="mt-1 text-sm text-muted">{state.message}</p>
        </div>
      </div>
    );
  }

  const err = state.errors ?? {};
  const v = state.values ?? {};
  const field = (name: string) => ({
    id: `contact-${name}`,
    name,
    defaultValue: v[name] ?? "",
    "aria-invalid": err[name] ? true : undefined,
    "aria-describedby": err[name] ? `contact-${name}-error` : undefined,
    className: cn("field", err[name] && "field-error"),
  });
  const Err = ({ name }: { name: string }) =>
    err[name] ? <p id={`contact-${name}-error`} className="mt-1 text-xs text-red-800">{err[name]}</p> : null;

  return (
    <form action={action} noValidate className="grid gap-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className={compact ? "sr-only" : "label"}>Your name</label>
          <input {...field("name")} autoComplete="name" required maxLength={120} placeholder="Your Name" />
          <Err name="name" />
        </div>
        <div>
          <label htmlFor="contact-email" className={compact ? "sr-only" : "label"}>Your email</label>
          <input {...field("email")} type="email" autoComplete="email" required maxLength={254} placeholder="Your Email" />
          <Err name="email" />
        </div>
      </div>
      <div>
        <label htmlFor="contact-subject" className={compact ? "sr-only" : "label"}>Project / subject</label>
        <input {...field("subject")} maxLength={200} placeholder="Project / Subject" />
        <Err name="subject" />
      </div>
      <div>
        <label htmlFor="contact-message" className={compact ? "sr-only" : "label"}>Your message</label>
        <textarea {...field("message")} required rows={compact ? 4 : 6} maxLength={5000} placeholder="Tell me about your idea..." className={cn(field("message").className, "resize-y")} />
        <Err name="message" />
      </div>
      {/* honeypot */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="contact-company">Company</label>
        <input id="contact-company" name="company" tabIndex={-1} autoComplete="off" />
      </div>
      {state.message && !state.ok && (
        <p role="alert" className="text-sm text-red-800">{state.message}</p>
      )}
      <div>
        <button type="submit" disabled={pending} className="btn-primary">
          {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
          {pending ? "Sending…" : "Send Message"}
          {!pending && <ArrowUpRight className="h-4 w-4" aria-hidden />}
        </button>
      </div>
    </form>
  );
}
