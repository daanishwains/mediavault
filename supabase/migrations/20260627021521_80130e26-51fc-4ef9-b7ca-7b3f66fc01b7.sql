CREATE TABLE public.download_history (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT 'Untitled',
  platform TEXT NOT NULL DEFAULT 'Unknown',
  source_url TEXT NOT NULL,
  media_url TEXT NOT NULL,
  thumbnail TEXT,
  media_type TEXT NOT NULL DEFAULT 'video',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.download_history TO authenticated;
GRANT ALL ON public.download_history TO service_role;
ALTER TABLE public.download_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own history" ON public.download_history FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own history" ON public.download_history FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users delete own history" ON public.download_history FOR DELETE USING (auth.uid() = user_id);
CREATE INDEX download_history_user_created_idx ON public.download_history(user_id, created_at DESC);
CREATE INDEX download_history_platform_idx ON public.download_history(user_id, platform);