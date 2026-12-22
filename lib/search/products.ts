import { shopProducts, type Product } from "@/lib/data/products";

/**
 * Portfolio search, shared by the header suggestions and /shop?q= so the two
 * never disagree about what matches.
 */

/** Words that say nothing about the piece. */
const FILLER = new Set(
  "a an and any for from he her him his i idea ideas in is it looking me my need of on or our shop some that the their them to us want we with you your".split(" ")
);

/** True of nearly every piece here, so they only count when nothing else was typed. */
const GENERIC = new Set(["custom", "personalize", "engrave", "made", "make", "order", "service"]);

/** Spellings that should count as one word. The catalog never says "laser". */
const FAMILIES: [RegExp, string][] = [
  [/^(engrav(e|ed|er|ers|ing|ings)|lasers?|lasered)$/, "engrave"],
  [/^print(s|ed|er|ers|ing|ings)?$/, "print"],
  [/^personali[sz](e|ed|ing|ation)$/, "personalize"],
  [/^custom(s|i[sz]ed?)$/, "custom"],
  [/^squish(y|es|ies)$/, "squish"],
  [/^wooden$/, "wood"],
  [/^presents?$/, "gift"],
];

/** Everyday words for what a piece is, added when its own text implies them. */
const IMPLIED: [RegExp, string][] = [
  [/stainless|aluminum/i, "metal"],
  [/basswood|birch|maple/i, "wood"],
  [/polymer/i, "plastic"],
  [/\bmug\b|tumbler/i, "cup"],
  [/\bpet\b/i, "dog cat"],
];

function normalise(word: string): string {
  for (const [pattern, family] of FAMILIES) if (pattern.test(word)) return family;
  if (/(sh|ch|x|ss)es$/.test(word)) return word.slice(0, -2);
  if (word.length > 3 && /[^s]s$/.test(word)) return word.slice(0, -1);
  return word;
}

function words(text: string): string[] {
  return text.toLowerCase().replace(/['’]/g, "").split(/[^\p{L}\p{N}]+/u).filter(Boolean).map(normalise);
}

/** "cutting board" → "cuttingboard", so both spellings find the piece. */
function joinedPairs(list: string[]): string[] {
  return list.slice(1).map((w, i) => list[i] + w);
}

const INDEX = shopProducts.map((product) => {
  const own = `${product.name} ${product.materials}`;
  const implied = IMPLIED.filter(([pattern]) => pattern.test(own)).map(([, word]) => word);
  const name = words(product.name);
  return {
    product,
    name: new Set([...name, ...joinedPairs(name)]),
    /** Name and materials: "chain" may match the end of "keychain" here. */
    own: words(own),
    all: new Set([
      ...name,
      ...joinedPairs(name),
      ...words([own, product.category, product.description, ...(product.occasions ?? []), ...implied].join(" ")),
    ]),
  };
});
type Entry = (typeof INDEX)[number];

const VOCABULARY = new Set(INDEX.flatMap((e) => [...e.all]));

function searchTerms(query: string): string[] {
  const typed = words(query);
  // "key chain" → "keychain", when that is how the catalog writes it.
  const merged: string[] = [];
  for (let i = 0; i < typed.length; i++) {
    const pair = typed[i] + (typed[i + 1] ?? "");
    if (i + 1 < typed.length && !VOCABULARY.has(typed[i]) && VOCABULARY.has(pair)) {
      merged.push(pair);
      i++;
    } else merged.push(typed[i]);
  }
  const useful = merged.filter((w) => !FILLER.has(w));
  const specific = useful.filter((w) => !GENERIC.has(w));
  return [...new Set(specific.length > 0 ? specific : useful)];
}

/**
 * Whole words match. Longer terms also match the end of a name or material
 * ("wood" in "basswood") and, if the catalog has no such word, the start of one
 * ("tumb"). Letters in the middle never match: "ai" is not in "stainless".
 */
function matches(entry: Entry, term: string): boolean {
  if (entry.all.has(term)) return true;
  if (term.length < 4) return false;
  if (entry.own.some((w) => w.endsWith(term))) return true;
  return !VOCABULARY.has(term) && [...entry.all].some((w) => w.startsWith(term));
}

export interface SearchResult {
  pieces: Product[];
  /** False when nothing matched every word and `pieces` are only the closest. */
  exact: boolean;
}

const MAX_CLOSEST = 8;

/** Shared by the search box and the results page, so both search the same text. */
export const MAX_QUERY_LENGTH = 80;

/**
 * Pieces matching every word that matters, in any order, name matches first.
 * If there are none, the pieces matching the most words, marked as not exact.
 */
export function searchProducts(query: string): SearchResult {
  const terms = searchTerms(query);
  if (terms.length === 0) return { pieces: [], exact: true };

  const scored = INDEX.map((entry) => ({
    product: entry.product,
    hits: terms.filter((t) => matches(entry, t)).length,
    nameHits: terms.filter((t) => entry.name.has(t)).length,
  }));
  const best = Math.max(...scored.map((s) => s.hits));

  if (best > 0) {
    const exact = best === terms.length;
    const pieces = scored
      .filter((s) => s.hits === best)
      .sort((a, b) => b.nameHits - a.nameHits) // stable: ties keep catalog order
      .map((s) => s.product);
    return { pieces: exact ? pieces : pieces.slice(0, MAX_CLOSEST), exact };
  }

  // A word still being typed: "tu" should already suggest the tumbler.
  if (terms.length === 1) {
    const [start] = terms;
    const pieces = INDEX.filter((e) => [...e.name].some((w) => w.startsWith(start))).map((e) => e.product);
    return { pieces: pieces.slice(0, MAX_CLOSEST), exact: false };
  }
  return { pieces: [], exact: true };
}

/** AI systems are the other half of the business but are not portfolio pieces. */
export function isAiSearch(query: string): boolean {
  return /\b(ai|automations?|chat ?bots?|answering|missed calls?)\b/i.test(query);
}
