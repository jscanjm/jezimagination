import type { Metadata } from "next";
import { PageHeader } from "@/components/site/PageHeader";
import { WorksGrid } from "@/components/site/WorksGrid";
import { getProjects, getSettings } from "@/lib/data";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Work",
  description: "Selected case studies in social media strategy, content creation, design and digital experiences.",
  alternates: { canonical: "/work" },
};

export default async function WorkPage() {
  const [projects, s] = await Promise.all([getProjects(), getSettings()]);
  return (
    <>
      <PageHeader eyebrow="Selected works" title={s.content.works.heading} intro={s.content.works.intro} />
      <div className="container-x pb-24">
        <WorksGrid projects={projects} columns="lg:grid-cols-3" headingLevel="h2" />
      </div>
    </>
  );
}
