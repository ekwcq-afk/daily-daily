import Script from "next/script";
import { siteConfig } from "@config";

/**
 * Loads the AdSense library. Render this only on pages that can show a manual
 * unit (home and games). Leaving it off sign-in, account, admin, policy, and
 * error pages keeps Auto ads, if they are ever switched on, off those screens.
 */
export function AdSenseScript() {
  const { clientId } = siteConfig.adsense;
  if (!clientId) return null;
  return (
    <Script
      async
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${clientId}`}
      crossOrigin="anonymous"
      strategy="afterInteractive"
    />
  );
}
