import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { Bricolage_Grotesque } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import Header from "@/components/ui/Header";
import BrandLogo from "@/components/ui/BrandLogo";
import EmailCapture from "@/components/ui/EmailCapture";
import MobileCallBar from "@/components/ui/MobileCallBar";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";

/**
 * Display: Bricolage Grotesque, variable, with optical sizing so large
 * headlines get more character. Replaced Cormorant, whose 1.5px hairlines
 * faded out on the dark default theme. Weights are set in globals.css.
 */
const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
  axes: ["opsz"],
  variable: "--font-display",
});

/**
 * Body: Atkinson Hyperlegible Next (Braille Institute), variable. Replaced
 * DM Sans, whose capital I and lowercase l are identical, so "AI" could read
 * as "Al". Measured against DM Sans, Inter and Source Sans 3 on the real
 * pages: least character confusion, strokes as sturdy on the dark theme,
 * half the download. No italics are used on the site, so none are loaded.
 *
 * Self-hosted (the Google Fonts latin file, SIL OFL — license alongside) because
 * next/font/google has no fallback metrics for this family, so text jumped when
 * the font arrived on a slow connection. next/font/local computes them from the
 * file and sizes the Arial fallback to match.
 */
const atkinson = localFont({
  src: [{ path: "./fonts/AtkinsonHyperlegibleNext-latin.woff2", weight: "200 800", style: "normal" }],
  display: "swap",
  variable: "--font-sans",
  adjustFontFallback: "Arial",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.madebyindividual.com"),
  title: {
    default: "Individual — Custom engraving, 3D printing, AI · Cullman, AL",
    template: "%s · Individual",
  },
  description:
    "Custom laser engraving and 3D printing, plus AI tools for local businesses and individuals. Made in Cullman, Alabama — and priced before anything is built.",
  icons: {
    icon: [{ url: "/brand/icon-32.png", sizes: "32x32", type: "image/png" }],
    apple: [{ url: "/brand/apple-icon-180.png", sizes: "180x180" }],
    shortcut: "/favicon.ico",
  },
  openGraph: {
    title: "Individual — Custom-made pieces and AI tools",
    description:
      "Laser engraving, 3D printing, and AI tools for businesses and individuals in Cullman, Alabama. You see the price before anything is built.",
    url: "https://www.madebyindividual.com",
    siteName: "Individual",
    locale: "en_US",
    type: "website",
    // Image, size, alt text and a cache-busting hash all come from
    // app/opengraph-image.png + opengraph-image.alt.txt (file convention).
  },
  twitter: {
    card: "summary_large_image",
    title: "Individual — Custom-made pieces and AI tools",
    description: "Custom-made pieces and AI tools · Cullman, Alabama",
    // No images here: X falls back to og:image, which carries the cache-busting hash.
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-theme="dark"
      className={`${bricolage.variable} ${atkinson.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/*
          Applies the saved theme before first paint so a returning light-mode
          visitor never sees a flash of dark. Dark is the default when nothing
          is stored — it is the brand, not a fallback for system preference.
        */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('theme');if(t==='light'){document.documentElement.setAttribute('data-theme','light')}}catch(e){}`,
          }}
        />
      </head>
      <body className={`${atkinson.className} min-h-screen text-zinc-100 antialiased`}>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Suspense
          fallback={
            <div className="h-16 border-b border-white/10 bg-[#0a0a12]/85" aria-hidden />
          }
        >
          <Header />
        </Suspense>
        {/* Skip-link target. Pages render their own <main>, so the id sits on a
            wrapper here and works on every route. */}
        <div id="main" tabIndex={-1} className="outline-none">
          {children}
        </div>
        <MobileCallBar />
        <SpeedInsights />
        <Analytics />
        <footer className="mt-20 border-t border-white/10">
          <div className="mx-auto grid max-w-7xl gap-8 px-6 py-12 text-sm sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <div className="mb-4">
                <BrandLogo size="md" />
              </div>
              <p className="leading-relaxed text-zinc-400">
                Individual · Made to order in Cullman, Alabama.
              </p>
              <div className="mt-3 space-y-1 leading-relaxed">
                <a
                  href="tel:+12565906534"
                  className="flex min-h-11 items-center font-medium text-zinc-200 hover:text-pink-300 md:block md:min-h-0"
                >
                  256-590-6534
                </a>
                <a
                  href="mailto:madebyindividual@gmail.com"
                  className="flex min-h-11 items-center break-words text-zinc-400 hover:text-pink-300 md:block md:min-h-0"
                >
                  madebyindividual@gmail.com
                </a>
              </div>
            </div>
            <div>
              <div className="mb-3 font-medium text-zinc-200">What we make</div>
              {/* Category filters removed while the shop is paused — they all
                  landed on the same coming-soon page. */}
              <ul className="space-y-1 text-zinc-400 md:space-y-2">
                <li>
                  <Link href="/shop" className="inline-flex min-h-11 items-center hover:text-pink-300 md:min-h-0">
                    Examples
                  </Link>
                </li>
                <li>
                  <Link href="/#request" className="inline-flex min-h-11 items-center hover:text-pink-300 md:min-h-0">
                    Request a commission
                  </Link>
                </li>
                <li>
                  <Link href="/ai" className="inline-flex min-h-11 items-center hover:text-pink-300 md:min-h-0">
                    AI systems
                  </Link>
                </li>
                <li>
                  <a
                    href="/what-ai-can-do-for-your-local-business.pdf"
                    className="inline-flex min-h-11 items-center hover:text-pink-300 md:min-h-0"
                    download
                  >
                    Free AI guide (PDF)
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <div className="mb-3 font-medium text-zinc-200">Info</div>
              <ul className="space-y-1 text-zinc-400 md:space-y-2">
                <li>
                  <Link href="/ai" className="inline-flex min-h-11 items-center hover:text-pink-300 md:min-h-0">
                    AI services
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="inline-flex min-h-11 items-center hover:text-pink-300 md:min-h-0">
                    About
                  </Link>
                </li>
                <li>
                  {/* Not <Link>: after a refresh on a quiz result, the router remembers
                      that result as /fit and would reopen it. */}
                  <a href="/fit" className="inline-flex min-h-11 items-center hover:text-pink-300 md:min-h-0">
                    Are we a fit?
                  </a>
                </li>
                <li>
                  <Link href="/contact" className="inline-flex min-h-11 items-center hover:text-pink-300 md:min-h-0">
                    Contact
                  </Link>
                </li>
                <li>
                  <Link href="/faq" className="inline-flex min-h-11 items-center hover:text-pink-300 md:min-h-0">
                    FAQ
                  </Link>
                </li>
                <li>
                  <Link href="/shipping" className="inline-flex min-h-11 items-center hover:text-pink-300 md:min-h-0">
                    Shipping
                  </Link>
                </li>
                <li>
                  <Link href="/returns" className="inline-flex min-h-11 items-center hover:text-pink-300 md:min-h-0">
                    Returns
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="inline-flex min-h-11 items-center hover:text-pink-300 md:min-h-0">
                    Privacy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="inline-flex min-h-11 items-center hover:text-pink-300 md:min-h-0">
                    Terms
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <div className="mb-3 font-medium text-zinc-200">Stay informed</div>
              <Suspense
                fallback={<div className="h-24 rounded-lg bg-white/5" aria-hidden />}
              >
                <EmailCapture />
              </Suspense>
            </div>
          </div>
          <div className="border-t border-white/10 py-6 text-center text-[13px] text-zinc-500">
            © {new Date().getFullYear()} Individual · Cullman, AL ·{" "}
            <Link href="/privacy" className="inline-flex min-h-11 items-center hover:text-pink-300 md:min-h-0">
              Privacy
            </Link>{" "}
            ·{" "}
            <Link href="/terms" className="inline-flex min-h-11 items-center hover:text-pink-300 md:min-h-0">
              Terms
            </Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
