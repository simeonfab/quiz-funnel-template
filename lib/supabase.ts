import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { ArchetypeSlug } from "./quiz-data";
import type { Scores } from "./scoring";

// Set these in .env.local (see .env.example). Use the publishable (anon) key
// only. Row level security makes responses insert-only for visitors.
const url =
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const anonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

let client: SupabaseClient | null = null;

function getClient(): SupabaseClient | null {
  if (!url || !anonKey) return null;
  if (!client) {
    client = createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return client;
}

export interface UtmParams {
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
}

// Storage is fire-and-forget: insert errors must never block the user.
// The row id is generated client-side because anon has no SELECT policy,
// so `insert(...).select()` (RETURNING) would be rejected by RLS.
export async function insertResponse(payload: {
  answers: number[];
  archetype: ArchetypeSlug;
  scores: Scores;
  utm: UtmParams;
  referrer: string | null;
}): Promise<string | null> {
  try {
    const supabase = getClient();
    if (!supabase) return null;
    const id =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : null;
    const { error } = await supabase.from("quiz_responses").insert({
      ...(id ? { id } : {}),
      answers: payload.answers,
      archetype: payload.archetype,
      scores: payload.scores,
      utm_source: payload.utm.utm_source,
      utm_medium: payload.utm.utm_medium,
      utm_campaign: payload.utm.utm_campaign,
      referrer: payload.referrer,
    });
    if (error) return null;
    return id;
  } catch {
    return null;
  }
}

// Rarity stat: aggregate counts only, via the archetype_counts() RPC.
// Returns the % for the given archetype once total responses pass the
// threshold, otherwise null (the stat stays hidden — never invent numbers).
export async function fetchRarityPct(
  archetype: ArchetypeSlug,
  threshold: number,
): Promise<number | null> {
  try {
    const supabase = getClient();
    if (!supabase) return null;
    const { data, error } = await supabase.rpc("archetype_counts");
    if (error || !Array.isArray(data)) return null;
    const rows = data as { archetype: string; count: number }[];
    const total = rows.reduce((acc, r) => acc + Number(r.count), 0);
    if (total <= threshold) return null;
    const mine = rows.find((r) => r.archetype === archetype);
    if (!mine) return null;
    return Math.round((Number(mine.count) / total) * 100);
  } catch {
    return null;
  }
}

export async function insertLead(payload: {
  responseId: string | null;
  email: string;
  consent: boolean;
  archetype: ArchetypeSlug;
}): Promise<void> {
  try {
    const supabase = getClient();
    if (!supabase) return;
    await supabase.from("quiz_leads").insert({
      response_id: payload.responseId,
      email: payload.email,
      consent: payload.consent,
      archetype: payload.archetype,
    });
  } catch {
    // fail silently — never block the user experience on storage
  }
}
