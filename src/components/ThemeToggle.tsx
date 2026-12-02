"use client";
import { useEffect, useState } from "react";
import { writeJSON } from "@/lib/storage";
import { MoonIcon, SunIcon } from "./icons";

export function ThemeToggle() {
  const [dark, setDark] = useState<boolean | null>(null);
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);
  function toggle() {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    writeJSON("theme", next ? "dark" : "light");
    setDark(next);
  }
  return (
    <button onClick={toggle} aria-label="Toggle dark mode" className="icon-btn">
      {dark ? <SunIcon /> : <MoonIcon />}
    </button>
  );
}
