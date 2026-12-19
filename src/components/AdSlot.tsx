"use client";
import { useEffect, useRef } from "react";
import { siteConfig } from "@config";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

type Placement = keyof typeof siteConfig.adsense.slots;

/** Reserved height so a filled unit does not shove the page down after paint. */
const reserved: Record<Placement, { className: string; minHeight: number }> = {
  top: { className: "min-h-[60px] sm:min-h-[90px]", minHeight: 90 },
  home: { className: "min-h-[250px] md:min-h-[120px]", minHeight: 120 },
  result: { className: "min-h-[250px]", minHeight: 250 },
};

/**
 * One manual AdSense unit.
 * Production renders nothing until this placement has a slot id, so an
 * unapproved site never shows an empty box. Dev builds show a dashed placeholder.
 * Do not mount this over game controls, or on sign-in, account, admin, or error pages.
 */
export function AdSlot({ placement, className = "" }: { placement: Placement; className?: string }) {
  const { clientId, slots } = siteConfig.adsense;
  const slot = slots[placement];
  const pushed = useRef(false);
  const box = reserved[placement];

  useEffect(() => {
    if (!clientId || !slot || pushed.current) return;
    pushed.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      /* ad blockers, or the library rejected a duplicate push */
    }
  }, [clientId, slot]);

  if (!clientId || !slot) {
    if (process.env.NODE_ENV === "production") return null;
    return (
      <div aria-hidden className={`grid place-items-center rounded-xl border border-dashed border-line text-xs font-bold uppercase tracking-widest text-muted/70 ${box.className} ${className}`}>
        Ad · {placement}
      </div>
    );
  }

  return (
    <aside aria-label="Advertisement" className={`w-full min-w-0 ${className}`}>
      <p className="mb-2 text-center text-xs text-muted">Advertisement</p>
      <div className={box.className}>
        <ins
          className="adsbygoogle block"
          style={{ display: "block", minHeight: box.minHeight }}
          data-ad-client={clientId}
          data-ad-slot={slot}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  );
}
