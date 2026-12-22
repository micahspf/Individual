/**
 * The buyer-fit quiz at /fit: questions, routing and results.
 *
 * Everything a visitor can be told is in this file, and every claim in it repeats
 * something said elsewhere (/ai, /faq, /about, the home page, the leave-behinds,
 * sales/manufacturing-catalog.md). If a price, a material or the turnaround
 * changes there, change it here too. Prices have no "$" on purpose (CLAUDE.md).
 *
 * Rules worth keeping when editing:
 * - "Not sure" and "something else" never lead to a "not" result.
 * - A close date is never a no. /about promises a yes or no before payment.
 * - Every "not" result says what would change the answer.
 */

export type Verdict = "good" | "ask" | "not";

export const VERDICT_LABEL: Record<Verdict, string> = {
  good: "Good fit",
  ask: "Worth asking",
  not: "Probably not us",
};

type QuestionId = "start" | "closest" | "piece" | "when" | "task" | "often";
type ResultId = keyof typeof RESULTS;
type Next = { ask: QuestionId } | { result: ResultId };

export type Answer = {
  id: string;
  label: string;
  next: Next | ((path: Step[]) => Next);
};

export type Question = {
  id: QuestionId;
  text: string;
  hint?: string;
  answers: Answer[];
};

export type Result = {
  verdict: Verdict;
  /** Preselects the matching option in the request form. */
  requestType: "product" | "ai" | "unsure";
  heading: string;
  body: string[];
  start?: string;
};

/** One answered question. */
export type Step = { question: Question; answer: Answer };

/** Longest route through the questions, for "Question 2 of up to 3". */
export const MAX_QUESTIONS = 3;

const PER_JOB = "Priced per job. You see the price before we make anything.";
const PER_JOB_DATE = "Priced per job. You get a yes or no on the date before you pay.";
const DATE_FIRST = "Maybe. Tell us the date first.";
const DATE_ANSWER = [
  "We make things on evenings and weekends, so plan on 7 to 10 days once you say yes to the price. Give us your date and we’ll say yes or no before you pay anything.",
  "If the date can move, say so. Picking it up in Cullman is often the fastest option.",
];
const ESSENTIALS =
  "Essentials: 150 a month, plus a one-time setup of 250 to 500, quoted first. Month to month.";

