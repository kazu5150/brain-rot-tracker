// Load daily usage stats
async function loadStats() {
  try {
    // Request usage data from background script
    chrome.runtime.sendMessage(
      { type: 'GET_DAILY_USAGE', platform: 'youtube_shorts' },
      (response) => {
        if (response && response.success) {
          displayStats(response.data);
        } else {
          console.error('Failed to get usage:', response?.error);
          displayStats({ totalMinutes: 0, totalSeconds: 0 });
        }
      }
    );
  } catch (error) {
    console.error('Error loading stats:', error);
    displayStats({ totalMinutes: 0, totalSeconds: 0 });
  }
}

// Display stats in the popup
function displayStats(usage) {
  const loadingEl = document.getElementById('loading');
  const statsEl = document.getElementById('stats');
  const dailyTimeEl = document.getElementById('dailyTime');

  loadingEl.style.display = 'none';
  statsEl.style.display = 'block';

  // Format time
  const minutes = usage.totalMinutes || 0;
  const seconds = (usage.totalSeconds || 0) % 60;

  if (minutes > 0) {
    dailyTimeEl.textContent = `${minutes}分 ${seconds}秒`;
  } else {
    dailyTimeEl.textContent = `${seconds}秒`;
  }

  // Change color based on usage
  if (minutes >= 60) {
    dailyTimeEl.style.color = '#dc2626'; // Red for 60+ minutes
  } else if (minutes >= 30) {
    dailyTimeEl.style.color = '#ea580c'; // Orange for 30-60 minutes
  } else {
    dailyTimeEl.style.color = '#16a34a'; // Green for under 30 minutes
  }
}

// Load stats when popup opens
document.addEventListener('DOMContentLoaded', loadStats);
