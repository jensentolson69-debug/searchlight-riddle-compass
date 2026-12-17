import { describe, expect, it } from "vitest";
import { instantRiddleAnswer } from "@/lib/instant-riddles";

describe("exact user-confirmed instant answers", () => {
  it.each([
    "what a flying brainrot that spits fire",
    "What is the flying brainrot that spits fire?",
    "what brainrot flies and breathes fire",
  ])("uses the confirmed flying fire-spitting answer for %s", (riddle) =>
    expect(instantRiddleAnswer(riddle)).toBe("DRAGONCANNELLONI"));
  it.each([
    "what is the name of the brainot you get for the 14 day streak from th e advent calendar? and what day of the month is christmas (number) ?",
    "What is the name of the brainrot you get for the 14 day streak from the advent calendar? And what day of the month is Christmas (number)?",
  ])("returns COCOANDMALLO25 for the Advent Calendar + Christmas riddle: %s", (riddle) =>
    expect(instantRiddleAnswer(riddle)).toBe("COCOANDMALLO25"),
  );
  it("returns COCOANDMALLO for the 14-day Advent Calendar streak brainrot", () =>
    expect(instantRiddleAnswer("What is the name of the brainrot you get for the 14 day streak from the advent calendar?")).toBe("COCOANDMALLO"),
  );
  it("uses the accepted Cursed clue code without inferring a release date", () => expect(instantRiddleAnswer("What brainrot came out with cursed")).toBe("CERBERUS"));
  it("uses RED for Sammy's car color", () => expect(instantRiddleAnswer("What colour is my car")).toBe("RED"));
  it("preserves Bird Bros confirmed income decimal", () => expect(instantRiddleAnswer("Most recent brainrot I made and how much it Makes")).toBe("BIRDBROS77.5M"));
  it("uses RED for the cats' color preference", () => expect(instantRiddleAnswer("What colour that my cats like?")).toBe("RED"));
  it("uses JUPITER for Keyman's origin", () => expect(instantRiddleAnswer("Where does keyman come from")).toBe("JUPITER"));
  it("uses GRIFFINPHOENIX for Bird Bros original design", () => expect(instantRiddleAnswer("What was the original design for bird bros")).toBe("GRIFFINPHOENIX"));
  it("does not guess a later release from a dated confirmed riddle", () => expect(instantRiddleAnswer("Most recent brainrot I made today and how much it makes")).toBeNull());
  it.each(["What does SAB stand for", "WHAT DOES SAB STAND FOR?", "what does sab mean", "what is SAB short for"])("answers the SAB abbreviation instantly for %s", (riddle) => expect(instantRiddleAnswer(riddle)).toBe("STEALABRAINROT"));
  it("returns the confirmed limited quantity elephant", () => expect(instantRiddleAnswer("What was the limited quantity elephant?")).toBe("SPYDERELEPHANT"));
  it("returns the confirmed Dragon Cannelloni summer reskin", () => expect(instantRiddleAnswer("What was the summer reskin for dragon cannelloni")).toBe("DRAGONAQUANINI"));
  it("preserves the confirmed soccer-board income decimal", () => expect(instantRiddleAnswer("What was the rarest brainrot from soccer board and how much does it make?")).toBe("ESOKGOALA32.5M"));
  it("cat plus age plus best brainrot", () => expect(instantRiddleAnswer("what my cat name + my age + the best brainrot")).toBe("NOVA24STRAWBERRYELEPHANT"));
  it("username plus best brainrot plus favourite mutation", () => expect(instantRiddleAnswer("What my username best brainrot in the game and my favourite mutation")).toBe("SPYDERSAMMYSTRAWBERRYELEPHANTYINGYANG"));
  it("best mutation is HACKER", () => expect(instantRiddleAnswer("What is the best mutation?")).toBe("HACKER"));
  it("favourite mutation remains YINGYANG", () => expect(instantRiddleAnswer("What is my favourite mutation?")).toBe("YINGYANG"));
  it("favourite brainrot is MEOWL", () => expect(instantRiddleAnswer("What is Sammy's favorite brainrot?")).toBe("MEOWL"));
  it("best brainrot remains Strawberry Elephant", () => expect(instantRiddleAnswer("What is the best brainrot?")).toBe("STRAWBERRYELEPHANT"));
  it("best Secret Lucky Block brainrot", () => expect(instantRiddleAnswer("What is the best brainrot what you can get from a secret lucky block?")).toBe("CELESTIALPEGASUS"));
  it("red scared brainrot", () => expect(instantRiddleAnswer("What brainrot is red and looks scared?")).toBe("CHACHECHI"));
  it.each(["What brainrot was removed because of copyright", "What brainrot was removed beacuse of copyright"])("uses confirmed copyright-removal answer for %s", (riddle) => expect(instantRiddleAnswer(riddle)).toBe("TUNGTUNGTUNGSAHUR"));
  it.each(["What brainrot has a rose in his mouth?", "What brainrot has a rose in its mouth?"])("uses confirmed LOVELOVEBEAR for %s", (riddle) => expect(instantRiddleAnswer(riddle)).toBe("LOVELOVEBEAR"));
  it("nerfed Secret Lucky Block brainrot", () => expect(instantRiddleAnswer("What brainrot from a secret lucky block got nerfed last time?")).toBe("LASECRETCOMBINASION"));
  it("brainrot and event", () => expect(instantRiddleAnswer("What brainrot come out and what event came out?")).toBe("KEYMANJUPITER"));
  it("never matches a known answer when another unanswered part is added", () => expect(instantRiddleAnswer("What is the best mutation + newest brainrot?")).toBeNull());
  it("does not fuzzy-match a changed event question", () => expect(instantRiddleAnswer("What brainrot came out and what event came out today?")).toBeNull());
  it.each([
    "What is the best brainrot from the christmas fuse 2026",
    "what is the best thing from the christmas fuse",
    "What is the best brainrot in the Christmas Fuze?",
    "what is the best brainrot in the fuse",
  ])("uses the confirmed Christmas Fuse answer KRAMPUS for %s", (riddle) =>
    expect(instantRiddleAnswer(riddle)).toBe("KRAMPUS"),
  );
  it("keeps the unfused best brainrot answer unchanged", () =>
    expect(instantRiddleAnswer("What is the best brainrot?")).toBe("STRAWBERRYELEPHANT"));
});