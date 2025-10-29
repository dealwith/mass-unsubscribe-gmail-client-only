# Technical Specification: Mass Unsubscribe for Gmail Chrome Extension

## Project Overview
Chrome extension to help users mass unsubscribe from email newsletters and clean their Gmail inbox efficiently. Built using Manifest V3 and Chrome Side Panel API.

**Development Principle**: KISS (Keep It Simple, Stupid)  
**Reference Project**: https://github.com/gordalina/gmail-unsubscribe

---

## Tech Stack
- **Manifest**: V3
- **Languages**: TypeScript, HTML, CSS
- **Build Tool**: Webpack
- **APIs**: Chrome Side Panel API, Gmail DOM manipulation (no Gmail API to avoid OAuth fees)
- **Package Manager**: npm/yarn

---

## Project Structure

```
mass-unsubscribe-gmail/
├── manifest.json
├── src/
│   ├── background/
│   │   └── service_worker.ts
│   ├── popup/
│   │   ├── popup.html
│   │   ├── popup.ts
│   │   └── popup.css
│   ├── sidepanel/
│   │   ├── sidepanel.html
│   │   ├── sidepanel.ts
│   │   └── sidepanel.css
│   ├── content/
│   │   └── content_script.ts
│   └── utils/
│       ├── gmail-parser.ts
│       └── unsubscribe-handler.ts
├── landing/
│   ├── index.html (main page)
│   ├── faq.html
│   └── welcome.html
└── assets/
    ├── icons/
    ├── logo.png
    └── screenshots/
```

---

## Implementation Steps

### 1. Setup & Configuration (Week 1)

**1.1 Initialize Project**
```bash
npm init -y
npm install --save-dev typescript webpack webpack-cli ts-loader @types/chrome
```

**1.2 Create manifest.json**
```json
{
  "manifest_version": 3,
  "name": "Mass Unsubscribe for Gmail",
  "version": "1.0.0",
  "description": "[Use Short Description from Google Doc]",
  "permissions": ["sidePanel", "storage", "activeTab"],
  "host_permissions": ["https://mail.google.com/*"],
  "action": {
    "default_popup": "popup.html",
    "default_icon": "assets/icon-48.png"
  },
  "side_panel": {
    "default_path": "sidepanel.html"
  },
  "content_scripts": [{
    "matches": ["https://mail.google.com/*"],
    "js": ["content_script.js"]
  }],
  "background": {
    "service_worker": "service_worker.js"
  }
}
```

### 2. Popup Window (Week 1)

**File**: `src/popup/popup.html`

**Structure**:
- Logo at top (center-aligned)
- Hero image/illustration showing clean inbox
- **Headline**: "Mass Unsubscribe for Gmail" (from Google Doc Title)
- **Tagline**: 2-3 sentences from Description introducing the tool
- **Suggestions List**:
  - "Click the button below to get started"
  - "Open Gmail to see your subscriptions"
  - "Select unwanted lists and unsubscribe in one click"
- **CTA Button**: "Open in Gmail" (primary action, opens Gmail and triggers sidebar)
- **Review Button**: "⭐ Rate us on Chrome Store" (secondary, opens Web Store)
- **Support Link**: "Need help? Contact Support" (footer link)

**Text Source**: Use Introduction paragraphs from Google Doc Description

### 3. Side Panel Implementation (Week 2)

**File**: `src/sidepanel/sidepanel.html`

**Structure**:
- **Header**:
  - User email (fetched from Gmail DOM)
  - "Sign In with Gmail" button (if not authenticated)
  - Total subscriptions count
  
- **Subscription List**:
  ```html
  <div class="subscription-item">
    <input type="checkbox" id="sub-{id}">
    <img src="favicon" class="sender-icon">
    <span class="sender-name">Newsletter Name</span>
    <span class="email-count">1,234 emails</span>
  </div>
  ```
  
- **Footer Actions**:
  - "Select All" / "Deselect All" buttons
  - "Unsubscribe Selected" button (primary)

**Text Source**: Use tips from "Pro Tips" section in Google Doc

### 4. Gmail Integration (Week 2-3)

**File**: `src/content/content_script.ts`

**4.1 Parse Gmail DOM** (Reference: gordalina/gmail-unsubscribe)
- Scan emails for List-Unsubscribe headers
- Extract sender email addresses
- Count emails per sender
- Find unsubscribe links (mailto: or https:)

**4.2 Unsubscribe Handler**
- For `mailto:` - send automated email
- For `https://` URLs - open in hidden iframe/tab
- Track success/failure status

**4.3 Batch Operations**
- Process selected subscriptions sequentially
- Show progress indicator
- Handle errors gracefully

