import { afterEach, describe, expect, it, vi } from "vitest";
import { SOLVE_BUDGETS, withinSolveBudget } from "@/lib/solve-budget";

afterEach(() => vi.useRealTimers());
describe("bounded solver waiting", () => {
  it("stops waiting for a stalled tracker after 2.5 seconds without retrying", async () => {
    vi.useFakeTimers();
    let signal: AbortSignal | undefined;
    const work = vi.fn((s: AbortSignal) => {
      signal = s;
      return new Promise<string>(() => {});
    });
    const result = withinSolveBudget(work, SOLVE_BUDGETS.tracker, "UNKNOWN");
    await vi.advanceTimersByTimeAsync(2499);
    expect(signal?.aborted).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(await result).toBe("UNKNOWN");
    expect(signal?.aborted).toBe(true);
    expect(work).toHaveBeenCalledTimes(1);
  });
  it("returns a completed answer without waiting for the deadline", async () => {
    vi.useFakeTimers();
    expect(await withinSolveBudget(async () => "MEOWL", SOLVE_BUDGETS.database, "UNKNOWN")).toBe(
      "MEOWL",
    );
    expect(vi.getTimerCount()).toBe(0);
  });
  it("cancels pending work when the winning cache answer aborts the solve", async () => {
    const parent = new AbortController();
    const result = withinSolveBudget(
      () => new Promise<string>(() => {}),
      4500,
      "UNKNOWN",
      parent.signal,
    );
    parent.abort();
    expect(await result).toBe("UNKNOWN");
  });
});
