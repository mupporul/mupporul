-- ============================================================
-- Mupporul Sacred Temples — Multiple YouTube Video URLs Migration
-- Non-breaking: keeps video_url TEXT in sync with video_urls[0]
-- Run this in Supabase: Project Dashboard > SQL Editor > Run
-- ============================================================

ALTER TABLE temples
  ADD COLUMN IF NOT EXISTS video_urls JSONB DEFAULT '[]'::jsonb;

-- Backfill existing single video_url entries into video_urls array
UPDATE temples
SET video_urls = jsonb_build_array(TRIM(video_url))
WHERE COALESCE(TRIM(video_url), '') <> ''
  AND (video_urls IS NULL OR jsonb_array_length(video_urls) = 0);
