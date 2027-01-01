-- Migration: Create bot_sessions table for Vercel serverless Telegram webhook
-- Run this once in Supabase Dashboard -> SQL Editor

CREATE TABLE IF NOT EXISTS public.bot_sessions (
  chat_id TEXT PRIMARY KEY,
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS (service_role bypasses RLS automatically; blocks public anon access)
ALTER TABLE public.bot_sessions ENABLE ROW LEVEL SECURITY;
