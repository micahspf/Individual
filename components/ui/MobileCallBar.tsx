"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { BOOKING_URL } from "@/lib/booking";

/**
 * Sticky bottom bar on phones with the two primary actions. It appears once the
 * visitor has scrolled past roughly one screen (the hero), so it never doubles
 * up with the hero's own buttons. Hidden from md up; body gets matching bottom
 * padding in globals.css so the footer is never covered for good.
 * Not shown on /fit, where each result decides which contact options to offer.
 */
export default function MobileCallBar() {
  const [show, setShow] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    function onScroll() {
      setShow(window.scrollY > window.innerHeight * 0.8);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (pathname === "/fit") return null;

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#0a0a12]/95 px-4 pt-3 backdrop-blur-xl transition-transform duration-200 md:hidden ${
        show ? "translate-y-0" : "pointer-events-none translate-y-full"
      }`}
      style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom))" }}
      aria-hidden={!show}
    >
      <div className="flex gap-3">
        <a
          href="tel:+12565906534"
          tabIndex={show ? undefined : -1}
          className="btn-pill-pink flex min-h-11 flex-1 items-center justify-center px-3 text-sm"
        >
          Call 256-590-6534
        </a>
        {BOOKING_URL && (
          <a
            href={BOOKING_URL}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={show ? undefined : -1}
            className="btn-pill-yellow flex min-h-11 flex-1 items-center justify-center px-3 text-sm"
          >
            Book a 15-minute call
          </a>
        )}
      </div>
    </div>
  );
}
