# Mass Unsubscribe for Gmail - Chrome Extension MVP

Clean your Gmail inbox in seconds by mass unsubscribing from unwanted newsletters and promotional emails.

## Features

✅ **Quick Scan** - Automatically detects subscriptions in your inbox  
✅ **Bulk Unsubscribe** - Select multiple senders and unsubscribe at once  
✅ **Side Panel UI** - Clean, modern interface integrated into Gmail  
✅ **Privacy First** - All processing happens locally in your browser  
✅ **No External Servers** - Your data never leaves your computer  

## Installation

### Method 1: Build and Load (Recommended)

1. **Install dependencies**
   ```bash
   cd mass-unsubscribe-gmail
   npm install
   ```

2. **Build the extension**
   ```bash
   npm run build
   ```

3. **Load in Chrome**
   - Navigate to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top-right corner)
   - Click "Load unpacked"
   - Select the `build` folder
   - The extension icon will appear in your Chrome toolbar

### Method 2: Development Mode (Direct)

1. **Download the extension**
   - Download all files from the `mass-unsubscribe-gmail` folder

2. **Open Chrome Extensions**
   - Navigate to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top-right corner)

3. **Load the extension**
   - Click "Load unpacked"
   - Select the `mass-unsubscribe-gmail` folder (not the build folder)
   - The extension icon will appear in your Chrome toolbar

### Method 3: Create Distribution Package

1. **Build and zip**
   ```bash
   npm run zip
   ```
   This creates `mass-unsubscribe-gmail.zip` ready for Chrome Web Store or sharing

2. **Load the zip** (after extracting)
   - Extract the zip file
   - Follow Method 1 or 2 above

## How to Use

### Step 1: Open the Extension
Click the extension icon in your Chrome toolbar

### Step 2: Go to Gmail
Click the "Open in Gmail" button in the popup

### Step 3: Scan Your Inbox
The sidebar will automatically open and scan your inbox for subscriptions

### Step 4: Select & Unsubscribe
- Check the boxes next to unwanted senders
- Click "Unsubscribe Selected"
- Confirm your selection
- Optionally choose to delete existing emails

### Step 5: Done!
The extension will process your unsubscribe requests and show results

## Extension Structure

```
mass-unsubscribe-gmail/
├── manifest.json          # Extension configuration
├── popup.html            # Extension icon popup
├── popup.css             # Popup styles
├── popup.js              # Popup logic
├── sidepanel.html        # Main sidebar interface
├── sidepanel.css         # Sidebar styles
├── sidepanel.js          # Sidebar logic
├── content.js            # Gmail page interaction
├── background.js         # Background service worker
└── icons/                # Extension icons
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

## How It Works

1. **Content Script** (`content.js`) scans Gmail DOM for:
   - Email senders with promotional content
   - Unsubscribe links in emails
   - Email counts per sender

2. **Side Panel** (`sidepanel.js`) displays:
   - List of detected subscriptions
   - Email counts per sender
   - Selection interface
   - Batch operations

3. **Unsubscribe Process**:
   - Opens unsubscribe links in new tabs
   - Optionally navigates to sender's emails for deletion
   - Shows real-time progress

## Privacy & Security

- ✅ **No external API calls** - Everything runs locally
- ✅ **No data collection** - We don't store or transmit your data
- ✅ **Open source** - All code is visible and auditable
- ✅ **Minimal permissions** - Only requests essential permissions

## Permissions Explained

- **activeTab** - Access the currently active Gmail tab
- **scripting** - Inject content script into Gmail pages
- **sidePanel** - Display the side panel interface
- **storage** - Save user preferences locally
- **host_permissions (mail.google.com)** - Interact with Gmail pages

## Known Limitations

- **Quick Scan Only** - Current MVP uses visible emails only (doesn't open each email)
- **Manual Link Opening** - Unsubscribe links open in new tabs (requires manual confirmation)
- **Gmail DOM Dependent** - May break if Gmail changes their HTML structure
- **No Email API** - Uses DOM manipulation instead of Gmail API to avoid OAuth complexity

## Future Improvements

- [ ] Deep scan option (open each email to find unsubscribe links)
- [ ] Automatic unsubscribe (no manual clicking)
- [ ] Email statistics and analytics
- [ ] Whitelist/blacklist management
- [ ] Export subscription list
- [ ] Scheduled automatic scans
- [ ] Multi-language support

## Troubleshooting

### Extension doesn't load
- Make sure Developer mode is enabled
- Check for errors in `chrome://extensions/`

### No subscriptions found
- The extension looks for promotional emails in your current view
- Try navigating to different Gmail folders (Promotions, Updates)
- Some senders don't include unsubscribe links

### Unsubscribe doesn't work
- Some unsubscribe links require manual interaction
- Check if the opened tab needs confirmation
- Try refreshing Gmail after unsubscribing

### Sidebar doesn't open
- Make sure you're on mail.google.com
- Refresh the Gmail page
- Click the extension icon again

## Development

### Build Commands

```bash
# Install dependencies (optional, no external deps currently)
npm install

# Build the extension (creates build/ folder)
npm run build

# Create distribution zip file
npm run zip

# Clean build artifacts
npm run clean

# Test build (builds and shows success message)
npm run test
```

### Project Structure
```
mass-unsubscribe-gmail/
├── manifest.json          # Extension configuration
├── popup.html/css/js      # Extension icon popup
├── sidepanel.html/css/js  # Main sidebar interface  
├── content.js             # Gmail page interaction
├── background.js          # Background service worker
├── icons/                 # Extension icons
├── build.js               # Build script
├── package.json           # NPM configuration
└── build/                 # Built extension (generated)
```

### Testing

```bash
# Build extension
npm run build

# Load in Chrome
1. Go to chrome://extensions/
2. Enable Developer mode
3. Click "Load unpacked"
4. Select the build folder
```

### Debugging
```bash
# Load extension in Chrome
1. Go to chrome://extensions/
2. Enable Developer mode
3. Click "Load unpacked"
4. Select the mass-unsubscribe-gmail folder
```

### Debugging
- Open Chrome DevTools on Gmail page for content script logs
- Right-click sidebar > Inspect for sidepanel logs
- Check background service worker in chrome://extensions/

## Credits

Inspired by:
- [gordalina/gmail-unsubscribe](https://github.com/gordalina/gmail-unsubscribe)
- Chrome Side Panel API documentation
- Gmail unsubscribe community projects

## License

MIT License - Feel free to use, modify, and distribute

## Support

For issues or questions:
- Check the troubleshooting section above
- Review the code comments
- Open an issue on GitHub

---

**Note**: This is an MVP (Minimum Viable Product). It demonstrates core functionality but has limitations. Use at your own risk and always verify unsubscribe actions.
