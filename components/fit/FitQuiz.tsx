"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import RequestForm from "@/components/RequestForm";
import { BOOKING_URL } from "@/lib/booking";
import {
  MAX_QUESTIONS,
  VERDICT_LABEL,
  findPlace,
  toQuery,
  toSummary,
  type Answer,
  type Place,
  type Question,
  type Result,
  type Step,
  type Verdict,
} from "@/lib/fit/quiz";

/** A second tap this soon is a double tap, not an answer to the next question. */
const DOUBLE_TAP_MS = 350;

const VERDICT_STYLE: Record<Verdict, { card: string; label: string; mark: string }> = {
  good: { card: "glass-pink", label: "text-pink-300", mark: "✓" },
  ask: { card: "glass-yellow", label: "text-[#ffe14a]", mark: "?" },
  not: { card: "glass-strong", label: "text-zinc-300", mark: "–" },
};

const ANSWER_CLASS =
  "group flex min-h-14 w-full items-center justify-between gap-4 rounded-2xl border border-white/15 bg-white/5 px-5 py-3.5 text-left text-base font-medium text-zinc-100 transition hover:border-pink-500/50 hover:bg-pink-500/10";

/**
 * The answers live in the URL, so the browser's Back button steps through the
 * questions and a refresh keeps your place. Nothing is stored or sent.
 */
export default function FitQuiz() {
  const params = useSearchParams();
  const pathname = usePathname();
  const place = findPlace((id) => params.get(id));
  const key = toQuery(place.path);

  const card = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const shown = useRef(key);
  const changedAt = useRef(0);

  // After each step, move focus to the new heading so screen readers read it,
  // and bring the card back into view if the last tap was far down the page.
  useEffect(() => {
    if (shown.current === key) return;
    shown.current = key;
    heading.current?.focus({ preventScroll: true });
    if (card.current && card.current.getBoundingClientRect().top < 64) {
      card.current.scrollIntoView({ block: "start" });
    }
  }, [key]);

  function isDoubleTap(timeStamp: number) {
    if (timeStamp - changedAt.current < DOUBLE_TAP_MS) return true;
    changedAt.current = timeStamp;
    return false;
  }

  function goTo(path: Parameters<typeof toQuery>[0], state: { fitStep: true } | null = null) {
    window.history.pushState(state, "", `${pathname}${toQuery(path)}`);
  }

  // An answer marks its history entry, so our Back button can use the browser's
  // own history and the two never disagree. A shared link has nothing to go back
  // to, so there it opens the previous question instead.
  function goBack() {
    if (window.history.state?.fitStep) window.history.back();
    else goTo(place.path.slice(0, -1));
  }

  return (
    <div ref={card} className="scroll-mt-20">
      <QuizCard
        place={place}
        headingRef={heading}
        onAnswer={(question, answer, t) => {
          if (!isDoubleTap(t)) goTo([...place.path, { question, answer }], { fitStep: true });
        }}
        onBack={(t) => {
          if (!isDoubleTap(t)) goBack();
        }}
        onRestart={(t) => {
          if (!isDoubleTap(t)) goTo([]);
        }}
      />
    </div>
  );
}

/**
 * The first question, for the static HTML before the browser knows the URL. Its
 * answers are plain links, so a tap on a slow phone still counts.
 */
export function FitQuizFallback() {
  return (
    <div className="scroll-mt-20">
      <QuizCard place={findPlace(() => null)} />
    </div>
  );
}

