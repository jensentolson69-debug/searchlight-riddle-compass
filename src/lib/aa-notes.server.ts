// Server-only helpers for storing and reading live Admin Abuse notes from Sammy.
export type AaNote = {
  id: string;
  content: string;
  source: string;
  created_at: string;
};

const MAX_NOTES_IN_PROMPT = 50;
// Short per-isolate cache so back-to-back solves don't wait on the same notes query.
const NOTES_TTL_MS = 2000;
let notesCache: { at: number; text: string } | null = null;

function invalidateNotesCache(): void {
  notesCache = null;
}

async function getAdmin() {
  if (!process.env["SUPABASE_URL"] && !process.env["VITE_SUPABASE_URL"]) return null;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

export async function listAaNotes(limit = MAX_NOTES_IN_PROMPT): Promise<AaNote[]> {
  const admin = await getAdmin();
  if (!admin) return [];
  const { data, error } = await admin
    .from("aa_notes")
    .select("id, content, source, created_at")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) {
    console.error("aa_notes list error", error.message);
    return [];
  }
  return (data ?? []) as AaNote[];
}

export async function addAaNote(content: string, source = "script"): Promise<AaNote | null> {
  const admin = await getAdmin();
  if (!admin) return null;
  const trimmed = content.trim();
  if (!trimmed || trimmed.length > 1000) return null;
  const cleanSource = source === "manual" ? "manual" : "script";
  const recent = await listAaNotes(MAX_NOTES_IN_PROMPT);
  const existing = recent.find((n) => n.content.trim().toLowerCase() === trimmed.toLowerCase());
  if (existing) return existing;
  const { data, error } = await admin
    .from("aa_notes")
    .insert({ content: trimmed, source: cleanSource })
    .select("id, content, source, created_at")
    .single();
  if (error) {
    console.error("aa_notes insert error", error.message);
    return null;
  }
  invalidateNotesCache();
  return data as AaNote;
}

export async function deleteAaNote(id: string): Promise<boolean> {
  const admin = await getAdmin();
  if (!admin) return false;
  const { error } = await admin.from("aa_notes").delete().eq("id", id);
  invalidateNotesCache();
  return !error;
}

export async function clearAaNotes(): Promise<boolean> {
  const admin = await getAdmin();
  if (!admin) return false;
  const { error } = await admin.from("aa_notes").delete().neq("id", "00000000-0000-0000-0000-000000000000");
  invalidateNotesCache();
  return !error;
}

/** Formats one note with its UTC time so the newest statement wins for "what did I just say" riddles. */
export function formatAaNote(note: Pick<AaNote, "content" | "created_at">): string {
  const at = new Date(note.created_at);
  const stamp = Number.isNaN(at.getTime()) ? "" : `[${at.toISOString().slice(0, 16).replace("T", " ")} UTC] `;
  return `- ${stamp}${note.content}`;
}

/** Formats recent Admin Abuse notes (newest first) for the riddle solver prompt. Returns "" when none exist. */
export async function loadAaNotesText(): Promise<string> {
  const now = Date.now();
  if (notesCache && now - notesCache.at < NOTES_TTL_MS) return notesCache.text;
  try {
    const notes = await listAaNotes(MAX_NOTES_IN_PROMPT);
    const text = notes.map(formatAaNote).join("\n");
    notesCache = { at: now, text };
    return text;
  } catch {
    return "";
  }
}
