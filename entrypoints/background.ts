export default defineBackground(() => {
  console.log('Cortex background script loaded', { id: browser.runtime.id });

  // Handle keyboard shortcut command
  chrome.commands.onCommand.addListener(async (command) => {
    if (command === 'open-cortex') {
      // Get the active tab
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

      if (tab?.id) {
        // Send message to content script to open modal
        try {
          await chrome.tabs.sendMessage(tab.id, { type: 'OPEN_CORTEX' });
        } catch (error) {
          // Content script might not be loaded yet
          console.log('Could not send message to content script:', error);
        }
      }
    }
  });

  // Handle messages from content script
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'OPEN_OPTIONS') {
      chrome.runtime.openOptionsPage();
      sendResponse({ success: true });
    }
    return true; // Keep channel open for async response
  });
});
