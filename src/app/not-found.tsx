import Link from "next/link";
import { Header } from "@/components/Header";

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="text-6xl">🤷</div>
        <h1 className="mt-4 font-display text-3xl font-extrabold">Nothing here</h1>
        <Link href="/" className="chunky-sm press mt-6 inline-block bg-ink px-5 py-2 font-bold text-paper">Back to the games</Link>
      </main>
    </>
  );
}
