document.addEventListener('DOMContentLoaded', () => {
  const sitesEl = document.getElementById('sites');
  const saveBtn = document.getElementById('save');
  const statusEl = document.getElementById('status');
  
  // Load saved sites
  chrome.storage.sync.get({ autoShowSites: [] }, (res) => {
    sitesEl.value = res.autoShowSites.join('\n');
  });

  // Save sites
  saveBtn.addEventListener('click', () => {
    const text = sitesEl.value;
    const sites = text.split('\n')
                      .map(s => {
                        let clean = s.trim();
                        try {
                          if (clean.startsWith('http')) {
                            clean = new URL(clean).hostname;
                          }
                        } catch (e) {}
                        // remove trailing slashes if any
                        clean = clean.replace(/\/$/, "");
                        return clean;
                      })
                      .filter(s => s.length > 0);
                      
    chrome.storage.sync.set({ autoShowSites: sites }, () => {
      statusEl.style.display = 'inline-block';
      setTimeout(() => { 
        statusEl.style.display = 'none'; 
      }, 2500);
    });
  });
});
