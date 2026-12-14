/* RMC Advocates – Google Analytics 4 with prior consent (Data Protection Act, 2019).
   Nothing is loaded and no cookie is set until the visitor clicks "Accept".
   To switch analytics on, put the GA4 Measurement ID below (looks like G-AB12CD34EF). */
(function () {
  var GA_ID = 'G-TD5LCW66FS';
  var KEY = 'rmc_consent_v1';
  var ready = /^G-[A-Z0-9]{6,}$/.test(GA_ID) && GA_ID !== 'G-XXXXXXXXXX';
  if (!ready) return;

  var zh = (document.documentElement.lang || '').toLowerCase().indexOf('zh') === 0;
  var T = zh ? {
    text: '我们希望使用 Google Analytics 统计网站访问情况，以便改进网站。只有在您同意后才会设置分析 Cookie。',
    accept: '接受', reject: '拒绝', more: '隐私声明'
  } : {
    text: 'We would like to use Google Analytics to understand how visitors use this website so we can improve it. Analytics cookies are only set if you accept.',
    accept: 'Accept analytics', reject: 'Reject', more: 'Privacy Notice'
  };

  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  /* ---------- Google Analytics (loaded only after consent) ---------- */
  var loaded = false;
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  function track(name, params) { if (loaded) gtag('event', name, params || {}); }

  function loadGA() {
    if (loaded) return;
    loaded = true;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    window.gtag = gtag;
    gtag('js', new Date());
    /* Strip query strings and fragments: Gazette searches put names and title numbers in the address. */
    var ref = '';
    try { if (document.referrer) { var r = new URL(document.referrer); ref = r.origin + r.pathname; } } catch (e) {}
    gtag('config', GA_ID, {
      anonymize_ip: true, allow_google_signals: false, allow_ad_personalization_signals: false,
      page_location: location.origin + location.pathname,
      page_referrer: ref
    });
  }

  function clearGA() {
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (/^_ga/.test(n)) {
        var host = location.hostname.replace(/^www\./, '');
        ['', '; domain=.' + host, '; domain=' + location.hostname].forEach(function (d) {
          document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
        });
      }
    });
  }

  /* ---------- Lead and conversion events ---------- */
  function fromGazette() { try { return sessionStorage.getItem('rmc_gz') === '1'; } catch (e) { return false; } }
  function page() { return location.pathname.replace(/^\//, '') || 'index.html'; }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a, button');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    var on = a.getAttribute('onclick') || '';
    var p = { page: page(), after_gazette_search: fromGazette() };
    if (/rmcSend\(['"]email/.test(on)) { p.method = 'submit_instructions_email'; track('generate_lead', p); }
    else if (/rmcSend\(['"]whatsapp/.test(on)) { p.method = 'submit_instructions_whatsapp'; track('generate_lead', p); }
    else if (/^mailto:/i.test(href)) { p.method = 'email'; track('generate_lead', p); }
    else if (/wa\.me|whatsapp\.com/i.test(href)) { p.method = 'whatsapp'; track('generate_lead', p); }
    else if (/^tel:/i.test(href)) { p.method = 'phone'; track('generate_lead', p); }
    else if (/\.pdf(\?|$)/i.test(href) && /gazette/i.test(href)) { track('gazette_download', { page: page() }); }
    else if (/maps\.google|google\.[a-z.]+\/maps|goo\.gl\/maps/i.test(href)) { track('directions_click', { page: page() }); }
  }, true);

  /* Gazette searches: the search words are never sent (they may contain names or title numbers). */
  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (!f || f.id === 'intakeForm') return;
    if (/gazette/i.test(page()) || f.querySelector('input[type="search"], input[name="q"]')) {
      try { sessionStorage.setItem('rmc_gz', '1'); } catch (err) {}
      track('gazette_search', { page: page() });
    }
  }, true);

  /* ---------- Consent banner ---------- */
  function banner() {
    if (document.getElementById('rmc-consent')) return;
    var b = document.createElement('div');
    b.id = 'rmc-consent';
    b.setAttribute('role', 'dialog');
    b.setAttribute('aria-live', 'polite');
    b.setAttribute('aria-label', 'Analytics consent');
    b.innerHTML =
      '<p>' + T.text + ' <a href="privacy.html#cookies">' + T.more + '</a></p>' +
      '<div class="rmc-c-btns"><button type="button" data-c="reject">' + T.reject + '</button>' +
      '<button type="button" data-c="accept">' + T.accept + '</button></div>';
    var css = document.createElement('style');
    css.textContent =
      '#rmc-consent{position:fixed;left:16px;right:16px;bottom:16px;z-index:9999;max-width:760px;margin:0 auto;' +
      'background:#0f1f3a;color:#f4efe3;border:1px solid rgba(183,164,107,.55);border-radius:14px;padding:16px 18px;' +
      'box-shadow:0 12px 40px rgba(0,0,0,.35);display:flex;flex-wrap:wrap;gap:12px 18px;align-items:center;font:15px/1.5 Inter,system-ui,sans-serif}' +
      '#rmc-consent p{margin:0;flex:1 1 320px}#rmc-consent a{color:#d4b46a;text-decoration:underline}' +
      '.rmc-c-btns{display:flex;gap:10px;flex:0 0 auto}' +
      '#rmc-consent button{min-height:44px;padding:0 18px;border-radius:999px;font:600 14px Inter,system-ui,sans-serif;cursor:pointer;' +
      'border:1px solid #d4b46a;background:transparent;color:#f4efe3}' +
      '#rmc-consent button[data-c=accept]{background:#d4b46a;color:#0f1f3a}' +
      '#rmc-consent button:focus-visible{outline:3px solid #fff;outline-offset:2px}';
    document.head.appendChild(css);
    b.addEventListener('click', function (e) {
      var c = e.target.getAttribute && e.target.getAttribute('data-c');
      if (!c) return;
      set(c === 'accept' ? 'granted' : 'denied');
      if (c === 'accept') loadGA(); else clearGA();
      b.remove();
    });
    document.body.appendChild(b);
  }

  /* "Cookie settings" link: any element with data-cookie-settings reopens the banner. */
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-cookie-settings]');
    if (!t) return;
    e.preventDefault();
    set('');
    if (loaded) { clearGA(); }
    banner();
  });

  function start() {
    var c = get();
    if (c === 'granted') loadGA();
    else if (c !== 'denied') banner();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
