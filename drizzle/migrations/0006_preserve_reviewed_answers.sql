CREATE OR REPLACE FUNCTION public.guard_reviewed_riddle_cache() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
DECLARE review public.riddle_reviews%ROWTYPE;
BEGIN
 SELECT * INTO review FROM public.riddle_reviews WHERE riddle_key=NEW.riddle_key FOR UPDATE;
 IF NEW.facts_version <> 'manual' THEN
   IF review.status IN ('correct','corrected') OR (review.status='wrong' AND review.proposed_answer=NEW.answer) THEN RETURN NULL; END IF;
   IF EXISTS (SELECT 1 FROM public.solved_riddles WHERE riddle_key=NEW.riddle_key AND facts_version='manual') THEN RETURN NULL; END IF;
 END IF;
 RETURN NEW;
END; $$;
CREATE TRIGGER protect_reviewed_riddle_answers BEFORE INSERT OR UPDATE ON public.solved_riddles FOR EACH ROW EXECUTE FUNCTION public.guard_reviewed_riddle_cache();
