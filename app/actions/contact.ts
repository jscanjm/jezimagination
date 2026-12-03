"use server";

import { z } from "zod";
import { createPublicClient } from "@/lib/supabase/server";
import { clientFingerprint, rateLimit } from "@/lib/rate-limit";

export type ContactState = { ok: boolean; message: string; errors?: Record<string, string>; values?: Record<string, string> };

const schema = z.object({
  name: z.string().trim().min(1, "Please tell me your name.").max(120, "That name is a bit long."),
  email: z.string().trim().email("Please enter a valid email address.").max(254),
  subject: z.string().trim().max(200, "Please keep the subject under 200 characters.").optional().default(""),
  message: z.string().trim().min(10, "Please write a little more (at least 10 characters).").max(5000, "Please keep it under 5000 characters."),
});

export async function sendContactMessage(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const values = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    subject: String(formData.get("subject") ?? ""),
    message: String(formData.get("message") ?? ""),
  };

  // Honeypot: real visitors never see or fill this field.
  if (String(formData.get("company") ?? "") !== "") return { ok: true, message: "Thank you! Your message has been sent." };

  const parsed = schema.safeParse(values);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) errors[String(issue.path[0])] ??= issue.message;
    return { ok: false, message: "Please check the highlighted fields.", errors, values };
  }

  const fp = await clientFingerprint();
  if (!(await rateLimit(`contact:${fp}`, 5, 60 * 60))) {
    return { ok: false, message: "You’ve sent several messages recently. Please try again a little later.", values };
  }

  const db = createPublicClient();
  if (!db) return { ok: false, message: "The contact form isn’t connected yet. Please try again later.", values };
  const { error } = await db.from("contact_messages").insert({ ...parsed.data, status: "unread" });
  if (error) {
    console.error("[contact]", error.message);
    return { ok: false, message: "Something went wrong while sending. Please try again.", values };
  }
  return { ok: true, message: "Thank you! Your message has been sent — I’ll get back to you soon." };
}
