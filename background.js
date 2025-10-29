chrome.runtime.onInstalled.addListener(() => {
  console.log('Mass Unsubscribe for Gmail installed');
});

chrome.action.onClicked.addListener(async (tab) => {
  if (tab.url && tab.url.includes('mail.google.com')) {
    try {
      await chrome.sidePanel.open({ windowId: tab.windowId });
      console.log('Side panel opened successfully');
    } catch (error) {
      console.error('Error opening side panel:', error);
    }
  } else {
    console.log('Not on Gmail. Current URL:', tab.url);
  }
});

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url && tab.url.includes('mail.google.com')) {
    await chrome.sidePanel.setOptions({
      tabId,
      path: 'sidepanel.html',
      enabled: true
    });
  }
});

const sidePanelState = new Map();

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'openSidePanel') {
    (async () => {
      try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (!tab) {
          sendResponse({ success: false, error: 'No active tab' });
          return;
        }

        const tabId = tab.id;
        const isOpen = sidePanelState.get(tabId);

        if (isOpen) {
          chrome.runtime.sendMessage({ action: 'closeSidePanel' });
          sidePanelState.set(tabId, false);
          console.log('Side panel close requested from custom button');
        } else {
          await chrome.sidePanel.open({ windowId: tab.windowId });
          sidePanelState.set(tabId, true);
          console.log('Side panel opened from custom button');
        }

        sendResponse({ success: true });
      } catch (error) {
        console.error('Error toggling side panel from custom button:', error);
        sendResponse({ success: false, error: error.message });
      }
    })();
    return true;
  }

  if (request.action === 'sidePanelOpened') {
    const tabId = request.tabId;
    sidePanelState.set(tabId, true);
    return true;
  }

  if (request.action === 'sidePanelClosed') {
    const tabId = request.tabId;
    sidePanelState.set(tabId, false);
    return true;
  }
});
