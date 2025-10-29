let subscriptions = [];
let selectedSenders = new Set();

async function notifyPanelOpened() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab) {
    chrome.runtime.sendMessage({
      action: 'sidePanelOpened',
      tabId: tab.id
    });
  }
}

chrome.runtime.onMessage.addListener((request) => {
  if (request.action === 'closeSidePanel') {
    window.close();
  }
});

window.addEventListener('beforeunload', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab) {
    chrome.runtime.sendMessage({
      action: 'sidePanelClosed',
      tabId: tab.id
    });
  }
});

notifyPanelOpened();

const elements = {
  loadingState: document.getElementById('loadingState'),
  notGmail: document.getElementById('notGmail'),
  mainContent: document.getElementById('mainContent'),
  processingState: document.getElementById('processingState'),
  subscriptionList: document.getElementById('subscriptionList'),
  totalCount: document.getElementById('totalCount'),
  selectedCount: document.getElementById('selectedCount'),
  unsubscribeBtn: document.getElementById('unsubscribeBtn'),
  selectAll: document.getElementById('selectAll'),
  deselectAll: document.getElementById('deselectAll'),
  refreshBtn: document.getElementById('refreshBtn'),
  openGmailBtn: document.getElementById('openGmailBtn'),
  userEmail: document.getElementById('userEmail'),
  userInfo: document.getElementById('userInfo'),
  confirmModal: document.getElementById('confirmModal'),
  confirmCount: document.getElementById('confirmCount'),
  confirmCancel: document.getElementById('confirmCancel'),
  confirmUnsubscribe: document.getElementById('confirmUnsubscribe'),
  deleteEmails: document.getElementById('deleteEmails'),
  progressFill: document.getElementById('progressFill'),
  progressText: document.getElementById('progressText'),
  processingResults: document.getElementById('processingResults')
};

async function checkGmailTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.url) return false;

  const gmailUrlPattern = /^https:\/\/mail\.google\.com\/mail\//;
  return gmailUrlPattern.test(tab.url);
}

async function init() {
  const isGmail = await checkGmailTab();
  
  if (!isGmail) {
    showState('notGmail');
    return;
  }
  
  showState('loading');
  await loadSubscriptions();
}

function showState(state) {
  elements.loadingState.classList.add('hidden');
  elements.notGmail.classList.add('hidden');
  elements.mainContent.classList.add('hidden');
  elements.processingState.classList.add('hidden');
  
  switch(state) {
    case 'loading':
      elements.loadingState.classList.remove('hidden');
      break;
    case 'notGmail':
      elements.notGmail.classList.remove('hidden');
      break;
    case 'main':
      elements.mainContent.classList.remove('hidden');
      break;
    case 'processing':
      elements.processingState.classList.remove('hidden');
      break;
  }
}

async function loadSubscriptions() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (!tab || !tab.id) {
      throw new Error('No active tab found');
    }

    const gmailUrlPattern = /^https:\/\/mail\.google\.com\/mail\//;
    if (!tab.url || !gmailUrlPattern.test(tab.url)) {
      throw new Error('Not on Gmail');
    }

    try {
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ['content.js']
      });
      console.log('Content script injected successfully');
    } catch (scriptError) {
      console.log('Content script might already be injected:', scriptError.message);
    }

    await new Promise(resolve => setTimeout(resolve, 1000));

    const response = await chrome.tabs.sendMessage(tab.id, {
      action: 'scanSubscriptions'
    });

    if (response && response.subscriptions) {
      subscriptions = response.subscriptions;
      elements.userEmail.textContent = response.userEmail || 'Gmail User';
      elements.userInfo.classList.remove('hidden');
      renderSubscriptions();
      showState('main');
    } else {
      throw new Error('Failed to load subscriptions');
    }
  } catch (error) {
    console.error('Error loading subscriptions:', error);
    showState('notGmail');
  }
}

