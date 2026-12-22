'use client';

import { useState, useMemo, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { MAX_QUERY_LENGTH, searchProducts } from '@/lib/search/products';
import Link from 'next/link';

/** `onNavigate` lets the phone menu close itself once a search or suggestion is chosen. */
export default function SearchBar({ onNavigate }: { onNavigate?: () => void }) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);

  const { pieces, exact } = useMemo(() => searchProducts(q), [q]);
  const results = pieces.slice(0, 6);
  const listOpen = open && results.length > 0;

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!q.trim()) return;
    setOpen(false);
    router.push(`/shop?q=${encodeURIComponent(q.trim())}`);
    onNavigate?.();
  }

  return (
    <div
      ref={ref}
      className="relative w-full max-w-xs"
      // Keyboard users: Tab past the list or press Escape to close it, so it
      // never sits on top of whatever is focused next. Safari reports no
      // relatedTarget when a suggestion is clicked; closing then would lose the click.
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !listOpen) return;
        e.preventDefault();
        // The first Escape closes only this list, not the phone menu around it.
        e.nativeEvent.stopPropagation();
        ref.current?.querySelector('input')?.focus();
        setOpen(false);
      }}
    >
      <form onSubmit={submit}>
        <input
          type="search"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Search past work…"
          aria-label="Search past work"
          maxLength={MAX_QUERY_LENGTH}
          className="min-h-11 w-full rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-zinc-100 placeholder:text-zinc-400 transition focus:border-pink-500/50 focus:outline-none"
        />
      </form>

      {listOpen && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-[calc(100dvh-8.5rem)] min-w-64 overflow-x-hidden overflow-y-auto rounded-xl border border-white/10 bg-[#24242b]/95 shadow-xl backdrop-blur-xl">
          {results.map((p) => (
            <Link
              key={p.id}
              href={`/shop/${p.slug}`}
              onClick={() => {
                setOpen(false);
                setQ('');
                onNavigate?.();
              }}
              className="block px-4 py-3 text-sm text-zinc-100 transition hover:bg-white/5 focus-visible:-outline-offset-2!"
            >
              {p.name}
            </Link>
          ))}
          <button
            type="button"
            onClick={submit}
            className="min-h-11 w-full border-t border-white/10 px-4 py-2.5 text-left text-xs text-pink-300 hover:bg-white/5 focus-visible:-outline-offset-2!"
          >
            {exact ? 'View all results for' : 'See the closest examples for'} “{q}” →
          </button>
        </div>
      )}
    </div>
  );
}
