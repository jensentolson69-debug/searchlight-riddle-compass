import { describe, expect, it, vi } from "vitest";
import { handleWorker, workerKey } from "@/lib/riddle-worker";

const req = (body: unknown) => new Request("https://test.local/api/public/worker", {
  method: "POST", body: JSON.stringify(body),
});
describe("shared worker boundary", () => {
  it("preserves NFC identity, punctuation and word boundaries", () => {
    expect(workerKey("  WHAT\n is  cafe\u0301? ")).toBe("what is café?");
    expect(workerKey("cat age")).not.toBe(workerKey("catage"));
    expect(workerKey("cat?")).not.toBe(workerKey("cat"));
  });
  it("accepts ask without a shared secret and keeps ready false by omission", async () => {
    const run = vi.fn(async () => ({ status: 200, body: { wait: true } }));
    expect((await handleWorker(req({ action: "ask", riddle: "my cat" }), run)).status).toBe(200);
    expect(run).toHaveBeenCalledWith({ action: "ask", riddle: "my cat" });
  });
  it("passes exact publication ticket and decimal answer to the atomic operation", async () => {
    const input = { action: "publish", riddle: "soccer", ticket: "ticket", answer: "ESOKGOALA32.5M" };
    const run = vi.fn(async () => ({ status: 200, body: { answer: input.answer, alt: null } }));
    expect(await (await handleWorker(req(input), run)).json()).toEqual({ answer: "ESOKGOALA32.5M", alt: null });
    expect(run).toHaveBeenCalledWith(input);
  });
  it.each([400,409,410,429])("preserves operation status %s", async (status) => {
    const result = await handleWorker(req({ action: "ask", riddle: "test" }), async () => ({ status, body: {} }));
    expect(result.status).toBe(status);
    expect(result.headers.get("Cache-Control")).toBe("no-store");
  });
  it.each([{ action: "ask", riddle: " " }, { action: "erase", riddle: "test" }, { action: "ask", riddle: "a".repeat(1201) }])("rejects invalid input", async (input) => {
    const run = vi.fn();
    expect((await handleWorker(req(input), run)).status).toBe(400);
    expect(run).not.toHaveBeenCalled();
  });
  it("enforces actual body size without a Content-Length header", async () => {
    const run = vi.fn();
    expect((await handleWorker(req({ action: "ask", riddle: "a".repeat(9000) }), run)).status).toBe(413);
    expect(run).not.toHaveBeenCalled();
  });
});