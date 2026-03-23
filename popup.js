document.addEventListener('DOMContentLoaded', async () => {
  const toggle = document.getElementById('site-toggle');
  const siteLabel = document.getElementById('current-site');
  const statusPill = document.getElementById('status-pill');
  const optionsLink = document.getElementById('options-link');

  // Open extension options page
  optionsLink.addEventListener('click', (e) => {
    e.preventDefault();
    chrome.runtime.openOptionsPage();
  });

  // Get current tab hostname
  let hostname = '';
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab && tab.url) {
      hostname = new URL(tab.url).hostname;
    }
  } catch (e) {}

  siteLabel.textContent = hostname || 'Unknown site';

  if (!hostname) {
    toggle.disabled = true;
    updateUI(false);
    return;
  }

  // Load disabled sites list
  chrome.storage.sync.get({ disabledSites: [] }, (res) => {
    const isDisabled = res.disabledSites.includes(hostname);
    toggle.checked = !isDisabled;
    updateUI(!isDisabled);
  });

  // Handle toggle
  toggle.addEventListener('change', () => {
    const enabled = toggle.checked;
    updateUI(enabled);

    chrome.storage.sync.get({ disabledSites: [] }, (res) => {
      let sites = res.disabledSites;
      if (enabled) {
        sites = sites.filter(s => s !== hostname);
      } else {
        if (!sites.includes(hostname)) {
          sites.push(hostname);
        }
      }
      chrome.storage.sync.set({ disabledSites: sites });
    });
  });

  function updateUI(enabled) {
    if (enabled) {
      statusPill.textContent = 'Enabled';
      statusPill.className = 'status-pill enabled';
    } else {
      statusPill.textContent = 'Disabled';
      statusPill.className = 'status-pill disabled';
    }
  }
});
