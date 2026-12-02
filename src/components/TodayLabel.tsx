"use client";
import { useEffect, useState } from "react";
import { siteConfig } from "@config";

/** "Wednesday, December 2" in the puzzle time zone (client-side so it's never a stale build date). */
export function TodayLabel() {
  const [label, setLabel] = useState("\u00a0");
  useEffect(() => {
    setLabel(new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: siteConfig.timeZone }).format(new Date()));
  }, []);
  return <p className="text-sm font-medium text-muted">{label}</p>;
}
