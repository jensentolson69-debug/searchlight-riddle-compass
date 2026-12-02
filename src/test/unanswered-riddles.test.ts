import { describe, expect, it } from "vitest";
import { MANUAL_FACTS_VERSION, riddleKey } from "@/lib/riddle-cache";
import { cleanAnswer } from "@/lib/solve-answer";

describe("unanswered riddles helpers", () => {
  it("normalizes user-submitted answers into clean uppercase codes", () => {
    expect(cleanAnswer("  coco and mallo 25  ")).toBe("COCOANDMALLO25");
    expect(cleanAnswer("esok goala 32.5m")).toBe("ESOKGOALA32.5M");
    expect(cleanAnswer("   ")).toBeNull();
  });

  it("uses a stable manual facts version and exact riddle key", () => {
    expect(MANUAL_FACTS_VERSION).toBe("manual");
    expect(riddleKey("  What is Sammy's new pet??? ")).toBe("what is sammy's new pet");
  });
});