CREATE TABLE public.riddle_reviews (
 riddle_key text PRIMARY KEY,
 riddle text NOT NULL CHECK (char_length(riddle) BETWEEN 8 AND 1000),
 proposed_answer text NOT NULL CHECK (proposed_answer ~ '^[A-Z0-9]+(\.[0-9]+[A-Z0-9]*)*$' AND char_length(proposed_answer) <= 400),
 answer text,
 status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','correct','wrong','corrected')),
 ask_count integer NOT NULL DEFAULT 1,
 created_at timestamptz NOT NULL DEFAULT now(),
 last_seen_at timestamptz NOT NULL DEFAULT now(),
 reviewed_at timestamptz
);
GRANT SELECT ON public.riddle_reviews TO anon, authenticated;
GRANT ALL ON public.riddle_reviews TO service_role;
ALTER TABLE public.riddle_reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Full riddle reviews are readable" ON public.riddle_reviews FOR SELECT TO anon, authenticated USING (char_length(riddle) BETWEEN 8 AND 1000);
CREATE INDEX riddle_reviews_last_seen_idx ON public.riddle_reviews(last_seen_at DESC);
CREATE OR REPLACE FUNCTION public.record_riddle_review(p_key text, p_riddle text, p_answer text) RETURNS void LANGUAGE sql SET search_path = public AS $$
 INSERT INTO public.riddle_reviews(riddle_key,riddle,proposed_answer) VALUES(p_key,p_riddle,p_answer)
 ON CONFLICT(riddle_key) DO UPDATE SET
 riddle=excluded.riddle, ask_count=riddle_reviews.ask_count+1, last_seen_at=now(),
 status=CASE WHEN riddle_reviews.status IN ('correct','corrected') OR riddle_reviews.proposed_answer=excluded.proposed_answer THEN riddle_reviews.status ELSE 'pending' END,
 proposed_answer=CASE WHEN riddle_reviews.status IN ('correct','corrected') THEN riddle_reviews.proposed_answer ELSE excluded.proposed_answer END;
$$;
REVOKE ALL ON FUNCTION public.record_riddle_review(text,text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_riddle_review(text,text,text) TO service_role;
CREATE OR REPLACE FUNCTION public.review_riddle_answer(p_key text, p_expected text, p_action text, p_answer text DEFAULT NULL) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE row public.riddle_reviews%ROWTYPE; code text;
BEGIN
 IF (select auth.uid()) IS NULL THEN RAISE EXCEPTION 'Sign in to review answers'; END IF;
 SELECT * INTO row FROM public.riddle_reviews WHERE riddle_key=p_key FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Riddle not found'; END IF;
 IF row.proposed_answer <> p_expected THEN RAISE EXCEPTION 'Answer changed; refresh and review again'; END IF;
 IF p_action NOT IN ('correct','wrong','corrected') THEN RAISE EXCEPTION 'Invalid review action'; END IF;
 IF p_action='wrong' THEN
   UPDATE public.riddle_reviews SET status='wrong',answer=NULL,reviewed_at=now() WHERE riddle_key=p_key;
   DELETE FROM public.solved_riddles WHERE riddle_key=p_key;
   RETURN jsonb_build_object('status','wrong');
 END IF;
 code=CASE WHEN p_action='correct' THEN row.proposed_answer ELSE p_answer END;
 IF code IS NULL OR code='UNKNOWN' OR char_length(code)>400 OR code !~ '^[A-Z0-9]+(\.[0-9]+[A-Z0-9]*)*$' THEN RAISE EXCEPTION 'Enter a valid answer code'; END IF;
 INSERT INTO public.solved_riddles(riddle_key,riddle,answer,facts_version,verified_at,expires_at)
 VALUES(p_key,row.riddle,code,'manual',now(),now()+interval '10 years')
 ON CONFLICT(riddle_key) DO UPDATE SET riddle=excluded.riddle,answer=excluded.answer,facts_version='manual',verified_at=excluded.verified_at,expires_at=excluded.expires_at;
 UPDATE public.riddle_reviews SET status=p_action,answer=code,reviewed_at=now() WHERE riddle_key=p_key;
 DELETE FROM public.unanswered_riddles WHERE riddle_key=p_key;
 RETURN jsonb_build_object('status',p_action,'answer',code);
END; $$;
REVOKE ALL ON FUNCTION public.review_riddle_answer(text,text,text,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.review_riddle_answer(text,text,text,text) TO authenticated;
