import type { Metadata } from "next";
import Link from "next/link";
import { shopProducts, type Product } from "@/lib/data/products";
import { isAiSearch, MAX_QUERY_LENGTH, searchProducts } from "@/lib/search/products";
import ProductImage from "@/components/shop/ProductImage";

/**
 * The catalog is paused while everything runs as custom commissions. The
 * pieces stay online as examples of what can be made (see app/shop/[slug]) — not
 * all of them have been, so nothing here may say or imply past work. This
 * page lists all of them, and /shop?q= (the header search) lists the matches.
 * components/shop/ShopClient.tsx is kept for when the shop returns.
 */

type Props = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

/** The search text, or "" when there is none. Capped because it is shown on the page. */
async function readQuery(searchParams: Props["searchParams"]): Promise<string> {
  const { q } = await searchParams;
  const text = ((Array.isArray(q) ? q[0] : q) ?? "").trim();
  return Array.from(text).slice(0, MAX_QUERY_LENGTH).join("");
}

function describeSearch(query: string) {
  const { pieces, exact } = searchProducts(query);
  const ai = isAiSearch(query);

  if (ai && (pieces.length === 0 || !exact)) {
    return {
      pieces: [],
      ai,
      heading: "Looking for AI systems?",
      intro:
        "This search only covers engraved and printed pieces. The AI systems, and what they cost, have their own page.",
    };
  }
  if (pieces.length === 0) {
    return {
      pieces,
      ai,
      heading: `Nothing found for “${query}”`,
      intro:
        "That only means it isn’t in the examples here. Everything is made to order, so call or send the details and we’ll tell you if we can make it.",
    };
  }
  if (!exact) {
    return {
      pieces,
      ai,
      heading: `No exact match for “${query}”`,
      intro:
        "These are the closest examples. Everything is made to order, so call or send the details and we’ll tell you if we can make yours.",
    };
  }
  return {
    pieces,
    ai,
    heading: `${pieces.length} ${pieces.length === 1 ? "piece" : "pieces"} for “${query}”`,
    intro:
      "Anything here can be made in your name, your wording, your material — priced per job.",
  };
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const query = await readQuery(searchParams);
  if (query) {
    return {
      // Different for every search, so screen readers announce the new result.
      title: describeSearch(query).heading,
      description: "Search engraved and 3D printed examples from Individual in Cullman, Alabama.",
      // Search pages can hold any text a link puts in the URL — keep them out of
      // Google, and drop the /shop canonical the layout would otherwise add.
      robots: { index: false, follow: true },
      alternates: { canonical: null },
    };
  }
  return {
    title: "Shop",
    description:
      "The Individual catalog is coming soon. Everything is currently made to order as a custom commission — quoted before anything is produced, in Cullman, Alabama.",
    alternates: { canonical: "https://www.madebyindividual.com/shop" },
  };
}

export default async function ShopPage({ searchParams }: Props) {
  const query = await readQuery(searchParams);
  if (query) return <SearchResults query={query} />;

  return (
    <main>
      <section className="border-b border-white/10">
        <div className="mx-auto max-w-3xl px-6 py-20 text-center lg:py-28">
          <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.22em] text-[#ff7ab8] sm:text-xs">
            Catalog · Cullman, Alabama
          </p>
          <h1 className="font-display text-4xl font-medium leading-[1.12] tracking-tight text-zinc-50 sm:text-5xl">
            Shop coming soon.
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-zinc-400 sm:text-lg">
            Right now every piece is a custom commission — you describe what you want,
            you get a price and a timeline, and nothing is produced until you say go.
          </p>

          <div className="mx-auto mt-8 max-w-xl rounded-2xl border border-[#ffe14a]/25 bg-[#ffe14a]/[0.06] p-5">
            <p className="text-sm leading-relaxed text-zinc-300">
              <span className="font-medium text-[#ffe14a]">First piece may be free.</span>{" "}
              On custom projects and prototypes the first sample is on us — ask when you
              send the details.
            </p>
          </div>

          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link href="/#request" className="btn-pill-pink px-7 py-3.5 text-sm">
              Request a commission
            </Link>
            <a
              href="tel:+12565906534"
              className="rounded-full border border-white/15 bg-white/5 px-7 py-3.5 text-sm font-medium text-zinc-100 transition hover:border-[#ffe14a]/40 hover:bg-[#ffe14a]/10"
            >
              Call 256-590-6534
            </a>
          </div>
        </div>
      </section>

      <section id="work" className="mx-auto max-w-7xl scroll-mt-16 px-6 py-16">
        <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-zinc-400">
          What we make
        </p>
        <h2 className="font-display text-3xl font-medium tracking-tight text-zinc-50 sm:text-4xl">
          Examples, not stock.
        </h2>
        <p className="mt-3 max-w-xl text-zinc-400">
          Ideas to start from. The pictures are sample drawings, not photos. Anything here
          can be made in your name, your wording, your material — priced per job.
        </p>

        <PieceGrid pieces={shopProducts} />

        <div className="mt-10 text-center">
          <Link href="/#request" className="btn-pill-yellow px-7 py-3.5 text-sm">
            Request something like this
          </Link>
        </div>
      </section>
    </main>
  );
}

function SearchResults({ query }: { query: string }) {
  const { pieces, ai, heading, intro } = describeSearch(query);
  const found = pieces.length > 0;

  return (
    <main>
      <section className="mx-auto max-w-7xl px-6 py-14 lg:py-20">
        <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-zinc-400">
          Search examples
        </p>
        <h1 className="font-display text-3xl font-medium tracking-tight text-zinc-50 [overflow-wrap:anywhere] sm:text-4xl">
          {heading}
        </h1>
        <p className="mt-3 max-w-xl text-zinc-400">{intro}</p>

        {found && <PieceGrid pieces={pieces} />}

        <div className={`mt-10 flex flex-wrap gap-3 ${found ? "justify-center" : ""}`}>
          <a href="tel:+12565906534" className="btn-pill-pink px-7 py-3.5 text-sm">
            Call 256-590-6534
          </a>
          {ai ? (
            <Link href="/ai" className="btn-pill-yellow px-7 py-3.5 text-sm">
              See AI systems
            </Link>
          ) : (
            <Link href="/#request" className="btn-pill-yellow px-7 py-3.5 text-sm">
              Send the details
            </Link>
          )}
          <Link
            href="/shop#work"
            className="rounded-full border border-white/15 bg-white/5 px-7 py-3.5 text-sm font-medium text-zinc-100 transition hover:border-[#ffe14a]/40 hover:bg-[#ffe14a]/10"
          >
            See all {shopProducts.length} pieces
          </Link>
        </div>
      </section>
    </main>
  );
}

function PieceGrid({ pieces }: { pieces: Product[] }) {
  return (
    <div className="mt-10 grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
      {pieces.map((p) => (
        <Link
          key={p.id}
          href={`/shop/${p.slug}`}
          // With 29 cards, prefetching adds ~120 requests per scroll for pages most
          // visitors never open. Piece pages are static, so a click is still quick.
          prefetch={false}
          className="glass group overflow-hidden transition hover:border-pink-500/35"
        >
          <div className="relative aspect-square overflow-hidden">
            <ProductImage
              src={p.image}
              alt={p.name}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
            />
          </div>
          <div className="p-4">
            <div className="font-medium text-zinc-100 transition group-hover:text-pink-300">
              {p.name}
            </div>
            <div className="mt-1 text-sm text-zinc-400">{p.materials}</div>
          </div>
        </Link>
      ))}
    </div>
  );
}
