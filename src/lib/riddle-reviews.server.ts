import { publicDatabase } from "./public-database.server";
import { cleanAnswer } from "./solve-answer";
import { isWholeRiddle, riddleKey } from "./riddle-cache";
import type { RiddleReview } from "./riddle-reviews";

export async function recordRiddleReview(riddle: string, answer: string): Promise<void> {
  if (!isWholeRiddle(riddle) || cleanAnswer(answer) !== answer || answer === "UNKNOWN") return;
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.rpc("record_riddle_review", {
      p_key: riddleKey(riddle), p_riddle: riddle.trim(), p_answer: answer,
    });
    if (error) console.error("Could not record riddle review", error.message);
  } catch (error) {
    console.error("Could not record riddle review", error);
  }
}

export async function loadRiddleReview(riddle: string): Promise<RiddleReview | null> {
  const db = publicDatabase();
  if (!db) return null;
  try {
    const { data, error } = await db.from("riddle_reviews")
      .select("riddle_key,riddle,proposed_answer,answer,status,ask_count,last_seen_at")
      .eq("riddle_key", riddleKey(riddle)).maybeSingle();
    return error ? null : data as RiddleReview | null;
  } catch { return null; }
}

export async function listRiddleReviews(): Promise<RiddleReview[]> {
  const db = publicDatabase();
  if (!db) throw new Error("Riddle reviews unavailable");
  const { data, error } = await db.from("riddle_reviews")
    .select("riddle_key,riddle,proposed_answer,answer,status,ask_count,last_seen_at")
    .in("status", ["pending", "wrong"])
    .order("last_seen_at", { ascending: false }).limit(50);
  if (error) throw new Error("Could not load riddle reviews");
  return data as RiddleReview[];
}

/** Only decisions, never arbitrary unapproved proposed answers, reach the local lookup. */
export async function listReviewLookup() {
  const db = publicDatabase();
  if (!db) throw new Error("Riddle reviews unavailable");
  const items: { riddle: string; answer: string | null; rejected: string | null }[] = [];
  for (let offset = 0; offset < 10000; offset += 500) {
    const { data, error } = await db.from("riddle_reviews")
      .select("riddle,riddle_key,answer,proposed_answer,status")
      .in("status", ["correct", "corrected", "wrong"]).order("riddle_key")
      .range(offset, offset + 499);
    if (error) throw new Error("Could not load approved answers");
    for (const row of data ?? []) items.push({
      riddle: row.riddle, answer: row.status === "wrong" ? null : row.answer,
      rejected: row.status === "wrong" ? row.proposed_answer : null,
    });
    if (!data || data.length < 500) return items;
  }
  // A partial dictionary must never discard earlier corrections on the script.
  throw new Error("Approved answer list exceeds refresh limit");
}

/** External local observations are checked against our own facts, never trusted client codes. */
export async function recordLocalRiddle(riddle: string): Promise<boolean> {
  if (!isWholeRiddle(riddle)) return false;
  const { offlineSammyAnswer } = await import("./offline-sammy");
  const { reviewedAnswer, isRejectedAnswer } = await import("./riddle-reviews");
  const review = await loadRiddleReview(riddle);
  const answer = reviewedAnswer(review) ?? offlineSammyAnswer(riddle);
  if (!answer || isRejectedAnswer(review, answer)) return false;
  await recordRiddleReview(riddle, answer);
  return true;
}