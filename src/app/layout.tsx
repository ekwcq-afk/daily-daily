import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Nunito, Pixelify_Sans } from "next/font/google";
import { siteConfig } from "@config";
import { AuthProvider } from "@/components/AuthProvider";
import "./globals.css";

const display = Pixelify_Sans({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-display-face", display: "swap" });
const body = Nunito({ subsets: ["latin"], variable: "--font-body-face", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: `${siteConfig.name}: free daily games`, template: `%s · ${siteConfig.name}` },
  description: "Daily games for your morning coffee. Or wherever it takes you. Nine quick daily games, free and about a minute each: skill games like On the Dot, Shade, Sweet Spot and Balance, plus trivia like Who Said It and Halfway. Every game gets a new puzzle each day.",
  alternates: { canonical: "/" },
  applicationName: siteConfig.name,
  openGraph: { title: siteConfig.name, description: siteConfig.tagline, url: siteConfig.url, siteName: siteConfig.name, type: "website" },
  twitter: { card: "summary_large_image", title: siteConfig.name, description: siteConfig.tagline },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6efe0" },
    { media: "(prefers-color-scheme: dark)", color: "#1b120e" },
  ],
};

// Runs before paint to avoid a light→dark flash.
const themeScript = `(function(){try{var t=localStorage.getItem('${siteConfig.storagePrefix}:theme');var d=t?JSON.parse(t)==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;if(d)document.documentElement.classList.add('dark')}catch(e){}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} suppressHydrationWarning />
        {siteConfig.adsense.clientId && (
          <>
            <meta name="google-adsense-account" content={siteConfig.adsense.clientId} />
            {/* eslint-disable-next-line @next/next/no-sync-scripts */}
            <script async src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${siteConfig.adsense.clientId}`} crossOrigin="anonymous" />
          </>
        )}
      </head>
      <body className="min-h-dvh font-sans antialiased">
        <AuthProvider>{children}</AuthProvider>
        <Analytics />
      </body>
    </html>
  );
}
