import { z } from "zod";
import { cleanAnswer } from "./solve-answer";

export type RiddleReview = {
  riddle_key: string;
  riddle: string;
  proposed_answer: string;
  answer: string | null;
  status: "pending" | "correct" | "wrong" | "corrected";
  ask_count: number;
  last_seen_at: string;
};

export const reviewInput = z.object({
  key: z.string().min(1).max(1000),
  expected: z.string().min(1).max(400),
  action: z.enum(["correct", "wrong", "corrected"]),
  answer: z.string().max(400).optional(),
}).transform((input, ctx) => {
  const answer = input.action === "corrected" ? cleanAnswer(input.answer) : null;
  if (input.action === "corrected" && (!answer || answer === "UNKNOWN")) {
    ctx.addIssue({ code: "custom", message: "Enter a valid answer code" });
  }
  return { ...input, answer };
});

export function reviewedAnswer(review: Pick<RiddleReview, "status" | "answer"> | null): string | null {
  return review && (review.status === "correct" || review.status === "corrected") ? review.answer : null;
}

export function isRejectedAnswer(review: Pick<RiddleReview, "status" | "proposed_answer"> | null, answer: string | null): boolean {
  return review?.status === "wrong" && review.proposed_answer === answer;
}