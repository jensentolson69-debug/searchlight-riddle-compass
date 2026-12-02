import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { CORS_HEADERS, json } from "@/lib/solve-handler";

export const Route = createFileRoute("/api/public/riddle-reviews")({
  server: { handlers: {
    OPTIONS: async () => new Response(null, { status: 204, headers: CORS_HEADERS }),
    GET: async ({ request }) => {
      try {
        const { listRiddleReviews, listReviewLookup } = await import("@/lib/riddle-reviews.server");
        return new URL(request.url).searchParams.has("lookup")
          ? json({ lookup: await listReviewLookup() }) : json({ riddles: await listRiddleReviews() });
      } catch { return json({ error: "Could not load riddle reviews" }, 503); }
    },
    POST: async ({ request }) => {
      const input = z.object({ riddle: z.string().min(8).max(1000) }).safeParse(
        await request.json().catch(() => null),
      );
      if (!input.success) return json({ error: "Enter a whole riddle" }, 400);
      // This does NOT approve answers: derive a known code on the server to authorize recording it.
      const { recordLocalRiddle } = await import("@/lib/riddle-reviews.server");
      const saved = await recordLocalRiddle(input.data.riddle);
      return saved ? json({ saved }) : json({ error: "No known local answer" }, 422);
    },
  } },
});