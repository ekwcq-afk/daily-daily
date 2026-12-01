import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Bricolage_Grotesque, Inter } from "next/font/google";
import { siteConfig } from "@config";
import { AuthProvider } from "@/components/AuthProvider";
import "./globals.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], weight: ["600", "800"], variable: "--font-display-face", display: "swap" });
const body = Inter({ subsets: ["latin"], variable: "--font-body-face", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: `${siteConfig.name} — daily games`, template: `%s · ${siteConfig.name}` },
  description: siteConfig.tagline,
  openGraph: { title: siteConfig.name, description: siteConfig.tagline, url: siteConfig.url, siteName: siteConfig.name, type: "website" },
  twitter: { card: "summary", title: siteConfig.name, description: siteConfig.tagline },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fff6e5" },
    { media: "(prefers-color-scheme: dark)", color: "#100e1a" },
  ],
};

// Runs before paint to avoid a light→dark flash.
const themeScript = `(function(){try{var t=localStorage.getItem('${siteConfig.storagePrefix}:theme');var d=t?JSON.parse(t)==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;if(d)document.documentElement.classList.add('dark')}catch(e){}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh font-sans antialiased">
        <AuthProvider>{children}</AuthProvider>
        {siteConfig.adsense.clientId && (
          <Script
            id="adsense"
            async
            strategy="afterInteractive"
            crossOrigin="anonymous"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${siteConfig.adsense.clientId}`}
          />
        )}
      </body>
    </html>
  );
}
