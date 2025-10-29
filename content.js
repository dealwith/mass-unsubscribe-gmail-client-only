function extractEmailFromString(str) {
  const emailRegex = /([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/;
  const match = str.match(emailRegex);
  return match ? match[1] : null;
}

function findUnsubscribeLink(emailElement) {
  const links = emailElement.querySelectorAll('a[href]');
  
  for (const link of links) {
    const href = link.getAttribute('href');
    const text = link.textContent.toLowerCase();
    
    if (text.includes('unsubscribe') || 
        text.includes('opt out') || 
        text.includes('preferences') ||
        href.toLowerCase().includes('unsubscribe')) {
      return href;
    }
  }
  
  return null;
}

function extractSenderInfo(emailElement) {
  const senderElement = emailElement.querySelector('[email]');
  if (senderElement) {
    const email = senderElement.getAttribute('email');
    const name = senderElement.getAttribute('name') || senderElement.textContent;
    return { email, name };
  }
  
  const spans = emailElement.querySelectorAll('span');
  for (const span of spans) {
    const email = extractEmailFromString(span.textContent);
    if (email) {
      return { email, name: span.textContent.split('<')[0].trim() };
    }
  }
  
  return null;
}

async function scanGmailInbox() {
  const subscriptions = new Map();
  
  const emailRows = document.querySelectorAll('tr.zA');
  
  for (const row of emailRows) {
    try {
      row.click();
      
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const emailView = document.querySelector('[role="main"]');
      if (!emailView) continue;
      
      const unsubscribeLink = findUnsubscribeLink(emailView);
      
      if (unsubscribeLink) {
        const senderInfo = extractSenderInfo(emailView);
        
        if (senderInfo && senderInfo.email) {
          const existing = subscriptions.get(senderInfo.email);
          
          if (existing) {
            existing.count++;
          } else {
            subscriptions.set(senderInfo.email, {
              email: senderInfo.email,
              name: senderInfo.name,
              unsubscribeUrl: unsubscribeLink,
              count: 1
            });
          }
        }
      }
      
      const backButton = document.querySelector('[aria-label="Back"]');
      if (backButton) backButton.click();
      
      await new Promise(resolve => setTimeout(resolve, 200));
      
    } catch (error) {
      console.error('Error processing email:', error);
    }
  }
  
  return Array.from(subscriptions.values()).sort((a, b) => b.count - a.count);
}

async function quickScanInbox() {
  const subscriptions = new Map();

  const senderElements = document.querySelectorAll('[email]');

  if (senderElements.length === 0) {
    console.log('No sender elements found in current view');
    return [];
  }

  for (const element of senderElements) {
    const email = element.getAttribute('email');
    const name = element.getAttribute('name') || element.textContent;

    if (!email) continue;

    const parentRow = element.closest('tr');
    if (!parentRow) continue;

    const rowText = parentRow.textContent.toLowerCase();
    if (rowText.includes('newsletter') ||
        rowText.includes('unsubscribe') ||
        rowText.includes('promotional')) {

      const existing = subscriptions.get(email);
      if (existing) {
        existing.count++;
      } else {
        subscriptions.set(email, {
          email: email,
          name: name,
          unsubscribeUrl: `https://mail.google.com/mail/u/0/#search/from:${encodeURIComponent(email)}`,
          count: 1
        });
      }
    }
  }

  return Array.from(subscriptions.values()).sort((a, b) => b.count - a.count);
}

function getUserEmail() {
  const profileImg = document.querySelector('[aria-label*="Account"]');
  if (profileImg) {
    const ariaLabel = profileImg.getAttribute('aria-label');
    const email = extractEmailFromString(ariaLabel);
    if (email) return email;
  }
  
  const settingsButton = document.querySelector('[aria-label*="settings"]');
  if (settingsButton) {
    const email = extractEmailFromString(settingsButton.getAttribute('aria-label') || '');
    if (email) return email;
  }
  
  return 'Gmail User';
}

async function unsubscribeFromSender(email, unsubscribeUrl, deleteEmails) {
  try {
    if (unsubscribeUrl.startsWith('mailto:')) {
      return { success: true, message: 'Mailto link detected. Please click the link manually to unsubscribe.' };
    }
    
    if (unsubscribeUrl.startsWith('http')) {
      window.open(unsubscribeUrl, '_blank');
      
      if (deleteEmails) {
        await deleteEmailsFromSender(email);
      }
      
      return { success: true, message: 'Opened unsubscribe page' };
    }
    
    return { success: false, error: 'Invalid unsubscribe URL' };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

async function deleteEmailsFromSender(email) {
  const searchUrl = `https://mail.google.com/mail/u/0/#search/from:${encodeURIComponent(email)}`;
  window.location.href = searchUrl;
  
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  return true;
}

function injectUnsubscribeButton() {
  if (document.getElementById('mass-unsubscribe-btn')) {
    return;
  }

  const headerBar = document.querySelector('header[role="banner"]');
  if (!headerBar) {
    setTimeout(injectUnsubscribeButton, 1000);
    return;
  }

  const settingsContainer = document.querySelector('div[data-tooltip="Settings"]');

  if (!settingsContainer) {
    setTimeout(injectUnsubscribeButton, 1000);
    return;
  }

  const buttonWrapper = document.createElement('div');
  buttonWrapper.className = 'FI';
  buttonWrapper.setAttribute('data-tooltip', 'Mass Unsubscribe');

  const buttonContainer = document.createElement('a');
  buttonContainer.id = 'mass-unsubscribe-btn';
  buttonContainer.className = 'FH';
  buttonContainer.setAttribute('role', 'button');
  buttonContainer.setAttribute('tabindex', '0');
  buttonContainer.setAttribute('aria-label', 'Mass Unsubscribe');

  buttonContainer.innerHTML = `
    <svg class="Xy" viewBox="0 0 24 24" width="24" height="24" fill="#5f6368">
      <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
      <path d="M14 14h8v2h-8z" fill="#ea4335"/>
    </svg>
  `;

  buttonContainer.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    chrome.runtime.sendMessage({ action: 'openSidePanel' });
  });

  buttonWrapper.appendChild(buttonContainer);
  settingsContainer.parentElement.insertBefore(buttonWrapper, settingsContainer);
}

setTimeout(injectUnsubscribeButton, 2000);

const observer = new MutationObserver(() => {
  if (!document.getElementById('mass-unsubscribe-btn')) {
    injectUnsubscribeButton();
  }
});

observer.observe(document.body, {
  childList: true,
  subtree: true
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'scanSubscriptions') {
    quickScanInbox().then(subscriptions => {
      sendResponse({
        subscriptions: subscriptions,
        userEmail: getUserEmail()
      });
    });
    return true;
  }

  if (request.action === 'unsubscribe') {
    unsubscribeFromSender(request.email, request.unsubscribeUrl, request.deleteEmails)
      .then(result => {
        sendResponse(result);
      });
    return true;
  }
});
