import { describe, expect, it } from "vitest";
import { gameKnowledgeContext, gameOfflineRules } from "@/lib/game-knowledge";
import { offlineSammyAnswer } from "@/lib/offline-sammy";

describe("sourced offline game facts", () => {
  it.each([
    ["what rarity is Kitsune", "SECRET"],
    ["what rarity is Puffin Muffin", "BRAINROTGOD"],
    ["what rarity is Noobini Pizzanini", "COMMON"],
    ["what rarity is Strawberry Elephant", "OG"],
    ["Kitsune income per second", "240000000"],
    ["where do you get Papafrito", "DLC"],
    ["what is the recipe for Noobini Bros", "NOOBINIPIZZANININOOBINISANTANINI"],
    ["what is the recipe for Scary Bros", "FISHINOCLOWNINOSCARINOCROWINO"],
    ["Scary Bros craft time in minutes", "60"],
    ["Update 76 mutation", "HACKER"],
    ["Update 76 base", "TURKEYBASE"],
    ["Hacker gear", "HACKERSLAP"],
  ])("answers %s", (riddle, expected) => {
    if (!riddle) throw new Error("Missing riddle");
    expect(offlineSammyAnswer(riddle)).toBe(expected);
  });
  it("combines game facts with Sammy facts in order", () => {
    expect(offlineSammyAnswer("my cat name + what rarity is Kitsune + Update 76 mutation")).toBe("NOVASECRETHACKER");
  });
  it.each(["what is the recipe for Ball Bros", "what is the recipe for Timmy Bros", "Gold mutation multiplier", "Hacker mutation multiplier", "newest brainrot", "Update 77 brainrot", "my age + unknown drop"])("withholds uncertain or unknown %s", (riddle) => {
    expect(offlineSammyAnswer(riddle)).toBeNull();
  });
  it("only emits code-safe complete field aliases", () => {
    for (const rule of gameOfflineRules()) {
      expect(rule.answer).toMatch(/^[A-Z0-9]+$/);
      expect(rule.riddles.length).toBeGreaterThan(0);
    }
  });
  it("keeps context bounded and retains dispute warnings", () => {
    const context = gameKnowledgeContext("what is the recipe for Ball Bros");
    expect(context).toContain("DISPUTED");
    expect(context).toContain("Futbolini Skatini");
    expect(context.length).toBeLessThanOrEqual(12000);
  });
  it("has no irrelevant game context for a general riddle", () => {
    expect(gameKnowledgeContext("what has keys but cannot open locks")).toBe("");
  });
});