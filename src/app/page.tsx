import { siteConfig } from "@config";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { HomeGames } from "@/components/HomeGames";
import { AdSlot } from "@/components/AdSlot";
import { TodayLabel } from "@/components/TodayLabel";
import { games } from "@/games/registry";
import Link from "next/link";

export default function Home() {
  return (
    <>
      <Header />
      <section className="border-b-[3px] border-ink">
        <div className="relative overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/hero.webp"
            alt="A smiling coffee mug on a sunny windowsill at sunrise"
            className="pixel h-[180px] w-full object-cover object-[72%_center] sm:h-[280px] md:h-[340px]"
          />
          <div className="absolute inset-0 hidden bg-gradient-to-r from-[#f6c9a8]/90 via-[#f6c9a8]/55 to-transparent sm:block" />
          <div className="absolute inset-0 mx-auto hidden max-w-5xl flex-col justify-center px-6 sm:flex">
            <h1 className="hero-title max-w-xl font-display text-6xl font-bold leading-none md:text-7xl">Morning Glory</h1>
            <p className="mt-3 max-w-md text-lg font-semibold text-[#2c1a12]">
              Daily games for your morning coffee.
              <br />
              Or wherever it takes you.
            </p>
          </div>
        </div>
        <div className="bg-paper px-4 py-4 sm:hidden">
          <h1 className="hero-title font-display text-4xl font-bold leading-none">Morning Glory</h1>
          <p className="mt-2 text-base font-semibold text-ink">
            Daily games for your morning coffee. Or wherever it takes you.
          </p>
        </div>
      </section>
      <main className="mx-auto max-w-5xl px-4 pt-6">
        <AdSlot placement="top" className="mb-6" />
        <div className="mb-2">
          <TodayLabel />
        </div>
        <HomeGames />
        <section className="chunky mt-10 space-y-3 p-5 text-sm leading-relaxed">
          <h2 className="font-display text-2xl font-bold">About {siteConfig.name}</h2>
          <p>
            {siteConfig.name} is a set of nine free daily games. Each one takes about a minute, a new puzzle drops every day at midnight Pacific time,
            and everyone gets the same puzzle, so you can compare results with friends over coffee.
          </p>
          <p>
            Skill games include On the Dot, Shade, Sweet Spot, Balance, Blind Catch, Size Up and Dead Center. Trivia games include Who Said It and Halfway.
            Finish any one daily game to keep your streak, win or lose. Everything after that is a bonus.
          </p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {games.map((g) => (
              <li key={g.slug}>
                <Link href={`/${g.slug}`} className="font-semibold underline-offset-4 hover:underline">{g.name}</Link>
                <span className="text-muted"> — {g.tagline}</span>
              </li>
            ))}
          </ul>
        </section>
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
