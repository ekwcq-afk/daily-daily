import type { Metadata } from "next";
import { siteConfig } from "@config";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { HomeGames } from "@/components/HomeGames";
import { HomeEditorial } from "@/components/HomeEditorial";
import { AdSenseScript } from "@/components/AdSenseScript";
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
      <section className="sunrise">
        <div className="morning-copy">
          <h1>{siteConfig.name}</h1>
          <p>Daily games for your morning coffee.<br />Or wherever it takes you.</p>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/sunrise.webp" alt="A smiling coffee mug perched on a tiny porcelain throne at sunrise" width="1600" height="922" fetchPriority="high" />
      </section>
      <main className="arcade">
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
