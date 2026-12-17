import { describe, expect, it } from "vitest";
import { instantRiddleAnswer } from "@/lib/instant-riddles";
import { offlineSammyAnswer } from "@/lib/offline-sammy";

describe("user-confirmed favorite fast food place", () => {
  it("returns TACOBELL for Sammy's favorite fast food place", () => {
    expect(instantRiddleAnswer("What is my favourite fast food place?")).toBe("TACOBELL");
    expect(offlineSammyAnswer("what is Sammy's favorite fast food place")).toBe("TACOBELL");
    expect(offlineSammyAnswer("my favorite fast food restaurant")).toBe("TACOBELL");
  });
  it("keeps favorite food separate and combines clauses in order", () => {
    expect(offlineSammyAnswer("what is my favorite food")).toBe("PIZZA");
    expect(offlineSammyAnswer("my favorite fast food place + my age")).toBe("TACOBELL24");
    expect(offlineSammyAnswer("my favorite food and my favorite fast food place")).toBe(
      "PIZZATACOBELL",
    );
  });
  it("does not guess an unconfirmed favorite restaurant", () => {
    expect(offlineSammyAnswer("what is my favorite restaurant")).toBeNull();
  });
});

describe("holiday research refresh", () => {
  it("answers sourced exact clues and keeps new pages as context", async () => {
    const { researchKnowledgeContext } = await import("@/lib/research-knowledge");
    expect(offlineSammyAnswer("what is Sammy's favorite taco filling")).toBe("CARNEASADA");
    expect(offlineSammyAnswer("what was the first brainrot to have a serial number")).toBe(
      "DRAGONFROSTINI",
    );
    expect(researchKnowledgeContext("what is in the Star Lucky Block")).toContain("Globatron");
  });
});
