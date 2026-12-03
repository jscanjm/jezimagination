import type { Metadata } from "next";
import { PageHeader } from "@/components/site/PageHeader";
import { JournalIndex } from "@/components/site/JournalIndex";
import { getPosts, getSettings } from "@/lib/data";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Journal",
  description: "Thoughts, lessons, and little reminders — on creativity, work, faith, and life in between.",
  alternates: { canonical: "/journal" },
};

export default async function JournalPage() {
  const [posts, s] = await Promise.all([getPosts(), getSettings()]);
  return (
    <>
      <PageHeader eyebrow="The journal by Jezka" title={s.content.journal.heading} intro={s.content.journal.intro} />
      <div className="container-x pb-24">
        <JournalIndex posts={posts} />
      </div>
    </>
  );
}