const RESULTS = {
  engrave: {
    verdict: "good",
    requestType: "product",
    heading: "Yes, this sounds like a job for us.",
    body: [
      "We can engrave steel, anodized aluminum, wood, slate, acrylic and leather, one piece or a small batch. You get a price and a timeline in writing before we make anything.",
      "Have the exact words ready, plus the size and how many. Engraving is permanent, and personalized pieces generally can’t be returned once we start, unless the mistake is ours. Team and brand logos need the owner’s permission.",
    ],
    start: PER_JOB,
  },
  print: {
    verdict: "good",
    requestType: "product",
    heading: "Yes, this sounds like a job for us.",
    body: [
      "We can print plastic parts to your measurements, stiff or bendy, one piece or a small batch. That includes parts nobody sells anymore. On custom parts and prototypes the first sample may be free, so ask.",
      "Have the broken part, or a photo of it next to a tape measure, and how many you need. If it has to hold weight, take heat or touch food, say so first. That can change the answer. Toys for children under 12 are probably a no.",
    ],
    start: PER_JOB,
  },
  engraveSoon: {
    verdict: "ask",
    requestType: "product",
    heading: DATE_FIRST,
    body: [
      ...DATE_ANSWER,
      "Personalized pieces generally can’t be returned once we start, and team or brand logos need the owner’s permission.",
    ],
    start: PER_JOB_DATE,
  },
  printSoon: {
    verdict: "ask",
    requestType: "product",
    heading: DATE_FIRST,
    body: [
      ...DATE_ANSWER,
      "If it has to hold weight, take heat or touch food, say that too. It can change the answer. Toys for children under 12 are probably a no.",
    ],
    start: PER_JOB_DATE,
  },
  otherPiece: {
    verdict: "ask",
    requestType: "product",
    heading: "Maybe. Show us what you mean.",
    body: [
      "Tell us what you want made, even if you’re not sure it can be done. We’ll tell you straight if we can do it, what it costs and how long it takes.",
      "A photo, a sketch or the broken piece helps. If you need it by a set day, tell us that first.",
    ],
    start: PER_JOB,
  },
  logo: {
    verdict: "not",
    requestType: "product",
    heading: "Not with that logo. Maybe without it.",
    body: [
      "We don’t put team, college or brand logos on things without permission from whoever owns them. If you have that permission, tell us, because that changes the answer.",
      "Names, dates, your own artwork and your own business logo are fine.",
    ],
    start: "A name, a date or your own design instead. Priced per job.",
  },
  notOurWork: {
    verdict: "not",
    requestType: "product",
    heading: "That’s not work we do.",
    body: [
      "We engrave, and we 3D print in plastic. We don’t print or stitch clothing, weld or machine metal, build electronics, do licensed trade work, or mass produce. A shop that does that work every day will serve you better.",
      "If part of the job is engraving or plastic, or a small batch would do, ask us about that part.",
    ],
  },
  calls: {
    verdict: "good",
    requestType: "ai",
    heading: "Yes. Start with the calls you miss.",
    body: [
      "When you miss a call, the caller gets a text back, day or night. Their name and what they need go to your phone. It does not put a person on the line, so if you need someone to answer live, that’s not us.",
      "The monthly price means we keep it working and adjust it as you go. If you don’t want a monthly bill, ask about a one-time fix from 75.",
    ],
    start: ESSENTIALS,
  },
  daily: {
    verdict: "good",
    requestType: "ai",
    heading: "Yes. Start with one system.",
    body: [
      "If it comes up most days, it’s worth handing off. We build one system around the apps you already use, keep it working, and adjust it as you go.",
      "You don’t need everything on day one. If you add more later, plans are 300, 700 or 1,250 a month, depending on how much is running.",
    ],
    start:
      "From 150 a month for one system, plus a one-time setup of 250 to 500, quoted first. Month to month. Just for you? One task, one time, is from 75.",
  },
  oneTask: {
    verdict: "good",
    requestType: "ai",
    heading: "Yes, and the small option fits.",
    body: [
      "It doesn’t come up every day, so you likely don’t need a monthly plan. We build the one task, hand it over, and it’s yours. That goes for a business or just for you.",
      "If it turns into a daily job, or you want us to look after it, you can move to 150 a month plus setup then.",
    ],
    start: "One task, one time: from 75. No monthly bill.",
  },
  pile: {
    verdict: "ask",
    requestType: "ai",
    heading: "Maybe. Tell us how big the pile is.",
    body: [
      "A pile of receipts, bills, photos or files can be a good thing to hand off, and you likely don’t need a monthly plan for it. We need to hear what’s in it and what you want done with it.",
      "If it turns out you don’t need us, we’ll tell you that.",
    ],
    start: "One task, one time: from 75. A bigger pile gets its own price before we start.",
  },
  web: {
    verdict: "ask",
    requestType: "ai",
    heading: "Maybe. We price that on its own.",
    body: [
      "Whole websites, branding and posting on social media are not part of our monthly plans. Smaller pieces are on our list, like a website form, a landing page or drafts for your posts.",
      "If you need the whole thing done for you, someone who does that every day may suit you better.",
    ],
    start: "Priced on its own, before any work starts.",
  },
  otherTask: {
    verdict: "ask",
    requestType: "ai",
    heading: "Tell us the one thing you’re tired of doing.",
    body: [
      "You don’t need to be technical. If you can describe it in plain words, that’s enough. We’ll tell you if we can do it, what it costs and how long it takes.",
      "If it turns out you don’t need it, we’ll tell you that instead of selling it.",
    ],
    start:
      "One task, one time: from 75. Or from 150 a month, plus a one-time setup of 250 to 500, quoted first.",
  },
  freeTool: {
    verdict: "not",
    requestType: "ai",
    heading: "You probably don’t need us for that.",
    body: [
      "If you need an answer once, a free tool like ChatGPT works. Type it in and go. What we build is for the job that keeps coming back.",
      "If this one does come back, or it turns out to be a whole pile of work, call us and we’ll give you a price.",
    ],
    start: "Try the free tool first. If it keeps coming back, one task is from 75.",
  },
  talk: {
    verdict: "ask",
    requestType: "unsure",
    heading: "That’s fine. Just tell us about it.",
    body: [
      "We do two things: engraving and 3D printing, and AI help for a business or just for you. Tell us what you’re trying to do and we’ll say which one fits, or that neither does.",
      "The call is fifteen minutes about one thing, not a sales call.",
    ],
    start: "No deposit to ask a question. You see a price before anything is made or built.",
  },
} satisfies Record<string, Result>;

/** Engraving and printing share the date question but not the answer to it. */
const isPrint = (path: Step[]) =>
  path.some((s) => s.answer.id === "print" || s.answer.id === "part");

