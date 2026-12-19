import Link from "next/link";
import { siteConfig } from "@config";
import { guideFor } from "@/content/game-guides";
import { games, getGame } from "@/games/registry";
import { AdSlot } from "./AdSlot";
import { GameIcon } from "./GameIcon";

/** Server-rendered rules under a game. The play surface stays above this. */
export function GameGuide({ slug }: { slug: string }) {
  const game = getGame(slug);
  if (!game) return null;
  const guide = guideFor(slug);
  const others = games.filter((g) => g.slug !== slug);
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: guide.faq.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
  const crumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Games", item: siteConfig.url },
      { "@type": "ListItem", position: 2, name: "How to play", item: `${siteConfig.url}/guide` },
      { "@type": "ListItem", position: 3, name: game.name, item: `${siteConfig.url}/${game.slug}` },
    ],
  };

  return (
    <section id="guide" className="mt-14 scroll-mt-20 border-t border-line pt-10">
      <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted">
        <ol className="flex flex-wrap items-center gap-x-2">
          <li><Link href="/" className="hover:text-ink">Games</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link href="/guide" className="hover:text-ink">How to play</Link></li>
          <li aria-hidden="true">/</li>
          <li className="text-ink">{game.name}</li>
        </ol>
      </nav>

      <article className="chunky space-y-4 p-5 text-[15px] leading-relaxed sm:p-6">
        <h2 className="font-display text-xl font-semibold tracking-tight">About {game.name}</h2>
        <p>{guide.about[0]}</p>
        <AdSlot placement="top" />
        {guide.about.slice(1).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}

        <h3 className="pt-1 font-display text-lg font-semibold">How to play</h3>
        <ol className="list-decimal space-y-1.5 pl-5 text-muted">
          {game.howToPlay.map((step) => <li key={step}>{step}</li>)}
        </ol>

        <h3 className="pt-1 font-display text-lg font-semibold">Scoring</h3>
        <p>{guide.scoring}</p>

        <h3 className="pt-1 font-display text-lg font-semibold">Tips</h3>
        <ul className="list-disc space-y-1.5 pl-5">
          {guide.tips.map((tip) => <li key={tip}>{tip}</li>)}
        </ul>

        <h3 className="pt-1 font-display text-lg font-semibold">Questions</h3>
        <dl className="space-y-3">
          {guide.faq.map((item) => (
            <div key={item.q}>
              <dt className="font-medium">{item.q}</dt>
              <dd className="mt-1 text-muted">{item.a}</dd>
            </div>
          ))}
        </dl>
      </article>

      <div className="mt-4 chunky p-5">
        <h2 className="font-display text-lg font-semibold">More daily games</h2>
        <p className="mt-1 text-sm text-muted">Same midnight Pacific reset. Rules for the full set are on the <Link href="/guide" className="underline underline-offset-4 hover:text-ink">how to play</Link> page.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {others.map((other) => (
            <Link key={other.slug} href={`/${other.slug}`} className="flex items-center gap-2 rounded-full border border-line px-2.5 py-1 text-xs font-medium hover:border-ink/30">
              <GameIcon game={other} size={18} /> {other.name}
            </Link>
          ))}
        </div>
      </div>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
    </section>
  );
}
