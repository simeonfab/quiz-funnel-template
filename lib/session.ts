// sessionStorage bridge between the quiz flow and the result route.
// Result pages are real routes (they must work as direct-visit landing pages),
// so the taker's scores/mix travel via sessionStorage rather than URL state.

import type { ArchetypeSlug } from "./quiz-data";
import type { Scores } from "./scoring";
import type { UtmParams } from "./supabase";

const RESULT_KEY = "aiuser.quiz.result";
const UTM_KEY = "aiuser.quiz.utm";

export interface StoredResult {
  archetype: ArchetypeSlug;
  scores: Scores;
  responseId: string | null;
}

export function saveResult(result: StoredResult): void {
  try {
    sessionStorage.setItem(RESULT_KEY, JSON.stringify(result));
  } catch {}
}

export function loadResult(): StoredResult | null {
  try {
    const raw = sessionStorage.getItem(RESULT_KEY);
    return raw ? (JSON.parse(raw) as StoredResult) : null;
  } catch {
    return null;
  }
}

export function saveResponseId(id: string | null): void {
  const existing = loadResult();
  if (existing) saveResult({ ...existing, responseId: id });
}

export function captureUtm(searchParams: URLSearchParams): void {
  const utm: UtmParams = {
    utm_source: searchParams.get("utm_source"),
    utm_medium: searchParams.get("utm_medium"),
    utm_campaign: searchParams.get("utm_campaign"),
  };
  if (utm.utm_source || utm.utm_medium || utm.utm_campaign) {
    try {
      sessionStorage.setItem(UTM_KEY, JSON.stringify(utm));
    } catch {}
  }
}

export function loadUtm(): UtmParams {
  try {
    const raw = sessionStorage.getItem(UTM_KEY);
    if (raw) return JSON.parse(raw) as UtmParams;
  } catch {}
  return { utm_source: null, utm_medium: null, utm_campaign: null };
}
