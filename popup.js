document.getElementById('openGmail').addEventListener('click', async () => {
  const tabs = await chrome.tabs.query({ url: 'https://mail.google.com/*' });
  
  if (tabs.length > 0) {
    await chrome.tabs.update(tabs[0].id, { active: true });
    await chrome.windows.update(tabs[0].windowId, { focused: true });
  } else {
    await chrome.tabs.create({ url: 'https://mail.google.com/mail/u/0/' });
  }
  
  await chrome.sidePanel.open({ windowId: (await chrome.windows.getCurrent()).id });
  
  window.close();
});