function renderSubscriptions() {
  elements.subscriptionList.innerHTML = '';
  elements.totalCount.textContent = subscriptions.length;
  elements.selectedCount.textContent = selectedSenders.size;
  
  if (subscriptions.length === 0) {
    elements.subscriptionList.innerHTML = `
      <div style="text-align: center; padding: 40px 20px; color: #5f6368;">
        <p style="font-size: 16px; margin-bottom: 8px;">🎉 No subscriptions found!</p>
        <p style="font-size: 14px;">Your inbox is clean or we couldn't detect any unsubscribe links.</p>
      </div>
    `;
    return;
  }
  
  subscriptions.forEach(sub => {
    const item = document.createElement('div');
    item.className = 'subscription-item';
    if (selectedSenders.has(sub.email)) {
      item.classList.add('selected');
    }
    
    item.innerHTML = `
      <input type="checkbox" class="subscription-checkbox" 
             ${selectedSenders.has(sub.email) ? 'checked' : ''}>
      <div class="subscription-info">
        <span class="sender-name">${escapeHtml(sub.name || sub.email)}</span>
        <span class="sender-email">${escapeHtml(sub.email)}</span>
        <span class="email-count">${sub.count} email${sub.count > 1 ? 's' : ''}</span>
      </div>
    `;
    
    const checkbox = item.querySelector('.subscription-checkbox');
    checkbox.addEventListener('change', (e) => {
      e.stopPropagation();
      toggleSelection(sub.email);
    });
    
    item.addEventListener('click', (e) => {
      if (e.target.type !== 'checkbox') {
        toggleSelection(sub.email);
        checkbox.checked = selectedSenders.has(sub.email);
      }
    });
    
    elements.subscriptionList.appendChild(item);
  });
  
  updateUI();
}

function toggleSelection(email) {
  if (selectedSenders.has(email)) {
    selectedSenders.delete(email);
  } else {
    selectedSenders.add(email);
  }
  renderSubscriptions();
}

function updateUI() {
  elements.selectedCount.textContent = selectedSenders.size;
  elements.unsubscribeBtn.disabled = selectedSenders.size === 0;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

elements.selectAll.addEventListener('click', () => {
  subscriptions.forEach(sub => selectedSenders.add(sub.email));
  renderSubscriptions();
});

elements.deselectAll.addEventListener('click', () => {
  selectedSenders.clear();
  renderSubscriptions();
});

elements.refreshBtn.addEventListener('click', () => {
  selectedSenders.clear();
  init();
});

elements.openGmailBtn.addEventListener('click', () => {
  chrome.tabs.create({ url: 'https://mail.google.com/mail/u/0/' });
});

elements.unsubscribeBtn.addEventListener('click', () => {
  elements.confirmCount.textContent = selectedSenders.size;
  elements.confirmModal.classList.remove('hidden');
});

elements.confirmCancel.addEventListener('click', () => {
  elements.confirmModal.classList.add('hidden');
});

elements.confirmUnsubscribe.addEventListener('click', async () => {
  elements.confirmModal.classList.add('hidden');
  await processUnsubscribe();
});

async function processUnsubscribe() {
  showState('processing');
  
  const selected = subscriptions.filter(sub => selectedSenders.has(sub.email));
  const deleteEmails = elements.deleteEmails.checked;
  
  let processed = 0;
  const results = [];
  
  for (const sub of selected) {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      const response = await chrome.tabs.sendMessage(tab.id, {
        action: 'unsubscribe',
        email: sub.email,
        unsubscribeUrl: sub.unsubscribeUrl,
        deleteEmails: deleteEmails
      });
      
      if (response.success) {
        results.push({ sender: sub.name || sub.email, success: true });
      } else {
        results.push({ sender: sub.name || sub.email, success: false, error: response.error });
      }
    } catch (error) {
      results.push({ sender: sub.name || sub.email, success: false, error: error.message });
    }
    
    processed++;
    const progress = (processed / selected.length) * 100;
    elements.progressFill.style.width = `${progress}%`;
    elements.progressText.textContent = `Processing ${processed} of ${selected.length}...`;
    
    const resultItem = document.createElement('div');
    resultItem.className = `result-item ${results[results.length - 1].success ? 'success' : 'error'}`;
    resultItem.textContent = results[results.length - 1].success 
      ? `✓ Unsubscribed from ${results[results.length - 1].sender}`
      : `✗ Failed to unsubscribe from ${results[results.length - 1].sender}: ${results[results.length - 1].error}`;
    elements.processingResults.appendChild(resultItem);
    
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  
  elements.progressText.textContent = `Complete! Processed ${selected.length} sender(s)`;
  
  setTimeout(async () => {
    selectedSenders.clear();
    await loadSubscriptions();
    elements.processingResults.innerHTML = '';
  }, 3000);
}

init();
