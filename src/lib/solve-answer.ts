/** Uppercase game code; keep decimal points only between digits (e.g. 32.5M). */
export function cleanAnswer(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let answer = raw
    .trim()
    .replace(/```[a-z]*/gi, "")
    .replace(/```/g, "")
    .replace(/["'`*\s]/g, "")
    .toUpperCase()
    .replace(/(?<![0-9])\.|\.(?![0-9])/g, "")
    .replace(/[^A-Z0-9_.-]/g, "");
  if (answer.length < 1 || answer.length > 50) answer = "";
  return answer || null;
}
