// Immediately log when script is loaded
console.log('========================================');
console.log('🎬 Brain Rot Tracker: Content script loaded!');
console.log('URL:', window.location.href);
console.log('Document readyState:', document.readyState);
console.log('========================================');

let sessionStartTime = null;
let currentVideoUrl = null;
let isPlaying = false;

// Initialize tracking
function init() {
  // Start tracking when page loads
  startTracking();

  // Listen for video player events
  observeVideoPlayer();

  // Listen for URL changes (navigating between shorts)
  observeUrlChanges();
}

// Start tracking a new session
function startTracking() {
  if (!sessionStartTime) {
    sessionStartTime = new Date();
    currentVideoUrl = window.location.href;
    console.log('Started tracking session:', sessionStartTime);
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
        platform: 'youtube_shorts',
        start_time: sessionStartTime.toISOString(),
        end_time: endTime.toISOString(),
        duration: duration,
        video_url: currentVideoUrl
      };

      // Send to background script
      chrome.runtime.sendMessage({
        type: 'SAVE_SESSION',
        data: sessionData
      }, (response) => {
        if (response && response.success) {
          console.log('Session saved successfully');
        } else {
          console.error('Failed to save session:', response?.error);
        }
      });
    }

    sessionStartTime = null;
    currentVideoUrl = null;
  }
}

// Observe video player for play/pause events
function observeVideoPlayer() {
  const video = document.querySelector('video');

  if (video) {
    video.addEventListener('play', () => {
      console.log('Video started playing');
      isPlaying = true;
      startTracking();
    });

    video.addEventListener('pause', () => {
      console.log('Video paused');
      isPlaying = false;
    });

    video.addEventListener('ended', () => {
      console.log('Video ended');
      isPlaying = false;
    });
  } else {
    // Retry if video element not found yet
    setTimeout(observeVideoPlayer, 1000);
  }
}

// Observe URL changes (user navigating to different shorts)
function observeUrlChanges() {
  let lastUrl = window.location.href;

  const observer = new MutationObserver(() => {
    const currentUrl = window.location.href;
    if (currentUrl !== lastUrl) {
      console.log('URL changed from', lastUrl, 'to', currentUrl);

      // End previous session
      endTracking();

      // Start new session after a short delay
      setTimeout(() => {
        startTracking();
      }, 500);

      lastUrl = currentUrl;
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

// Handle page visibility changes (tab switching, minimizing)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    console.log('Page hidden - ending session');
    endTracking();
  } else {
    console.log('Page visible - starting session');
    startTracking();
  }
});

// Handle page unload
window.addEventListener('beforeunload', () => {
  endTracking();
});

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
