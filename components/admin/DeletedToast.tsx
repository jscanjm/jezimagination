"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useToast } from "./Toast";

const MESSAGES: Record<string, string> = {
  published: "Created and published — it’s live on the website.",
  draft: "Created as a draft — not visible on the website yet.",
  archived: "Created (archived).",
};

/** Shows a toast after redirects (?deleted=1 or ?created=status) and cleans the URL. */
function Inner() {
  const sp = useSearchParams();
  const toast = useToast();
  const router = useRouter();
  const path = usePathname();
  useEffect(() => {
    const deleted = sp.get("deleted");
    const created = sp.get("created");
    if (deleted) toast(true, "Deleted permanently.");
    if (created) toast(true, MESSAGES[created] ?? "Saved.");
    if (deleted || created) router.replace(path, { scroll: false });
  }, [sp, toast, router, path]);
  return null;
}

import { Suspense } from "react";
export function DeletedToast() {
  return (
    <Suspense>
      <Inner />
    </Suspense>
  );
}