const QUESTIONS: Record<QuestionId, Question> = {
  start: {
    id: "start",
    text: "What can we help with?",
    answers: [
      { id: "made", label: "Something made, like a gift or a part", next: { ask: "piece" } },
      { id: "ai", label: "AI help with calls, paperwork or chores", next: { ask: "task" } },
      { id: "unsure", label: "Not sure, or a bit of both", next: { ask: "closest" } },
    ],
  },
  closest: {
    id: "closest",
    text: "Which one sounds closest?",
    hint: "If two fit, pick the one you want done first.",
    answers: [
      { id: "gift", label: "A gift or sign with a name on it", next: { ask: "when" } },
      { id: "part", label: "A broken plastic part I can’t replace", next: { ask: "when" } },
      { id: "calls", label: "Calls I miss", next: { result: "calls" } },
      { id: "chore", label: "Paperwork or a chore that never ends", next: { ask: "often" } },
      { id: "other", label: "Something else, or a bit of both", next: { result: "talk" } },
    ],
  },
  piece: {
    id: "piece",
    text: "What do you want made?",
    hint: "We engrave steel, anodized aluminum, wood, slate, acrylic and leather. We 3D print in plastic.",
    answers: [
      { id: "engrave", label: "Engraving: names, words or my own logo", next: { ask: "when" } },
      { id: "print", label: "A plastic part or 3D print", next: { ask: "when" } },
      { id: "logo", label: "A team or brand logo that isn’t mine", next: { result: "logo" } },
      {
        id: "outside",
        label: "Shirts, welding, wiring or mass production",
        next: { result: "notOurWork" },
      },
      { id: "other", label: "Something else, or not sure", next: { result: "otherPiece" } },
    ],
  },
  when: {
    id: "when",
    text: "When do you need it?",
    hint: "Plan on 7 to 10 days once you say yes to the price.",
    answers: [
      {
        id: "soon",
        label: "Within 2 weeks",
        next: (path) => ({ result: isPrint(path) ? "printSoon" : "engraveSoon" }),
      },
      {
        id: "later",
        label: "Later than that, or no set date",
        next: (path) => ({ result: isPrint(path) ? "print" : "engrave" }),
      },
    ],
  },
  task: {
    id: "task",
    text: "What do you want off your plate?",
    hint: "For a business, or just for you.",
    answers: [
      { id: "calls", label: "Calls I miss", next: { result: "calls" } },
      { id: "follow", label: "Follow-up, booking or reviews", next: { ask: "often" } },
      { id: "paper", label: "Paperwork, email or reminders", next: { ask: "often" } },
      { id: "web", label: "A website, logo or social media", next: { result: "web" } },
      { id: "other", label: "Something else, or not sure", next: { result: "otherTask" } },
    ],
  },
  often: {
    id: "often",
    text: "How often does it come up?",
    hint: "This tells us if you need a monthly plan or a one-time job.",
    answers: [
      { id: "daily", label: "Most days", next: { result: "daily" } },
      { id: "some", label: "Every week, or now and then", next: { result: "oneTask" } },
      { id: "pile", label: "Once, but it’s a big pile", next: { result: "pile" } },
      { id: "answer", label: "Once, for one quick answer", next: { result: "freeTool" } },
    ],
  },
};

export type Place = { path: Step[]; question: Question } | { path: Step[]; result: Result };

/**
 * Follow the answers in a query string as far as they are valid. Unknown or
 * out-of-order values are ignored, so any URL lands on a real question or result.
 */
export function findPlace(read: (questionId: string) => string | null): Place {
  const path: Step[] = [];
  let question = QUESTIONS.start;
  for (;;) {
    const id = read(question.id);
    const answer = question.answers.find((a) => a.id === id);
    if (!answer) return { path, question };
    path.push({ question, answer });
    const next = typeof answer.next === "function" ? answer.next(path) : answer.next;
    if ("result" in next) return { path, result: RESULTS[next.result] };
    question = QUESTIONS[next.ask];
  }
}

/** Query string for a set of answers: "?start=made&piece=engrave", or "" for none. */
export function toQuery(answers: { question: { id: string }; answer: { id: string } }[]) {
  const params = new URLSearchParams(answers.map((s) => [s.question.id, s.answer.id]));
  const query = params.toString();
  return query && `?${query}`;
}

/** The answers as text, sent under whatever the visitor writes in the request form. */
export function toSummary(path: Step[], result: Result) {
  return [
    "From the fit quiz",
    ...path.map((s) => `${s.question.text} ${s.answer.label}`),
    `Result: ${VERDICT_LABEL[result.verdict]}. ${result.heading}`,
  ].join("\n");
}
