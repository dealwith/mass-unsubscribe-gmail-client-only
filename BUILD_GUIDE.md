# Build & Deployment Guide
## Mass Unsubscribe for Gmail Chrome Extension

This guide covers building, testing, and preparing the extension for distribution.

---

## 🛠️ Prerequisites

- **Node.js** 14+ installed
- **npm** package manager
- **Google Chrome** browser
- **zip** utility (pre-installed on Mac/Linux, Windows users may need 7-Zip)

---

## 📦 Quick Start

```bash
# Clone or download the project
cd mass-unsubscribe-gmail

# Install dependencies (none currently, but future-proof)
npm install

# Build the extension
npm run build

# The extension is now ready in the build/ folder!
```

---

## 🔨 Build Commands

### `npm run build`
Creates a production-ready build in the `build/` folder.

**What it does:**
- Creates a clean `build/` directory
- Copies all necessary files (HTML, CSS, JS, icons)
- Excludes development files (README, build scripts, etc.)
- Validates the structure

**Output:**
```
build/
├── manifest.json
├── popup.html
├── popup.css
├── popup.js
├── sidepanel.html
├── sidepanel.css
├── sidepanel.js
├── content.js
├── background.js
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

**Example:**
```bash
$ npm run build

🚀 Building Mass Unsubscribe for Gmail...

✓ Cleaned build directory
✓ Created build directory

📦 Copying files...
  ✓ manifest.json
  ✓ popup.html
  ✓ popup.css
  ✓ popup.js
  ✓ sidepanel.html
  ✓ sidepanel.css
  ✓ sidepanel.js
  ✓ content.js
  ✓ background.js

📁 Copying directories...
  ✓ icons/

✨ Build complete!
📋 Extension: Mass Unsubscribe for Gmail v1.0.0
📂 Output: ./build/

💡 Next steps:
   1. Test: Load the 'build' folder in chrome://extensions/
   2. Package: Run 'npm run zip' to create distribution file
```

---

### `npm run zip`
Creates a distribution ZIP file ready for Chrome Web Store submission or sharing.

**What it does:**
- Runs `npm run build` first
- Creates `mass-unsubscribe-gmail.zip` in the project root
- Includes only production files

**Output:**
- `mass-unsubscribe-gmail.zip` (ready for Chrome Web Store)

**Example:**
```bash
$ npm run zip

# Builds the extension...
# Creates mass-unsubscribe-gmail.zip
Created mass-unsubscribe-gmail.zip
```

**Use cases:**
- Submitting to Chrome Web Store
- Sharing with testers
- Creating backups
- Distribution to users

---

### `npm run clean`
Removes all build artifacts.

**What it does:**
- Deletes `build/` directory
- Deletes `mass-unsubscribe-gmail.zip`

**Example:**
```bash
$ npm run clean
# Removes build artifacts
```

**When to use:**
- Before a fresh build
- When troubleshooting build issues
- To save disk space

---

### `npm run test`
Quick verification that the build works.

**What it does:**
- Runs `npm run build`
- Shows success message

**Example:**
```bash
$ npm run test

# Builds extension...
Build successful! Load the build folder in Chrome.
```

---

## 🧪 Testing the Extension

### 1. Build for Testing

```bash
npm run build
```

### 2. Load in Chrome

1. Open Chrome
2. Navigate to `chrome://extensions/`
3. Enable **Developer mode** (toggle in top-right)
4. Click **Load unpacked**
5. Select the `build/` folder
6. Extension loads with icon in toolbar

### 3. Test Functionality

1. Click extension icon → Popup should open
2. Click "Open in Gmail" → Gmail opens, sidebar appears
3. Let extension scan → Subscriptions appear
4. Select items → Test unsubscribe flow
5. Check browser console for errors

### 4. Debugging

**Popup debugging:**
- Right-click extension icon → Inspect popup

**Sidepanel debugging:**
- Open sidepanel → Right-click → Inspect

**Content script debugging:**
- Open Gmail → F12 DevTools → Console tab

**Background service worker:**
- Go to `chrome://extensions/`
- Find extension → Click "service worker" link

---

## 📤 Preparing for Chrome Web Store

### Step 1: Build and Package

```bash
npm run zip
```

This creates `mass-unsubscribe-gmail.zip`.

### Step 2: Verify ZIP Contents

```bash
unzip -l mass-unsubscribe-gmail.zip
```

Should show:
- manifest.json
- All HTML/CSS/JS files
- Icons directory
- No build scripts or development files

### Step 3: Update Version

Before publishing, update version in `manifest.json`:

```json
{
  "version": "1.0.1"
}
```

Then rebuild:

```bash
npm run clean
npm run zip
```

### Step 4: Chrome Web Store Submission

1. Go to [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole)
2. Pay one-time $5 developer fee (if first time)
3. Click "New Item"
4. Upload `mass-unsubscribe-gmail.zip`
5. Fill in store listing:
   - **Title:** Mass Unsubscribe for Gmail
   - **Summary:** Clean email instantly with Mass Unsubscribe for Gmail
   - **Description:** Use text from Google Doc (provided)
   - **Category:** Productivity
   - **Language:** English
