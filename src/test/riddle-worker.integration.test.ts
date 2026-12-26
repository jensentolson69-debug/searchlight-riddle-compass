// Explicit opt-in: exercises real worker reservations, not AI, against the dev server.
import { describe, expect, it } from "vitest";

const enabled = process.env["WORKER_INTEGRATION"] === "1";
const root = "http://localhost:8080/api/public/worker";
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
async function post(body: unknown) {
  const response = await fetch(root, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  return { status: response.status, body: await response.json() as Record<string, unknown> };
}

describe.skipIf(!enabled)("real shared worker", () => {
  it("reserves once, authorizes exact one-use tickets, shares decimal codes without extending 60-second expiry", async () => {
    const riddle = `Worker integration answer ${crypto.randomUUID()}`;
    const waiting = `Worker integration waiting ${crypto.randomUUID()}`;
    expect((await post({ action: "ask", riddle })).body).toEqual({ wait: true });
    const [first, second] = await Promise.all([
      post({ action: "ask", riddle, ready: true }), post({ action: "ask", riddle, ready: true }),
    ]);
    const ticket = first.body["ticket"] ?? second.body["ticket"];
    expect(typeof ticket).toBe("string");
    expect([first.body, second.body].filter((b) => b["wait"] === true)).toHaveLength(1);
    expect((await post({ action: "publish", riddle, ticket: "wrong", answer: "CODE" })).status).toBe(409);
    expect((await post({ action: "publish", riddle, ticket, answer: "BAD.CODE" })).status).toBe(400);
    expect((await post({ action: "publish", riddle, ticket, answer: "ESOKGOALA32.5M", alt: "INVALID!" })).body)
      .toEqual({ answer: "ESOKGOALA32.5M", alt: null });
    expect((await post({ action: "publish", riddle, ticket, answer: "OTHER" })).status).toBe(409);
    expect((await post({ action: "ask", riddle: riddle.toUpperCase(), ready: true })).body)
      .toEqual({ answer: "ESOKGOALA32.5M", alt: null });
    const pending = await post({ action: "ask", riddle: waiting, ready: true });
    expect(typeof pending.body["ticket"]).toBe("string");
    await pause(32500);
    expect((await post({ action: "ask", riddle: waiting, ready: true })).status).toBe(410);
    expect((await post({ action: "ask", riddle, ready: true })).body["answer"]).toBe("ESOKGOALA32.5M");
    await pause(28500);
    expect((await post({ action: "ask", riddle })).body).toEqual({ wait: true });
    expect(typeof (await post({ action: "ask", riddle, ready: true })).body["ticket"]).toBe("string");
  }, 75000);

  it("atomically limits concurrent new reservations to 20 per UTC minute", async () => {
    // Avoid straddling a UTC minute boundary while checking the real global cap.
    const remaining = 60000 - Date.now() % 60000;
    if (remaining < 15000) await pause(remaining + 100);
    const results = await Promise.all(Array.from({ length: 21 }, () => post({
      action: "ask", riddle: `Worker quota test ${crypto.randomUUID()}`, ready: true,
    })));
    expect(results.filter((r) => r.body["ticket"]).length).toBeLessThanOrEqual(20);
    expect(results.some((r) => r.status === 429)).toBe(true);
    expect(results.every((r) => r.status === 200 || r.status === 429)).toBe(true);
  }, 30000);
});