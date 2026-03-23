(function() {
  let currentTarget = null;
  let isOverlayOpen = false;
  let activeBtn = null;
  let overlayEl = null;
  let textareaEl = null;
  let isPasswordVisible = false;

  // Configuration
  let autoShowSites = [];
  let disabledSites = [];
  
  // Load config
  chrome.storage.sync.get({ autoShowSites: [], disabledSites: [] }, (res) => {
    autoShowSites = res.autoShowSites;
    disabledSites = res.disabledSites;
  });

  // Listen for storage changes
  chrome.storage.onChanged.addListener((changes, namespace) => {
    if (changes.autoShowSites) {
      autoShowSites = changes.autoShowSites.newValue;
    }
    if (changes.disabledSites) {
      disabledSites = changes.disabledSites.newValue;
      // If current site just got disabled while overlay is open, close everything
      const hostname = window.location.hostname;
      if (disabledSites.includes(hostname)) {
        closeOverlay();
        hideButton();
      }
    }
  });

  function createOverlay() {
    if (overlayEl) return;
    overlayEl = document.createElement('div');
    overlayEl.id = 'tfhe-overlay';
    // Use innerHTML for quick injection
    overlayEl.innerHTML = `
      <div id="tfhe-container">
        <textarea id="tfhe-textarea"></textarea>
        <button id="tfhe-eye" title="Toggle Password Visibility">👁️</button>
      </div>
      <button class="tfhe-close" title="Close (Esc)">&#10005;</button>
    `;
    
    // Append to body
    document.body.appendChild(overlayEl);
    
    textareaEl = overlayEl.querySelector('#tfhe-textarea');
    const eyeBtn = overlayEl.querySelector('#tfhe-eye');
    const closeBtn = overlayEl.querySelector('.tfhe-close');
    
    // Toggle password visibility
    eyeBtn.addEventListener('click', (e) => {
      e.preventDefault();
      isPasswordVisible = !isPasswordVisible;
      if (isPasswordVisible) {
        textareaEl.classList.remove('tfhe-password');
        eyeBtn.textContent = '🙈';
      } else {
        textareaEl.classList.add('tfhe-password');
        eyeBtn.textContent = '👁️';
      }
      textareaEl.focus(); // keep focus in textarea after clicking eye
    });

    closeBtn.addEventListener('click', closeOverlay);

    const MIN_H = 58;
    const MAX_H = 106;
    function autoResize() {
      // Reset to minimum so scrollHeight recalculates correctly
      textareaEl.style.height = MIN_H + 'px';
      // Clamp between min and max so it never grows beyond 3 lines
      const clamped = Math.min(Math.max(textareaEl.scrollHeight, MIN_H), MAX_H);
      textareaEl.style.height = clamped + 'px';
    }

    // Sync from overlay to original field
    textareaEl.addEventListener('input', (e) => {
      autoResize();
      if (currentTarget && !currentTarget.readOnly) {
        currentTarget.value = e.target.value;
        currentTarget.dispatchEvent(new Event('input', { bubbles: true }));
        currentTarget.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });

    // Forward keyboard events so host scripts (like Google Autocomplete) can react
    ['keydown', 'keyup', 'keypress'].forEach(evtType => {
      textareaEl.addEventListener(evtType, (e) => {
        if (currentTarget && e.key !== 'Tab' && e.key !== 'Escape') {
          const clone = new KeyboardEvent(e.type, {
            key: e.key,
            code: e.code,
            location: e.location,
            ctrlKey: e.ctrlKey,
            shiftKey: e.shiftKey,
            altKey: e.altKey,
            metaKey: e.metaKey,
            repeat: e.repeat,
            bubbles: true,
            cancelable: true,
            composed: true,
            keyCode: e.keyCode,
            charCode: e.charCode,
            which: e.which
          });
          currentTarget.dispatchEvent(clone);
        }
      });
    });

    // Special Tab handling locally for the textarea
    textareaEl.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        // Return focus to the target just before the actual tab action occurs.
        // The browser will then execute the Tab sequence naturally from the original field.
        if (currentTarget) {
          currentTarget.focus();
        }
      }
    });
  }

  function showOverlay(target) {
    createOverlay();
    currentTarget = target;
    isOverlayOpen = true;
    
    // Sync from original field to overlay
    textareaEl.value = target.value;
    
    if (target.readOnly || target.disabled) {
      textareaEl.readOnly = true;
      textareaEl.classList.add('tfhe-readonly');
    } else {
      textareaEl.readOnly = false;
      textareaEl.classList.remove('tfhe-readonly');
    }

    const eyeBtn = overlayEl.querySelector('#tfhe-eye');
    if (target.type === 'password') {
      eyeBtn.classList.add('visible');
      isPasswordVisible = false;
      textareaEl.classList.add('tfhe-password');
      eyeBtn.textContent = '👁️';
    } else {
      eyeBtn.classList.remove('visible');
      textareaEl.classList.remove('tfhe-password');
    }
    
    overlayEl.style.display = 'flex';
    
    // We rely on CSS fixed positioning for the bottom center layout
    overlayEl.style.top = ''; 
    overlayEl.style.left = '';
    
    // Reset specific width override as we use CSS width now for a consistent wide pill
    textareaEl.style.width = '';

    hideButton();

    // Auto resize after setting display to flex so layout bounds exist
    textareaEl.style.height = '58px';
    const clamped = Math.min(Math.max(textareaEl.scrollHeight, 58), 106);
    textareaEl.style.height = clamped + 'px';

    // If target was focused, we can optionally focus the textarea to let user type directly.
    // We'll give it a slight delay so it registers safely.
    setTimeout(() => { textareaEl.focus(); }, 10);
  }

  function closeOverlay() {
    if (overlayEl) {
      overlayEl.style.display = 'none';
    }
    isOverlayOpen = false;
  }

  function showButton(target) {
    if (isOverlayOpen && currentTarget === target) return;
    hideButton();
    activeBtn = document.createElement('button');
    activeBtn.id = 'tfhe-button';
    activeBtn.textContent = '📝';
    activeBtn.title = 'Edit in Elongated View';
    
    const rect = target.getBoundingClientRect();
    // Position button floating to the right of the input
    activeBtn.style.top = (window.scrollY + rect.top + (rect.height / 2) - 14) + 'px'; 
    activeBtn.style.left = (window.scrollX + rect.right + 8) + 'px'; 
    
    activeBtn.addEventListener('mousedown', (e) => {
      e.preventDefault(); // prevent target from losing focus
      e.stopPropagation(); // FIX: Prevent the event from bubbling up to document and instantly closing
      showOverlay(target);
    });

    document.body.appendChild(activeBtn);
  }

  function hideButton() {
    if (activeBtn && activeBtn.parentNode) {
      activeBtn.parentNode.removeChild(activeBtn);
    }
    activeBtn = null;
  }

  function isValidTarget(target) {
    if (target.tagName === 'TEXTAREA') return true;
    if (target.tagName === 'INPUT') {
      const type = target.type.toLowerCase();
      // Only attach to textual input types
      return ['text', 'password', 'email', 'number', 'search', 'url', 'tel'].includes(type);
    }
    return false;
  }

  // Handle focusin on document to trigger the logic
  document.addEventListener('focusin', (e) => {
    const target = e.target;
    
    // Ignore clicks/focuses inside our own overlay
    if (overlayEl && overlayEl.contains(target)) return;

    // Check if the extension is disabled for this site
    const hostname = window.location.hostname;
    if (disabledSites.includes(hostname)) return;

    if (isValidTarget(target)) {
      if (isOverlayOpen && currentTarget !== target) {
        // If they click/tab into another field while overlay is open, automatically switch targets
        showOverlay(target);
        return;
      }

      const shouldAutoShow = autoShowSites.some(site => hostname === site || hostname.endsWith('.' + site));
      if (shouldAutoShow) {
        showOverlay(target);
      } else {
        showButton(target);
      }
    } else {
      // Focus went to a non-input element
      hideButton();
      if (isOverlayOpen) {
        closeOverlay();
      }
    }
  });

  // Catch dynamic position changes or scrolling for the button 
  // For simpler implementation, we might reposition or hide it
  window.addEventListener('scroll', () => {
    if (activeBtn) hideButton();
  });

  // Forward syncing: if the original input changes externally (e.g. JS script), update our textarea
  document.addEventListener('input', (e) => {
    if (isOverlayOpen && e.target === currentTarget && textareaEl && e.target !== textareaEl) {
      textareaEl.value = e.target.value;
    }
  });

  // Close when clicking outside
  document.addEventListener('mousedown', (e) => {
    if (overlayEl && overlayEl.contains(e.target)) return;
    if (activeBtn && activeBtn.contains(e.target)) return;
    if (e.target === currentTarget) return;

    hideButton();
    if (isOverlayOpen) {
      closeOverlay();
    }
  });

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      hideButton();
      closeOverlay();
    }
  });
})();
