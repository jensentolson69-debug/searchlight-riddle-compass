import { describe, expect, it, vi } from "vitest";
import { createSolveCoalescer } from "@/lib/solve-inflight";

describe("simultaneous solve sharing", () => {
  it("runs an identical request once and does not retain its unredeemed result", async () => {
    const share = createSolveCoalescer<string>();
    const solve = vi.fn(async () => "NOVA");
    const a = share("cat", solve);
    const b = share("cat", solve);
    expect(a).toBe(b);
    expect(await a).toBe("NOVA");
    expect(solve).toHaveBeenCalledTimes(1);
    await share("cat", solve);
    expect(solve).toHaveBeenCalledTimes(2);
  });
  it("never shares different riddles", async () => {
    const share = createSolveCoalescer<string>();
    expect(await Promise.all([share("cat", async () => "NOVA"), share("mutation", async () => "HACKER")])).toEqual(["NOVA", "HACKER"]);
  });
  it("clears failures so a later request can recover", async () => {
    const share = createSolveCoalescer<string>();
    await expect(share("cat", async () => { throw new Error("offline"); })).rejects.toThrow("offline");
    expect(await share("cat", async () => "NOVA")).toBe("NOVA");
  });
});