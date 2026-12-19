import { siteConfig } from "@config";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { HomeGames } from "@/components/HomeGames";
import { AdSlot } from "@/components/AdSlot";
import { games } from "@/games/registry";

export default function Home() {
  return (
    <>
      <Header />
      <section className="sunrise">
        <div className="morning-copy">
          <h1>{siteConfig.name}</h1>
          <p>Daily games for your morning coffee.<br />Or wherever it takes you.</p>
        </div>
        <img src="/brand/sunrise.webp" alt="A smiling coffee mug perched on a tiny porcelain throne at sunrise" width="1600" height="922" fetchPriority="high" />
      </section>
      <main className="arcade">
        {siteConfig.adsense.slots.top && <AdSlot placement="top" className="mb-8" />}
        <HomeGames />
      </main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: siteConfig.name,
            url: siteConfig.url,
            description: siteConfig.tagline,
            hasPart: games.map((g) => ({ "@type": "VideoGame", name: g.name, url: `${siteConfig.url}/${g.slug}`, description: g.tagline, isAccessibleForFree: true })),
          }),
        }}
      />
      <Footer />
    </>
  );
}
