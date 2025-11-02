// Initialize tracking when script loads
console.log('[Brain Rot Tracker] TikTok Content Script loaded');
console.log('[Brain Rot Tracker] Current URL:', window.location.href);

let sessionStartTime = null;
let currentVideoUrl = null;
let isPlaying = false;
let currentObserver = null;

// Initialize tracking
function init() {
  console.log('%c[Brain Rot Tracker] TikTok tracker initialized', 'background: #00ff00; color: black; font-weight: bold;');
  console.log('[Brain Rot Tracker] Starting tracking functions...');
  startTracking();
  observeVideoChanges();
  observeUrlChanges();
}

// Start tracking a new session
function startTracking() {
  if (!sessionStartTime) {
    sessionStartTime = new Date();
    currentVideoUrl = window.location.href;
    console.log('Started tracking TikTok session:', sessionStartTime);
  }
}

// End tracking and save session
function endTracking() {
  if (sessionStartTime) {
    const endTime = new Date();
    const duration = Math.floor((endTime - sessionStartTime) / 1000); // Duration in seconds

    // Only save sessions longer than 3 seconds
    if (duration >= 3) {
      const sessionData = {
        platform: 'tiktok',
        start_time: sessionStartTime.toISOString(),
        end_time: endTime.toISOString(),
        duration: duration,
        video_url: currentVideoUrl
      };

      console.log('Saving TikTok session:', sessionData);

      // Send to background script
      chrome.runtime.sendMessage({
        type: 'SAVE_SESSION',
        data: sessionData
      }, (response) => {
        if (response && response.success) {
          console.log('TikTok session saved successfully');
        } else {
          console.error('Failed to save TikTok session:', response?.error);
        }
      });
    } else {
      console.log('Session too short, not saving:', duration, 'seconds');
    }

    sessionStartTime = null;
    currentVideoUrl = null;
  }
}

// Observe video player changes using Intersection Observer
function observeVideoChanges() {
  // TikTok uses video elements in the feed
  const checkForVideos = () => {
    const videos = document.querySelectorAll('video');

    if (videos.length > 0) {
      console.log('Found', videos.length, 'video elements on TikTok');

      videos.forEach(video => {
        // Listen for play events
        video.addEventListener('play', () => {
          console.log('TikTok video started playing');
          isPlaying = true;
          startTracking();
        });

        video.addEventListener('pause', () => {
          console.log('TikTok video paused');
          isPlaying = false;
        });

        video.addEventListener('ended', () => {
          console.log('TikTok video ended');
          isPlaying = false;
        });
      });
    } else {
      // Retry if videos not found yet
      setTimeout(checkForVideos, 1000);
    }
  };

  checkForVideos();

  // Also observe DOM changes for dynamically loaded videos
  const observer = new MutationObserver(() => {
    const videos = document.querySelectorAll('video');
    if (videos.length > 0 && !videos[0].dataset.trackerAttached) {
      videos.forEach(video => {
        if (!video.dataset.trackerAttached) {
          video.dataset.trackerAttached = 'true';

          video.addEventListener('play', () => {
            console.log('TikTok video started playing (dynamic)');
            isPlaying = true;
            startTracking();
          });

          video.addEventListener('pause', () => {
            console.log('TikTok video paused (dynamic)');
            isPlaying = false;
          });

          video.addEventListener('ended', () => {
            console.log('TikTok video ended (dynamic)');
            isPlaying = false;
          });
        }
      });
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });

  currentObserver = observer;
}

// Observe URL changes (TikTok is a SPA)
function observeUrlChanges() {
  let lastUrl = window.location.href;

  const checkUrlChange = () => {
    const currentUrl = window.location.href;
    if (currentUrl !== lastUrl) {
      console.log('TikTok URL changed from', lastUrl, 'to', currentUrl);

      // End previous session
      endTracking();

      // Start new session after a short delay
      setTimeout(() => {
        startTracking();
      }, 500);

      lastUrl = currentUrl;
    }
  };

  // Check URL changes periodically (TikTok uses pushState)
  setInterval(checkUrlChange, 1000);

  // Also listen for popstate events
  window.addEventListener('popstate', () => {
    console.log('TikTok popstate event');
    setTimeout(checkUrlChange, 100);
  });
}

// Handle page visibility changes (tab switching, minimizing)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    console.log('TikTok page hidden - ending session');
    endTracking();
  } else {
    console.log('TikTok page visible - starting session');
    startTracking();
  }
});

// Handle page unload
window.addEventListener('beforeunload', () => {
  console.log('TikTok page unloading - ending session');
  endTracking();
});

// Initialize when DOM is ready
try {
  console.log('[Brain Rot Tracker] Attempting to initialize...');
  if (document.readyState === 'loading') {
    console.log('[Brain Rot Tracker] Document still loading, waiting for DOMContentLoaded...');
    document.addEventListener('DOMContentLoaded', () => {
      console.log('[Brain Rot Tracker] DOMContentLoaded fired, calling init()');
      init();
    });
  } else {
    console.log('[Brain Rot Tracker] Document already loaded, calling init() immediately');
    init();
  }
} catch (error) {
  console.error('[Brain Rot Tracker] ERROR during initialization:', error);
}

// Add global error handler
window.addEventListener('error', (event) => {
  if (event.message.includes('Brain Rot Tracker')) {
    console.error('[Brain Rot Tracker] Caught error:', event.error);
  }
});
