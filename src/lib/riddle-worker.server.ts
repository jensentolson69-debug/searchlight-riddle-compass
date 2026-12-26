import { z } from "zod";
import { workerKey, type WorkerInput, type WorkerResult } from "./riddle-worker";

const resultSchema = z.object({ status: z.number().int().min(200).max(599), body: z.unknown() });

export async function runWorker(input: WorkerInput): Promise<WorkerResult> {
  // Public ask can only reserve bounded temporary work. Publishing is authorized
  // atomically by the exact reservation's random one-use ticket in this RPC.
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.rpc("worker_riddle_request", {
    p_key: workerKey(input.riddle), p_action: input.action,
    p_ready: input.ready === true,
    ...(input.ticket !== undefined ? { p_ticket: input.ticket } : {}),
    ...(input.answer !== undefined ? { p_answer: input.answer } : {}),
    ...(input.alt ? { p_alt: input.alt } : {}),
  });
  if (error) throw new Error("Worker operation unavailable");
  const result = resultSchema.parse(data);
  return { status: result.status, body: result.body };
}