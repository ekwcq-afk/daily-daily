"use client";
import { useEffect, useRef } from "react";
import { siteConfig } from "@config";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

type Placement = "top" | "home" | "result";

const sizes: Record<Placement, string> = {
  top: "min-h-[60px] sm:min-h-[90px]",
  home: "min-h-[250px] md:min-h-[120px]",
  result: "min-h-[250px]",
};

/**
 * Ad placement. Shows a placeholder until `siteConfig.adsense.clientId` and the
 * slot id for this placement are set; then renders a responsive AdSense unit.
 * Fixed min-heights reserve space so ads don't shift the layout.
 */
export function AdSlot({ placement, className = "" }: { placement: Placement; className?: string }) {
  const { clientId, slots } = siteConfig.adsense;
  const slot = slots[placement];
  const pushed = useRef(false);

  useEffect(() => {
    if (!clientId || !slot || pushed.current) return;
    pushed.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      /* ad blockers etc. */
    }
  }, [clientId, slot]);

  if (!clientId || !slot) {
    // No ad unit yet: show a placeholder while developing, nothing for visitors.
    if (process.env.NODE_ENV === "production") return null;
    return (
      <div aria-hidden className={`grid place-items-center rounded-xl border border-dashed border-line text-xs font-bold uppercase tracking-widest text-muted/70 ${sizes[placement]} ${className}`}>
        Ad · {placement}
      </div>
    );
  }
  return (
    <aside aria-label="Advertisement" className={`w-full min-w-0 ${className}`}>
      <div className="mb-2 text-center text-xs text-muted">Advertisement</div>
      <ins
        className={`adsbygoogle block ${sizes[placement]}`}
        data-ad-client={clientId}
        data-ad-slot={slot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
