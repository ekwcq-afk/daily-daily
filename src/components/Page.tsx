import { Header } from "./Header";
import { Footer } from "./Footer";

/** Standard page chrome for non-game pages. */
export function Page({ children, wide = false }: { children: React.ReactNode; wide?: boolean }) {
  return (
    <>
      <Header />
      <main className={`mx-auto px-4 pb-10 pt-6 ${wide ? "max-w-3xl" : "max-w-xl"}`}>{children}</main>
      <Footer />
    </>
  );
}

export function SetupNotice() {
  return (
    <div className="chunky p-6 text-center">
      <div className="text-4xl">🛠️</div>
      <h1 className="mt-2 font-display text-2xl font-extrabold">Accounts aren&apos;t set up yet</h1>
      <p className="mt-2 text-muted">
        Add your Supabase keys to <code>.env.local</code> (see README → “Set up Supabase”) to turn on sign-in, profiles, leaderboards and leagues.
      </p>
    </div>
  );
}
