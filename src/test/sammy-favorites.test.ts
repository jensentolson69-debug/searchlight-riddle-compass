import { describe, expect, it } from "vitest";
import { instantRiddleAnswer } from "@/lib/instant-riddles";
import { offlineSammyAnswer } from "@/lib/offline-sammy";

describe("user-confirmed favorite fast food place", () => {
  it("combines age, owned pet type and favorite color in the user's order", () => {
    const riddle = "how old am + what pet do i own + what is my fav colour";
    expect(instantRiddleAnswer(riddle)).toBe("24CATRED");
    expect(offlineSammyAnswer(riddle)).toBe("24CATRED");
    expect(offlineSammyAnswer("how old am I and what pet do I own and what is my favourite color")).toBe("24CATRED");
    expect(offlineSammyAnswer("what pet do I own + my pet name")).toBe("CATNOVA");
    expect(offlineSammyAnswer("what is my fav colour")).toBe("RED");
    expect(offlineSammyAnswer("how old am + what pet do I own + unknown")).toBeNull();
  });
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
  it("returns CANES for Sammy's favorite chicken tender place, never TACOBELL", () => {
    expect(instantRiddleAnswer("What is my favourite chicken tender place?")).toBe("CANES");
    expect(offlineSammyAnswer("what is Sammy's favorite chicken tender place")).toBe("CANES");
    expect(offlineSammyAnswer("my favorite chicken place")).toBe("CANES");
    expect(instantRiddleAnswer("what is my fav chicken tender fast food")).toBe("CANES");
    expect(offlineSammyAnswer("what is my fav chicken tender fast food")).toBe("CANES");
    expect(offlineSammyAnswer("my fav chicken tender place and my fav fast food place")).toBe("CANESTACOBELL");
    expect(offlineSammyAnswer("my favorite chicken tender place + my age")).toBe("CANES24");
    expect(offlineSammyAnswer("my favorite fast food place and my favorite chicken tender place")).toBe(
      "TACOBELLCANES",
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
    expect(researchKnowledgeContext("what traits were added in update 79")).toContain("Gift Wrap");
    expect(researchKnowledgeContext("when is Christmas part 3 update 80")).toContain("December 19, 2026");
    const update78 = researchKnowledgeContext("what brainrots came out in update 78");
    expect(update78).toContain("Release Date: December 5, 2026");
    expect(update78).not.toContain("SPECULATIVE");
  });
});
