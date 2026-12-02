import { siteConfig } from "@config";
import { ogCard, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = "image/png";
export const alt = `${siteConfig.name}: free daily games`;

export default function Image() {
  return ogCard({ title: siteConfig.name, line: "12 quick games. New puzzles every day." });
}
