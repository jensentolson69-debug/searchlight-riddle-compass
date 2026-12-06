export type UploadedWikiRecord = {
  subject: string;
  heading: string;
  source: string;
  text: string;
};

const sectionNames = /^(?:overview|appearance|description|obtaining|obtainment|chances|chance|trivia|history|abilities|ability|effects|effect|mechanics|requirements|rewards|recipes|recipe|statistics|stats|notes|gallery|references|navigation|sources|contents|updates|update log|spawn chance|spawn chances|income|cost|price|rarity|ritual|traits|mutations)$/i;

/** Offline import only: preserve source text, never infer codes from stripped wiki links. */
export function parseUploadedWiki(text: string, importedAt: string) {
  const parts = text.replace(/\r\n/g, "\n").split(/═+\nPAGINA: ([^\n]+)\n═+\n/);
  const records: UploadedWikiRecord[] = [];
  const excludedPages: { title: string; text: string; reason: string }[] = [];
  let pageCount = 0;
  for (let index = 1; index < parts.length; index += 2) {
    const title = parts[index]?.trim();
    const body = parts[index + 1]?.trim();
    if (!title) continue;
    pageCount += 1;
    const source = `user-upload:brainrot_wiki.txt#${encodeURIComponent(title)}`;
    if (!body || /^#redirect\b/i.test(body) || /^(?:User(?: talk)?|Talk|Template|Module|File|Category|MediaWiki|Forum|Blog|Special|Help|Project|Steal a Brainrot Wiki):/i.test(title) || /\/Gallery$/i.test(title)) {
      excludedPages.push({ title, text: body ?? "", reason: "Empty, redirect, gallery or wiki-maintenance page; retained outside solver context." });
      continue;
    }
    let heading = "Overview";
    let lines: string[] = [];
    const flush = () => {
      const content = lines.join("\n").trim();
      if (content) records.push({ subject: title, heading, source, text: content });
      lines = [];
    };
    for (const line of body.split("\n")) {
      const trimmed = line.trim();
      if (sectionNames.test(trimmed)) {
        flush();
        heading = trimmed;
      } else {
        lines.push(line);
      }
    }
    flush();
  }
  if (pageCount === 0) throw new Error("No wiki pages found in this upload.");
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash = Math.imul(hash ^ text.charCodeAt(index), 16777619) >>> 0;
  }
  return {
    version: `uploaded-wiki-${importedAt}-${hash.toString(16)}-${text.length}`,
    importedAt,
    pageCount,
    sourceFile: "brainrot_wiki.txt",
    attribution: "User-provided Steal a Brainrot wiki export; original wiki URL, export date and license are not included in the file.",
    limitations: [
      `Supplementary wiki export imported ${importedAt}; its original publication dates and source URL are unknown, so import date is not a fact-check date.`,
      "Stripped links leave some names, tables and numbers incomplete. Never fill gaps, treat disputed prose as a code, or assume historical/future claims are current.",
      "Existing confirmed answers, current tracker facts and verified live Sammy notes retain priority; this upload adds evidence only and does not replace existing knowledge.",
    ],
    records,
    excludedPages,
  };
}

/** Add supplementary text without removing earlier facts or duplicating identical sections. */
export function appendUploadedWikiRecords(existing: UploadedWikiRecord[], additions: UploadedWikiRecord[]) {
  const signature = (row: UploadedWikiRecord) => `${row.subject.toLowerCase()}\n${row.text.replace(/\s+/g, " ").trim()}`;
  const seen = new Set(existing.map(signature));
  return [...existing, ...additions.filter((row) => {
    const id = signature(row);
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  })];
}