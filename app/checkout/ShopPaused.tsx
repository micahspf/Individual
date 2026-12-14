import Link from "next/link";
import { BOOKING_URL } from "@/lib/booking";

/**
 * Shown on /checkout, /checkout/success and /orders/track while the online
 * shop is paused. Everything is made to order, so the way in is a call.
 */
export default function ShopPaused({ title }: { title: string }) {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-2xl items-center px-6 py-20">
      <div className="glass-strong w-full p-8 text-center sm:p-12">
        <p className="mb-3 text-sm font-medium text-pink-400">SHOP PAUSED</p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
        <p className="mx-auto mt-4 max-w-md text-zinc-400 leading-relaxed">
          The online shop is paused. Everything we make is made to order in
          Cullman, Alabama. Call us or book a short call, and we will plan it
          with you.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a href="tel:+12565906534" className="btn-pill-pink px-7 py-3 text-sm">
            Call 256-590-6534
          </a>
          {BOOKING_URL && (
            <a
              href={BOOKING_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-pill-yellow px-7 py-3 text-sm"
            >
              Book a 15-minute call
            </a>
          )}
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-4 text-sm">
          <Link href="/shop" className="text-zinc-400 underline hover:text-white">
            See the portfolio
          </Link>
          <Link href="/#request" className="text-zinc-400 underline hover:text-white">
            Or send a request
          </Link>
        </div>
      </div>
    </main>
  );
}
