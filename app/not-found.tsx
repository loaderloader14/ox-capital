import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-5 py-20 text-center">
      <div className="eyebrow">Error 404</div>
      <h1 className="font-display gold-text mt-3 text-4xl font-semibold">Page not found</h1>
      <div className="rule mt-5" aria-hidden="true" />
      <p className="mt-5 text-sm leading-6 text-[#b9a778]">The page you were looking for is not here. It may have moved, or the link may be wrong.</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn btn-gold !min-h-[44px]">Go to the home page</Link>
        <Link href="/dashboard" className="btn btn-ghost !min-h-[44px]">Dashboard</Link>
      </div>
    </main>
  );
}
