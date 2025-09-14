// Background service worker for Chrome extension
console.log('My Extension background script loaded!');

// Extension installation/startup
chrome.runtime.onInstalled.addListener(function(details) {
  console.log('Extension installed/updated:', details.reason);
  
  if (details.reason === 'install') {
    // First time installation
    chrome.storage.local.set({
      installDate: new Date().toISOString(),
      actionCount: 0
    });
  }
});

// Handle extension icon click (if no popup)
chrome.action.onClicked.addListener(function(tab) {
  console.log('Extension icon clicked on tab:', tab.id);
  
  // Increment action count
  chrome.storage.local.get(['actionCount'], function(result) {
    const newCount = (result.actionCount || 0) + 1;
    chrome.storage.local.set({actionCount: newCount});
  });
});

// Listen for messages from content scripts or popup
chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
  console.log('Background received message:', request);
  
  if (request.action === 'getStats') {
    chrome.storage.local.get(['installDate', 'actionCount'], function(result) {
      sendResponse({
        installDate: result.installDate,
        actionCount: result.actionCount || 0
      });
    });
    return true; // Keep message channel open for async response
  }
});

// Handle tab updates (optional)
chrome.tabs.onUpdated.addListener(function(tabId, changeInfo, tab) {
  if (changeInfo.status === 'complete' && tab.url) {
    console.log('Tab updated:', tab.url);
  }
});

// Example: Set badge text
chrome.storage.local.get(['actionCount'], function(result) {
  const count = result.actionCount || 0;
  if (count > 0) {
    chrome.action.setBadgeText({text: count.toString()});
    chrome.action.setBadgeBackgroundColor({color: '#667eea'});
  }
});
