// Content script that runs on web pages
console.log('My Extension content script loaded!');

// Text capture functionality
let isCapturing = false;
let capturedTexts = [];
let currentHighlight = null;

// Listen for messages from popup
chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
  console.log('Message received:', request);
  
  if (request.action === 'ping') {
    sendResponse({status: 'ready'});
  } else if (request.action === 'performAction') {
    // Example action: highlight the page title
    const title = document.querySelector('h1, title');
    if (title) {
      title.style.backgroundColor = '#ffeb3b';
      title.style.padding = '5px';
      title.style.borderRadius = '3px';
      title.style.transition = 'all 0.3s ease';
      
      // Remove highlight after 3 seconds
      setTimeout(() => {
        title.style.backgroundColor = '';
        title.style.padding = '';
        title.style.borderRadius = '';
      }, 3000);
    }
    
    sendResponse({status: 'action completed'});
  } else if (request.action === 'getCapturedTexts') {
    sendResponse({capturedTexts: capturedTexts});
  } else if (request.action === 'clearCapturedTexts') {
    capturedTexts = [];
    removeAllHighlights();
    sendResponse({status: 'cleared'});
  }
});

// Keyboard event listener for Ctrl+Shift
document.addEventListener('keydown', function(e) {
  if (e.ctrlKey && e.shiftKey) {
    isCapturing = true;
    document.body.style.cursor = 'crosshair';
    showCaptureIndicator();
  }
});

document.addEventListener('keyup', function(e) {
  if (!e.ctrlKey || !e.shiftKey) {
    isCapturing = false;
    document.body.style.cursor = '';
    hideCaptureIndicator();
  }
});

// Mouse hover event for text capture
document.addEventListener('mouseover', function(e) {
  if (!isCapturing) return;
  
  const element = e.target;
  const text = element.textContent?.trim();
  
  if (text && text.length > 0 && element.tagName !== 'SCRIPT' && element.tagName !== 'STYLE') {
    // Highlight the element temporarily
    element.style.backgroundColor = '#ffeb3b';
    element.style.borderRadius = '3px';
    element.style.transition = 'all 0.2s ease';
    
    // Store reference for cleanup
    if (currentHighlight && currentHighlight !== element) {
      currentHighlight.style.backgroundColor = '';
      currentHighlight.style.borderRadius = '';
    }
    currentHighlight = element;
  }
});

// Mouse click event to capture text
document.addEventListener('click', function(e) {
  if (!isCapturing) return;
  
  e.preventDefault();
  e.stopPropagation();
  
  const element = e.target;
  const text = element.textContent?.trim();
  
  if (text && text.length > 0 && element.tagName !== 'SCRIPT' && element.tagName !== 'STYLE') {
    // Capture the text
    const capturedItem = {
      text: text,
      url: window.location.href,
      timestamp: new Date().toISOString(),
      element: element.tagName.toLowerCase(),
      id: Date.now()
    };
    
    capturedTexts.push(capturedItem);
    
    // Create permanent highlight
    createPermanentHighlight(element, capturedItem.id);
    
    // Show success feedback
    showCaptureFeedback(text);
    
    // Save to storage
    chrome.storage.local.set({capturedTexts: capturedTexts});
    
    console.log('Captured text:', text);
  }
});

// Create permanent highlight
function createPermanentHighlight(element, id) {
  element.style.backgroundColor = '#e3f2fd';
  element.style.border = '2px solid #2196f3';
  element.style.borderRadius = '3px';
  element.style.transition = 'all 0.3s ease';
  element.setAttribute('data-captured-id', id);
  
  // Add click to remove highlight
  element.addEventListener('click', function(e) {
    if (e.ctrlKey && e.shiftKey) {
      e.preventDefault();
      e.stopPropagation();
      removeHighlight(id);
    }
  });
}

// Remove specific highlight
function removeHighlight(id) {
  const element = document.querySelector(`[data-captured-id="${id}"]`);
  if (element) {
    element.style.backgroundColor = '';
    element.style.border = '';
    element.style.borderRadius = '';
    element.removeAttribute('data-captured-id');
  }
  
  // Remove from captured texts
  capturedTexts = capturedTexts.filter(item => item.id !== id);
  chrome.storage.local.set({capturedTexts: capturedTexts});
}

// Remove all highlights
function removeAllHighlights() {
  const highlightedElements = document.querySelectorAll('[data-captured-id]');
  highlightedElements.forEach(element => {
    element.style.backgroundColor = '';
    element.style.border = '';
    element.style.borderRadius = '';
    element.removeAttribute('data-captured-id');
  });
}

// Show capture indicator
function showCaptureIndicator() {
  let indicator = document.getElementById('capture-indicator');
  if (!indicator) {
    indicator = document.createElement('div');
    indicator.id = 'capture-indicator';
    indicator.style.cssText = `
      position: fixed;
      top: 20px;
      left: 50%;
      transform: translateX(-50%);
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 10px 20px;
      border-radius: 25px;
      font-family: Arial, sans-serif;
      font-size: 14px;
      z-index: 10000;
      box-shadow: 0 4px 12px rgba(0,0,0,0.3);
      pointer-events: none;
    `;
    document.body.appendChild(indicator);
  }
  indicator.textContent = '🎯 Text Capture Mode - Hover and click to capture text';
  indicator.style.display = 'block';
}

// Hide capture indicator
function hideCaptureIndicator() {
  const indicator = document.getElementById('capture-indicator');
  if (indicator) {
    indicator.style.display = 'none';
  }
}

// Show capture feedback
function showCaptureFeedback(text) {
  const feedback = document.createElement('div');
  feedback.style.cssText = `
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: rgba(76, 175, 80, 0.9);
    color: white;
    padding: 15px 25px;
    border-radius: 10px;
    font-family: Arial, sans-serif;
    font-size: 16px;
    z-index: 10001;
    box-shadow: 0 4px 12px rgba(0,0,0,0.3);
    pointer-events: none;
    max-width: 300px;
    text-align: center;
  `;
  feedback.textContent = `✅ Captured: "${text.length > 50 ? text.substring(0, 50) + '...' : text}"`;
  document.body.appendChild(feedback);
  
  setTimeout(() => {
    feedback.remove();
  }, 2000);
}

// Load saved captured texts on page load
chrome.storage.local.get(['capturedTexts'], function(result) {
  if (result.capturedTexts) {
    capturedTexts = result.capturedTexts;
    // Restore highlights for current page
    capturedTexts.forEach(item => {
      if (item.url === window.location.href) {
        // Try to find and highlight the element (this is approximate)
        const elements = document.querySelectorAll('*');
        elements.forEach(element => {
          if (element.textContent?.trim() === item.text) {
            createPermanentHighlight(element, item.id);
            break;
          }
        });
      }
    });
  }
});

// Example: Add a subtle indicator that the extension is active
function addExtensionIndicator() {
  const indicator = document.createElement('div');
  indicator.id = 'my-extension-indicator';
  indicator.style.cssText = `
    position: fixed;
    top: 10px;
    right: 10px;
    width: 20px;
    height: 20px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 50%;
    z-index: 10000;
    opacity: 0.7;
    transition: opacity 0.3s ease;
  `;
  
  indicator.addEventListener('mouseenter', () => {
    indicator.style.opacity = '1';
  });
  
  indicator.addEventListener('mouseleave', () => {
    indicator.style.opacity = '0.7';
  });
  
  document.body.appendChild(indicator);
}

// Add indicator when page loads
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', addExtensionIndicator);
} else {
  addExtensionIndicator();
}
