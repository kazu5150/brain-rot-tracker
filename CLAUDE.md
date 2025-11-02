# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Brain Rot Tracker is a full-stack application that tracks short-form video consumption (YouTube Shorts, TikTok, Instagram Reels) using a Next.js web dashboard and Chrome browser extension.

## Development Commands

```bash
# Start Next.js development server (port 3000)
npm run dev

# Build production Next.js app
npm run build

# Start production server
npm start

# Run ESLint
npm run lint
```

## Architecture

### Two-Part System

1. **Web Dashboard (Next.js 15 App Router)**
   - Real-time statistics and data visualization
   - API routes handle data aggregation from Supabase
   - No authentication required (MVP)

2. **Browser Extension (Manifest V3)**
   - Content scripts inject into platform pages
   - Service worker handles background tasks and notifications
   - Communicates with Supabase directly via anon key

### Data Flow

1. Content scripts detect video viewing on platform pages
2. Scripts track session timing (start/pause/end events)
3. Background service worker saves sessions to Supabase
4. Dashboard fetches and aggregates data via Next.js API routes
5. Service worker checks daily limits and triggers notifications

## Browser Extension Critical Details

### Platform-Specific Content Scripts

**YouTube Shorts** (`content.js`):
- Matches: `https://www.youtube.com/shorts/*`
- Run timing: `document_end`
- Detects video player via DOM queries
- Uses MutationObserver for SPA navigation

**TikTok** (`content-tiktok.js`):
- Matches: `https://*.tiktok.com/*`
- Run timing: `document_start` (earlier injection needed)
- Uses video element event listeners
- URL change detection via polling (TikTok is SPA)

**Key Architecture Points**:
- Each platform needs its own content script with platform-specific selectors
- Sessions must be ≥3 seconds to save (prevents spurious recordings)
- Service worker receives `SAVE_SESSION` messages from content scripts
- Tab visibility changes end sessions (`visibilitychange` event)

### Extension Permission Requirements

**CRITICAL**: After loading the extension, users MUST manually enable site access:
1. Go to `chrome://extensions/`
2. Click "Details" on Brain Rot Tracker
3. Scroll to "Site access" section
4. Toggle ON "On the following sites automatically"

Without this, content scripts will NOT inject and tracking won't work.

## Supabase Integration

### Database Schema

**viewing_sessions**:
- Stores individual viewing sessions
- `platform`: enum-like text ('youtube_shorts', 'tiktok', 'instagram_reels')
- `duration`: integer in seconds
- No RLS policies (MVP uses anon key directly)

**daily_limits**:
- Per-platform daily time limits in minutes
- Updated via settings page PUT requests

### Environment Variables

Required in `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Both variables are public (used in browser extension and Next.js client).

## API Routes

**GET /api/stats?period=[day|week|month]**:
- Aggregates viewing data by period
- Returns: total duration, session count, platform breakdown, recent sessions
- Period determines date range for `WHERE created_at` filter

**GET /api/limits**:
- Fetches all platform daily limits

**PUT /api/limits**:
- Body: `{ platform: string, limitMinutes: number }`
- Updates or inserts daily limit for platform

## Common Development Patterns

### Adding New Platform Support

1. Add content script in `extension/scripts/content-{platform}.js`
2. Add platform to `manifest.json` content_scripts with appropriate:
   - `matches` patterns for platform URLs
   - `run_at` timing (use `document_start` for SPAs)
3. Implement video detection logic (varies per platform)
4. Use `chrome.runtime.sendMessage` with `SAVE_SESSION` type
5. Update `lib/supabase.ts` platform enum type
6. Add platform display name to `getPlatformName()` in `app/page.tsx`

### Session Tracking Pattern

All content scripts follow this pattern:
```javascript
let sessionStartTime = null;

function startTracking() {
  sessionStartTime = new Date();
}

function endTracking() {
  const duration = Math.floor((new Date() - sessionStartTime) / 1000);
  if (duration >= 3) {
    chrome.runtime.sendMessage({
      type: 'SAVE_SESSION',
      data: { platform, start_time, end_time, duration, video_url }
    });
  }
}

// End session on tab hide/close
document.addEventListener('visibilitychange', () => {
  if (document.hidden) endTracking();
});
```

## UI/UX Considerations

### Font Weights for Visibility

Platform names and durations use `font-bold` class (not `font-medium`) for better visibility against light backgrounds. This was a user-requested fix.

### Chart Library

Uses Recharts for data visualization. Chart data must be reversed (`.reverse()`) because Supabase returns newest-first by default.

## Known Constraints

- No Instagram Reels support yet (planned)
- No user authentication (all data is public via anon key)
- Extension requires manual permission grant for site access
- Only tracks when tabs are visible (hidden tabs end sessions)
