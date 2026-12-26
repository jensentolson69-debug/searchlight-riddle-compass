import { z } from "zod";

// Separate from trusted solver codes: this coordinator shares client proposals only.
export const workerInput = z.object({
  riddle: z.string().min(1).max(1200).refine((s) => s.trim().length > 0),
  action: z.enum(["ask", "publish"]),
  ready: z.boolean().optional(),
  ticket: z.string().max(100).optional(),
  answer: z.string().max(70).optional(),
  alt: z.string().max(70).nullable().optional(),
});
export type WorkerInput = z.infer<typeof workerInput>;
export function workerKey(riddle: string): string {
  return riddle.normalize("NFC").trim().replace(/\s+/gu, " ").toLowerCase();
}
export const WORKER_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Cache-Control": "no-store",
};
export function workerJson(body: unknown, status = 200): Response {
  return Response.json(body, { status, headers: WORKER_HEADERS });
}
export type WorkerResult = { status: number; body: unknown };

/** Bound the actual request, including clients without Content-Length. */
export async function handleWorker(
  request: Request,
  run: (input: WorkerInput) => Promise<WorkerResult>,
): Promise<Response> {
  if (Number(request.headers.get("content-length")) > 8192) return workerJson({}, 413);
  const reader = request.body?.getReader();
  if (!reader) return workerJson({}, 400);
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 8192) { await reader.cancel(); return workerJson({}, 413); }
      chunks.push(value);
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
    const input = workerInput.safeParse(JSON.parse(new TextDecoder().decode(bytes)));
    if (!input.success) return workerJson({}, 400);
    const result = await run(input.data);
    return workerJson(result.body, result.status);
  } catch (error) {
    if (error instanceof SyntaxError) return workerJson({}, 400);
    console.error("Shared riddle worker request failed");
    return workerJson({ error: "Worker temporarily unavailable" }, 503);
  } finally { reader.releaseLock(); }
}