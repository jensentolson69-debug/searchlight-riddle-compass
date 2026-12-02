import { createFileRoute } from "@tanstack/react-router";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
} as const;

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...CORS_HEADERS, "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

export const Route = createFileRoute("/api/public/unanswered-riddles")({
  server: {
    handlers: {
      OPTIONS: async () => new Response(null, { status: 204, headers: CORS_HEADERS }),
      GET: async () => {
        const { listUnansweredRiddles } = await import("@/lib/unanswered-riddles.server");
        const riddles = await listUnansweredRiddles();
        return json({ riddles });
      },
      POST: async ({ request }) => {
        let body: Record<string, unknown>;
        try {
          const parsed: unknown = await request.json();
          if (!parsed || typeof parsed !== "object") return json({ error: "Invalid JSON" }, 400);
          body = parsed as Record<string, unknown>;
        } catch {
          return json({ error: "Invalid JSON" }, 400);
        }
        const key = typeof body["riddle_key"] === "string" ? body["riddle_key"].trim() : "";
        const answer = typeof body["answer"] === "string" ? body["answer"].trim() : "";
        if (!key) return json({ error: "Missing riddle_key" }, 400);
        if (!answer) return json({ error: "Missing answer" }, 400);
        if (answer.length > 400) return json({ error: "Answer too long" }, 400);

        const { answerUnansweredRiddle } = await import("@/lib/unanswered-riddles.server");
        const result = await answerUnansweredRiddle(key, answer);
        if (!result.ok) return json({ error: result.error }, result.status);
        return json({ saved: true, answer: result.answer, riddle: result.riddle });
      },
      DELETE: async ({ request }) => {
        const key = new URL(request.url).searchParams.get("key")?.trim();
        if (!key) return json({ error: "Missing key" }, 400);
        const { dismissUnansweredRiddle } = await import("@/lib/unanswered-riddles.server");
        const ok = await dismissUnansweredRiddle(key);
        return ok ? json({ deleted: true }) : json({ error: "Could not delete riddle" }, 500);
      },
    },
  },
});