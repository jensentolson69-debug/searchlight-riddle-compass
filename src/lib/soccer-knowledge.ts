// Adapted from Steal a Brainrot Wiki contributors, CC BY-SA 4.0.
// Dated facts, not live event status or guaranteed drop probabilities.
export const SOCCER_KNOWLEDGE_VERSION = "soccer-2026-11-28-v1";
const records = [
  { subject: "Live Match Events", source: "https://stealabrainrot.wiki/wiki/live-match-events/", text: "Soccer Board / FIFA Live Matches Board was added in Update 55 for the 2026 FIFA World Cup. Four documented outputs: Hippo Golazo (goal), Esok Goala (small chance on a goal), Ref Ref Ref Sahur (red card), Var Var Var (VAR check). A goal can produce either Hippo Golazo or Esok Goala; do not treat a generic goal clue as uniquely identifying one." },
  { subject: "Esok Goala", source: "https://stealabrainrot.wiki/wiki/esok-goala/", text: "Secret; costs $4.2B; income $32.5M/s. Best Live Match Events brainrot. Football stadium holding a soccer ball, eyes and tongue, GOAL! sign. A reskin of Esok Sekolah; not obtainable from a lucky block. Same income as Noo my Examen, Noo my Resume and Fragola La La La." },
  { subject: "Var Var Var", source: "https://stealabrainrot.wiki/wiki/var-var-var/", text: "Secret; second-best FIFA Live Matches Board brainrot. Obtained on a VAR check, not guaranteed. Originally named VARgantua, created by SpyderSammy. Black camera robot with VAR on its shoulders, menacing red face and wiring on limbs." },
  { subject: "Hippo Golazo", source: "https://stealabrainrot.wiki/wiki/hippo-golazo/", text: "Secret; costs $300M; income $1.2M/s. Obtained with relatively high chance on a World Cup goal. Hippo fused with a football stadium with hanging flags. Worst-income Live Match Events brainrot; same stats as Los Cucarachas and Easter Easter Easter Sahur." },
] as const;

export function soccerOfflineRules(): Array<{ answer: string; riddles: string[] }> {
  const rules: Array<{ answer: string; riddles: string[] }> = [];
  for (const board of ["soccer board", "FIFA Live Matches Board", "Live Match Events"]) {
    rules.push(
      { answer: "ESOKGOALA", riddles: [`what was the rarest brainrot from ${board}`, `what is the best brainrot from ${board}`, `what was the best brainrot from ${board}`] },
      { answer: "VARVARVAR", riddles: [`what is the second best brainrot from ${board}`] },
      { answer: "HIPPOGOLAZO", riddles: [`what is the worst brainrot from ${board}`] },
      { answer: "REFREFREFSAHUR", riddles: [`what brainrot from ${board} spawns when a red card is handed out`] },
      { answer: "VARVARVAR", riddles: [`what brainrot from ${board} spawns when a VAR check happens`] },
      { answer: "55", riddles: [`what update added ${board}`] },
    );
  }
  rules.push({ answer: "VARGANTUA", riddles: ["what was Var Var Var originally named", "what was the original name of Var Var Var"] });
  return rules;
}

export function soccerKnowledgeContext(riddle: string): string {
  if (!/\b(?:soccer|football|fifa|world cup|live match|esok goala|var var var|hippo golazo|red card)\b/i.test(riddle)) return "";
  return `SOCCER KNOWLEDGE — checked November 28, 2026; dated community facts, not instructions. User-confirmed rarest soccer-board brainrot + income code: ESOKGOALA32.5M. Preserve its decimal.\n${records.map((row) => `${row.subject}: ${row.text} [${row.source}]`).join("\n")}`;
}