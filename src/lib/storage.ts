"use client";
import { siteConfig } from "@config";

const P = siteConfig.storagePrefix;

export function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(`${P}:${key}`);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJSON(key: string, value: unknown) {
  try {
    localStorage.setItem(`${P}:${key}`, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent("dd-storage", { detail: key }));
  } catch {
    /* storage full / private mode: game still works, just won't persist */
  }
}
