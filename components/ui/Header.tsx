"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import SearchBar from "@/components/search/SearchBar";
import BrandLogo from "@/components/ui/BrandLogo";
import ThemeToggle from "@/components/ui/ThemeToggle";

// The cart is switched off while the shop is paused. components/cart/CartDrawer
// and lib/cart/ are left in place — re-import them here to bring it back.

const NAV = [
  { href: "/shop", label: "Portfolio", hide: "sm" },
  { href: "/ai", label: "AI", hide: "sm" },
  { href: "/about", label: "About", hide: "md" },
  { href: "/contact", label: "Contact", hide: "md" },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  // Escape closes the mobile menu; keeps focus handling predictable for
  // keyboard users without pulling in a focus-trap dependency.
  useEffect(() => {
    if (!menuOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0a0a12]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 sm:gap-4 sm:px-6">
        <div className="min-w-0 shrink">
          <BrandLogo size="sm" priority />
        </div>

        <div className="mx-4 hidden max-w-sm flex-1 md:block">
          <SearchBar />
        </div>

        <nav className="ml-auto flex items-center gap-1 text-sm sm:gap-3">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`min-h-11 items-center rounded-full px-3 text-zinc-400 transition hover:bg-white/10 hover:text-white ${
                item.hide === "sm"
                  ? "hidden sm:inline-flex"
                  : item.hide === "md"
                    ? "hidden md:inline-flex"
                    : "hidden sm:inline-flex"
              }`}
            >
              {item.label}
            </Link>
          ))}

          {/* Always in the top row, so switching theme never needs the menu. */}
          <ThemeToggle className="h-11! w-11! shrink-0" />

          {/* Tap-to-call on phones; the number is in the menu and footer too. */}
          <a
            href="tel:+12565906534"
            aria-label="Call 256-590-6534"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-zinc-100 transition hover:bg-white/10 sm:hidden"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
            </svg>
          </a>

          <Link
            href="/#request"
            className="flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-full bg-[#ffe14a] px-3 text-sm sm:px-4 font-medium text-black shadow-[0_0_16px_rgba(255,225,74,0.35)] transition hover:bg-[#fff08a]"
          >
            Get a quote
          </Link>

          {/* Below sm the whole nav was previously unreachable — this is the
              only way to Portfolio, AI, About and Contact on a phone. */}
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-zinc-300 transition hover:bg-white/10 hover:text-white md:hidden"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              {menuOpen ? (
                <path d="M18 6L6 18M6 6l12 12" />
              ) : (
                <path d="M3 12h18M3 6h18M3 18h18" />
              )}
            </svg>
          </button>
        </nav>
      </div>

      {menuOpen && (
        <div
          id="mobile-menu"
          className="border-t border-white/10 bg-[#0a0a12]/95 backdrop-blur-xl md:hidden"
        >
          <nav className="flex flex-col px-4 py-3">
            {/* Search lives here on phones, keeping the header one row tall. */}
            <div className="mb-2">
              <SearchBar onNavigate={() => setMenuOpen(false)} />
            </div>
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-xl px-3 py-3 text-base text-zinc-300 transition hover:bg-white/10 hover:text-white"
              >
                {item.label}
              </Link>
            ))}

            <div className="mt-2 border-t border-white/10 pt-3">
              <a
                href="tel:+12565906534"
                className="flex min-h-11 items-center rounded-xl px-3 text-base font-medium text-zinc-100 transition hover:text-pink-300"
              >
                256-590-6534
              </a>
            </div>
          </nav>
        </div>
      )}

    </header>
  );
}
