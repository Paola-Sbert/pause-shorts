chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if(changeInfo.status === 'complete'){
    chrome.tabs.sendMessage(tabId, 'what-time-is-it', (response) => {
      if (chrome.runtime.lastError) {
        console.log("El receptor no estaba listo, no pasa nada, lo intento luego.");
      } else {
        console.log("Mensaje enviado con éxito!");
        console.log(response);
      }
    });    
  }
})

