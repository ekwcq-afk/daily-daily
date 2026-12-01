import { siteConfig } from "@config";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { HomeGames } from "@/components/HomeGames";
import { AdSlot } from "@/components/AdSlot";

export default function Home() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-xl px-4 pt-4">
        <AdSlot placement="top" className="mb-6" />
        <section className="mb-6 text-center">
          <h1 className="font-display text-5xl font-extrabold leading-[0.95] tracking-tight sm:text-6xl">
            {siteConfig.name}
            <span className="ml-2 inline-block -rotate-6">{siteConfig.logoEmoji}</span>
          </h1>
          <p className="mt-3 text-lg font-semibold text-muted">{siteConfig.tagline}</p>
        </section>
        <HomeGames />
      </main>
      <Footer />
    </>
  );
}