function QuizCard({
  place,
  headingRef,
  onAnswer,
  onBack,
  onRestart,
}: {
  place: Place;
  headingRef?: React.Ref<HTMLHeadingElement>;
  onAnswer?: (question: Question, answer: Answer, timeStamp: number) => void;
  onBack?: (timeStamp: number) => void;
  onRestart?: (timeStamp: number) => void;
}) {
  const controls = place.path.length > 0 && (
    <div className="mt-6 flex flex-wrap gap-x-6 border-t border-white/10 pt-3 text-sm">
      <button
        type="button"
        onClick={(e) => onBack?.(e.timeStamp)}
        className="min-h-11 text-zinc-300 underline-offset-4 hover:text-pink-300 hover:underline"
      >
        ← Back
      </button>
      <button
        type="button"
        onClick={(e) => onRestart?.(e.timeStamp)}
        className="min-h-11 text-zinc-300 underline-offset-4 hover:text-pink-300 hover:underline"
      >
        Start over
      </button>
    </div>
  );

  if ("result" in place) {
    return (
      <ResultCard key={toQuery(place.path)} {...place} headingRef={headingRef}>
        {controls}
      </ResultCard>
    );
  }

  const { question, path } = place;
  return (
    <div className="glass-strong p-6 sm:p-10">
      <p className="text-sm text-zinc-400">
        Question {path.length + 1} of up to {MAX_QUESTIONS}
      </p>
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="font-display mt-2 text-2xl font-medium leading-snug tracking-tight text-zinc-50 focus:outline-none sm:text-3xl"
      >
        {question.text}
      </h2>
      {question.hint && (
        <p className="mt-2 leading-relaxed text-zinc-400">
          <Prose text={question.hint} />
        </p>
      )}
      <ul className="mt-6 space-y-3">
        {question.answers.map((a) => {
          const inside = (
            <>
              <span>{a.label}</span>
              <span aria-hidden="true" className="text-pink-300 transition group-hover:translate-x-0.5">
                →
              </span>
            </>
          );
          return (
            <li key={`${question.id}-${a.id}`}>
              {onAnswer ? (
                <button
                  type="button"
                  onClick={(e) => onAnswer(question, a, e.timeStamp)}
                  className={ANSWER_CLASS}
                >
                  {inside}
                </button>
              ) : (
                <a href={`/fit?${question.id}=${a.id}`} className={ANSWER_CLASS}>
                  {inside}
                </a>
              )}
            </li>
          );
        })}
      </ul>
      {controls}
    </div>
  );
}

function ResultCard({
  path,
  result,
  headingRef,
  children,
}: {
  path: Step[];
  result: Result;
  headingRef?: React.Ref<HTMLHeadingElement>;
  children: React.ReactNode;
}) {
  const [writing, setWriting] = useState(false);
  const form = useRef<HTMLDivElement>(null);
  const style = VERDICT_STYLE[result.verdict];

  useEffect(() => {
    if (writing) form.current?.scrollIntoView({ block: "nearest" });
  }, [writing]);

  const formToggle = (open: string, close: string) => (
    <button
      type="button"
      aria-expanded={writing}
      aria-controls="fit-request"
      onClick={() => setWriting((w) => !w)}
      className="min-h-11 text-zinc-200 underline underline-offset-4 hover:text-pink-300"
    >
      {writing ? close : open}
    </button>
  );

  return (
    <div className={`${style.card} p-6 sm:p-10`}>
      <h2 ref={headingRef} tabIndex={-1} className="focus:outline-none">
        <span className={`flex items-center gap-2 text-sm font-semibold ${style.label}`}>
          <span
            aria-hidden="true"
            className="flex h-6 w-6 items-center justify-center rounded-full border border-current text-xs"
          >
            {style.mark}
          </span>
          {VERDICT_LABEL[result.verdict]}
          <span className="sr-only">. </span>
        </span>
        <span className="font-display mt-3 block text-2xl font-medium leading-snug tracking-tight text-zinc-50 sm:text-3xl">
          {result.heading}
        </span>
      </h2>

      <div className="mt-4 space-y-4 leading-relaxed text-zinc-300">
        {result.body.map((p) => (
          <p key={p}>
            <Prose text={p} />
          </p>
        ))}
      </div>

      {result.start && (
        <div className="mt-6 border-t border-white/10 pt-5">
          <p className="text-sm text-zinc-400">Where to start</p>
          <p className="mt-1 text-lg font-medium leading-snug text-zinc-50">
            <Prose text={result.start} />
          </p>
        </div>
      )}

      {result.verdict === "not" ? (
        // A "no" with two big call buttons under it asks for the very call the
        // quiz is meant to save, so contact stays open but quiet.
        <p className="mt-6 flex flex-wrap items-center gap-x-1.5 text-sm text-zinc-400">
          Think we got it wrong?
          <a
            href="tel:+12565906534"
            className="inline-flex min-h-11 items-center text-zinc-200 underline underline-offset-4 hover:text-pink-300"
          >
            Call 256-590-6534
          </a>
          or
          {formToggle("send us a note", "hide the form")}
        </p>
      ) : (
        <>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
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
          <p className="mt-3 flex flex-wrap items-center gap-x-1.5 text-sm text-zinc-400">
            Rather write it down?
            {formToggle("Fill in a short form", "Hide the form")}
          </p>
        </>
      )}

      {/* Hidden, not removed, so closing it never loses what was typed. */}
      <div id="fit-request" ref={form} hidden={!writing} className="mt-3 scroll-my-20">
        <RequestForm initialType={result.requestType} context={toSummary(path, result)} />
      </div>

      {children}
    </div>
  );
}

/** Numbers in the headline font: the body font draws a slashed zero (CLAUDE.md). */
function Prose({ text }: { text: string }) {
  return text.split(/(\d[\d,]*)/).map((part, i) =>
    i % 2 ? (
      <span key={i} className="font-display">
        {part}
      </span>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}
