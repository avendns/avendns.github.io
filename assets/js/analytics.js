(() => {
  const configured = document.querySelector('meta[name="aven-analytics"]')?.content;
  if (!configured || navigator.globalPrivacyControl === true || navigator.doNotTrack === '1') return;

  let backend;
  try { backend = new URL(configured); }
  catch { return; }
  if (backend.protocol !== 'https:' || !crypto.randomUUID) return;

  const day = new Date().toISOString().slice(0, 10);
  let browserId;
  try {
    if (sessionStorage.getItem('aven-analytics-reported') === day) return;
    const stored = JSON.parse(localStorage.getItem('aven-analytics-browser') || 'null');
    if (stored?.day === day && /^[a-f0-9]{32}$/.test(stored.id)) browserId = stored.id;
  } catch { /* Continue without storage where it is unavailable. */ }

  if (!browserId) {
    browserId = crypto.randomUUID().replaceAll('-', '');
    try { localStorage.setItem('aven-analytics-browser', JSON.stringify({ day, id: browserId })); }
    catch { /* This page can still be counted. */ }
  }

  function recordVisit() {
    if (document.visibilityState !== 'visible') return;
    document.removeEventListener('visibilitychange', recordVisit);
    fetch(new URL('/visit', backend), {
      method: 'POST',
      body: browserId,
      mode: 'no-cors',
      credentials: 'omit',
      keepalive: true,
      referrerPolicy: 'no-referrer'
    }).then(() => {
      try { sessionStorage.setItem('aven-analytics-reported', day); }
      catch { /* Server-side deduplication remains active. */ }
    }).catch(() => { /* An unavailable counter must never affect the website. */ });
  }

  document.addEventListener('visibilitychange', recordVisit);
  recordVisit();
})();
