# My Chrome Extension

A simple Chrome extension template with a modern UI and basic functionality.

## Features

- 🚀 Beautiful popup interface with gradient design
- 📄 Content script that runs on all web pages
- 🔧 Background service worker for extension logic
- 💾 Local storage for tracking usage
- 🎨 Custom icons with rocket theme
- 📊 Page information display
- ✨ Interactive page highlighting

## Files Structure

```
extension/
├── manifest.json          # Extension configuration
├── popup.html            # Popup interface
├── popup.js              # Popup functionality
├── content.js            # Content script for web pages
├── background.js         # Background service worker
├── icons/                # Extension icons
│   └── icon.svg         # Source SVG icon
├── generate_icons.html   # Icon generator tool
└── README.md            # This file
```

## Installation

1. **Generate Icons** (if needed):
   - Open `generate_icons.html` in your browser
   - Right-click each canvas and save as PNG files:
     - `icon16.png` (16x16)
     - `icon32.png` (32x32) 
     - `icon48.png` (48x48)
     - `icon128.png` (128x128)
   - Place these files in the `icons/` directory

2. **Load Extension in Chrome**:
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top right)
   - Click "Load unpacked"
   - Select this extension folder
   - The extension should now appear in your extensions list

## Usage

1. **Popup Interface**: Click the extension icon in the toolbar to open the popup
2. **Page Interaction**: The extension adds a small indicator to web pages
3. **Actions**: Use the buttons in the popup to interact with the current page
4. **Storage**: The extension tracks usage statistics locally

## Customization

### Changing the Extension Name
Edit the `name` field in `manifest.json`

### Modifying Permissions
Update the `permissions` array in `manifest.json` as needed

### Styling the Popup
Modify the CSS in `popup.html` to change the appearance

### Adding New Features
- **Content Script**: Add functionality in `content.js`
- **Background**: Add background tasks in `background.js`
- **Popup**: Add UI elements in `popup.html` and logic in `popup.js`

## Development

The extension uses Manifest V3, the latest Chrome extension format. Key components:

- **Manifest V3**: Modern extension format with service workers
- **Content Scripts**: Run in the context of web pages
- **Background Scripts**: Handle extension lifecycle and messaging
- **Popup**: User interface for the extension

## Permissions Used

- `activeTab`: Access to the currently active tab
- `storage`: Local storage for extension data

## Browser Compatibility

- Chrome 88+ (Manifest V3 support required)
- Other Chromium-based browsers (Edge, Brave, etc.)

## Next Steps

This is a basic template. You can extend it by:

1. Adding more permissions for advanced features
2. Implementing API calls to external services
3. Adding options/settings page
4. Creating more sophisticated content script interactions
5. Adding keyboard shortcuts
6. Implementing context menu items

Happy coding! 🚀