### 5. User Flow Implementation (Week 3)

**Flow Steps**:
1. User installs extension → Welcome page opens (landing/welcome.html)
2. User clicks extension icon → Popup appears (popup.html)
3. User clicks "Open in Gmail" → Redirects to mail.google.com
4. Sidebar auto-opens → Shows "Sign In" button
5. User clicks "Sign In" → Content script initializes, parses subscriptions
6. Sidebar shows list → User selects checkboxes
7. User clicks "Unsubscribe Selected" → Confirmation modal appears
   - Modal asks: "Delete emails too?" (Yes/No/Cancel)
8. Processing starts → Loading spinner, progress bar
9. Operation completes → Success notification with summary

**Modal Text**: "Are you sure you want to unsubscribe from [X] senders? Would you also like to delete all emails from these senders?"

### 6. Landing Pages (Week 4)

**6.1 Main Page** (`landing/index.html`)
- **Hero Section**: Title + Short Description from Google Doc
- **Features**: "Revolutionary Features" bullet points from Google Doc
- **How It Works**: "⚡ How to mass unsubscribe" 3 steps from Google Doc
- **Use Cases**: "Perfect App to Clean Up Email" section
- **CTA**: "Add to Chrome" button (link to Chrome Web Store)
- **Footer**: Privacy statement, Contact support

**6.2 FAQ Page** (`landing/faq.html`)
- Use "❓ Your Questions Answered" section from Google Doc
- Each Q&A pair as accordion/collapsible
- Add: "How does the extension work?", "Is my data safe?", "What permissions do you need?"

**6.3 Welcome Page** (`landing/welcome.html`)
- Opens on first install
- Logo + "Welcome to Mass Unsubscribe for Gmail"
- 2 annotated screenshots:
  - Screenshot 1: Popup window with annotations
  - Screenshot 2: Side panel with subscription list annotated
- "Get Started" button → Opens Gmail

---

## Key Features Implementation

### Subscription Detection
```typescript
function findSubscriptions() {
  const threads = document.querySelectorAll('[role="main"] [data-thread-id]');
  const senders = new Map();
  
  threads.forEach(thread => {
    const sender = extractSender(thread);
    const unsubLink = findUnsubscribeLink(thread);
    
    if (unsubLink) {
      senders.set(sender, {
        email: sender,
        count: (senders.get(sender)?.count || 0) + 1,
        unsubscribeUrl: unsubLink
      });
    }
  });
  
  return Array.from(senders.values());
}
```

### Batch Unsubscribe
```typescript
async function unsubscribeMultiple(senders, deleteEmails = false) {
  let processed = 0;
  const results = { success: [], failed: [] };
  
  for (const sender of senders) {
    try {
      await unsubscribeFromSender(sender);
      if (deleteEmails) await deleteEmailsFrom(sender.email);
      results.success.push(sender);
    } catch (error) {
      results.failed.push({ sender, error });
    }
    
    processed++;
    updateProgress(processed / senders.length);
  }
  
  return results;
}
```

---

## Privacy & Security

- **No external servers**: All processing happens locally in browser
- **No data collection**: Extension doesn't store or transmit user data
- **Minimal permissions**: Only request essential permissions
- **Code transparency**: Open-source on GitHub

**Privacy Text**: Use "🔐 Your Privacy Matters" section from Google Doc

---

## Testing Checklist

- [ ] Popup opens correctly from extension icon
- [ ] Sidebar opens when clicking CTA in popup
- [ ] Gmail DOM parsing works on inbox/all mail views
- [ ] Unsubscribe links are correctly detected (mailto: and https:)
- [ ] Batch unsubscribe processes all selected items
- [ ] Email deletion works (optional feature)
- [ ] Progress indicator shows accurate status
- [ ] Error handling works for failed unsubscribes
- [ ] Welcome page appears on first install
- [ ] Extension works on different Gmail themes/layouts

---

## Deployment

1. Build production bundle: `npm run build`
2. Test in Chrome: Load unpacked extension from `dist/` folder
3. Create Chrome Web Store listing:
   - **Title**: Mass Unsubscribe for Gmail
   - **Short Description**: [From Google Doc]
   - **Detailed Description**: [Full Description from Google Doc]
   - **Screenshots**: Popup + Side panel in action
4. Submit for review
5. Publish landing page (GitHub Pages or Vercel)

---

## Maintenance

- Monitor Chrome Web Store reviews
- Fix bugs reported by users
- Update for Gmail UI changes
- Add requested features (voting system on landing page)

---

**Total Estimated Timeline**: 4 weeks  
**Complexity**: Medium (DOM manipulation, Chrome APIs, async operations)
