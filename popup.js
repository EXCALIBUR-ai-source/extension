// Popup script for the Chrome extension
document.addEventListener('DOMContentLoaded', function() {
  const actionBtn = document.getElementById('actionBtn');
  const getInfoBtn = document.getElementById('getInfoBtn');
  const clearBtn = document.getElementById('clearBtn');
  const status = document.getElementById('status');
  const capturedList = document.getElementById('capturedList');

  // Load captured texts on popup open
  loadCapturedTexts();

  // Action button click handler
  actionBtn.addEventListener('click', function() {
    status.textContent = 'Action performed! 🎉';
    status.style.background = 'rgba(76, 175, 80, 0.3)';
    
    // Send message to content script
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      chrome.tabs.sendMessage(tabs[0].id, {action: 'performAction'});
    });
  });

  // Get page info button click handler
  getInfoBtn.addEventListener('click', function() {
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      const tab = tabs[0];
      status.innerHTML = `
        <strong>Page Info:</strong><br>
        Title: ${tab.title}<br>
        URL: ${tab.url}
      `;
      status.style.background = 'rgba(33, 150, 243, 0.3)';
    });
  });

  // Clear captured texts button click handler
  clearBtn.addEventListener('click', function() {
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      chrome.tabs.sendMessage(tabs[0].id, {action: 'clearCapturedTexts'}, function(response) {
        if (response && response.status === 'cleared') {
          capturedList.innerHTML = '<div class="captured-item">No captured texts yet</div>';
          status.textContent = 'All captured texts cleared! 🗑️';
          status.style.background = 'rgba(244, 67, 54, 0.3)';
        }
      });
    });
  });

  // Load captured texts from content script
  function loadCapturedTexts() {
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      chrome.tabs.sendMessage(tabs[0].id, {action: 'getCapturedTexts'}, function(response) {
        if (response && response.capturedTexts) {
          displayCapturedTexts(response.capturedTexts);
        } else {
          capturedList.innerHTML = '<div class="captured-item">No captured texts yet</div>';
        }
      });
    });
  }

  // Display captured texts in the popup
  function displayCapturedTexts(capturedTexts) {
    if (capturedTexts.length === 0) {
      capturedList.innerHTML = '<div class="captured-item">No captured texts yet</div>';
      return;
    }

    capturedList.innerHTML = '';
    capturedTexts.forEach(item => {
      const itemDiv = document.createElement('div');
      itemDiv.className = 'captured-item';
      
      const text = item.text.length > 100 ? item.text.substring(0, 100) + '...' : item.text;
      const date = new Date(item.timestamp).toLocaleString();
      
      itemDiv.innerHTML = `
        <div class="text">${text}</div>
        <div class="meta">
          ${item.element.toUpperCase()} • ${date}
        </div>
      `;
      
      capturedList.appendChild(itemDiv);
    });
  }

  // Check if content script is ready
  chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
    chrome.tabs.sendMessage(tabs[0].id, {action: 'ping'}, function(response) {
      if (chrome.runtime.lastError) {
        status.textContent = 'Content script not ready';
        status.style.background = 'rgba(244, 67, 54, 0.3)';
      } else {
        status.textContent = 'Extension ready! Hold Ctrl+Shift to capture text ✅';
        status.style.background = 'rgba(76, 175, 80, 0.3)';
      }
    });
  });

  // Refresh captured texts every 2 seconds to show new captures
  setInterval(loadCapturedTexts, 2000);
});
