"use strict";
(() => {
  const toggle = document.getElementById("toggle");
  const statusLabel = document.getElementById("status-label");
  function updateUI(enabled) {
    toggle.checked = enabled;
    statusLabel.textContent = enabled ? "Enabled" : "Disabled";
  }
  chrome.runtime.sendMessage({ type: "GET_STATE" }, (response) => {
    if (response)
      updateUI(response.enabled);
  });
  toggle.addEventListener("change", () => {
    const enabled = toggle.checked;
    chrome.runtime.sendMessage({ type: "SET_STATE", enabled }, (response) => {
      if (response)
        updateUI(response.enabled);
    });
  });
})();
