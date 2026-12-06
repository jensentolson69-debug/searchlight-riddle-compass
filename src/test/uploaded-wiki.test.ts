import { describe, expect, it } from "vitest";
import { appendUploadedWikiRecords, parseUploadedWiki } from "@/lib/uploaded-wiki";

const page = (title: string, body: string) => `════════\nPAGINA: ${title}\n════════\n${body}\n`;

describe("additive uploaded wiki import", () => {
  it("retains complete relevant text without guessing missing linked names", () => {
    const imported = parseUploadedWiki(page("Example", "Overview\nIt was created by , .\n\nTrivia\nIt earns 32.5M."), "2026-12-06");
    expect(imported.pageCount).toBe(1);
    expect(imported.records.map((row) => row.text)).toEqual(["It was created by , .", "It earns 32.5M."]);
    expect(imported.records[1]?.heading).toBe("Trivia");
    expect(imported.records[0]?.source).toBe("user-upload:brainrot_wiki.txt#Example");
  });
  it("retains redirects and maintenance pages without putting them in solver evidence", () => {
    const imported = parseUploadedWiki(page("Alias", "#REDIRECT Example") + page("User:Editor", "My favourite is fake") + page("Example/Gallery", "Gallery text") + page("Example", "Real game text"), "2026-12-06");
    expect(imported.pageCount).toBe(4);
    expect(imported.excludedPages).toHaveLength(3);
    expect(imported.records.map((row) => row.subject)).toEqual(["Example"]);
  });
  it("keeps all existing knowledge and adds conflicting source prose without replacing it", () => {
    const old = { subject: "Sammy", heading: "Favourite", source: "confirmed", text: "MEOWL" };
    const addition = { ...old, source: "upload", text: "Something different" };
    expect(appendUploadedWikiRecords([old], [addition, { ...old, source: "upload" }])).toEqual([old, addition]);
  });
  it("changes source version when uploaded knowledge changes", () => {
    expect(parseUploadedWiki(page("Example", "First"), "2026-12-06").version).not.toBe(parseUploadedWiki(page("Example", "Second"), "2026-12-06").version);
  });
  it("rejects invalid uploads instead of silently losing all existing context", () => {
    expect(() => parseUploadedWiki("Not a wiki dump", "2026-12-06")).toThrow("No wiki pages found");
  });
});