6. Add screenshots (create from extension)
7. Add icon (use 128x128 icon)
8. Set privacy policy (if needed)
9. Submit for review

**Review time:** Usually 1-3 days for first submission

---

## 🔄 Development Workflow

### Standard Development Cycle

```bash
# 1. Make code changes in source files
vim content.js

# 2. Build
npm run build

# 3. Reload extension in Chrome
# Go to chrome://extensions/ and click reload icon

# 4. Test changes
# Open Gmail and test functionality

# 5. Repeat
```

### Quick Reload

No need to rebuild every time during development:

1. **Option A:** Load source folder directly
   - Load unpacked from project root (not build folder)
   - Edit files, click reload in chrome://extensions/

2. **Option B:** Build on change (future enhancement)
   - Add file watcher (nodemon, chokidar)
   - Auto-rebuild on file changes

---

## 🚀 Release Workflow

### Version Update Checklist

- [ ] Update version in `manifest.json`
- [ ] Update version in `package.json`
- [ ] Update `CHANGELOG.md` (if you create one)
- [ ] Test all functionality
- [ ] Build and test: `npm run build`
- [ ] Create ZIP: `npm run zip`
- [ ] Test the ZIP by loading it
- [ ] Submit to Chrome Web Store
- [ ] Tag release in Git: `git tag v1.0.1`

### Release Script (Future)

```json
{
  "scripts": {
    "release": "npm version patch && npm run zip"
  }
}
```

---

## 📁 Build Configuration

### What's Included in Build

✅ **Essential files:**
- manifest.json
- All HTML files
- All CSS files
- All JavaScript files
- Icon images

❌ **Excluded from build:**
- README.md
- QUICKSTART.html
- package.json
- build.js
- node_modules/
- .git/
- Development files

### Customizing Build

Edit `build.js` to change what's included:

```javascript
const FILES_TO_COPY = [
  'manifest.json',
  'popup.html',
  // Add more files here
];

const DIRS_TO_COPY = [
  'icons',
  // Add more directories here
];
```

---

## 🐛 Troubleshooting

### Build fails with "ENOENT" error

**Problem:** File not found

**Solution:**
```bash
# Check all source files exist
ls -la

# Clean and rebuild
npm run clean
npm run build
```

### ZIP command not found (Windows)

**Problem:** `zip` utility not available

**Solutions:**

**Option 1:** Install 7-Zip and use it manually
```bash
npm run build
cd build
"C:\Program Files\7-Zip\7z.exe" a -tzip ../mass-unsubscribe-gmail.zip *
```

**Option 2:** Use PowerShell
```powershell
npm run build
Compress-Archive -Path build/* -DestinationPath mass-unsubscribe-gmail.zip
```

**Option 3:** Install zip utility via Chocolatey
```bash
choco install zip
npm run zip
```

### Extension doesn't load after build

**Problem:** Build succeeded but Chrome won't load

**Solution:**
```bash
# Verify manifest.json is valid
cat build/manifest.json | jq .

# Check all required files exist
ls build/

# Load unpacked from build folder, check errors
```

### Changes not reflecting

**Problem:** Made changes but not seeing them

**Solution:**
```bash
# Rebuild
npm run build

# Go to chrome://extensions/
# Click reload button on extension card

# Hard refresh: Remove and re-add extension
```

---

## 📊 File Size Optimization

### Current Size
```bash
npm run build
du -sh build/
# ~40 KB
```

### Tips for Smaller Builds

1. **Minify JavaScript** (future):
   ```bash
   npm install --save-dev terser
   # Add minification to build.js
   ```

2. **Optimize images**:
   ```bash
   npm install --save-dev imagemin
   # Compress PNGs
   ```

3. **Remove unnecessary code**:
   - Remove console.log statements
   - Remove development comments
   - Strip whitespace

---

## 🔐 Security Checklist

Before publishing:

- [ ] No hardcoded API keys or secrets
- [ ] No external API calls (or all are documented)
- [ ] CSP (Content Security Policy) is strict
- [ ] Only essential permissions requested
- [ ] User data handling is documented
- [ ] Privacy policy is created (if needed)
- [ ] Code is reviewed for vulnerabilities

---

## 📝 Notes

### Build Script Details

The `build.js` script:
- Uses Node.js `fs` module (no external dependencies)
- Creates clean builds every time
- Validates file existence
- Provides clear console output
- Exits with error code on failure

### Why Not Use Webpack/Rollup?

This extension follows **KISS principle**:
- ✅ No build complexity
- ✅ No dependencies
- ✅ Easy to understand
- ✅ Fast builds
- ✅ Debugging is simple

For larger projects, consider bundlers.

---

## 🎯 Quick Reference

```bash
# Development
npm run build          # Build extension
npm run test          # Build and verify
npm run clean         # Remove artifacts

# Distribution
npm run zip           # Create distribution package

# Chrome
chrome://extensions/  # Load extension
F12                   # Debug console
```

---

**Ready to build?** Run `npm run build` and you're good to go! 🚀
