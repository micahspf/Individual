import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Checkout",
  description: "The online shop is paused. Everything is made to order.",
  robots: { index: false },
};

export default function CheckoutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
