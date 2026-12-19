// Single source of truth for questions, archetypes, scoring and routing.
// Copy revised post-launch-prep (2026-08-01) from the owner's rewrite; scoring map
// matches quiz-build-plan.md except Q1 option d (now explorer 2 / auditor 1).

export type ArchetypeSlug =
  | "builder"
  | "juggler"
  | "operator"
  | "rationaliser"
  | "auditor"
  | "explorer";

export type Tier = "HIGH" | "MEDIUM" | "LOW";

export interface Archetype {
  slug: ArchetypeSlug;
  name: string;
  short: string;
  accent: string;
  tier: Tier;
  identity: string;
  evolution: string;
  cta: string;
}

export const ARCHETYPES: Record<ArchetypeSlug, Archetype> = {
  builder: {
    slug: "builder",
    name: "The Builder",
    short: "Builder",
    accent: "#f2a93b",
    tier: "HIGH",
    identity:
      "You have more ideas than time. AI is how you finally turn them into real things.",
    evolution: "Your next form: The Finisher. Same ideas, one of them actually done.",
    cta: "Builders never run out of ideas. They run out of finished things. I run a small number of free guided sessions: bring one idea, leave with a concrete roadmap to a real product. Want one of the spots?",
  },
  juggler: {
    slug: "juggler",
    name: "The Juggler",
    short: "Juggler",
    accent: "#a78bfa",
    tier: "HIGH",
    identity:
      "A lot on your plate, all at once. AI is the extra pair of hands that stops things slipping.",
    evolution: "Your next form: The Conductor. Same threads, one view.",
    cta: "The plates are up. For now. Bring every open thread to a free guided session and leave with one clear view and your next three moves.",
  },
  operator: {
    slug: "operator",
    name: "The Operator",
    short: "Operator",
    accent: "#6ba7cf",
    tier: "HIGH",
    identity:
      "You keep things running. AI earns its place by making the day smoother, not by adding to it.",
    evolution:
      "Your next form: The Architect. You stop reacting and start setting things up so they run on their own.",
    cta: "You keep the machine running and nobody builds tools for you. I am building one. Bring your real workload to a free session, leave with structure you will use on Monday.",
  },
  rationaliser: {
    slug: "rationaliser",
    name: "The Rationaliser",
    short: "Rationaliser",
    accent: "#35c98d",
    tier: "HIGH",
    identity:
      "You are the one who brings order to the mess. AI is your shortcut from a tangle to something clear.",
    evolution:
      "Your next form: The Authority. People come to you because you make the confusing simple.",
    cta: "You turn other people’s chaos into deliverables. This session is for you: bring a client’s mess, leave with the structure already done, and see the tool doing it.",
  },
  auditor: {
    slug: "auditor",
    name: "The Auditor",
    short: "Auditor",
    accent: "#ec5f82",
    tier: "MEDIUM",
    identity:
      "You trust nothing until you have checked it yourself. AI is useful, and it is on probation.",
    evolution:
      "Your next form: The Arbiter. You stop checking AI and start certifying it.",
    cta: "You verify everything, so verify this: I write about AI systems designed to earn trust, with a human holding the final decision. Follow along or take the quiz apart and tell me where the scoring is wrong.",
  },
  explorer: {
    slug: "explorer",
    name: "The Explorer",
    short: "Explorer",
    accent: "#34c9c0",
    tier: "LOW",
    identity:
      "You are still figuring out where AI fits. Curious, no pressure, happy to poke around.",
    evolution: "Your next form: any of the other five. That is the fun part.",
    cta: "Every archetype started here. Share your result and tag the person you suspect is a Juggler.",
  },
};

export const SLUGS: ArchetypeSlug[] = [
  "builder",
  "juggler",
  "operator",
  "rationaliser",
  "auditor",
  "explorer",
];

// Tie-break order: biases ties toward higher-value routing.
export const TIE_BREAK_ORDER: ArchetypeSlug[] = [
  "juggler",
  "builder",
  "rationaliser",
  "operator",
  "auditor",
  "explorer",
];

export type PointsMap = Partial<Record<ArchetypeSlug, number>>;

export interface QuizOption {
  label: string;
  points: PointsMap;
}

export interface QuizQuestion {
  title: string;
  options: QuizOption[];
}

