import type { Metadata } from "next";
import { Mail, MapPin } from "lucide-react";
import { ContactForm } from "@/components/site/ContactForm";
import { SocialLinks } from "@/components/site/Footer";
import { getSettings } from "@/lib/data";

export const revalidate = 300;
export const metadata: Metadata = { title: "Contact", description: "Start a conversation with Jezka.", alternates: { canonical: "/contact" } };

export default async function ContactPage() {
  const s = await getSettings();
  const c = s.content.contact;
  return (
    <section className="relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute -right-40 -top-56 h-[520px] w-[520px] rounded-full bg-sand" />
      <div className="container-x relative grid gap-12 pb-24 pt-10 md:pt-16 lg:grid-cols-[1fr_1.3fr]">
        <div>
          <p className="eyebrow">Contact</p>
          <h1 className="mt-4 text-[clamp(2.4rem,1.6rem+2.6vw,3.75rem)] leading-[1.05]">
            {c.headingTop}
            <br />
            {c.headingBottom}
          </h1>
          <p className="mt-5 max-w-md leading-relaxed">{c.blurb}</p>
          <ul className="mt-8 space-y-3 text-sm">
            {s.email && (
              <li>
                <a href={`mailto:${s.email}`} className="inline-flex min-h-[44px] items-center gap-3 text-espresso hover:text-mocha">
                  <Mail className="h-4 w-4" aria-hidden /> {s.email}
                </a>
              </li>
            )}
            {s.location && (
              <li className="flex items-center gap-3 text-ink"><MapPin className="h-4 w-4" aria-hidden /> {s.location}</li>
            )}
          </ul>
          <SocialLinks links={s.social_links} className="-ml-3 mt-4 text-espresso" />
        </div>
        <div className="card bg-white/70 p-6 md:p-8">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
