import { cleanAnswer } from "./solve-answer";
import { publicDatabase } from "./public-database.server";
import { isWholeRiddle, MANUAL_FACTS_VERSION, riddleKey } from "./riddle-cache";

export type UnansweredRiddle = {
  riddle_key: string;
  riddle: string;
  ask_count: number;
  created_at: string;
  last_seen_at: string;
};

const TEN_YEARS_MS = 10 * 365 * 24 * 60 * 60 * 1000;

export async function recordUnansweredRiddle(riddle: string): Promise<void> {
  const trimmed = riddle.trim();
  if (!isWholeRiddle(trimmed)) return;
  const key = riddleKey(trimmed);
  if (!key) return;
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: existing } = await supabaseAdmin
      .from("unanswered_riddles")
      .select("ask_count")
      .eq("riddle_key", key)
      .maybeSingle();
    const now = new Date().toISOString();
    const { error } = await supabaseAdmin.from("unanswered_riddles").upsert({
      riddle_key: key,
      riddle: trimmed,
      ask_count: (existing?.ask_count ?? 0) + 1,
      last_seen_at: now,
    });
    if (error) console.error("unanswered riddle record failed", error.message);
  } catch (e) {
    console.error("unanswered riddle record error", e);
  }
}

export async function listUnansweredRiddles(limit = 50): Promise<UnansweredRiddle[]> {
  const db = publicDatabase();
  if (!db) return [];
  try {
    const { data, error } = await db
      .from("unanswered_riddles")
      .select("riddle_key, riddle, ask_count, created_at, last_seen_at")
      .order("last_seen_at", { ascending: false })
      .limit(limit);
    if (error) {
      console.error("unanswered riddles read failed", error.message);
      return [];
    }
    return data ?? [];
  } catch {
    return [];
  }
}

export async function answerUnansweredRiddle(
  key: string,
  rawAnswer: string,
): Promise<{ ok: true; answer: string; riddle: string } | { ok: false; error: string; status: number }> {
  const normalized = cleanAnswer(rawAnswer);
  if (!normalized || normalized === "UNKNOWN") {
    return { ok: false, error: "Enter a valid answer code", status: 400 };
  }
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error: readErr } = await supabaseAdmin
      .from("unanswered_riddles")
      .select("riddle_key, riddle")
      .eq("riddle_key", key)
      .maybeSingle();
    if (readErr) {
      console.error("unanswered riddle lookup failed", readErr.message);
      return { ok: false, error: "Database error", status: 500 };
    }
    if (!row) return { ok: false, error: "Riddle not found", status: 404 };

    const now = Date.now();
    const { error: saveErr } = await supabaseAdmin.from("solved_riddles").upsert({
      riddle_key: row.riddle_key,
      riddle: row.riddle,
      answer: normalized,
      facts_version: MANUAL_FACTS_VERSION,
      verified_at: new Date(now).toISOString(),
      expires_at: new Date(now + TEN_YEARS_MS).toISOString(),
    });
    if (saveErr) {
      console.error("manual riddle save failed", saveErr.message);
      return { ok: false, error: "Could not save answer", status: 500 };
    }

    await supabaseAdmin.from("unanswered_riddles").delete().eq("riddle_key", row.riddle_key);
    return { ok: true, answer: normalized, riddle: row.riddle };
  } catch (e) {
    console.error("answerUnansweredRiddle failed", e);
    return { ok: false, error: "Could not save answer", status: 500 };
  }
}

export async function dismissUnansweredRiddle(key: string): Promise<boolean> {
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("unanswered_riddles").delete().eq("riddle_key", key);
    if (error) {
      console.error("unanswered riddle dismiss failed", error.message);
      return false;
    }
    return true;
  } catch {
    return false;
  }
}