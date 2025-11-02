// Supabase configuration
const SUPABASE_URL = 'https://fqnvoixpelmqymagyqsw.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZxbnZvaXhwZWxtcXltYWd5cXN3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIwNTIxNDksImV4cCI6MjA3NzYyODE0OX0.qc-6M9wQXRiic0fFBwhWfUln8ewKlKjypIQOz51W5Xs';

// Listen for messages from content script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'SAVE_SESSION') {
    saveViewingSession(message.data)
      .then(() => sendResponse({ success: true }))
      .catch(error => sendResponse({ success: false, error: error.message }));
    return true; // Keep the message channel open for async response
  }

  if (message.type === 'GET_DAILY_USAGE') {
    getDailyUsage(message.platform)
      .then(usage => sendResponse({ success: true, data: usage }))
      .catch(error => sendResponse({ success: false, error: error.message }));
    return true;
  }
});

// Save viewing session to Supabase
async function saveViewingSession(sessionData) {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/viewing_sessions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': SUPABASE_ANON_KEY,
      'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
      'Prefer': 'return=minimal'
    },
    body: JSON.stringify(sessionData)
  });

  if (!response.ok) {
    throw new Error(`Failed to save session: ${response.statusText}`);
  }

  console.log('Viewing session saved:', sessionData);
}

// Get today's total usage for a platform
async function getDailyUsage(platform) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const response = await fetch(
    `${SUPABASE_URL}/rest/v1/viewing_sessions?platform=eq.${platform}&start_time=gte.${today.toISOString()}&select=duration`,
    {
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
      }
    }
  );

  if (!response.ok) {
    throw new Error(`Failed to get usage: ${response.statusText}`);
  }

  const sessions = await response.json();
  const totalSeconds = sessions.reduce((sum, session) => sum + session.duration, 0);

  return {
    totalMinutes: Math.floor(totalSeconds / 60),
    totalSeconds: totalSeconds
  };
}

// Badge update to show daily usage
async function updateBadge(platform) {
  try {
    const usage = await getDailyUsage(platform);
    chrome.action.setBadgeText({ text: `${usage.totalMinutes}m` });
    chrome.action.setBadgeBackgroundColor({ color: '#FF0000' });
  } catch (error) {
    console.error('Failed to update badge:', error);
  }
}

// Check if daily limit is exceeded and show alert
async function checkDailyLimit(platform) {
  try {
    // Get current usage
    const usage = await getDailyUsage(platform);

    // Get daily limit
    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/daily_limits?platform=eq.${platform}&select=limit_minutes`,
      {
        headers: {
          'apikey': SUPABASE_ANON_KEY,
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        }
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to get limit: ${response.statusText}`);
    }

    const limits = await response.json();
    if (limits.length === 0) return false;

    const limitMinutes = limits[0].limit_minutes;
    const usageMinutes = usage.totalMinutes;

    // Check if limit is exceeded
    if (usageMinutes >= limitMinutes) {
      // Show notification
      chrome.notifications.create({
        type: 'basic',
        title: '⚠️ 視聴時間制限に達しました',
        message: `今日の${getPlatformName(platform)}の視聴時間が制限（${limitMinutes}分）に達しました。休憩を取りましょう！`,
        priority: 2
      });

      return true;
    }

    // Warning at 80% of limit
    if (usageMinutes >= limitMinutes * 0.8 && usageMinutes < limitMinutes) {
      chrome.notifications.create({
        type: 'basic',
        title: '⏰ 視聴時間の制限に近づいています',
        message: `今日の${getPlatformName(platform)}の視聴時間が制限の80%（${usageMinutes}/${limitMinutes}分）に達しました。`,
        priority: 1
      });
    }

    return false;
  } catch (error) {
    console.error('Failed to check daily limit:', error);
    return false;
  }
}

// Helper function to get platform display name
function getPlatformName(platform) {
  const names = {
    'youtube_shorts': 'YouTube Shorts',
    'tiktok': 'TikTok',
    'instagram_reels': 'Instagram Reels'
  };
  return names[platform] || platform;
}

// Listen for session saves to check limits
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'SAVE_SESSION') {
    saveViewingSession(message.data)
      .then(() => {
        // Check daily limit after saving
        checkDailyLimit(message.data.platform);
        // Update badge
        updateBadge(message.data.platform);
        sendResponse({ success: true });
      })
      .catch(error => sendResponse({ success: false, error: error.message }));
    return true;
  }

  if (message.type === 'GET_DAILY_USAGE') {
    getDailyUsage(message.platform)
      .then(usage => sendResponse({ success: true, data: usage }))
      .catch(error => sendResponse({ success: false, error: error.message }));
    return true;
  }
});

console.log('Brain Rot Tracker background script loaded');
