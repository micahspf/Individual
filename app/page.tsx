import type { Metadata } from "next";
import Link from "next/link";
import RequestForm from "@/components/RequestForm";
import HeroDecor from "@/components/home/HeroDecor";
import BrandLogo from "@/components/ui/BrandLogo";
import { BOOKING_URL } from "@/lib/booking";

// Title and description come from the root layout's defaults.
export const metadata: Metadata = {
  alternates: { canonical: "https://www.madebyindividual.com" },
};

/**
 * Business details for search engines and maps. Kept neutral on who runs it —
 * see app/about/page.tsx for that. Both business lines are listed so local
 * searches for either can match.
 */
const localBusiness = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: "Individual",
  description:
    "Custom laser engraving and 3D printing, plus AI tools and automations for local businesses and individuals. Quoted before anything is built.",
  url: "https://www.madebyindividual.com",
  email: "madebyindividual@gmail.com",
  telephone: "+1-256-590-6534",
  image: "https://www.madebyindividual.com/opengraph-image.png",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Cullman",
    addressRegion: "AL",
    addressCountry: "US",
  },
  areaServed: [
    { "@type": "City", name: "Cullman, AL" },
    { "@type": "AdministrativeArea", name: "Cullman County, Alabama" },
  ],
  serviceType: ["Custom laser engraving", "3D printing", "AI systems for local businesses"],
  // Engraving is quoted per commission, so it carries no price here
  makesOffer: [
    {
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: "Custom laser engraving and 3D printing" },
    },
    ...[
      ["One task, one time", "75"],
      ["Essentials", "150"],
      ["Starter", "300"],
      ["Growth", "700"],
      ["Full Custom", "1250"],
    ].map(([name, price]) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: `AI system: ${name}` },
      price,
      priceCurrency: "USD",
      url: "https://www.madebyindividual.com/ai",
    })),
  ],
  knowsAbout: ["Laser engraving", "3D printing", "AI automation"],
};

