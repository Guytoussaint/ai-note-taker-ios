-- Create recordings table
CREATE TABLE IF NOT EXISTS recordings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  duration INTEGER NOT NULL DEFAULT 0,
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  audio_url TEXT,
  transcript TEXT,
  transcription_status TEXT DEFAULT 'pending' CHECK (transcription_status IN ('pending', 'completed', 'failed')),
  waveform_data JSONB DEFAULT '[]'::jsonb,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_recordings_user_id ON recordings(user_id);
CREATE INDEX IF NOT EXISTS idx_recordings_created_at ON recordings(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_recordings_transcription_status ON recordings(transcription_status);

-- Create full-text search index for title and transcript
CREATE INDEX IF NOT EXISTS idx_recordings_search ON recordings USING gin(to_tsvector('english', title || ' ' || COALESCE(transcript, '')));

-- Create storage bucket for audio files
INSERT INTO storage.buckets (id, name, public) 
VALUES ('recordings', 'recordings', true)
ON CONFLICT (id) DO NOTHING;

-- Set up Row Level Security (RLS)
ALTER TABLE recordings ENABLE ROW LEVEL SECURITY;

-- Policy for users to see their own recordings
CREATE POLICY "Users can view their own recordings" ON recordings
  FOR SELECT USING (auth.uid() = user_id OR user_id IS NULL);

-- Policy for users to insert their own recordings
CREATE POLICY "Users can insert their own recordings" ON recordings
  FOR INSERT WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

-- Policy for users to update their own recordings
CREATE POLICY "Users can update their own recordings" ON recordings
  FOR UPDATE USING (auth.uid() = user_id OR user_id IS NULL);

-- Policy for users to delete their own recordings
CREATE POLICY "Users can delete their own recordings" ON recordings
  FOR DELETE USING (auth.uid() = user_id OR user_id IS NULL);

-- Storage policies
CREATE POLICY "Users can upload their own audio files" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'recordings' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can view their own audio files" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'recordings' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can delete their own audio files" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'recordings' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can update their own audio files" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'recordings' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to automatically update updated_at
CREATE TRIGGER update_recordings_updated_at 
  BEFORE UPDATE ON recordings 
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();
