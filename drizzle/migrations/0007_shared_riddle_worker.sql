CREATE TABLE public.worker_riddle_jobs (
 riddle_key text PRIMARY KEY, expires_at timestamptz NOT NULL, ticket uuid, answer text, alt text
);
CREATE INDEX worker_riddle_jobs_expiry_idx ON public.worker_riddle_jobs(expires_at);
GRANT ALL ON public.worker_riddle_jobs TO service_role;
REVOKE ALL ON public.worker_riddle_jobs FROM anon, authenticated;
ALTER TABLE public.worker_riddle_jobs ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.worker_riddle_counts (bucket text PRIMARY KEY, n integer NOT NULL DEFAULT 0);
GRANT ALL ON public.worker_riddle_counts TO service_role;
REVOKE ALL ON public.worker_riddle_counts FROM anon, authenticated;
ALTER TABLE public.worker_riddle_counts ENABLE ROW LEVEL SECURITY;
CREATE FUNCTION public.worker_riddle_request(p_key text, p_action text, p_ready boolean DEFAULT false, p_ticket text DEFAULT NULL, p_answer text DEFAULT NULL, p_alt text DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE
 v_now timestamptz; v_row public.worker_riddle_jobs%ROWTYPE;
 v_min text; v_day text; v_ticket uuid; v_alt text;
BEGIN
 PERFORM pg_advisory_xact_lock(91834602);
 v_now := clock_timestamp();
 IF p_key IS NULL OR length(p_key) < 1 OR length(p_key) > 1200 THEN
  RETURN jsonb_build_object('status',400,'body','{}'::jsonb);
 END IF;
 DELETE FROM public.worker_riddle_jobs WHERE expires_at <= v_now;
 SELECT * INTO v_row FROM public.worker_riddle_jobs WHERE riddle_key = p_key;
 IF p_action = 'publish' THEN
  IF v_row.ticket IS NULL OR v_row.ticket::text IS DISTINCT FROM p_ticket THEN
   RETURN jsonb_build_object('status',409,'body','{}'::jsonb);
  END IF;
  IF p_answer IS NULL OR length(p_answer) > 70 OR p_answer !~ '^[A-Z0-9]+([.][0-9]+[A-Z0-9]*)*$' OR p_answer ~ '[^0-9][.]' THEN
   RETURN jsonb_build_object('status',400,'body','{}'::jsonb);
  END IF;
  v_alt := CASE WHEN length(p_alt) BETWEEN 1 AND 70 AND p_alt ~ '^[A-Z0-9]+([.][0-9]+[A-Z0-9]*)*$' AND p_alt !~ '[^0-9][.]' THEN p_alt ELSE NULL END;
  UPDATE public.worker_riddle_jobs SET ticket = NULL, answer = p_answer, alt = v_alt, expires_at = v_now + interval '60 seconds' WHERE riddle_key = p_key;
  RETURN jsonb_build_object('status',200,'body',jsonb_build_object('answer',p_answer,'alt',v_alt));
 END IF;
 IF p_action IS DISTINCT FROM 'ask' THEN RETURN jsonb_build_object('status',400,'body','{}'::jsonb); END IF;
 IF v_row.answer IS NOT NULL THEN RETURN jsonb_build_object('status',200,'body',jsonb_build_object('answer',v_row.answer,'alt',v_row.alt)); END IF;
 IF v_row.riddle_key IS NOT NULL THEN
  IF v_row.expires_at - interval '28 seconds' > v_now THEN
   RETURN jsonb_build_object('status',200,'body',jsonb_build_object('wait',true));
  END IF;
  RETURN jsonb_build_object('status',410,'body',jsonb_build_object('error','Already requested, no answer received'));
 END IF;
 IF p_ready IS DISTINCT FROM true THEN RETURN jsonb_build_object('status',200,'body',jsonb_build_object('wait',true)); END IF;
 v_min := 'm' || floor(extract(epoch FROM v_now)/60)::text;
 v_day := 'd' || floor(extract(epoch FROM v_now)/86400)::text;
 DELETE FROM public.worker_riddle_counts WHERE bucket NOT IN (v_min,v_day);
 IF coalesce((SELECT n FROM public.worker_riddle_counts WHERE bucket=v_min),0) >= 20 OR coalesce((SELECT n FROM public.worker_riddle_counts WHERE bucket=v_day),0) >= 500 THEN
  RETURN jsonb_build_object('status',429,'body','{}'::jsonb);
 END IF;
 INSERT INTO public.worker_riddle_counts(bucket,n) VALUES(v_min,1),(v_day,1) ON CONFLICT(bucket) DO UPDATE SET n=worker_riddle_counts.n+1;
 v_ticket := gen_random_uuid();
 INSERT INTO public.worker_riddle_jobs VALUES(p_key,v_now+interval '60 seconds',v_ticket,NULL,NULL);
 RETURN jsonb_build_object('status',200,'body',jsonb_build_object('ticket',v_ticket));
END;
$$;
REVOKE ALL ON FUNCTION public.worker_riddle_request(text,text,boolean,text,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.worker_riddle_request(text,text,boolean,text,text,text) TO service_role;
COMMENT ON TABLE public.worker_riddle_jobs IS 'Unverified temporary shared answers; never merged into trusted solver or review caches. Expired rows are removed on worker requests.';