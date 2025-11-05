document.getElementById("run").addEventListener("click", () => {
  chrome.runtime.sendMessage({ action: "run-autofill" });
});
