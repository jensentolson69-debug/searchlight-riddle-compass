import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { solveRiddle } from "@/lib/solve.server";
import {
  TRACKER_ASK_URL,
  isUnknown,
  parseTrackerReply,
  quickTrackerCode,
} from "@/lib/tracker-reply";
import { loadConfirmedRiddle } from "@/lib/riddle-cache.server";
import { loadRiddleReview } from "@/lib/riddle-reviews.server";

vi.mock("@/lib/riddle-reviews.server", () => ({ loadRiddleReview: vi.fn(async () => null) }));

vi.mock("@/lib/riddle-cache.server", () => ({
  loadConfirmedRiddle: vi.fn(async () => null),
  factsVersion: vi.fn(async () => "a".repeat(64)),
}));
vi.mock("@/lib/tracker-sync.server", async () => {
  const { TRACKER_DATABASE } = await import("@/lib/tracker-database.server");
  return { loadTrackerDatabase: vi.fn(async () => TRACKER_DATABASE) };
});
vi.mock("@/lib/aa-notes.server", () => ({ loadAaNotesText: vi.fn(async () => "") }));
vi.mock("@lovable.dev/ai-gateway", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@lovable.dev/ai-gateway")>();
  return {
    ...actual,
    // The Claude checker stays undecided here; src/test/solve-claude.test.ts covers its vote.
    generateMessage: vi.fn(async () => ({ content: [{ type: "text", text: "UNKNOWN" }] })),
    generateChatCompletion: vi.fn(async (payload) => {
      const response = await fetch("https://test.invalid/ai", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      return response.json();
    }),
  };
});

function trackerResponse(text: string): string {
  return JSON.stringify({
    t: 10,
    i: 0,
    p: {
      k: ["result", "error", "context"],
      v: [
        {
          t: 10,
          i: 1,
          p: {
            k: ["text", "error"],
            v: [
              { t: 1, s: text },
              { t: 2, s: 0 },
            ],
          },
          o: 0,
        },
        { t: 2, s: 1 },
        { t: 11, i: 2, p: { k: [], v: [] }, o: 0 },
      ],
    },
    o: 0,
  });
}

const aiReply = (content: string) =>
  new Response(JSON.stringify({ choices: [{ message: { content } }] }));

describe("parseTrackerReply", () => {
  it("reads the tracker AI's text", () => {
    expect(parseTrackerReply(trackerResponse("Nova, 24 years old, and Strawberry Elephant."))).toBe(
      "Nova, 24 years old, and Strawberry Elephant.",
    );
  });

  it("treats the tracker's refusal as no answer", () => {
    expect(parseTrackerReply(trackerResponse("Can't help you with that."))).toBeNull();
  });

  it("treats a broken response as no answer", () => {
    expect(parseTrackerReply("<html>")).toBeNull();
  });
});

describe("isUnknown", () => {
  it("flags UNKNOWN", () => expect(isUnknown("UNKNOWN")).toBe(true));
  it("accepts a real code", () => expect(isUnknown("NOVA24STRAWBERRYELEPHANT")).toBe(false));
});

describe("quickTrackerCode", () => {
  it("reads a short reply without an AI call", () =>
    expect(quickTrackerCode("newest mutation?", "Hacker (15×, reported)")).toBe("HACKER"));
  it("leaves multi-part riddles to the AI", () =>
    expect(quickTrackerCode("my cat + my age", "Nova")).toBeNull());
  it("never turns 'I don't know' into a code", () =>
    expect(quickTrackerCode("newest mutation?", "I don't know.")).toBeNull());
});

