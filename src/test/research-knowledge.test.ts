import { describe, expect, it } from "vitest";
import { offlineSammyAnswer } from "@/lib/offline-sammy";
import { gameKnowledgeContext } from "@/lib/game-knowledge";
import uploaded from "@/lib/research-uploaded.data.json";
import {
  unambiguousResearchRules,
  appendResearchRules,
  completeResearchClue,
  researchKnowledgeContext,
  researchQueryTerms,
  RESEARCH_KNOWLEDGE_VERSION,
} from "@/lib/research-knowledge";

describe("sourced developer and technical knowledge", () => {
  it("retains every actual uploaded page and versions the added knowledge", () => {
    expect(uploaded.pageCount).toBe(2267);
    expect(new Set([...uploaded.records.map((row) => row.subject), ...uploaded.excludedPages.map((row) => row.title)]).size).toBe(2267);
    expect(RESEARCH_KNOWLEDGE_VERSION).toContain(uploaded.version);
  });
  it("retrieves supplemental uploaded evidence within the existing prompt budget", () => {
    const context = researchKnowledgeContext("Foxini Lanternini 11920 Sammy leaked");
    expect(context).toContain("11920");
    expect(context).toContain("user-upload:brainrot_wiki.txt#Foxini%20Lanternini");
    expect(context.length).toBeLessThanOrEqual(4500);
  });
  it("keeps confirmed codes unchanged after importing wiki prose", () => {
    expect(offlineSammyAnswer("my favorite brainrot")).toBe("MEOWL");
    expect(offlineSammyAnswer("What brainrot has a rose in his mouth")).toBe("LOVELOVEBEAR");
    expect(offlineSammyAnswer("What was the rarest brainrot from soccer board and how much does it make")).toBe("ESOKGOALA32.5M");
  });
  it.each([
    ["where does Cerberus come from", "GREEKMYTHOLOGY"],
    ["what story does Headless Horseman come from", "THELEGENDOFSLEEPYHOLLOW"],
    ["whose alternate account was 1x1x1x1", "SHEDLETSKY"],
    ["what other test account was created alongside John Doe", "JANEDOE"],
    ["what brainrot is Hydra Bunny a reskin of", "CERBERUS"],
    ["what machine does Dragon Aquanini come from", "SUMMERFUSE"],
    ["what group did Sammy make Mining Clicker Simulator under", "SPYDERCREW"],
    ["what role does Sammy have at Do Big Studios", "CHIEFPRODUCTIONOFFICER"],
    ["what brainrot came out with the duels machine", "CERBERUS"],
    ["what OG brainrot came out with the Indonesian event", "MEOWL"],
    ["when did Update 33 come out", "JANUARY102026"],
  ])("resolves sourced origins and explicit release facts: %s", (riddle, answer) => {
    expect(offlineSammyAnswer(riddle)).toBe(answer);
  });
  it("keeps accepted Cursed clue separate from documented release chronology", () => {
    expect(offlineSammyAnswer("What brainrot came out with cursed")).toBe("CERBERUS");
    const context = researchKnowledgeContext("Cursed Cerberus release chronology");
    expect(context).toContain("January 3, 2026");
    expect(context).toContain("January 10, 2026");
    expect(context.length).toBeLessThanOrEqual(4500);
    expect(offlineSammyAnswer("what brainrot came out with Divine")).toBeNull();
  });
  it("expands origin and co-release paraphrases for evidence, not guessed codes", () => {
    expect(researchQueryTerms("where does Cerberus come from")).toContain("origin");
    expect(researchQueryTerms("what came out with Divine")).toContain("introduced");
    expect(offlineSammyAnswer("where does the mystery creature come from")).toBeNull();
  });
  it("retrieves income evidence for informal makes wording without treating it as price", () => {
    expect(researchQueryTerms("how much Bird Bros makes")).toContain("income");
    expect(researchQueryTerms("how much Bird Bros makes")).not.toContain("price");
  });
  it("retrieves concept evidence for an original-design paraphrase", () => {
    expect(researchQueryTerms("Bird Bros initial concept")).toContain("original");
    expect(researchQueryTerms("Bird Bros initial concept")).toContain("design");
  });
  it("uses color spelling variants for evidence retrieval only", () => {
    expect(researchQueryTerms("which colour is the grey cat")).toEqual(expect.arrayContaining(["color", "gray"]));
    expect(offlineSammyAnswer("which colour is the grey cat")).toBeNull();
  });
  it.each([
    ["what machine did Brainrot Dealer replace", "WITCHFUSE"],
    ["what machine replaced Brainrot Dealer", "BRAINROTTRADER"],
    ["what machine replaced Brainrot Trader", "SANTASFUSE"],
    ["what machine did Egg Incubator replace", "LUCKYPOT"],
    ["what machine replaced Egg Incubator", "CYBERCRAFTMACHINE"],
    ["how many candy brainrots did the bubblegum machine need", "10"],
    ["what trait did the bubblegum machine give", "BUBBLEGUM"],
    ["what was the first trait machine", "BUBBLEGUMMACHINE"],
    ["how many brainrots do you put into the fuse machine", "4"],
    ["what mutation did the bloodmoon event introduce", "BLOODROT"],
    ["what update added the bloodmoon event", "2"],
    ["what mutation did candy aurora introduce", "CANDY"],
    ["what update added candy aurora", "6"],
    ["who sells fishing rods in Steal a Brainrot", "FISHERMAN"],
  ])("answers newly sourced complete facts locally: %s", (riddle, answer) => {
    expect(offlineSammyAnswer(riddle)).toBe(answer);
  });
  it("keeps new complete facts in ordered compounds without guessing missing parts", () => {
    expect(
      offlineSammyAnswer("what machine did Brainrot Dealer replace + my favorite developer"),
    ).toBe("WITCHFUSEMYGAME43");
    expect(
      offlineSammyAnswer("what machine did Brainrot Dealer replace + an unknown machine"),
    ).toBeNull();
  });
  it("replaces stale Update 77 prose and resolves newly corroborated ritual output", () => {
    const context = gameKnowledgeContext("Update 77 Keyman ritual new brainrots");
    expect(context).toContain("Los Keymen");
    expect(context).not.toContain("only lists Christmas Stuff");
    expect(context).not.toContain("Update 77 page is a stub");
    expect(offlineSammyAnswer("what does the keyman ritual spawn")).toBe("LOSKEYMEN");
  });
  it.each([
    ["what brainrot does Keyman summon", "LOSKEYMEN"],
    ["where do you get Los Keymen", "KEYMANRITUAL"],
    ["how much does Los Keymen make", "7750000"],
    ["who created the original Meowl meme", "ZHUMAOKELE"],
    ["what update did Cerberus come out", "UPDATE33"],
    ["which update introduced Cerberus", "33"],
    ["which update introduced Meowl", "21"],
    ["what is Cerberus based on", "GREEKMYTHOLOGY"],
  ])("answers additional complete sourced wording: %s", (riddle, answer) => {
    expect(offlineSammyAnswer(riddle)).toBe(answer);
  });
  it("keeps new output compounds complete and rejects unsupported rewards", () => {
    expect(offlineSammyAnswer("what brainrot does Keyman summon + my age")).toBe("LOSKEYMEN24");
    expect(offlineSammyAnswer("what brainrot does Keyman summon + unknown reward")).toBeNull();
    expect(offlineSammyAnswer("what will Christmas Elephant cost")).toBeNull();
  });
  it("bounds larger event and machine context and retrieves unknown terms as empty", () => {
    const context = researchKnowledgeContext("Bubblegum Machine candy trait");
    expect(context).toContain("10 Candy Brainrots");
    expect(context.length).toBeLessThanOrEqual(4500);
    expect(researchKnowledgeContext("qzxvnmlkpy")).toBe("");
  });
  it.each([
    ["how much money does Esok Goala make per second", "32500000"],
    ["how much does Hippo Golazo make", "1200000"],
    ["how much income does Meowl make", "600000000"],
    ["what is the price of Esok Goala", "4200000000"],
    ["what was Var Var Var originally named", "VARGANTUA"],
    ["what brainrot from soccer board spawns when a red card is handed out", "REFREFREFSAHUR"],
    ["what brainrot from soccer board spawns when a VAR check happens", "VARVARVAR"],
    ["what update added soccer board", "55"],
  ])("resolves additional complete event and money wording %s", (riddle, answer) => {
    expect(offlineSammyAnswer(riddle)).toBe(answer);
  });
  it("does not infer a unique brainrot from a generic soccer goal", () => {
    expect(offlineSammyAnswer("what brainrot spawns when a goal is scored")).toBeNull();
  });
  it.each([
    ["what is my Roblox user ID", "2678001507"],
    ["what is the game place ID", "109983668079237"],
    ["what is Steal a Brainrot universe ID", "7709344486"],
    ["what is my group ID", "35815907"],
    ["who is my QA lead", "ATAVI"],
    ["who is the game producer of Steal a Brainrot", "GUGA"],
    ["who created Steal a Brainrot with Sammy", "DOSMALL"],
    ["what was my first game", "CRABGAME"],
    ["what is mygame43 user ID", "912348"],
    ["who made the backpack system", "WINNERSTAKESALL"],
    ["who let us use the Nyan Cat", "CHRIS"],
    ["when did Sammy join Roblox", "JUNE262021"],
  ])("answers %s without AI inference", (riddle, answer) => {
    expect(offlineSammyAnswer(riddle)).toBe(answer);
  });
  it("keeps ordered developer and ID compounds complete", () => {
    expect(offlineSammyAnswer("my user ID + my favorite developer + my QA lead")).toBe(
      "2678001507MYGAME43ATAVI",
    );
    expect(offlineSammyAnswer("my favorite developer + my unknown developer")).toBeNull();
  });
  it.each([
    ["Tim Cheese cost", "500"],
    ["Tim Cheese income per second", "5"],
    ["how much does Meowl cost", "650000000000"],
    ["Meowl income per second", "600000000"],
    ["who originally created Meowl", "ZHUMAOKELE"],
    ["Meowl release update number", "21"],
    ["Kitsune cost", "240000000000"],
    [
      "what brainrot is a giraffe with a watermelon torso three legs and an astronaut helmet",
      "GIRAFACELESTRE",
    ],
    [
      "what brainrot is a white seagull with a captain hat sunglasses and a yacht torso",
      "CAPITANOGULLINI",
    ],
    ["what brainrot is a mailman pigeon with a letter in its beak and a backpack", "GUB"],
    [
      "what brainrot is a salt shaker and a honey container with mustaches and hairy legs",
      "GARAMAANDMADUNDUNG",
    ],
    ["what brainrot is a black bus with a human face and six pairs of human legs", "RANGRINGBUS"],
    ["what brainrot is a black bus with a human face and 6 pairs of human legs", "RANGRINGBUS"],
    [
      "what brainrot is a taco shaped race car with four wheels and an angry face",
      "TACOTURBOTACORITO",
    ],
    ["what brainrot is a gray cat flying on a pizza UFO with a taco shell wheel", "GATTITOTACOTO"],
    ["what brainrot is a grey cat flying on a pizza UFO with a taco shell wheel", "GATTITOTACOTO"],
    ["what brainrot is a skeletal figure with a phone embedded in its skull", "POTHOTSPOT"],
    [
      "what brainrot is a Shiba Inu with a rice body wrapped in seaweed holding a katana",
      "SUSHIINU",
    ],
  ])("resolves additional complete sourced facts: %s", (riddle, answer) => {
    expect(offlineSammyAnswer(riddle)).toBe(answer);
  });
  it("rejects vague source labels instead of inferring identities from them", () => {
    expect(completeResearchClue("a fusion of an object and an animal")).toBe(false);
    expect(offlineSammyAnswer("what brainrot is a fusion of an object and an animal")).toBeNull();
    expect(
      offlineSammyAnswer("what brainrot is a muscular humanoid animal-plant hybrid Brainrot"),
    ).toBeNull();
    expect(
      offlineSammyAnswer("what brainrot is a black bus with a human face and wings"),
    ).toBeNull();
  });
  it("combines complete identifying clauses containing and without dropping an unknown part", () => {
    expect(
      offlineSammyAnswer(
        "a salt shaker and a honey container with mustaches and hairy legs + my favourite developer",
      ),
    ).toBe("GARAMAANDMADUNDUNGMYGAME43");
    expect(
      offlineSammyAnswer(
        "a salt shaker and a honey container with mustaches and hairy legs + unknown game",
      ),
    ).toBeNull();
  });
  it("does not invent favorites for other developers or promote the best friend", () => {
    expect(offlineSammyAnswer("Jandel's favorite developer")).toBeNull();
    expect(offlineSammyAnswer("mygame43 real name")).toBeNull();
    expect(offlineSammyAnswer("my best friend")).toBe("STEAK");
  });
  it("rejects normalized conflicting clue aliases", () => {
    expect(
      unambiguousResearchRules([
        { answer: "FIRST", riddles: ["a yellow fox!"] },
        { answer: "SECOND", riddles: ["a yellow fox"] },
      ]),
    ).toEqual([]);
  });
  it("supplementary research cannot override existing canonical codes", () => {
    expect(
      appendResearchRules(
        [{ answer: "HACKER", riddles: ["best mutation"] }],
        [{ answer: "YINGYANG", riddles: ["Best mutation?"] }],
      ),
    ).toEqual([{ answer: "HACKER", riddles: ["best mutation"] }]);
  });
  it("retrieves dated developer rosters without calling membership proof of game work", () => {
    const context = gameKnowledgeContext("Sammy developers contributors mygame43 Guga Atavi");
    expect(context).toContain("mygame43");
    expect(context).toContain("Atavi");
    expect(context).toContain("group membership alone");
    expect(context.length).toBeLessThanOrEqual(12000);
  });
  it.each([
    ["what is the most expensive item in the gear shop", "GRIEFSHIELD"],
    ["what gear has the longest cooldown", "ZENLAMP"],
    ["what was the first gear that helps get brainrots", "AGARRINISHOVEL"],
    ["which Admin Abuse host is missing from Los Admins", "RUSTY"],
    ["which baby in Los Admins tries to steal Sammyni Fattini's taco", "STEAKINIFATTINI"],
  ])("answers complete new sourced clues without guessing: %s", (riddle, answer) => {
    expect(offlineSammyAnswer(riddle)).toBe(answer);
    expect(offlineSammyAnswer(`${riddle} + unknown new reward`)).toBeNull();
  });
  it("retains detailed new source context and bounds retrieval", () => {
    const context = researchKnowledgeContext("Los Admins baby Steakini Fattini taco Rusty");
    expect(context).toContain("Rusty");
    expect(context).toContain("tries to steal");
    expect(context).toContain("https://stealabrainrot.wiki/wiki/los-admins/");
    expect(context.length).toBeLessThanOrEqual(4500);
  });
  it("does not turn future Update 78 speculation into an instant code", () => {
    expect(offlineSammyAnswer("what brainrot comes out in Update 78")).toBeNull();
  });
});