export default function HomePage() {
  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusiness) }}
      />
      {/* Hero — two paths, because the two audiences share nothing */}
      <section className="relative overflow-hidden">
        <HeroDecor />

        <div className="relative mx-auto max-w-6xl px-6 pb-20 pt-6 sm:pt-12 lg:pb-24 lg:pt-20">
          <div className="flex flex-col items-center text-center">
            <BrandLogo size="lg" link={false} hero priority />
            <p className="mt-1 text-[13px] font-medium uppercase tracking-[0.22em] text-[#ff7ab8]">
              Individual · Cullman, Alabama
            </p>
            <h1 className="font-display mt-4 max-w-2xl sm:mt-6 text-4xl font-medium leading-[1.12] tracking-tight text-zinc-50 sm:text-5xl">
              Individually here for you.
            </h1>
            <p className="mt-4 max-w-xl text-lg font-medium leading-snug text-zinc-100 sm:text-xl">
              Custom laser engraving and 3D printing, and AI systems that text back
              your missed calls. Made in Cullman.
            </p>
            <div className="mt-6 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <a
                href="tel:+12565906534"
                className="btn-pill-pink flex min-h-12 items-center justify-center px-6 text-base"
              >
                Call 256-590-6534
              </a>
              {BOOKING_URL && (
                <a
                  href={BOOKING_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-pill-yellow flex min-h-12 items-center justify-center px-6 text-base"
                >
                  Book a 15-minute call
                </a>
              )}
            </div>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-zinc-400 sm:text-lg">
              A tumbler with a name on it, or a system that gets back to the caller you missed
              at 7&nbsp;p.m. Nothing here comes off a shelf, and nothing gets built before you have seen
              the price.
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-2">
            {/* Path 1 — the shop */}
            <Link
              href="/#request"
              className="glass-pink group flex flex-col p-7 transition hover:border-pink-500/50 sm:p-8"
            >
              <p className="text-[13px] font-medium uppercase tracking-[0.18em] text-pink-300">
                Custom made pieces
              </p>
              <h2 className="font-display mt-3 text-2xl font-medium leading-snug text-zinc-50 sm:text-3xl">
                Made for a person, not a shelf.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                Names, monograms, dates, and messages on drinkware, signs, keepsakes, and
                desk pieces — produced one order at a time.
              </p>
              <ul className="mt-6 space-y-2 text-sm text-zinc-300">
                {["Laser engraving on steel, wood, and slate", "3D printed parts, prototypes, and fixtures", "One-off commissions and small batches"].map(
                  (i) => (
                    <li key={i} className="flex gap-2">
                      <span className="text-pink-400">—</span> {i}
                    </li>
                  )
                )}
              </ul>
              <div className="mt-7 border-t border-white/10 pt-5">
                <span className="text-xl font-semibold tracking-tight text-zinc-50">
                  First piece may be free
                </span>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">
                  On custom projects and prototypes the first sample is on us. Everything
                  else is quoted before it is made — 7–10 days.
                </p>
              </div>
              <span className="mt-4 inline-block text-sm font-medium text-pink-300 transition group-hover:text-pink-200">
                Tell us what you want made →
              </span>
            </Link>

            {/* Path 2 — AI systems */}
            <Link
              href="/ai"
              className="glass-yellow group flex flex-col p-7 transition hover:border-[#ffe14a]/50 sm:p-8"
            >
              <p className="text-[13px] font-medium uppercase tracking-[0.18em] text-[#ffe14a]">
                AI systems for business or personal
              </p>
              <h2 className="font-display mt-3 text-2xl font-medium leading-snug text-zinc-50 sm:text-3xl">
                The call you miss at 6&nbsp;p.m. is the customer somebody else keeps.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                Automations and AI agents built around how you actually work — a business
                or just you. You own it, and it keeps working if we stop.
              </p>
              <ul className="mt-6 space-y-2 text-sm text-zinc-300">
                {["Missed calls get an instant text back", "Follow-up on leads that went quiet", "Paperwork read, sorted, and filed for you"].map(
                  (i) => (
                    <li key={i} className="flex gap-2">
                      <span className="text-[#ffe14a]">—</span> {i}
                    </li>
                  )
                )}
              </ul>
              <div className="mt-7 flex items-baseline gap-2 border-t border-white/10 pt-5">
                <span className="font-display text-2xl font-semibold tracking-tight text-zinc-50">
                  From 150
                </span>
                <span className="text-[15px] text-zinc-400">/ month · or 75 one-off</span>
              </div>
              <span className="mt-4 inline-block text-sm font-medium text-[#ffe14a] transition group-hover:text-[#fff08a]">
                See what it does →
              </span>
            </Link>
          </div>

          <p className="mt-8 text-center text-base text-zinc-400">
            Not sure we’re right for the job?{" "}
            {/* Not <Link>, for the same reason as the footer link (app/layout.tsx). */}
            <a
              href="/fit"
              className="text-zinc-100 underline underline-offset-4 hover:text-pink-300"
            >
              Take the quick quiz
            </a>
          </p>
        </div>
      </section>
      {/* Trust bar */}
      <div className="relative border-y border-white/10 bg-white/[0.03] backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap justify-center gap-x-12 gap-y-3 px-6 py-5 text-sm text-zinc-400">
          <span>Personalized · made to order</span>
          <span className="hidden text-zinc-600 sm:inline">·</span>
          <span>Cullman, Alabama</span>
          <span className="hidden text-zinc-600 sm:inline">·</span>
          <span>Local Cullman pickup available</span>
        </div>
      </div>

      {/* What we can make — capability list, since nothing is purchasable yet */}
      <section className="relative mx-auto max-w-7xl px-6 py-16">
        <p className="mb-3 text-[13px] font-medium uppercase tracking-[0.2em] text-zinc-400">
          Custom manufacturing
        </p>
        <h2 className="font-display text-3xl font-medium tracking-tight text-zinc-50 sm:text-4xl">
          What can actually be made.
        </h2>
        <p className="mt-3 max-w-2xl text-zinc-400">
          The shop catalog is coming. Until then everything runs as a commission — you
          describe it, you get a price and a timeline, and nothing is produced until you
          approve it.
        </p>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {[
            {
              accent: "var(--accent-pink)",
              title: "Laser engraving",
              body: "Permanent marking on hard surfaces — names, monograms, dates, logos, coordinates.",
              items: [
                "Stainless drinkware and bottles",
                "Wood signs, boards, and coasters",
                "Slate, acrylic, and leather",
                "Pet tags, bag tags, name plates",
              ],
            },
            {
              accent: "var(--accent-orange)",
              title: "3D printing",
              body: "Functional plastic parts built to your measurements, in rigid or flexible material.",
              items: [
                "Replacement and discontinued parts",
                "Prototypes and proof-of-fit models",
                "Jigs, fixtures, and shop tooling",
                "Flexible and multi-part pieces",
              ],
            },
            {
              accent: "var(--accent-yellow)",
              title: "One-off commissions",
              body: "The thing that does not exist yet, or exists and broke and nobody sells it anymore.",
              items: [
                "Small batches and gift sets",
                "Memorials and keepsakes",
                "Event and corporate runs",
                "Bring a photo, a sketch, or the broken part",
              ],
            },
          ].map((g) => (
            <div key={g.title} className="glass flex flex-col p-6">
              <div
                className="mb-4 h-px w-10"
                style={{ backgroundColor: g.accent }}
                aria-hidden="true"
              />
              <h3 className="font-display mb-2 text-xl font-medium text-zinc-50">
                {g.title}
              </h3>
              <p className="mb-5 text-sm leading-relaxed text-zinc-400">{g.body}</p>
              <ul className="space-y-2.5">
                {g.items.map((item) => (
                  <li
                    key={item}
                    className="flex gap-2 text-sm leading-snug text-zinc-300"
                  >
                    <span style={{ color: g.accent }}>—</span> {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-8 rounded-2xl border border-[#ffe14a]/25 bg-[#ffe14a]/[0.06] p-6">
          <p className="text-base leading-relaxed text-zinc-300">
            <span className="font-medium text-[#ffe14a]">First piece may be free.</span>{" "}
            On custom projects and prototypes the first sample is on us — ask when you send
            the details. If it works, we talk about the rest of the run.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/#request" className="btn-pill-pink px-6 py-3 text-sm">
              Send us the details
            </Link>
            <Link
              href="/shop"
              className="rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm font-medium text-zinc-100 transition hover:border-pink-500/40"
            >
              See examples
            </Link>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="border-t border-white/10">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <p className="mb-3 text-center text-[13px] font-medium uppercase tracking-[0.2em] text-zinc-400">
            Process
          </p>
          <h2 className="font-display mb-12 text-center text-3xl font-medium tracking-tight sm:text-4xl">
            How production works
          </h2>
          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                n: "01",
                t: "Specify",
                d: "Tell us what you want made: size, material, and finish. A photo or sketch helps.",
              },
              {
                n: "02",
                t: "Quote",
                d: "We quote it. You get a price and lead time before any material is used.",
              },
              {
                n: "03",
                t: "Manufacture",
                d: "We make it, check it, and ship it or hold it for pickup.",
              },
            ].map((s) => (
              <div key={s.n} className="glass p-7">
                <div className="mb-4 text-[13px] font-medium tracking-[0.18em] text-pink-400">{s.n}</div>
                <div className="font-display mb-2 text-xl font-medium text-zinc-50">{s.t}</div>
                <p className="text-sm leading-relaxed text-zinc-400">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI services — hook, price, phone, and the free guide */}
      <section className="border-t border-white/10">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <div className="glass-strong p-8 sm:p-12 lg:p-14">
            <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
              <div>
                <p className="mb-3 text-[13px] font-medium uppercase tracking-[0.2em] text-[#ff7ab8]">
                  AI systems for business or personal
                </p>
                <h2 className="font-display max-w-xl text-3xl font-medium leading-[1.15] tracking-tight text-zinc-50 sm:text-4xl">
                  From 150 a month, month to month.
                </h2>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-400">
                  Everybody has work that never gets done because nobody was free to do it —
                  the call that went to voicemail, the quote nobody followed up on, the pile of
                  paperwork nobody sorted. Most of this is built for local businesses, but the
                  same thing works for one person with a task that keeps eating their evenings.
                </p>

                <p className="mt-6 border-t border-white/10 pt-6 text-base text-zinc-300">
                  Or a single task from 75.
                </p>

                <div className="mt-8 flex flex-wrap gap-3">
                  {BOOKING_URL && (
                    <a
                      href={BOOKING_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-pill-yellow flex min-h-11 items-center px-6 text-sm"
                    >
                      Book a 15-minute call
                    </a>
                  )}
                  <a
                    href="tel:+12565906534"
                    className="btn-pill-pink flex min-h-11 items-center px-6 text-sm"
                  >
                    Call 256-590-6534
                  </a>
                  <Link
                    href="/ai"
                    className="flex min-h-11 items-center rounded-full border border-white/15 bg-white/5 px-6 text-sm font-medium text-zinc-100 transition hover:border-[#ffe14a]/40 hover:bg-[#ffe14a]/10"
                  >
                    See what it does
                  </Link>
                </div>
                <p className="mt-4 text-sm text-zinc-500">
                  Fifteen minutes about one task, not a sales call.
                </p>
              </div>

              <div className="flex flex-col justify-between gap-6">
                <div>
                  <p className="mb-4 text-[13px] font-medium uppercase tracking-[0.16em] text-zinc-500">
                    Common starting points
                  </p>
                  <ul className="space-y-2.5">
                    {[
                      { c: "var(--accent-pink)", t: "Missed calls get an instant text back" },
                      { c: "var(--accent-orange)", t: "Follow-up on leads that went quiet" },
                      { c: "var(--accent-yellow)", t: "Review request after every finished job" },
                      { c: "var(--accent-pink-soft)", t: "Invoices and receipts read and filed" },
                      { c: "var(--accent-pink)", t: "Personal: inbox, paperwork, and reminders handled" },
                    ].map((i) => (
                      <li key={i.t} className="flex gap-2 text-sm leading-snug text-zinc-400">
                        <span style={{ color: i.c }}>—</span> {i.t}
                      </li>
                    ))}
                  </ul>
                </div>

                <a
                  href="/what-ai-can-do-for-your-local-business.pdf"
                  className="glass-yellow group block p-6 transition hover:border-[#ffe14a]/40"
                  download
                >
                  <p className="mb-2 text-[13px] font-medium uppercase tracking-[0.18em] text-[#ffe14a]">
                    Free download · PDF
                  </p>
                  <p className="font-display text-lg font-medium leading-snug text-zinc-50">
                    What AI Can Actually Do for Your Local Business
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                    Two pages, plain language, prices included. Read it before deciding
                    anything.
                  </p>
                  <span className="mt-4 inline-block text-sm font-medium text-[#ffe14a]">
                    Download the guide →
                  </span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Commission form — the only enquiry route, so it gets real weight */}
      <section id="request" className="border-t border-white/10 bg-white/[0.02]">
        <div className="mx-auto max-w-5xl px-6 py-20 lg:py-24">
          <div className="grid gap-10 lg:grid-cols-[0.85fr_1fr] lg:gap-14">
            <div>
              <p className="mb-3 text-[13px] font-medium uppercase tracking-[0.2em] text-yellow-300">
                Commission or AI project
              </p>
              <h2 className="font-display text-3xl font-medium leading-[1.15] tracking-tight text-zinc-50 sm:text-4xl">
                Tell us what you need. You get a price first.
              </h2>
              <p className="mt-5 text-base leading-relaxed text-zinc-400">
                A personalized piece, or something you keep doing by hand that should be
                doing itself. Either way you get a price and a timeline in writing before
                anything is made or built.
              </p>

              <ul className="mt-8 space-y-3 border-t border-white/10 pt-7 text-sm text-zinc-300">
                {[
                  "Nothing is produced until you approve the quote",
                  "No deposit to ask a question",
                  "Usually answered same or next day",
                ].map((i) => (
                  <li key={i} className="flex gap-2.5">
                    <span className="text-yellow-300">✓</span> {i}
                  </li>
                ))}
              </ul>

              <div className="mt-8 border-t border-white/10 pt-7">
                <p className="text-sm text-zinc-400">Rather not fill in a form?</p>
                {BOOKING_URL && (
                  <a
                    href={BOOKING_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#ffe14a] px-5 py-2.5 text-sm font-semibold text-black shadow-[0_0_16px_rgba(255,225,74,0.25)] transition hover:bg-[#fff08a]"
                  >
                    Book a 15-minute call →
                  </a>
                )}
                <a
                  href="tel:+12565906534"
                  className="mt-2 block text-xl font-semibold tracking-tight text-zinc-50 transition hover:text-pink-300"
                >
                  256-590-6534
                </a>
                <a
                  href="mailto:madebyindividual@gmail.com"
                  className="mt-1 block break-words text-sm text-zinc-400 transition hover:text-pink-300"
                >
                  madebyindividual@gmail.com
                </a>
              </div>
            </div>

            <div className="glass-strong p-6 sm:p-8">
              <RequestForm />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
