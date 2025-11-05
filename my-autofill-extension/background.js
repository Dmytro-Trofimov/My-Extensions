// Отримує команду від гарячої клавіші
chrome.commands.onCommand.addListener((command) => {
  if (command === "run-autofill") {
    runAutofill();
  }
});

// Отримує клік із popup
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === "run-autofill") {
    runAutofill();
  }
});

function runAutofill() {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    chrome.tabs.sendMessage(tabs[0].id, { action: "fillForm" });
  });
}