export const QUESTIONS: QuizQuestion[] = [
  {
    title: "When you sit down to use AI, what are you usually there to do?",
    options: [
      { label: "Turn a half-formed idea into something real.", points: { builder: 2, explorer: 1 } },
      { label: "Get on top of everything piling up.", points: { juggler: 2, operator: 1 } },
      { label: "Make sense of something someone else gave you.", points: { rationaliser: 2, auditor: 1 } },
      { label: "Honestly, I don't really sit down to use it. It just comes up now and then.", points: { explorer: 2, auditor: 1 } },
    ],
  },
  {
    title: "The things you are juggling right now mostly live where?",
    options: [
      { label: "In one place. I keep it tidy.", points: { operator: 2, auditor: 1 } },
      { label: "Spread across notes, messages, bits of paper, everywhere.", points: { juggler: 2 } },
      { label: "Mostly in my head.", points: { builder: 2, explorer: 1 } },
      { label: "In other people's mess I end up sorting out.", points: { rationaliser: 2 } },
    ],
  },
  {
    title: "AI gives you an answer that looks right. What do you do?",
    options: [
      { label: "Run with it. Getting moving beats perfect.", points: { builder: 2, explorer: 1 } },
      { label: "Check the parts that would cause problems if they were wrong.", points: { operator: 2, rationaliser: 1 } },
      { label: "Check it against something I trust before I use it.", points: { auditor: 2 } },
      { label: "Use it, then lose track of where I put it.", points: { juggler: 2, explorer: 1 } },
    ],
  },
  {
    title: "What would make AI ten times more useful to you tomorrow?",
    options: [
      { label: "If it turned my ideas into a clear next step.", points: { builder: 2 } },
      { label: "If it pulled everything I am juggling into one clear picture.", points: { juggler: 2 } },
      { label: "If it turned a pile of mess into something clear and finished.", points: { rationaliser: 2 } },
      { label: "If I never had to double-check it again.", points: { auditor: 2, operator: 1 } },
    ],
  },
  {
    title: "Your relationship with new AI tools:",
    options: [
      { label: "I like trying new ones when they come up.", points: { explorer: 2, builder: 1 } },
      { label: "I keep the ones that prove themselves in real life.", points: { operator: 2, auditor: 1 } },
      { label: "I stick with what the people around me already use.", points: { rationaliser: 2, operator: 1 } },
      { label: "New tool, same story: another place my stuff ends up.", points: { juggler: 2 } },
    ],
  },
  {
    title: 'Finish the sentence. "What I actually want from AI is..."',
    options: [
      { label: "...to build the thing I keep talking about.", points: { builder: 2 } },
      { label: "...one calm view of everything I am juggling.", points: { juggler: 2 } },
      { label: "...to make me look good in front of the people who matter.", points: { rationaliser: 2, operator: 1 } },
      { label: "...to understand it before it understands me.", points: { auditor: 2, explorer: 1 } },
    ],
  },
  {
    title: "A friend asks what you use AI for. Your honest answer:",
    options: [
      { label: "Everything. I am making things I could not make before.", points: { builder: 2, explorer: 1 } },
      { label: "Keeping on top of my own chaos.", points: { juggler: 2 } },
      { label: "Sorting things out for other people. It saves me hours.", points: { rationaliser: 2, operator: 1 } },
      { label: "Still working out what it is good for.", points: { explorer: 2, auditor: 1 } },
    ],
  },
  {
    title: "The AI output that annoys you most:",
    options: [
      { label: "Confident nonsense dressed up as fact.", points: { auditor: 2, operator: 1 } },
      { label: "Vague advice when I needed a straight answer.", points: { operator: 2, rationaliser: 1 } },
      { label: "A wall of text when I wanted one clear next step.", points: { builder: 2, juggler: 1 } },
      { label: "A good answer I then lost and could not find again.", points: { juggler: 2 } },
    ],
  },
  {
    title: "Sunday evening. The week ahead feels:",
    options: [
      { label: "Exciting. The weekend gave me new ideas to chase.", points: { builder: 2, explorer: 1 } },
      { label: "Heavy. Tomorrow-me has to untangle it all.", points: { juggler: 2 } },
      { label: "Under control, because I sorted the boring bits.", points: { operator: 2, auditor: 1 } },
      { label: "Like other people's problems I will pick up tomorrow.", points: { rationaliser: 2 } },
    ],
  },
  {
    title: "If AI disappeared tomorrow, what would you miss most?",
    options: [
      { label: "The speed from idea to something real.", points: { builder: 2 } },
      { label: "The extra memory keeping track of everything for me.", points: { juggler: 2, explorer: 1 } },
      { label: "How it makes everything I put out look sharper.", points: { rationaliser: 2 } },
      { label: "Honestly, I would cope. I never fully trusted it.", points: { auditor: 2, operator: 1 } },
    ],
  },
];

export const TOTAL_QUESTIONS = QUESTIONS.length;

export function isArchetypeSlug(value: string): value is ArchetypeSlug {
  return (SLUGS as string[]).includes(value);
}
