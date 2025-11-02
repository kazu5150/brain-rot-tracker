import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types
export interface ViewingSession {
  id: string;
  platform: 'youtube_shorts' | 'tiktok' | 'instagram_reels';
  start_time: string;
  end_time: string;
  duration: number;
  video_url: string | null;
  created_at: string;
}

export interface DailyLimit {
  id: string;
  platform: 'youtube_shorts' | 'tiktok' | 'instagram_reels';
  limit_minutes: number;
  created_at: string;
  updated_at: string;
}
