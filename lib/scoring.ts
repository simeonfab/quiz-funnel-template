import {
  ARCHETYPES,
  QUESTIONS,
  SLUGS,
  TIE_BREAK_ORDER,
  type ArchetypeSlug,
} from "./quiz-data";

export type Scores = Record<ArchetypeSlug, number>;

// Deterministic, client-side scoring: sum each chosen option's points,
// highest total wins, ties broken by TIE_BREAK_ORDER.
export function computeScores(answers: number[]): Scores {
  const scores = Object.fromEntries(SLUGS.map((s) => [s, 0])) as Scores;
  answers.forEach((optionIndex, questionIndex) => {
    const option = QUESTIONS[questionIndex]?.options[optionIndex];
    if (!option) return;
    for (const [slug, pts] of Object.entries(option.points)) {
      scores[slug as ArchetypeSlug] += pts ?? 0;
    }
  });
  return scores;
}

export function rankArchetypes(scores: Scores): ArchetypeSlug[] {
  return [...SLUGS].sort(
    (a, b) =>
      scores[b] - scores[a] ||
      TIE_BREAK_ORDER.indexOf(a) - TIE_BREAK_ORDER.indexOf(b),
  );
}

export function winningArchetype(scores: Scores): ArchetypeSlug {
  return rankArchetypes(scores)[0];
}

export interface MixEntry {
  slug: ArchetypeSlug;
  short: string;
  color: string;
  pct: number;
}

// Top-three mix: archetypes with score > 0, sorted by score then tie-break;
// each % is its share of the top-three total.
export function topThreeMix(scores: Scores): MixEntry[] {
  const ranked = SLUGS.map((slug) => ({ slug, score: scores[slug] }))
    .filter((x) => x.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        TIE_BREAK_ORDER.indexOf(a.slug) - TIE_BREAK_ORDER.indexOf(b.slug),
    )
    .slice(0, 3);
  const sum = ranked.reduce((acc, x) => acc + x.score, 0) || 1;
  return ranked.map((x) => ({
    slug: x.slug,
    short: ARCHETYPES[x.slug].short,
    color: ARCHETYPES[x.slug].accent,
    pct: Math.round((x.score / sum) * 100),
  }));
}

const article = (word: string) => (/^[aeiou]/i.test(word) ? "an " : "a ");

export function mixPhrase(mix: MixEntry[]): string {
  if (!mix.length) return "";
  const [top1, top2] = mix;
  return (
    "Mostly " +
    top1.short +
    (top2 ? " with " + article(top2.short) + top2.short + " streak" : "")
  );
}
