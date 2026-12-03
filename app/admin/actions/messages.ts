"use server";

import { z } from "zod";
import { requireAdminAction } from "@/lib/auth";
import { fail, handleError, type ActionResult } from "./common";

export async function setMessageStatus(id: string, status: "unread" | "read" | "archived"): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    if (!z.string().uuid().safeParse(id).success || !["unread", "read", "archived"].includes(status)) return fail("Invalid request.");
    const { error } = await supabase.from("contact_messages").update({ status }).eq("id", id);
    if (error) return fail("Couldn’t update the message.");
    return { ok: true, message: status === "archived" ? "Message archived." : `Marked as ${status}.` };
  } catch (e) {
    return handleError("message status", e);
  }
}

export async function deleteMessage(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    if (!z.string().uuid().safeParse(id).success) return fail("Invalid request.");
    const { error } = await supabase.from("contact_messages").delete().eq("id", id);
    if (error) return fail("Couldn’t delete the message.");
    return { ok: true, message: "Message deleted permanently." };
  } catch (e) {
    return handleError("message delete", e);
  }
}
