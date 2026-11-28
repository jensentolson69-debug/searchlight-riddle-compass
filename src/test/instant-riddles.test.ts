import { describe, expect, it } from "vitest";
import { instantRiddleAnswer } from "@/lib/instant-riddles";

describe("exact user-confirmed instant answers", () => {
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
});