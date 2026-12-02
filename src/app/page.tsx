import { siteConfig } from "@config";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { HomeGames } from "@/components/HomeGames";
import { AdSlot } from "@/components/AdSlot";
import { TodayLabel } from "@/components/TodayLabel";

export default function Home() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-xl px-4 pt-4">
        <AdSlot placement="top" className="mb-8" />
        <section className="mb-8">
          <TodayLabel />
          <h1 className="mt-1 font-display text-4xl font-semibold tracking-tight sm:text-5xl">Today&apos;s games</h1>
          <p className="mt-2 text-muted">{siteConfig.tagline}</p>
        </section>
        <HomeGames />
      </main>
      <Footer />
    </>
  );
}
