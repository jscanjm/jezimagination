import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="flex min-h-[70vh] items-center justify-center bg-cream px-5 text-center">
      <div>
        <p className="eyebrow">404</p>
        <h1 className="mt-3 text-h2">This page wandered off.</h1>
        <p className="mt-3 text-muted">It may have been moved or unpublished.</p>
        <Link href="/" className="btn-primary mt-8">Back home</Link>
      </div>
    </main>
  );
}
