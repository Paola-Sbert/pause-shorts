function saveDefaultValues() {
  chrome.storage.sync.set({ thresholdMinutes: 5 });
}

chrome.runtime.onInstalled.addListener(saveDefaultValues);

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "closeTab") {
    chrome.tabs.remove(sender.tab.id);
  }
});
