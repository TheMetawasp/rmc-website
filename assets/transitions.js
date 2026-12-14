(function(){
  function setActiveNav(){
    try{
      let path = (window.location.pathname.split('/').pop() || 'index.html');
      if(path === 'index.html') path = './';
      document.querySelectorAll('.nav a').forEach(a=>a.classList.remove('active'));
      document.querySelectorAll('.nav a[href="'+path+'"]').forEach(a=>a.classList.add('active'));
      // Mark parents for dropdowns
      document.querySelectorAll('.has-dropdown').forEach(d=>{
        const any = d.querySelector('.dropdown a.active');
        if(any) d.querySelector('.nav-link')?.classList.add('active');
      });
    }catch(e){}
  }

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mobile hamburger menu
  (function(){
    const topbar = document.querySelector('.topbar');
    const btn = document.querySelector('.nav-toggle');
    if(!topbar || !btn) return;
    const setOpen = (open)=>{
      topbar.classList.toggle('nav-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    btn.addEventListener('click', ()=> setOpen(!topbar.classList.contains('nav-open')));
    document.addEventListener('keydown', e=>{ if(e.key === 'Escape') setOpen(false); });
    window.addEventListener('resize', ()=>{ if(window.innerWidth > 980) setOpen(false); });
  })();

  // Footer world clocks (Nairobi / Lagos / New York)
  (function(){
    const clocks = document.querySelectorAll('.clock[data-tz]');
    if(!clocks.length) return;
    const tick = ()=>{
      const now = new Date();
      clocks.forEach(c=>{
        try{
          const tz = c.getAttribute('data-tz');
          c.querySelector('.clock-time').textContent = now.toLocaleTimeString('en-GB',{timeZone:tz,hour:'2-digit',minute:'2-digit'});
          c.querySelector('.clock-day').textContent = now.toLocaleDateString('en-GB',{timeZone:tz,weekday:'short'});
        }catch(e){}
      });
    };
    tick(); setInterval(tick, 20000);
  })();

  // Page fade-in
  document.documentElement.classList.add('js');
  if(!prefersReduced){
    let shown=false;
    const show=()=>{ if(shown) return; shown=true; document.documentElement.classList.add('page-in'); setActiveNav(); };
    window.requestAnimationFrame(show);
    window.setTimeout(show, 120);              // fallback: frames can be paused in embedded/background views
    window.addEventListener('load', show);
  }else{
    document.documentElement.classList.add('page-in');
  setActiveNav();
  }

  window.addEventListener('pageshow', ()=>{
    document.documentElement.classList.remove('page-out');
    document.documentElement.classList.add('page-in');
  });

  // Email links: open the visitor's mail app without blanking the page, and
  // show the address as a fallback for visitors with no mail app set up.
  const inFrame = (()=>{ try{ return window.self !== window.top; }catch(e){ return true; } })();
  function showMailToast(addr){
    let t = document.getElementById('mail-toast');
    if(!t){
      t = document.createElement('div');
      t.id = 'mail-toast'; t.className = 'mail-toast'; t.setAttribute('role','status');
      t.innerHTML = '<div class="mail-toast-text"><strong>Opening your email app…</strong>'+
        '<span>If nothing opens, email us at <a class="mail-toast-addr"></a></span></div>'+
        '<button type="button" class="mail-toast-copy">Copy address</button>'+
        '<button type="button" class="mail-toast-close" aria-label="Close">×</button>';
      document.body.appendChild(t);
      t.querySelector('.mail-toast-close').addEventListener('click', ()=>t.classList.remove('show'));
      t.querySelector('.mail-toast-copy').addEventListener('click', function(){
        try{ navigator.clipboard.writeText(t.dataset.addr); }catch(e){}
        this.textContent = 'Copied';
      });
    }
    t.dataset.addr = addr;
    const a = t.querySelector('.mail-toast-addr'); a.textContent = addr; a.href = 'mailto:'+addr;
    t.querySelector('.mail-toast-copy').textContent = 'Copy address';
    t.classList.add('show');
    clearTimeout(showMailToast._t); showMailToast._t = setTimeout(()=>t.classList.remove('show'), 9000);
  }
  function handleMailto(e, href){
    const addr = decodeURIComponent(href.slice(7).split('?')[0]) || 'info@rmc-advocates.com';
    showMailToast(addr);
    if(inFrame){
      // Inside an embedded preview a mailto would replace the frame with a blank page
      e.preventDefault();
      try{ window.open(href, '_blank', 'noopener'); }catch(err){}
    }
  }

  window.rmcOpenMail = function(href){
    const addr = decodeURIComponent(href.slice(7).split('?')[0]) || 'info@rmc-advocates.com';
    showMailToast(addr);
    if(inFrame){ try{ window.open(href, '_blank', 'noopener'); }catch(err){} }
    else { window.location.href = href; }
  };

  // Crossfade on internal navigation (static site)
  document.addEventListener('click', function(e){
    const a = e.target.closest('a[href]');
    if(!a) return;

    const href = a.getAttribute('href') || '';
    if(a.target === '_blank' || a.hasAttribute('download')) return;
    if(href.startsWith('mailto:')){ handleMailto(e, href); return; }
    if(href.startsWith('https://wa.me')){
      e.preventDefault();
      const w = window.open(href, '_blank', 'noopener');
      if(!w) window.location.href = href;
      return;
    }
    if(href.startsWith('tel:')) return;

    // In-page anchors: smooth scroll
    if(href.startsWith('#')){
      const el = document.querySelector(href);
      if(el){
        e.preventDefault();
        if(window.__lenis) window.__lenis.scrollTo(el, {offset:-90, duration:1.4});
        else el.scrollIntoView({behavior: prefersReduced ? 'auto' : 'smooth', block:'start'});
        history.pushState(null,'',href);
      }
      return;
    }

    // Only handle same-folder html navigation
    const isHtml = href === './' || href.endsWith('.html') || (!href.includes(':') && !href.includes('/') && href.length);
    if(!isHtml) return;
    if(prefersReduced) return;

    e.preventDefault();
    document.documentElement.classList.add('page-out');
    window.setTimeout(()=>{ window.location.href = href; }, 180);
  }, true);

  /* ---------- Gliding scroll (desktop mouse / trackpad only) ---------- */
  (function(){
    if(prefersReduced || !window.Lenis) return;
    if(!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;   // phones keep native touch scrolling
    try{
      const lenis = new Lenis({
        lerp: 0.075,              // lower = longer, silkier glide
        wheelMultiplier: 0.95,
        smoothWheel: true,
        autoRaf: true,
        prevent: node => !!(node.closest && node.closest('[data-lenis-prevent], textarea, select, .gz-index-list, .dropdown, .mini-bar .nav'))
      });
      window.__lenis = lenis;
    }catch(e){}
  })();

  /* ---------- Compact header that appears once the main header scrolls away ---------- */
  (function(){
    const topbar = document.querySelector('.topbar');
    const nav = topbar && topbar.querySelector('.nav');
    if(!topbar || !nav) return;
    const bar = document.createElement('div');
    bar.className = 'mini-bar';
    bar.innerHTML =
      '<div class="container mini-inner">' +
        '<a class="mini-brand" href="./"><img src="assets/rmc_emblem.png" alt="">' +
          '<span class="mini-words"><span class="mini-name">Rodgers Mwangi &amp; Company</span><span class="mini-sub">Advocates</span></span></a>' +
        '<button class="mini-toggle" type="button" aria-label="Open menu" aria-expanded="false"><span></span><span></span><span></span></button>' +
      '</div>';
    const navClone = nav.cloneNode(true);
    navClone.removeAttribute('id');
    navClone.setAttribute('aria-label', 'Primary navigation');
    navClone.classList.add('mini-nav');
    bar.querySelector('.mini-inner').insertBefore(navClone, bar.querySelector('.mini-toggle'));
    document.body.appendChild(bar);
    const toggle = bar.querySelector('.mini-toggle');
    const setOpen = open => {
      bar.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    toggle.addEventListener('click', () => setOpen(!bar.classList.contains('open')));
    document.addEventListener('keydown', e => { if(e.key === 'Escape') setOpen(false); });
    let shown = null;
    const update = () => {
      const show = window.scrollY > (topbar.offsetTop + topbar.offsetHeight - 4);
      if(show === shown) return;
      shown = show;
      bar.classList.toggle('show', show);
      bar.inert = !show;
      if(!show) setOpen(false);
    };
    bar.inert = true;
    window.addEventListener('scroll', update, {passive:true});
    window.addEventListener('resize', update);
    update();
  })();

  /* ---------- Gold reading-progress line and back-to-top ---------- */
  (function(){
    const prog = document.createElement('div');
    prog.className = 'scroll-progress'; prog.setAttribute('aria-hidden', 'true');
    prog.innerHTML = '<span></span>';
    const top = document.createElement('button');
    top.className = 'to-top'; top.type = 'button'; top.setAttribute('aria-label', 'Back to top');
    top.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M6 14l6-6 6 6"/></svg>';
    document.body.appendChild(prog); document.body.appendChild(top);
    const bar = prog.firstChild;
    let ticking = false;
    const update = () => {
      ticking = false;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      top.classList.toggle('show', window.scrollY > 900);
    };
    window.addEventListener('scroll', () => { if(!ticking){ ticking = true; requestAnimationFrame(update); } }, {passive:true});
    window.addEventListener('resize', update);
    update();
    top.addEventListener('click', () => {
      if(window.__lenis) window.__lenis.scrollTo(0, {duration:1.6});
      else window.scrollTo({top:0, behavior: prefersReduced ? 'auto' : 'smooth'});
    });
  })();

  if(prefersReduced) return;

  // Auto-tag common blocks for reveal (all pages)
  const autoSelectors = [
    'main > section',
    '.section',
    '.card',
    '.practice-card',
    '.people-card',
    '.feature',
    '.split',
    '.map-embed',
    'footer'
  ];

  const nodes = new Set();
  autoSelectors.forEach(sel=>{
    document.querySelectorAll(sel).forEach(n=>nodes.add(n));
  });

  // Apply reveal class + stagger delay
  let i = 0;
  // Phones and tablets: show sections straight away (scroll-in animations make touch scrolling stutter)
  const touchDevice = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  nodes.forEach(el=>{
    if(touchDevice) return;
    if(el.classList.contains('hero') || el.closest('.hero')) return;
    // Very tall blocks (e.g. a full Gazette issue) can never be 12% visible, so show them straight away
    if(el.offsetHeight > window.innerHeight * 1.2 || el.closest('.gz-issue, .gz-hub')) return;
    el.classList.add('reveal');
    i++;
  });

  // Reveal observer
  let ioWorking = false;
  const io = new IntersectionObserver((entries)=>{
    ioWorking = true;
    // elements arriving together cascade in gently, top to bottom
    const arriving = entries.filter(en => en.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left);
    arriving.forEach((entry, k)=>{
      entry.target.style.setProperty('--reveal-delay', Math.min(k, 5) * 90 + 'ms');
      entry.target.classList.add('in');
      io.unobserve(entry.target);
    });
  }, {threshold: 0.08, rootMargin: '0px 0px -6% 0px'});

  document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
  // Fallback: never leave content hidden if the observer doesn't fire
  // (only when the observer is not running at all, e.g. some embedded previews)
  window.setTimeout(()=>{ if(!ioWorking) document.querySelectorAll('.reveal:not(.in)').forEach(el=>{
    const r=el.getBoundingClientRect(); if(r.top < window.innerHeight*1.5) el.classList.add('in');
  }); }, 1200);
  window.setTimeout(()=>{ if(!ioWorking) document.querySelectorAll('.reveal:not(.in)').forEach(el=>el.classList.add('in')); }, 4000);

  // Header shadow on scroll
  const topbar = document.querySelector('.topbar');
  if(topbar){
    const onScroll = ()=>{
      if(window.scrollY > 8) topbar.classList.add('scrolled');
      else topbar.classList.remove('scrolled');
    };
    window.addEventListener('scroll', onScroll, {passive:true});
    onScroll();
  }
})();