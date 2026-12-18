import type { Metadata } from "next";
import { siteConfig } from "@config";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { HomeGames } from "@/components/HomeGames";
import { HomeEditorial } from "@/components/HomeEditorial";
import { AdSenseScript } from "@/components/AdSenseScript";
import { TodayLabel } from "@/components/TodayLabel";
import { games } from "@/games/registry";
import { homeDescription } from "@/lib/seo";

export const metadata: Metadata = {
  description: homeDescription,
  alternates: { canonical: "/" },
  openGraph: { description: homeDescription, url: "/" },
};

export default function Home() {
  return (
    <>
      <AdSenseScript />
      <Header />
      <main className="mx-auto max-w-xl px-4 pt-4">
        <section className="mb-8">
          <TodayLabel />
          <h1 className="mt-1 font-display text-4xl font-semibold tracking-tight sm:text-5xl">Today&apos;s games</h1>
          <p className="mt-2 text-muted">{siteConfig.tagline}</p>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
            {games.length} free games. One new puzzle each, at midnight Pacific. Everyone plays the same one.
          </p>
        </section>
        <HomeGames />
        <HomeEditorial />
      </main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: siteConfig.name,
            url: siteConfig.url,
            description: homeDescription,
            hasPart: games.map((g) => ({ "@type": "VideoGame", name: g.name, url: `${siteConfig.url}/${g.slug}`, description: g.tagline, isAccessibleForFree: true })),
          }),
        }}
      />
      <Footer />
    </>
  );
}
