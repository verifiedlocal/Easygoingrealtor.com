// Remembers, in this browser only, how the visitor reached the site, and adds it to a form when they send one.
(function () {
  var KEY = 'egr-src', DAYS = 90, store = null;
  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY) || 'null');
      return s && s.first && Date.now() - s.first.t < DAYS * 864e5 ? s : null;
    } catch (e) { return null; }
  }
  var SITES = [
    [/(^|\.)parkwayfields\.com$/, 'Parkway Fields website'], [/^(mail|mail-.*)\.google\.|(^|\.)gm$/, 'Email (Gmail)'],
    [/(^|\.)google\.[a-z.]+$|googlequicksearchbox/, 'Google search or Maps'], [/(^|\.)bing\.com$/, 'Bing search'],
    [/(^|\.)duckduckgo\.com$/, 'DuckDuckGo search'], [/(^|\.)yahoo\.com$/, 'Yahoo'],
    [/(^|\.)(facebook\.com|fb\.com|fb\.me)$/, 'Facebook'], [/(^|\.)instagram\.com$/, 'Instagram'],
    [/(^|\.)nextdoor\.com$/, 'Nextdoor'], [/(^|\.)(youtube\.com|youtu\.be)$/, 'YouTube'],
    [/(^|\.)(linkedin\.com|lnkd\.in)$/, 'LinkedIn'], [/(^|\.)tiktok\.com$/, 'TikTok'],
    [/(^|\.)zillow\.com$/, 'Zillow'], [/(^|\.)realtor\.com$/, 'Realtor.com'], [/(^|\.)utahrealestate\.com$/, 'UtahRealEstate.com'],
    [/(^|\.)(chatgpt\.com|openai\.com)$/, 'ChatGPT'], [/(^|\.)claude\.ai$/, 'Claude'], [/(^|\.)perplexity\.ai$/, 'Perplexity']
  ];
  var clean = function (v) { return String(v || '').replace(/[^\w .,&+-]+/g, ' ').trim().slice(0, 60); };

  function detect() {
    var q = new URLSearchParams(location.search), ua = navigator.userAgent, host = '';
    try { host = new URL(document.referrer).hostname.toLowerCase().replace(/^www\./, ''); } catch (e) {}
    var here = location.hostname.replace(/^www\./, '');
    var utm = [clean(q.get('utm_source')), clean(q.get('utm_medium')), clean(q.get('utm_campaign'))].filter(Boolean);
    if (utm.length) return 'Tracked link: ' + utm.join(', ');
    if (q.get('gclid') || q.get('gbraid') || q.get('wbraid')) return 'Google ad';
    if (q.get('msclkid')) return 'Bing ad';
    if (host === here) return null; // moving around inside the site
    if (/Instagram/.test(ua)) return 'Instagram';
    if (/FBAN|FBAV/.test(ua) || (q.get('fbclid') && !host)) return 'Facebook or Instagram';
    for (var i = 0; host && i < SITES.length; i++) if (SITES[i][0].test(host)) return SITES[i][1];
    return host ? clean(host) : '';
  }

  try {
    var from = detect();
    store = load();
    if (from !== null) {
      var visit = { s: from, p: location.pathname.slice(0, 80), t: Date.now() };
      if (!store) store = { first: visit };
      else if (from) store.last = visit; // a later visit with no known source doesn't erase one we know
      localStorage.setItem(KEY, JSON.stringify(store));
    }
  } catch (e) {}

  function say(v) {
    var d = new Date(v.t).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    return (v.s || 'Unknown (typed the address, or tapped a link in a text, email or app)') + ', ' + d + ', first page ' + v.p;
  }
  // Returns a copy of the form's answers with the source added.
  window.egrSource = function (data) {
    var out = {}, k; for (k in data) out[k] = data[k];
    try {
      if (store) {
        out.source = say(store.first) + (store.last ? ' | Came back from: ' + say(store.last) : '');
      }
    } catch (e) {}
    return out;
  };
  // Copies a lead to the client desk. If this fails, the sheet and email still have it.
  window.egrDesk = function (body) {
    var url = window.EGR_DESK_URL; if (!url) return;
    try { if (navigator.sendBeacon && navigator.sendBeacon(url, body)) return; } catch (e) {}
    try { fetch(url, { method: 'POST', mode: 'no-cors', keepalive: true, body: body }).catch(function () {}); } catch (e) {}
  };
})();
