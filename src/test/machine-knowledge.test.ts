import { describe, expect, it } from "vitest";
import { offlineSammyAnswer } from "@/lib/offline-sammy";
import { gameKnowledgeContext, GAME_KNOWLEDGE_VERSION } from "@/lib/game-knowledge";
import { MACHINE_KNOWLEDGE_VERSION } from "@/lib/machine-knowledge";

describe("best rewards from fuses and the RNG machine", () => {
  it.each([
    ["what is the best brainrot from the haunted fuse", "PHOENIX"],
    ["What is the best thing you get from the divine fuze", "GRIFFIN"],
    ["what is the best brainrot in the summer fuse", "DRAGONAQUANINI"],
    ["what is the second best brainrot from the summer fuse", "VENUSPINO"],
    ["what was the best brainrot from santa's fuse", "DRAGONGINGERINI"],
    ["what is the 3rd best brainrot from the santas fuse", "LOSCANDIES"],
    ["what is the best brainrot from the 2026 fuse machine", "HYDRADRAGONCANNELLONI"],
    ["what is the best brainrot from the rng machine", "DRAGONCANNELLONI"],
    ["What the best thing you get from the rng machine", "DRAGONCANNELLONI"],
    ["what is the best rng machine exclusive brainrot", "LABREAKFASTCOMBINASION"],
    ["what does RNG stand for", "RANDOMNUMBERGENERATOR"],
  ])("answers %s locally", (riddle, answer) => expect(offlineSammyAnswer(riddle)).toBe(answer));

  it("keeps the user-confirmed fuse answers", () => {
    expect(offlineSammyAnswer("what is the best brainrot from the christmas fuse")).toBe("KRAMPUS");
    expect(offlineSammyAnswer("what is the best brainrot in the fuse")).toBe("KRAMPUS");
    expect(offlineSammyAnswer("what is the best brainrot from the halloween fuse")).toBe("HEADLESSHORSEMAN");
  });

  it("combines machine answers with Sammy facts", () => {
    expect(offlineSammyAnswer("what is my name and my age and what is the best brainrot from the rng machine")).toBe("SAMMY24DRAGONCANNELLONI");
    expect(offlineSammyAnswer("what is the best brainrot from the haunted fuse + what is the best brainrot from the divine fuse")).toBe("PHOENIXGRIFFIN");
  });

  it("uses the user-confirmed HACKERHAMMER for the wheel", () => {
    expect(offlineSammyAnswer("what is the best thing from the wheel")).toBe("HACKERHAMMER");
    expect(offlineSammyAnswer("What is the best thing you get from the hacker wheel")).toBe("HACKERHAMMER");
    expect(offlineSammyAnswer("what is my age + what is the best thing from the wheel")).toBe("24HACKERHAMMER");
    expect(offlineSammyAnswer("Hacker gear")).toBe("HACKERSLAP");
  });

  it("does not guess an older wheel prize or an unnamed-year fuse machine", () => {
    expect(offlineSammyAnswer("what is the best thing from the cursed wheel")).toBeNull();
    expect(offlineSammyAnswer("what is the best brainrot from the fuse machine")).toBeNull();
  });

  it("gives the online checks wheel and machine context and versions it", () => {
    const context = gameKnowledgeContext("what is the best thing from the cursed wheel");
    expect(context).toContain("Demon's Head");
    expect(gameKnowledgeContext("best thing from the divine fuze")).toContain("Griffin");
    expect(gameKnowledgeContext("what is my age")).not.toContain("MACHINE REWARD KNOWLEDGE");
    expect(GAME_KNOWLEDGE_VERSION).toContain(MACHINE_KNOWLEDGE_VERSION);
  });
});