describe("solveRiddle lookup order", () => {
  type Kind = "tracker" | "database" | "extract" | "google";
  let calls: Kind[];

  beforeEach(() => {
    vi.stubEnv("LOVABLE_API_KEY", "test-key");
    calls = [];
    vi.mocked(loadConfirmedRiddle).mockResolvedValue(null);
    vi.mocked(loadRiddleReview).mockResolvedValue(null);
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  type Answer = string | [string, string]; // [first model, second checker]
  function stubFetch(answers: {
    tracker: string;
    database: Answer;
    extract?: Answer;
    google?: Answer;
  }) {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string, init?: RequestInit) => {
        if (url === TRACKER_ASK_URL) {
          calls.push("tracker");
          return new Response(trackerResponse(answers.tracker));
        }
        const body = typeof init?.body === "string" ? init.body : "";
        const kind: Kind = body.includes("google_search")
          ? "google"
          : body.includes("TRACKER WEBSITE DATABASE")
            ? "database"
            : "extract";
        calls.push(kind);
        const a = answers[kind] ?? "UNKNOWN";
        const isChecker = body.includes("gemini-3-flash-preview");
        return aiReply(typeof a === "string" ? a : a[isChecker ? 1 : 0]);
      }),
    );
  }

  it.each([
    ["Most recent brainrot I made and how much it Makes", "BIRDBROS77.5M"],
    ["What brainrot came out with cursed", "CERBERUS"],
    ["What colour is my car", "RED"],
    ["What colour that my cats like?", "RED"],
    ["Where does keyman come from", "JUPITER"],
    ["What was the original design for bird bros", "GRIFFINPHOENIX"],
  ])("returns the new confirmed riddle without AI waiting: %s", async (riddle, answer) => {
    stubFetch({ tracker: "WRONG", database: "WRONG" });
    expect((await solveRiddle(riddle)).answer).toBe(answer);
    expect(calls).toHaveLength(0);
  });

  it("returns the confirmed multipart answer without waiting for website or AI calls", async () => {
    stubFetch({
      tracker: "Nova, 24 years old, and Strawberry Elephant.",
      database: "NOVA24STRAWBERRYELEPHANT",
    });
    const r = await solveRiddle("what my cat name + my age + the best brainrot");
    expect(r.answer).toBe("NOVA24STRAWBERRYELEPHANT");
    expect(r.source).toBe("database");
    expect(calls).toHaveLength(0);
  });

  it("uses the user-corrected favorite color without accepting stale BLUE evidence", async () => {
    stubFetch({ tracker: "Blue.", database: "BLUE" });
    const r = await solveRiddle("what is my favorite color");
    expect(r.answer).toBe("RED");
    expect(calls).toHaveLength(0);
  });

  it("supplies the expanded game context to both database checks", async () => {
    stubFetch({ tracker: "UNKNOWN", database: "HACKERSLAP" });
    const result = await solveRiddle("what gear came with Hacker");
    expect(result.answer).toBe("HACKERSLAP");
    const requests = vi
      .mocked(fetch)
      .mock.calls.filter(
        ([, init]) =>
          typeof init?.body === "string" && init.body.includes("TRACKER WEBSITE DATABASE"),
      );
    expect(requests).toHaveLength(2);
    for (const [, init] of requests) {
      expect(init?.body).toContain("Hacker — gear: Hacker Slap");
    }
    expect(calls).not.toContain("google");
  });

  it("supplies new machine research to both checks for unfamiliar wording", async () => {
    stubFetch({ tracker: "UNKNOWN", database: "BUBBLEGUM" });
    const result = await solveRiddle(
      "what trait did that Bubblegum Machine grant to candy brainrots",
    );
    expect(result.answer).toBe("BUBBLEGUM");
    const requests = vi
      .mocked(fetch)
      .mock.calls.filter(
        ([, init]) =>
          typeof init?.body === "string" && init.body.includes("TRACKER WEBSITE DATABASE"),
      );
    expect(requests).toHaveLength(2);
    for (const [, init] of requests) expect(init?.body).toContain("10 Candy Brainrots");
    expect(calls).not.toContain("google");
  });

  it("sends the website AI's answer when the database doesn't know", async () => {
    stubFetch({ tracker: "Hacker (15×, reported)", database: "UNKNOWN" });
    const r = await solveRiddle("what is the spookiest mutation");
    expect(r.answer).toBe("HACKER");
    expect(r.source).toBe("tracker");
    expect(calls).not.toContain("google");
  });

  it("falls back to Google Search only when the website and its database can't answer", async () => {
    stubFetch({ tracker: "Can't help you with that.", database: "UNKNOWN", google: "SPAIN" });
    const r = await solveRiddle("who won the world cup");
    expect(r.answer).toBe("SPAIN");
    expect(r.source).toBe("google");
    expect(calls.at(-1)).toBe("google");
  });

  it("does not wait 15 seconds for stalled tracker replies before Google", async () => {
    vi.useFakeTimers();
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string, init?: RequestInit) => {
        if (url === TRACKER_ASK_URL) {
          calls.push("tracker");
          return new Promise<Response>(() => {});
        }
        const body = typeof init?.body === "string" ? init.body : "";
        if (body.includes("google_search")) {
          calls.push("google");
          return aiReply("PIANO");
        }
        calls.push("database");
        return aiReply("UNKNOWN");
      }),
    );
    const pending = solveRiddle("what has keys but cannot open locks");
    await vi.advanceTimersByTimeAsync(2499);
    expect(calls).not.toContain("google");
    await vi.advanceTimersByTimeAsync(1);
    expect((await pending).answer).toBe("PIANO");
    expect(calls.filter((c) => c === "google")).toHaveLength(2);
  });

  it("starts both prose checks while database checks are still pending", async () => {
    vi.useFakeTimers();
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string, init?: RequestInit) => {
        if (url === TRACKER_ASK_URL)
          return new Response(trackerResponse("The answer combines a cat and an owl."));
        const body = typeof init?.body === "string" ? init.body : "";
        if (body.includes("TRACKER WEBSITE DATABASE"))
          return new Promise<Response>((resolve) =>
            setTimeout(() => resolve(aiReply("UNKNOWN")), 1000),
          );
        calls.push("extract");
        return aiReply("MEOWL");
      }),
    );
    const pending = solveRiddle("identify this mysterious animal hybrid");
    await vi.advanceTimersByTimeAsync(0);
    expect(calls.filter((c) => c === "extract")).toHaveLength(2);
    await vi.advanceTimersByTimeAsync(1000);
    expect((await pending).answer).toBe("MEOWL");
  });

  it("returns the exact confirmed username combination without AI calls", async () => {
    stubFetch({
      tracker: "SpyderSammy, Strawberry Elephant, Yin Yang.",
      database: "SPYDERSAMMYSTRAWBERRYELEPHANTYINGYANG",
    });
    const r = await solveRiddle(
      "What my username best brainrot in the game and my favourite mutation",
    );
    expect(r.answer).toBe("SPYDERSAMMYSTRAWBERRYELEPHANTYINGYANG");
    expect(r.source).toBe("database");
    expect(calls).toHaveLength(0);
  });

  it("uses a website correction before any dictionary or AI answer", async () => {
    vi.mocked(loadRiddleReview).mockResolvedValue({
      riddle_key: "what colour is my car", riddle: "What colour is my car", proposed_answer: "RED",
      answer: "ESOKGOALA32.5M", status: "corrected", ask_count: 1, last_seen_at: new Date().toISOString(),
    });
    stubFetch({ tracker: "RED", database: "RED" });
    expect((await solveRiddle("What colour is my car")).answer).toBe("ESOKGOALA32.5M");
    expect(calls).toHaveLength(0);
  });

  it("never sends an answer the website marked wrong", async () => {
    vi.mocked(loadRiddleReview).mockResolvedValue({
      riddle_key: "what colour is my car", riddle: "What colour is my car", proposed_answer: "RED",
      answer: null, status: "wrong", ask_count: 1, last_seen_at: new Date().toISOString(),
    });
    stubFetch({ tracker: "RED", database: "RED" });
    const result = await solveRiddle("What colour is my car");
    expect(result.answer).toBeNull();
    expect(result.status).toBe(422);
  });

  it("does not trust the database when its two checks disagree, and uses the website AI instead", async () => {
    stubFetch({ tracker: "Hacker (15×, reported)", database: ["HACKER", "CYBER"] });
    const r = await solveRiddle("what is the spookiest mutation");
    expect(r.answer).toBe("HACKER");
    expect(r.source).toBe("tracker");
  });

  it("when the two readings of the website AI disagree, takes the one the database also gave", async () => {
    stubFetch({
      tracker: "Nova and 24.",
      database: ["NOVA24", "UNKNOWN"],
      extract: ["NOVA24", "NOVATWENTYFOUR"],
    });
    const r = await solveRiddle("my cat + my age");
    expect(r.answer).toBe("NOVA24");
  });

  it("checks Google twice too", async () => {
    stubFetch({ tracker: "Can't help you with that.", database: "UNKNOWN", google: "SPAIN" });
    await solveRiddle("who won the world cup");
    expect(calls.filter((c) => c === "google")).toHaveLength(2);
  });

  it("returns a confirmed NOVA answer while website replies are still pending", async () => {
    vi.mocked(loadConfirmedRiddle).mockResolvedValue({
      answer: "NOVA",
      facts_version: "a".repeat(64),
      expires_at: new Date(Date.now() + 60000).toISOString(),
    });
    vi.stubGlobal(
      "fetch",
      vi.fn(() => new Promise<Response>(() => {})),
    );
    const result = await solveRiddle("What is Sammy's beloved pet called?");
    expect(result.answer).toBe("NOVA");
    expect(result.source).toBe("cache");
  });

  it("does not use an old cached YINGYANG answer after facts change", async () => {
    vi.mocked(loadConfirmedRiddle).mockResolvedValue({
      answer: "YINGYANG",
      facts_version: "b".repeat(64),
      expires_at: new Date(Date.now() + 60000).toISOString(),
    });
    stubFetch({ tracker: "Yingyang", database: "HACKER" });
    expect((await solveRiddle("What is the best mutation?")).answer).toBe("HACKER");
  });

  it("never sends an unconfirmed Google guess when both checks disagree", async () => {
    stubFetch({
      tracker: "Can't help you with that.",
      database: "UNKNOWN",
      google: ["SPAIN", "FRANCE"],
    });
    const result = await solveRiddle("Who won the world cup?");
    expect(result.answer).toBeNull();
    expect(result.status).toBe(422);
  });

  it("returns confirmed KEYMANJUPITER without any network requests", async () => {
    const fetch = vi.fn(() => {
      throw new Error("Instant answer must not need internet");
    });
    vi.stubGlobal("fetch", fetch);
    const result = await solveRiddle("What brainrot come out and what event came out");
    expect(result.answer).toBe("KEYMANJUPITER");
    expect(result.source).toBe("database");
    expect(fetch).not.toHaveBeenCalled();
  });
});
