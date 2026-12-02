CREATE TABLE public.unanswered_riddles (
  riddle_key TEXT PRIMARY KEY,
  riddle TEXT NOT NULL,
  ask_count INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.unanswered_riddles TO anon, authenticated;
GRANT ALL ON public.unanswered_riddles TO service_role;

ALTER TABLE public.unanswered_riddles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view unanswered_riddles"
  ON public.unanswered_riddles
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE INDEX unanswered_riddles_last_seen_idx
  ON public.unanswered_riddles (last_seen_at DESC);