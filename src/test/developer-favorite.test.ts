import { describe, expect, it } from "vitest";
import { offlineSammyAnswer } from "@/lib/offline-sammy";

describe("user-confirmed favorite developer", () => {
  it("returns MYGAME43 for Sammy's favorite developer, separately from his best friend", () => {
    expect(offlineSammyAnswer("what is my favourite developer")).toBe("MYGAME43");
    expect(offlineSammyAnswer("who is Sammy's favorite developer")).toBe("MYGAME43");
    expect(offlineSammyAnswer("my favorite dev + my best friend")).toBe("MYGAME43STEAK");
  });
});
