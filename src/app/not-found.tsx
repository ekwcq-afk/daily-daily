import Link from "next/link";
import { siteConfig } from "@config";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="font-display text-3xl font-semibold tracking-tight">Page not found</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">That address is not a {siteConfig.name} page.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/" className="press rounded-xl bg-ink px-5 py-2 text-sm font-semibold text-paper">All games</Link>
          <Link href="/guide" className="press rounded-xl border border-line px-5 py-2 text-sm font-semibold">How to play</Link>
          <Link href="/contact" className="press rounded-xl border border-line px-5 py-2 text-sm font-semibold">Contact</Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
