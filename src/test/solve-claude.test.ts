import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { generateChatCompletion, generateMessage } from "@lovable.dev/ai-gateway";

import { claudeCode, solveRiddle } from "@/lib/solve.server";
import { TRACKER_ASK_URL } from "@/lib/tracker-reply";

vi.mock("@/lib/riddle-reviews.server", () => ({ loadRiddleReview: vi.fn(async () => null) }));
vi.mock("@/lib/riddle-cache.server", () => ({
  loadConfirmedRiddle: vi.fn(async () => null),
  factsVersion: vi.fn(async () => "a".repeat(64)),
}));
vi.mock("@/lib/tracker-sync.server", () => ({ loadTrackerDatabase: vi.fn(async () => "") }));
vi.mock("@/lib/aa-notes.server", () => ({ loadAaNotesText: vi.fn(async () => "") }));
vi.mock("@lovable.dev/ai-gateway", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@lovable.dev/ai-gateway")>();
  return { ...actual, generateMessage: vi.fn(), generateChatCompletion: vi.fn() };
});

const RIDDLE = "what is the spookiest trait in the game";

/**
 * Database-stage answers per checker; `never` leaves that checker hanging. In the web-search stage
 * every checker is undecided, so a result can only come from agreement inside the database stage.
 */
function stubCheckers(answers: { lite: string; flash: string | "never"; claude: string }) {
  vi.mocked(generateChatCompletion).mockImplementation((async (payload: {
    model: string;
    tools?: unknown;
  }) => {
    const text = payload.model.includes("flash-lite") ? answers.lite : answers.flash;
    if (text === "never") return new Promise(() => {});
    return { choices: [{ message: { content: payload.tools ? "UNKNOWN" : text } }] };
  }) as never);
  vi.mocked(generateMessage).mockImplementation((async (payload: { tools?: unknown }) => ({
    content: [
      { type: "thinking", thinking: "..." },
      { type: "text", text: payload.tools ? "UNKNOWN" : answers.claude },
    ],
  })) as never);
}

describe("Claude as the third checker", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (url === TRACKER_ASK_URL) return new Response("<html>");
        throw new Error(`unexpected fetch ${url}`);
      }),
    );
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it("sends an answer when Claude and one other checker agree", async () => {
    stubCheckers({ lite: "UNKNOWN", flash: "GIFTWRAP", claude: "GIFTWRAP" });
    const result = await solveRiddle(RIDDLE);
    expect(result).toMatchObject({ answer: "GIFTWRAP", source: "database" });
  });

  it("does not wait for a slow checker once two agree", async () => {
    stubCheckers({ lite: "GIFTWRAP", flash: "never", claude: "GIFTWRAP" });
    expect((await solveRiddle(RIDDLE)).answer).toBe("GIFTWRAP");
  });

  it("never sends an answer only Claude gave", async () => {
    stubCheckers({ lite: "UNKNOWN", flash: "UNKNOWN", claude: "GIFTWRAP" });
    expect(await solveRiddle(RIDDLE)).toMatchObject({ answer: null, status: 422 });
  });

  it("never sends an answer when all three disagree", async () => {
    stubCheckers({ lite: "BELL", flash: "GIFTWRAP", claude: "STAR" });
    expect((await solveRiddle(RIDDLE)).answer).toBeNull();
  });

  it("asks Claude to search the web only in the last stage", async () => {
    stubCheckers({ lite: "UNKNOWN", flash: "UNKNOWN", claude: "UNKNOWN" });
    await solveRiddle(RIDDLE);
    const tools = vi.mocked(generateMessage).mock.calls.map(([payload]) => "tools" in payload);
    expect(tools).toEqual([false, true]);
  });
});

describe("claudeCode", () => {
  it("reads a bare code", () => expect(claudeCode("GIFTWRAP")).toBe("GIFTWRAP"));
  it("reads the final line after a short explanation", () =>
    expect(claudeCode("Two parts.\n\nDRAGONFROSTININOVA")).toBe("DRAGONFROSTININOVA"));
  it("rejects a sentence instead of turning it into a code", () =>
    expect(claudeCode("La Vacca Saturno Saturnita makes $325K per second, according to the wiki.")).toBeNull());
  it("rejects an empty reply", () => expect(claudeCode("")).toBeNull());
});
