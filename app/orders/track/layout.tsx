import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Track order",
  description: "The online shop is paused. Everything is made to order.",
  robots: { index: false },
};

export default function TrackLayout({ children }: { children: React.ReactNode }) {
  return children;
}
