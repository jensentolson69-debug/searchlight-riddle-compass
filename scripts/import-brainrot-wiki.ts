import { readFileSync, writeFileSync } from "node:fs";
import { parseUploadedWiki } from "../src/lib/uploaded-wiki";

const path = process.argv[2];
const importedAt = process.argv[3];
if (!path || !importedAt) throw new Error("Usage: bun scripts/import-brainrot-wiki.ts <wiki.txt> <YYYY-MM-DD>");
const snapshot = parseUploadedWiki(readFileSync(path, "utf8"), importedAt);
writeFileSync("src/lib/research-uploaded.data.json", `${JSON.stringify(snapshot, null, 2)}\n`);
console.log(`Imported ${snapshot.pageCount} pages: ${snapshot.records.length} research sections, ${snapshot.excludedPages.length} excluded pages retained separately.`);