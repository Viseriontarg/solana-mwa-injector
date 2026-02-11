const toggle = document.getElementById('toggle') as HTMLInputElement;
const statusLabel = document.getElementById('status-label') as HTMLSpanElement;

function updateUI(enabled: boolean) {
  toggle.checked = enabled;
  statusLabel.textContent = enabled ? 'Enabled' : 'Disabled';
}

// Load current state
chrome.runtime.sendMessage({ type: 'GET_STATE' }, (response) => {
  if (response) updateUI(response.enabled);
});

// Handle toggle
toggle.addEventListener('change', () => {
  const enabled = toggle.checked;
  chrome.runtime.sendMessage({ type: 'SET_STATE', enabled }, (response) => {
    if (response) updateUI(response.enabled);
  });
});
