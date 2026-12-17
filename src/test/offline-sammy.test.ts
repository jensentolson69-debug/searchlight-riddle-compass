import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { offlineSammyAnswer, SAMMY_FACTS } from "@/lib/offline-sammy";
import { robloxScript } from "@/lib/roblox-script";

describe("full offline Sammy dictionary", () => {
  it("answers the SAB abbreviation locally without guessing missing clauses", () => {
    expect(offlineSammyAnswer("What does SAB stand for")).toBe("STEALABRAINROT");
    expect(offlineSammyAnswer("What does SAB stand for + my age")).toBe("STEALABRAINROT24");
    expect(offlineSammyAnswer("What does SAB stand for + unknown")).toBeNull();
  });
  it("uses the confirmed limited quantity elephant without guessing missing clauses", () => {
    expect(offlineSammyAnswer("What was the limited quantity elephant")).toBe("SPYDERELEPHANT");
    expect(offlineSammyAnswer("What was the limited quantity elephant + my age")).toBe(
      "SPYDERELEPHANT24",
    );
    expect(offlineSammyAnswer("What was the limited quantity elephant + unknown")).toBeNull();
  });
  it("uses the confirmed summer reskin without guessing additional clauses", () => {
    expect(offlineSammyAnswer("What was the summer reskin for dragon cannelloni")).toBe(
      "DRAGONAQUANINI",
    );
    expect(offlineSammyAnswer("What was the summer reskin for dragon cannelloni + my age")).toBe(
      "DRAGONAQUANINI24",
    );
    expect(
      offlineSammyAnswer("What was the summer reskin for dragon cannelloni + unknown"),
    ).toBeNull();
  });
  it("returns the exact confirmed soccer-board code without dropping its decimal", () => {
    expect(
      offlineSammyAnswer(
        "What was the rarest brainrot from soccer board and how much does it make",
      ),
    ).toBe("ESOKGOALA32.5M");
    expect(
      offlineSammyAnswer(
        "What was the rarest brainrot from soccer board and how much does it make + my age",
      ),
    ).toBe("ESOKGOALA32.5M24");
    expect(
      offlineSammyAnswer(
        "What was the rarest brainrot from soccer board and how much does it make + unknown",
      ),
    ).toBeNull();
  });
  it.each(SAMMY_FACTS)("resolves existing fact %s", (field, answer) => {
    expect(offlineSammyAnswer(`What is my ${field}?`)).toBe(answer);
  });
  it("combines cat, drink and age in order", () => {
    expect(offlineSammyAnswer("Riddle: what is my cat name + my favorite drink + my age")).toBe(
      "NOVAWATER24",
    );
  });
  it("uses the confirmed rose-mouth identity in complete compounds without guessing missing parts", () => {
    expect(offlineSammyAnswer("What brainrot has a rose in his mouth + my age")).toBe(
      "LOVELOVEBEAR24",
    );
    expect(offlineSammyAnswer("What brainrot has a rose in his mouth + unknown")).toBeNull();
  });
  it("supports and and comma separators", () => {
    expect(offlineSammyAnswer("my favorite color and my favorite food, my age")).toBe(
      "REDPIZZA24",
    );
  });
  it("distinguishes best from favorite", () => {
    expect(offlineSammyAnswer("best mutation + my favourite mutation")).toBe("HACKERYINGYANG");
  });
  it("uses the confirmed Christmas Fuse 2026 best brainrot without guessing missing parts", () => {
    expect(offlineSammyAnswer("What is the best brainrot from the christmas fuse 2026")).toBe("KRAMPUS");
    expect(offlineSammyAnswer("what is the best thing from the christmas fuse")).toBe("KRAMPUS");
    expect(offlineSammyAnswer("What is the best brainrot in the fuse")).toBe("KRAMPUS");
    expect(offlineSammyAnswer("What is the best brainrot from the christmas fuse 2026 + my age")).toBe("KRAMPUS24");
    expect(offlineSammyAnswer("What is the newest mutation and how much does it multiply and what is the best thing from the halloween fuse")).toBe("HACKER15HEADLESSHORSEMAN");
    expect(offlineSammyAnswer("what is the newest mutation + how much does hacker multiply + what is the best thing from the halloween fuze")).toBe("HACKER15HEADLESSHORSEMAN");
    expect(offlineSammyAnswer("What is the best brainrot from the witch fuse")).toBe("HEADLESSHORSEMAN");
    expect(offlineSammyAnswer("What is the best brainrot from the christmas fuse 2026 + unknown")).toBeNull();
  });
  it("includes ordered lists", () => {
    expect(
      offlineSammyAnswer(
        "sixteenth mutation + eighteenth machine + sixth rarity + second OG brainrot",
      ),
    ).toBe("HACKERLOSTRADERSOGMEOWL");
  });
  it.each([
    "my age + newest brainrot",
    "my age +",
    "my age and my favorite food today",
    "my favorite color is not blue",
    "unknown riddle",
  ])("does not guess %s", (riddle) => {
    expect(offlineSammyAnswer(riddle)).toBeNull();
  });
  it("executes the complete generated script without any solve HTTP calls", () => {
    const examples: Array<readonly [string, string | null]> = [
      ["What brainrot came out with cursed", "CERBERUS"],
      ["What colour is my car", "RED"],
      ["What colour is my car + my favorite color", "REDRED"],
      ["What brainrot came out with cursed + unknown", null],
      ["what machine did Brainrot Dealer replace", "WITCHFUSE"],
      ["what machine replaced Brainrot Trader", "SANTASFUSE"],
      ["how many candy brainrots did the bubblegum machine need", "10"],
      ["what trait did the bubblegum machine give", "BUBBLEGUM"],
      ["what was the first trait machine", "BUBBLEGUMMACHINE"],
      ["how many brainrots do you put into the fuse machine", "4"],
      ["what mutation did the bloodmoon event introduce", "BLOODROT"],
      ["what machine did Brainrot Dealer replace + my favorite developer", "WITCHFUSEMYGAME43"],
      ["what machine did Brainrot Dealer replace + an unknown machine", null],
      ["what does the keyman ritual spawn", "LOSKEYMEN"],
      ["What does SAB stand for", "STEALABRAINROT"],
      ["WHAT DOES SAB STAND FOR?", "STEALABRAINROT"],
      ["what does sab mean", "STEALABRAINROT"],
      ["what is SAB short for", "STEALABRAINROT"],
      ["What does SAB stand for + my age", "STEALABRAINROT24"],
      ["What does SAB stand for + unknown", null],
      ["What was the limited quantity elephant", "SPYDERELEPHANT"],
      ["What was the limited quantity elephant + my age", "SPYDERELEPHANT24"],
      ["What was the limited quantity elephant + unknown", null],
      ["What was the summer reskin for dragon cannelloni", "DRAGONAQUANINI"],
      ["What was the summer reskin for dragon cannelloni + my age", "DRAGONAQUANINI24"],
      [
        "What was the rarest brainrot from soccer board and how much does it make",
        "ESOKGOALA32.5M",
      ],
      [
        "What was the rarest brainrot from soccer board and how much does it make + my age",
        "ESOKGOALA32.5M24",
      ],
      ["how much money does Esok Goala make per second", "32500000"],
      ["what brainrot from soccer board spawns when a VAR check happens", "VARVARVAR"],
      ...SAMMY_FACTS.map(([field, answer]) => [`What is my ${field}?`, answer] as const),
      ["what brainrot is red and looks scared", "CHACHECHI"],
      ["What brainrot was removed beacuse of copyright", "TUNGTUNGTUNGSAHUR"],
      ["What brainrot was removed because of copyright", "TUNGTUNGTUNGSAHUR"],
      ["What brainrot was removed beacuse of copyright + my age", "TUNGTUNGTUNGSAHUR24"],
      ["What brainrot has a rose in his mouth?", "LOVELOVEBEAR"],
      ["What brainrot has a rose in its mouth?", "LOVELOVEBEAR"],
      ["What brainrot has a rose in his mouth + my age", "LOVELOVEBEAR24"],
      ["What is the best brainrot from the christmas fuse 2026", "KRAMPUS"],
      ["what is the best thing from the christmas fuse", "KRAMPUS"],
      ["What is the best brainrot in the fuse", "KRAMPUS"],
      ["What is the best brainrot from the christmas fuse 2026 + my age", "KRAMPUS24"],
      ["What is the best brainrot from the christmas fuse 2026 + unknown", null],
      ["what brainrot come out and what event came out", "KEYMANJUPITER"],
      ["who is Sammy's favorite developer", "MYGAME43"],
      ["my user ID + my favorite developer + my QA lead", "2678001507MYGAME43ATAVI"],
      ["who made the backpack system", "WINNERSTAKESALL"],
      ["what is the most expensive item in the gear shop", "GRIEFSHIELD"],
      ["what gear has the longest cooldown", "ZENLAMP"],
      ["which Admin Abuse host is missing from Los Admins", "RUSTY"],
      ["which baby in Los Admins tries to steal Sammyni Fattini's taco", "STEAKINIFATTINI"],
      ["Tim Cheese cost", "500"],
      ["who originally created Meowl", "ZHUMAOKELE"],
      ["what brainrot is a mailman pigeon with a letter in its beak and a backpack", "GUB"],
      ["what brainrot is a black bus with a human face and 6 pairs of human legs", "RANGRINGBUS"],
      [
        "a salt shaker and a honey container with mustaches and hairy legs + my favourite developer",
        "GARAMAANDMADUNDUNGMYGAME43",
      ],
      ["what brainrot is a fusion of an object and an animal", null],
      ["what brainrot is a red table with arms and legs", "CHACHECHI"],
      ["Most recent brainrot I made and how much it Makes", "BIRDBROS77.5M"],
      ["What colour that my cats like?", "RED"],
      ["Where does keyman come from", "JUPITER"],
      ["What was the original design for bird bros", "GRIFFINPHOENIX"],
      ["What colour that my cats like + my favorite color", "REDRED"],
      ["what brainrot is a red table with arms and legs + my age", "CHACHECHI24"],
      ["what brainrot is a red table with arms and legs and my age", "CHACHECHI24"],
      ["what brainrot looks like an owl with the head of a calico cat", "MEOWL"],
      ["which brainrot is a shark with three legs and blue shoes", "TRALALEROTRALALA"],
      [
        "what brainrot looks like an elephant with strawberry skin + my age",
        "STRAWBERRYELEPHANT24",
      ],
      ["what brainrot is red", null],
      ["Riddle: my cat name + my favorite drink + my age", "NOVAWATER24"],
      ["my favorite color and my favorite food, my age", "REDPIZZA24"],
      ["how old am + what pet do i own + what is my fav colour", "24CATRED"],
      ["how old am I and what pet do I own and what is my fav color", "24CATRED"],
      ["what pet do I own + my pet name", "CATNOVA"],
      ["sixteenth mutation + eighteenth machine", "HACKERLOSTRADERS"],
      ["what rarity is Kitsune", "SECRET"],
      ["what is the recipe for Scary Bros", "FISHINOCLOWNINOSCARINOCROWINO"],
      ["my cat name + what rarity is Kitsune + Update 76 mutation", "NOVASECRETHACKER"],
      ["what is the recipe for Ball Bros", null],
      ["what is the recipe for Timmy Bros", null],
      ["Update 77 brainrot", null],
      ["my age + unknown", null],
      ["my age +", null],
      ["my age and my favorite food today", null],
    ];
    const assertions = examples
      .map(
        ([riddle, answer]) =>
          answer === null
            ? `assert(instantAnswer(${JSON.stringify(riddle)}) == nil, ${JSON.stringify(riddle)})`
            : `assert(G.solveRiddle(${JSON.stringify(riddle)}) == ${JSON.stringify(answer)}, ${JSON.stringify(riddle)})`,
      )
      .join("\n");
    const lua = `local calls = 0
local G = {__SAB_SOLVER_HOOKED=true}
task = {spawn=function() end, defer=function() end, wait=function() end}
function getgenv() return G end
function warn() end
local service = {}
function service:JSONDecode() error("JSON must not be used for offline solves") end
function service:UrlEncode() error("HTTP encoding must not be used for offline solves") end
game = {}
function game:GetService() return service end
function game:HttpGet() calls = calls + 1; error("No solve HTTP allowed") end
function request() calls = calls + 1; error("No solve HTTP allowed") end
${robloxScript("https://searchlight-riddle-compass.lovable.app")}
${assertions}
assert(calls == 0)
print("OFFLINE_VERIFIED")`;
    expect(execFileSync("lua", ["-"], { input: lua, encoding: "utf8" })).toContain(
      "OFFLINE_VERIFIED",
    );
  });
});
