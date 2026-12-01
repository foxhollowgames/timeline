/* Wayfinder analytics. On by default, except that a browser with a European time zone (EEA, UK or
   Switzerland), or with no readable time zone or storage, is asked first and makes no Google request
   until the visitor accepts. A saved decline never expires. Global Privacy Control, automated browsers
   and browsers marked internal with ?qa=1 (undone with ?qa=0) are never counted. */
(() => {
  'use strict';
  if (window.wayfinderAnalytics) return;
  const id = 'G-DB54M9BCZM';
  const key = 'wayfinder.analytics-consent.v1';
  const lifetime = 180 * 24 * 60 * 60 * 1000;
  const production = ['wayfinder.josephnewelldesign.com', 'foxhollowgames.github.io'].includes(location.hostname);
  const params = new URLSearchParams(location.search);
  const verification = params.get('analytics_debug') === '1';
  const collectionMode = 'enabled'; // 'enabled', 'verification', or 'paused'.
  const eligible = production && collectionMode !== 'paused' && (collectionMode === 'enabled' || verification) && !navigator.webdriver && navigator.globalPrivacyControl !== true && !isInternal();
  const askFirst = needsPermission();
  let loaded = false;
  let storageBlocked = false;
  let choice = readChoice();
  window['ga-disable-' + id] = !isOn();

  function isInternal() {
    const internalKey = 'wayfinder.analytics-internal';
    const qa = params.get('qa');
    try {
      if (qa === '1') localStorage.setItem(internalKey, '1');
      if (qa === '0') localStorage.removeItem(internalKey);
      return params.has('qa') || localStorage.getItem(internalKey) === '1';
    } catch { return params.has('qa'); }
  }
  function needsPermission() {
    let zone = '';
    try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { /* Unknown: ask. */ }
    return !zone || /^(?:Europe\/|Arctic\/|Atlantic\/(?:Reykjavik|Canary|Madeira|Azores|Faroe)|Africa\/Ceuta|Asia\/(?:Nicosia|Famagusta)|Indian\/(?:Reunion|Mayotte)|America\/(?:Guadeloupe|Martinique|Cayenne|Marigot|St_Barthelemy|Miquelon))/.test(zone);
  }
  function isOn() {
    return eligible && (choice === 'accepted' || (choice === null && !askFirst && !storageBlocked));
  }
  function asking() { return eligible && choice === null && !isOn(); }
  function readChoice() {
    let raw;
    try { raw = localStorage.getItem(key); } catch { storageBlocked = true; return null; }
    try {
      const saved = JSON.parse(raw);
      if (saved && saved.value === 'declined') return 'declined';
      return saved && saved.value === 'accepted' && saved.expires > Date.now() ? 'accepted' : null;
    } catch { return null; }
  }
  function clearCookies() {
    for (const cookie of document.cookie.split(';')) {
      const name = cookie.split('=')[0].trim();
      if (!/^_ga(?:_|$)/.test(name)) continue;
      for (const domain of ['', '; domain=' + location.hostname]) {
        document.cookie = name + '=; Max-Age=0; path=/' + domain + '; SameSite=Lax';
      }
    }
  }
  function start() {
    if (loaded || !isOn()) return;
    loaded = true;
    window['ga-disable-' + id] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    const gtag = window.gtag;
    // Basic consent mode: the Google library only exists when this visitor may be counted.
    gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    gtag('set', 'ads_data_redaction', true);
    const sections = { bible: 'Bible', 'book-of-mormon': 'Book of Mormon', 'doctrine-and-covenants': 'Doctrine and Covenants', timeline: 'Timeline' };
    const section = location.pathname.split('/')[1];
    const path = Object.hasOwn(sections, section) ? '/' + section + '/' : '/';
    // Never use document.title, full location, referrer, searches, or chapter state.
    const config = {
      send_page_view: false,
      page_location: location.origin + path,
      page_referrer: '',
      page_title: 'Wayfinder' + (sections[section] ? ' | ' + sections[section] : ''),
      ignore_referrer: true,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_domain: location.hostname,
      cookie_path: '/',
      cookie_expires: 60 * 24 * 60 * 60,
      cookie_update: false,
      cookie_flags: 'SameSite=Lax;Secure'
    };
    if (verification) Object.assign(config, { debug_mode: true, traffic_type: 'verification' });
    // Apply privacy settings globally BEFORE any Google bootstrap can initialize a destination.
    gtag('set', config);
    gtag('js', new Date());
    gtag('config', id, config);
    gtag('event', 'page_view', { send_to: id, page_location: config.page_location, page_referrer: '', page_title: config.page_title, ...(verification ? { debug_mode: true, traffic_type: 'verification' } : {}) });
    const script = document.createElement('script');
    script.async = true;
    script.referrerPolicy = 'no-referrer';
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(script);
  }
  function save(value) {
    choice = value;
    let saved = true;
    try { localStorage.setItem(key, JSON.stringify({ value, expires: Date.now() + lifetime })); } catch { saved = false; /* A choice still applies to this page if storage is unavailable. */ }
    if (value === 'declined') {
      window['ga-disable-' + id] = true;
      clearCookies();
      if (loaded && saved) { location.reload(); return; }
    } else start();
    show(false, true);
  }
  const style = document.createElement('style');
  style.textContent = `
    #wf-analytics-settings,#wf-analytics-panel{font:14px/1.5 system-ui,sans-serif;color:#142b3b;background:#fff;border:1px solid #647580;border-radius:6px;box-sizing:border-box}
    #wf-analytics-settings{position:fixed;bottom:8px;left:8px;z-index:10000;padding:7px 10px;cursor:pointer;min-height:36px}
    #wf-analytics-settings[hidden]{display:none}
    #wf-analytics-menu-item{display:block;margin-top:12px}
    #wf-analytics-panel{position:fixed;left:12px;bottom:54px;width:min(440px,calc(100vw - 24px));max-height:calc(100dvh - 76px);overflow:auto;z-index:10001;padding:18px;box-shadow:0 4px 24px #0004}
    #wf-analytics-panel[hidden]{display:none}
    #wf-analytics-panel h2{font:700 18px/1.3 system-ui,sans-serif;margin:0 0 8px;padding-right:40px;color:#142b3b}
    #wf-analytics-panel #wf-analytics-close{position:absolute;top:8px;right:8px;margin:0;width:44px;min-height:44px;padding:0;font:400 24px/1 system-ui,sans-serif;background:transparent;border-color:transparent}
    #wf-analytics-panel #wf-analytics-close:hover{border-color:#647580}
    #wf-analytics-panel p{margin:8px 0}
    #wf-analytics-panel a{color:#174c72;text-decoration:underline}
    #wf-analytics-panel button{font:600 14px/1.4 system-ui,sans-serif;min-height:44px;padding:9px 14px;background:#edf3f6;color:#142b3b;border:1px solid #647580;border-radius:4px;cursor:pointer;margin:8px 8px 0 0}
    #wf-analytics-panel button:focus-visible,#wf-analytics-settings:focus-visible,#wf-analytics-panel a:focus-visible{outline:3px solid #1769a5;outline-offset:3px}
  `;
  document.head.append(style);
  const settings = document.createElement('button');
  settings.id = 'wf-analytics-settings';
  settings.type = 'button';
  settings.textContent = 'Analytics choices';
  settings.setAttribute('aria-controls', 'wf-analytics-panel');
  const panel = document.createElement('section');
  panel.id = 'wf-analytics-panel';
  panel.setAttribute('aria-labelledby', 'wf-analytics-title');
  panel.innerHTML = `<h2 id="wf-analytics-title">Analytics</h2><p>Wayfinder uses Google Analytics cookies to understand visits to the home page, each volume, and the timeline. Google receives a browser identifier and basic visit information, and processes your IP address to deliver the service.</p><p>We do not send search text, chapters read, URL queries or fragments, or referring page addresses. Advertising features are disabled. Google Analytics may also record basic session and engagement information.</p><p>Visits are counted unless you decline. If your browser's time zone is in Europe, we ask first and count visits only if you accept. Browsers that send Global Privacy Control are never counted.</p><p>You can decline and still use everything, or change your choice here at any time. A decline stays saved in this browser; an acceptance lasts six months. Declining stops future collection; it does not erase data already sent.</p><p><a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Google privacy policy</a></p>`;
  // Says what applies to this browser right now.
  const status = document.createElement('p');
  status.setAttribute('aria-live', 'polite');
  panel.append(status);
  function statusText() {
    if (!eligible) return 'This browser is not counted.';
    if (isOn()) return 'Your visits are being counted.';
    return choice === 'declined' ? 'You declined. Your visits are not counted.' : 'May we count your visits? Nothing is sent to Google unless you accept.';
  }
  const accept = document.createElement('button');
  accept.type = 'button'; accept.textContent = 'Accept analytics'; accept.addEventListener('click', () => save('accepted'));
  const decline = document.createElement('button');
  decline.type = 'button'; decline.textContent = 'Decline analytics'; decline.addEventListener('click', () => save('declined'));
  panel.append(accept, decline);
  // A visible way to close the panel without changing the saved choice.
  const close = document.createElement('button');
  close.id = 'wf-analytics-close'; close.type = 'button'; close.textContent = '×';
  close.setAttribute('aria-label', 'Close analytics choices');
  close.addEventListener('click', () => show(false, true));
  panel.prepend(close);
  // After a choice, the shared settings menu holds the control. Pages without that menu keep the floating button.
  const menuPanel = document.querySelector ? document.querySelector('.settings-panel') : null;
  let menuItem = null;
  const menuButton = menuPanel && menuPanel.closest ? menuPanel.closest('.settings-menu')?.querySelector('.settings-button') : null;
  if (menuPanel) {
    menuItem = document.createElement('button');
    menuItem.id = 'wf-analytics-menu-item';
    menuItem.type = 'button';
    menuItem.className = 'source-details-button';
    menuItem.textContent = 'Analytics choices';
    menuItem.setAttribute('aria-controls', 'wf-analytics-panel');
    menuItem.addEventListener('click', () => show(true, true));
    menuPanel.append(menuItem);
  }
  function show(open, moveFocus = false) {
    panel.hidden = !open;
    status.textContent = statusText();
    settings.hidden = choice !== null && menuItem !== null;
    for (const trigger of [settings, menuItem]) if (trigger) trigger.setAttribute('aria-expanded', String(open));
    if (!moveFocus) return;
    if (open) accept.focus();
    else (settings.hidden ? menuButton || menuItem : settings).focus();
  }
  settings.addEventListener('click', () => show(panel.hidden, true));
  panel.addEventListener('keydown', event => { if (event.key === 'Escape') show(false, true); });
  document.body.append(settings, panel);
  show(asking());
  window.addEventListener('storage', event => {
    if (event.key !== key && event.key !== null) return;
    choice = readChoice();
    if (!isOn()) {
      window['ga-disable-' + id] = true;
      clearCookies();
      if (loaded) location.reload();
    } else start();
    show(asking());
  });
  window.wayfinderAnalytics = Object.freeze({ openChoices() { show(true, true); } });
  if (!isOn()) clearCookies();
  start();
})();
