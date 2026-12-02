import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { reviewInput } from "./riddle-reviews";

export const getRiddleReviews = createServerFn({ method: "GET" }).handler(async () => {
  const { listRiddleReviews } = await import("./riddle-reviews.server");
  try { return { riddles: await listRiddleReviews(), error: null }; }
  catch { return { riddles: [], error: "Could not load riddle reviews" }; }
});

export const reviewRiddle = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(reviewInput)
  .handler(async ({ data, context }) => {
    const { data: result, error } = await context.supabase.rpc("review_riddle_answer", {
      p_key: data.key, p_expected: data.expected, p_action: data.action,
      ...(data.answer ? { p_answer: data.answer } : {}),
    });
    if (error) return { ok: false, error: error.message.includes("changed")
      ? "Answer changed. Refresh and review again." : "Could not save your review. Please try again." };
    return { ok: true, result };
  });