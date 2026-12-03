import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin sign in", robots: { index: false, follow: false } };

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main id="main" className="relative flex min-h-screen items-center justify-center overflow-hidden bg-cream px-5 py-12">
      <div aria-hidden className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-sand" />
      <div aria-hidden className="pointer-events-none absolute -bottom-40 -left-40 h-[420px] w-[420px] rounded-full bg-beige/50" />
      <div className="relative w-full max-w-[420px]">
        <p className="text-center font-serif text-3xl font-semibold text-espresso">JEZKA.</p>
        <div className="card mt-6 bg-white/80 p-7 md:p-8">{children}</div>
      </div>
    </main>
  );
}
