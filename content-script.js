console.log("Hola! Soy el content script y estoy vivo en YouTube Shorts");

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message === 'what-time-is-it') {
    sendResponse("SAYONARA SHORTS!");
  }
});