import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import FitQuiz, { FitQuizFallback } from "@/components/fit/FitQuiz";

export const metadata: Metadata = {
  title: "Are we right for the job?",
  description:
    "Two or three quick questions to see if Individual in Cullman, Alabama is right for your engraving, 3D printing or AI job, and how it is priced.",
  alternates: { canonical: "https://www.madebyindividual.com/fit" },
};

export default function FitPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-12 sm:py-16">
      <h1 className="font-display text-4xl font-medium leading-[1.12] tracking-tight text-zinc-50 sm:text-5xl">
        Are we right for the job?
      </h1>
      <p className="mb-8 mt-4 text-base leading-relaxed text-zinc-400 sm:text-lg">
        Answer two or three quick questions. If it’s a job for us, you’ll see how it works and
        how it’s priced. If it isn’t, we’ll say so. No name or email needed.
      </p>

      <div className="fit-quiz">
        <Suspense fallback={<FitQuizFallback />}>
          <FitQuiz />
        </Suspense>
      </div>
      <noscript>
        <style>{".fit-quiz{display:none}"}</style>
        <p className="glass p-6 leading-relaxed text-zinc-300">
          The quiz needs JavaScript. Call{" "}
          <a href="tel:+12565906534" className="underline underline-offset-4">
            256-590-6534
          </a>{" "}
          or write to{" "}
          <a href="mailto:madebyindividual@gmail.com" className="underline underline-offset-4">
            madebyindividual@gmail.com
          </a>{" "}
          and we’ll tell you if it’s a job for us. You can also read{" "}
          <Link href="/ai" className="underline underline-offset-4">
            what AI help costs
          </Link>
          .
        </p>
      </noscript>
    </main>
  );
}
