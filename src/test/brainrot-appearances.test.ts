import { describe, expect, it } from "vitest";
import { appearanceKnowledgeContext } from "@/lib/brainrot-appearances";
import { offlineSammyAnswer } from "@/lib/offline-sammy";

describe("complete appearance identity clues", () => {
  it.each([
    ["what a flying brainrot that spits fire", "DRAGONCANNELLONI"],
    ["what brainrot flies and breathes fire", "DRAGONCANNELLONI"],
    ["what brainrot is a pasta dragon with wings that breathes fire", "DRAGONCANNELLONI"],
    ["what brainrot is a crimson three-headed dog with a spiked collar", "CERBERUS"],
    ["what brainrot is a three-headed dragon with green red and blue eyes", "HYDRADRAGONCANNELLONI"],
    ["what brainrot is a dragon made of bones", "DRAGONSKELETONINI"],
    ["what brainrot is a gingerbread dragon with candy cane horns and claws", "DRAGONGINGERINI"],
    ["what brainrot is a red and orange bird with a yellow beak and fiery wings", "PHOENIX"],
    ["what brainrot is a cyan dragon wearing a Santa outfit with candy cane claws", "DRAGONFROSTINI"],
    ["what brainrot looks like an owl with the head of a calico cat", "MEOWL"],
    ["which brainrot is a shark with three legs and blue shoes", "TRALALEROTRALALA"],
    ["what brainrot is a red table with arms and legs", "CHACHECHI"],
    ["what brainrot looks like an elephant with strawberry skin", "STRAWBERRYELEPHANT"],
    [
      "what brainrot is a coffee cup wearing a ninja headband and holding two katanas",
      "CAPPUCCINOASSASSINO",
    ],
    ["what brainrot is a crocodile with a black bomber plane body", "BOMBARDIROCROCODILO"],
    ["what brainrot is an elephant with a cactus body and brown sandals", "LIRILILARILA"],
    ["what brainrot is a car tire with a bullfrog head and human legs", "BONECAAMBALABU"],
    ["what brainrot is a ballerina with a cup head and pink tutu", "BALLERINACAPPUCCINA"],
    ["what brainrot is a gray rat wearing sunglasses and a tuxedo", "TIMCHEESE"],
    ["what brainrot is a mole with a drill mouth and goggles", "TALPADIFERO"],
    ["what brainrot is a capybara inside a coconut shell", "BURBALONILOLILOLI"],
  ])("identifies %s offline", (riddle, answer) => {
    expect(offlineSammyAnswer(riddle)).toBe(answer);
  });
  it("combines appearance and Sammy facts in the requested order", () => {
    expect(offlineSammyAnswer("what a flying brainrot that spits fire + my age")).toBe("DRAGONCANNELLONI24");
    expect(offlineSammyAnswer("what brainrot is a red table with arms and legs + my age")).toBe(
      "CHACHECHI24",
    );
    expect(offlineSammyAnswer("what brainrot is a red table with arms and legs and my age")).toBe(
      "CHACHECHI24",
    );
  });
  it.each([
    "what brainrot breathes fire",
    "what brainrot flies",
    "what brainrot has three heads",
    "what a flying brainrot that spits fire and has five heads",
    "what brainrot is red",
    "what brainrot looks like a shark",
    "what brainrot wears blue shoes",
    "what brainrot is not a red table with arms and legs",
    "what brainrot is a red table with arms and legs and wings",
    "my age + an unidentified animal",
  ])("does not guess %s", (riddle) => {
    expect(offlineSammyAnswer(riddle)).toBeNull();
  });
  it("retrieves appearance details even when the riddle never names the brainrot", () => {
    const context = appearanceKnowledgeContext(
      "which brainrot combines a calico cat with an owl and green eyes",
    );
    expect(context).toContain("Meowl: Meowl is an owl with the head of a calico cat");
    expect(context).toContain("https://stealabrainrot.wiki/wiki/meowl/");
    expect(context.length).toBeLessThanOrEqual(6500);
  });
  it("retrieves fire-breathing and wing descriptions from action paraphrases", () => {
    expect(appearanceKnowledgeContext("flying creature spitting flames")).toContain("Dragon Cannelloni:");
  });
});
