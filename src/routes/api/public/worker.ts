import { createFileRoute } from "@tanstack/react-router";
import { handleWorker, workerJson, WORKER_HEADERS } from "@/lib/riddle-worker";

export const Route = createFileRoute("/api/public/worker")({
  server: { handlers: {
    OPTIONS: async () => new Response(null, { status: 204, headers: WORKER_HEADERS }),
    GET: async () => workerJson({
      service: "Shared riddle worker", endpoint: "/api/public/worker", method: "POST",
      actions: ["ask", "publish"], answerLifetimeSeconds: 60, waitSeconds: 32,
      maxPerMinute: 20, maxPerDay: 500, sharedSecretRequired: false,
      note: "Shares temporary client answers; does not generate AI answers. Publish requires the matching reservation ticket.",
    }),
    POST: async ({ request }) => handleWorker(request, async (input) => {
      const { runWorker } = await import("@/lib/riddle-worker.server");
      return runWorker(input);
    }),
  } },
});