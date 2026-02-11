/**
 * Background service worker — manages extension enable/disable state.
 */

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.set({ enabled: true });
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'GET_STATE') {
    chrome.storage.local.get({ enabled: true }, (result) => {
      sendResponse({ enabled: result.enabled });
    });
    return true; // async sendResponse
  }

  if (message.type === 'SET_STATE') {
    chrome.storage.local.set({ enabled: message.enabled }, () => {
      sendResponse({ enabled: message.enabled });
    });
    return true;
  }
});
