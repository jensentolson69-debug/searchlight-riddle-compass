import { useEffect, useState, type FormEvent } from "react";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Check, X, Save, LoaderCircle } from "lucide-react";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { riddleReviewsQuery } from "@/lib/riddle-reviews.queries";
import { reviewRiddle } from "@/lib/riddle-reviews.functions";
import type { RiddleReview } from "@/lib/riddle-reviews";

export function RiddleReviewList() {
  const { data, isFetching, refetch } = useSuspenseQuery(riddleReviewsQuery);
  const queryClient = useQueryClient();
  const saveReview = useServerFn(reviewRiddle);
  const [signedIn, setSignedIn] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState<Record<string, boolean>>({});
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null);

  useEffect(() => {
    let active = true;
    void supabase.auth.getSession().then(({ data: sessionData }) => {
      if (active) setSignedIn(Boolean(sessionData.session));
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) setSignedIn(Boolean(session));
    });
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, []);

  async function signIn(provider: "google" | "lovable") {
    setMessage(null);
    try {
      const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin });
      if (result.error) setMessage({ text: "Could not sign in. Please try again.", error: true });
    } catch { setMessage({ text: "Could not sign in. Please try again.", error: true }); }
  }

  async function review(item: RiddleReview, action: "correct" | "wrong" | "corrected") {
    if (busy || !signedIn) return;
    setBusy(item.riddle_key);
    setMessage(null);
    try {
      const result = await saveReview({ data: {
        key: item.riddle_key, expected: item.proposed_answer, action,
        ...(action === "corrected" ? { answer: drafts[item.riddle_key] ?? "" } : {}),
      } });
      if (!result.ok) { setMessage({ text: result.error ?? "Could not save review", error: true }); return; }
      setEditing((prev) => ({ ...prev, [item.riddle_key]: action === "wrong" }));
      setMessage({ text: action === "wrong" ? "Answer marked wrong." : "Saved to database and removed from review." });
      if (action === "correct" || action === "corrected") {
        queryClient.setQueryData<{ riddles: RiddleReview[]; error: string | null }>(
          riddleReviewsQuery.queryKey,
          (prev) => prev ? { ...prev, riddles: prev.riddles.filter((r) => r.riddle_key !== item.riddle_key) } : prev,
        );
      }
      await queryClient.invalidateQueries({ queryKey: riddleReviewsQuery.queryKey });
    } catch { setMessage({ text: "Could not save review. Please try again.", error: true }); }
    finally { setBusy(null); }
  }

  function correct(e: FormEvent, item: RiddleReview) {
    e.preventDefault();
    void review(item, "corrected");
  }

  return (
    <section aria-label="Riddle review" className="mt-12 border-t border-border pt-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xs uppercase tracking-widest text-primary">Riddle Review</h2>
        <span className="flex items-center gap-2 text-xs text-muted-foreground">
          {isFetching && <LoaderCircle className="size-3 animate-spin motion-reduce:animate-none" aria-label="Refreshing" />}
          {data.riddles.length}
        </span>
      </div>
      {!signedIn && (
        <div className="mt-4 space-y-2">
          <p className="text-xs text-muted-foreground">Sign in to approve or correct answers.</p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button variant="outline" onClick={() => signIn("lovable")}><LovableMark />Continue with Lovable</Button>
            <Button variant="outline" className="google-sign-in" onClick={() => signIn("google")}>
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[18px]">
                <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
                <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
              </svg>Continue with Google
            </Button>
          </div>
        </div>
      )}
      {(data.error || message) && <p role="status" className={`mt-3 text-xs ${data.error || message?.error ? "text-destructive" : "text-primary"}`}>{message?.text ?? data.error}</p>}
      {data.error && <Button variant="outline" size="sm" onClick={() => refetch()}>Retry</Button>}
      {data.riddles.length === 0 && !data.error && <p className="mt-4 text-xs text-muted-foreground">No answered riddles yet.</p>}
      <ul className="mt-4 space-y-3">
        {data.riddles.map((item) => {
          const saving = busy === item.riddle_key;
          const showEditor = editing[item.riddle_key] || item.status === "wrong";
          return (
            <li key={item.riddle_key} className="rounded-md border border-border bg-card p-4">
              <p className="break-words text-sm text-card-foreground">{item.riddle}</p>
              <p className={`mt-3 break-all text-base font-bold ${item.status === "wrong" ? "text-destructive line-through" : "text-primary"}`}>{item.proposed_answer}</p>
              {item.status === "corrected" && <p className="mt-1 break-all text-sm text-primary"><Check className="mr-1 inline size-4" />{item.answer}</p>}
              <div className="mt-3 flex items-center justify-between gap-3">
                <span className="text-xs text-muted-foreground">{item.status === "pending" ? "Awaiting review" : item.status === "correct" ? "Approved" : item.status === "corrected" ? "Corrected" : "Wrong answer"} · {item.ask_count} asked</span>
                <div className="flex shrink-0 gap-2">
                  <Button type="button" size="icon" variant={item.status === "correct" ? "default" : "outline"} disabled={Boolean(busy) || !signedIn} aria-label={`Mark answer correct: ${item.riddle}`} title="Correct answer" onClick={() => review(item, "correct")}><Check /></Button>
                  <Button type="button" size="icon" variant={item.status === "wrong" ? "destructive" : "outline"} disabled={Boolean(busy) || !signedIn} aria-label={`Mark answer wrong: ${item.riddle}`} title="Wrong answer" onClick={() => { setEditing((prev) => ({ ...prev, [item.riddle_key]: true })); void review(item, "wrong"); }}><X /></Button>
                </div>
              </div>
              {showEditor && <form onSubmit={(e) => correct(e, item)} className="mt-3 flex gap-2">
                <input aria-label={`Correct answer: ${item.riddle}`} placeholder="Correct answer…" maxLength={400} value={drafts[item.riddle_key] ?? ""} onChange={(e) => setDrafts((prev) => ({ ...prev, [item.riddle_key]: e.target.value }))} className="min-w-0 flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary" />
                <Button type="submit" size="icon" disabled={!signedIn || Boolean(busy) || !drafts[item.riddle_key]?.trim()} aria-label={`Save correction: ${item.riddle}`} title="Save correction">{saving ? <LoaderCircle className="animate-spin motion-reduce:animate-none" /> : <Save />}</Button>
              </form>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}