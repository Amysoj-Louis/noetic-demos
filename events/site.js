/* Thoranam Decor Studio: customer site (hash routes, booking wizard, receipt, tracking). */
(function () {
  'use strict';
  var app = document.getElementById('app');
  var lang = TH.load('lang', 'en') === 'ta' ? 'ta' : 'en';
  var DK = 'thoranam.v1.draft';
  var firstRender = true;

  /* ---------- extra text ---------- */
  Object.assign(TH.T.en, {
    'setupH': '{h} h setup', 'sum.title': 'Your quote', 'sum.venue': 'Venue charge: {v}', 'sum.travel': 'Travel: {a}', 'sum.free': 'Free',
    'sum.pick': 'Pick a date and venue to see the full price.',
    'visit.hours2': 'Open every day, {o} to {c}', 'visit.studio': 'Studio', 'visit.setups': 'Setups', 'visit.setups2': 'From {t}, every day',
    'visit.cap': 'Functions a day', 'visit.cap2': 'Up to {n}, one team each', 'adv.line': '{p}% advance: {a}', 'adv.short': '{p}% advance blocks the date',
    'd.notfound': 'This theme is not available right now.', 'd.back': 'All themes', 'd.photo': 'Photo {n} of {m}',
    'bk.when': 'Date and time', 'bk.where': 'Venue', 'bk.extras': 'Add-ons and notes', 'bk.you': 'Your details', 'bk.none': 'None',
    'bk.earliest': 'Earliest start for this theme: {t}. Setup takes {h} hours.', 'bk.pickdate': 'No date picked yet.', 'bk.timeph': 'Select time', 'bk.areaph': 'Select your area',
    'bk.notfit': 'Not for this theme', 'bk.slots': '{n} slots left', 'bk.slots1': '1 slot left', 'bk.photoadd': 'Add a photo', 'bk.photochg': 'Change photo',
    'bk.gotfull': 'That date just filled up. Pick another date.', 'bk.photoerr': 'Could not read that photo. Try a JPG or PNG.',
    'bk.setupline': 'Team sets up {s} to {r}', 'bk.min': 'Minimum {n} pieces',
    'budget.u5': 'Under ₹5,000', 'budget.5': '₹5,000 to 10,000', 'budget.10': '₹10,000 to 15,000', 'budget.15': '₹15,000 to 25,000', 'budget.25': '₹25,000 to 50,000', 'budget.50': 'Above ₹50,000',
    'idea.err': 'Tell us a little about the decor (10 letters or more).', 'idea.pick': 'Select', 'idea.another': 'Share another idea',
    'tr.leave': 'Team leaves the studio at {t}', 'tr.ready': 'Ready by {t}. Balance {b} after setup.', 'tr.conf': 'Advance {a} received', 'tr.mat': 'Flowers and materials packed for your function',
    'tr.teamnone': 'A team is assigned 2 days before the function.', 'tr.quoted': 'Quote sent: {a}. Reply on WhatsApp to book.', 'tr.when': '{d} at {t}', 'tr.live': 'This page updates when the studio changes your status.',
    'done.addons': 'Add-ons', 'done.method': 'Paid by {m}', 'done.demo': 'Demo booking: no payment was taken.',
    'home.idea': 'Have your own idea?', 'faq.more': 'More questions', 'nav.book': 'Book', 'tr.now': 'Now'
  });
  Object.assign(TH.T.ta, {
    'setupH': '{h} மணி setup', 'sum.title': 'உங்க quote', 'sum.venue': 'இட கட்டணம்: {v}', 'sum.travel': 'Travel: {a}', 'sum.free': 'இலவசம்',
    'sum.pick': 'முழு விலை பார்க்க தேதி, இடம் தேர்ந்தெடுங்க.',
    'visit.hours2': 'தினமும் {o} முதல் {c} வரை', 'visit.studio': 'Studio', 'visit.setups': 'அலங்காரம்', 'visit.setups2': 'தினமும் {t}-லிருந்து',
    'visit.cap': 'ஒரு நாளைக்கு விழா', 'visit.cap2': 'அதிகபட்சம் {n}, ஒவ்வொன்றுக்கும் ஒரு team', 'adv.line': '{p}% advance: {a}', 'adv.short': '{p}% advance கட்டினா தேதி உறுதி',
    'd.notfound': 'இந்த theme இப்போ கிடைக்காது.', 'd.back': 'எல்லா themes', 'd.photo': 'படம் {n} / {m}',
    'bk.when': 'தேதி & நேரம்', 'bk.where': 'இடம்', 'bk.extras': 'Add-ons & குறிப்பு', 'bk.you': 'உங்க விவரம்', 'bk.none': 'எதுவும் இல்லை',
    'bk.earliest': 'இந்த theme-க்கு குறைந்தபட்ச நேரம்: {t}. அலங்காரத்துக்கு {h} மணி நேரம் ஆகும்.', 'bk.pickdate': 'இன்னும் தேதி தேர்ந்தெடுக்கவில்லை.', 'bk.timeph': 'நேரம் தேர்ந்தெடுங்க', 'bk.areaph': 'உங்க பகுதி',
    'bk.notfit': 'இந்த theme-க்கு இல்லை', 'bk.slots': '{n} இடம் இருக்கு', 'bk.slots1': '1 இடம் தான் இருக்கு', 'bk.photoadd': 'படம் சேர்க்க', 'bk.photochg': 'படம் மாற்ற',
    'bk.gotfull': 'அந்த தேதி இப்போ full ஆகிவிட்டது. வேற தேதி பாருங்க.', 'bk.photoerr': 'அந்த படத்தை படிக்க முடியவில்லை. JPG அல்லது PNG முயற்சி பண்ணுங்க.',
    'bk.setupline': 'அலங்காரம் {s} முதல் {r} வரை', 'bk.min': 'குறைந்தது {n}',
    'budget.u5': '₹5,000-க்கு கீழ்', 'budget.5': '₹5,000 முதல் 10,000', 'budget.10': '₹10,000 முதல் 15,000', 'budget.15': '₹15,000 முதல் 25,000', 'budget.25': '₹25,000 முதல் 50,000', 'budget.50': '₹50,000-க்கு மேல்',
    'idea.err': 'அலங்காரம் பற்றி கொஞ்சம் சொல்லுங்க (குறைந்தது 10 எழுத்து).', 'idea.pick': 'தேர்ந்தெடுங்க', 'idea.another': 'இன்னொரு idea அனுப்பு',
    'tr.leave': 'Team {t}-க்கு studio-விலிருந்து கிளம்பும்', 'tr.ready': '{t}-க்குள் ரெடி. மீதி {b} அலங்காரம் முடிஞ்சதும்.', 'tr.conf': 'Advance {a} வந்தாச்சு', 'tr.mat': 'உங்க விழாவுக்கான பூ, பொருட்கள் pack ஆச்சு',
    'tr.teamnone': 'விழாவுக்கு 2 நாள் முன்னாடி team முடிவாகும்.', 'tr.quoted': 'Quote அனுப்பியாச்சு: {a}. Book பண்ண WhatsApp-ல பதில் சொல்லுங்க.', 'tr.when': '{d}, {t}', 'tr.live': 'Studio நிலையை மாற்றும்போது இந்த பக்கம் update ஆகும்.',
    'done.addons': 'Add-ons', 'done.method': '{m} மூலம் கட்டியது', 'done.demo': 'Demo booking: பணம் எதுவும் எடுக்கப்படவில்லை.',
    'home.idea': 'உங்க சொந்த idea இருக்கா?', 'faq.more': 'இன்னும் கேள்விகள்', 'nav.book': 'Book', 'tr.now': 'இப்போ'
  });

  function fill(s, v) {
    var cfg = TH.settings(), base = { pct: cfg.advancePct, max: cfg.maxPerDay };
    return String(s).replace(/\{(\w+)\}/g, function (m, n) { return v && v[n] != null ? v[n] : base[n] != null ? base[n] : m; });
  }
  function t(k, v) {
    return fill((TH.T[lang] && TH.T[lang][k]) || TH.T.en[k] || k, v);
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function occName(id) { var o = TH.occasion(id); return o ? (lang === 'ta' ? o.ta : o.en) : ''; }
  function venueName(id) { return t('venue.' + id); }
  function money(n) { return TH.money(n); }
  function fromPrice(n) { return lang === 'ta' ? '<span class="price">' + money(n) + ' <small>' + t('from') + '</small></span>' : '<span class="price"><small>' + t('from') + '</small>' + money(n) + '</span>'; }
  function dLong(s) { return TH.fmtDate(s, lang, { weekday: 'long', day: 'numeric', month: 'long' }); }
  function dShort(s) { return TH.fmtDate(s, lang, { weekday: 'short', day: 'numeric', month: 'short' }); }
  function hrs(h) { return String(h); }
  function digits(s) { return String(s || '').replace(/\D/g, '').replace(/^91(?=\d{10}$)/, ''); }
  function img(id, w, alt, attrs) { return '<img src="' + TH.img(id, w) + '" alt="' + esc(alt) + '" width="' + w + '" height="' + Math.round(w * 0.75) + '"' + (attrs || ' loading="lazy"') + '>'; }

  var toastEl = document.getElementById('toast'), toastTimer;
  function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 3800); }

  /* ---------- shell ---------- */
  var NAV = [['#/', 'nav.home'], ['#/themes', 'nav.themes'], ['#/idea', 'nav.idea'], ['#/track', 'nav.track'], ['#/about', 'nav.about'], ['#/faq', 'nav.faq'], ['#/policies', 'nav.policies']];
  function shell() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-t]').forEach(function (el) { el.textContent = t(el.getAttribute('data-t')); });
    var lb = document.getElementById('lang-btn');
    lb.textContent = t('lang'); lb.setAttribute('lang', lang === 'ta' ? 'en' : 'ta'); lb.setAttribute('aria-label', t('lang.label'));
    menuBtn.setAttribute('aria-label', t('menu'));
    document.getElementById('nav-list').innerHTML = NAV.map(function (n) { return '<li><a href="' + n[0] + '">' + t(n[1]) + '</a></li>'; }).join('');
    document.getElementById('nav-inline').innerHTML = NAV.slice(1, 6).map(function (n) { return '<a href="' + n[0] + '">' + t(n[1]) + '</a>'; }).join('');
    document.getElementById('foot-links').innerHTML = NAV.map(function (n) { return '<li><a href="' + n[0] + '">' + t(n[1]) + '</a></li>'; }).join('');
    var s = TH.settings();
    var fh = document.querySelector('.site-foot [data-t="visit.hours"]');
    if (fh) fh.textContent = t('visit.hours2', { o: TH.fmtTime(s.open), c: TH.fmtTime(s.close) });
  }
  function markNav(path) {
    var top = '#/' + (path.split('/')[1] || '');
    document.querySelectorAll('#nav-list a, #nav-inline a').forEach(function (a) {
      if (a.getAttribute('href') === top || (top === '#/theme' && a.getAttribute('href') === '#/themes')) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }
  var menuBtn = document.getElementById('menu-btn'), panel = document.getElementById('nav-panel');
  function closeMenu() { panel.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); }
  menuBtn.addEventListener('click', function () { var open = panel.hidden; panel.hidden = !open; menuBtn.setAttribute('aria-expanded', String(open)); if (open) { var a = panel.querySelector('a'); if (a) a.focus(); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { closeMenu(); menuBtn.focus(); } });
  document.getElementById('lang-btn').addEventListener('click', function () {
    lang = lang === 'ta' ? 'en' : 'ta'; TH.save('lang', lang); shell(); render({ keep: true });
  });
  document.getElementById('fab').addEventListener('click', function () { toast(t('wa.note')); });

  /* ---------- router ---------- */
  var ROUTES = [
    [/^\/?$/, home], [/^\/themes$/, catalogue], [/^\/theme\/([\w-]+)$/, detail], [/^\/book\/([\w-]+)(?:\/(\d))?$/, book],
    [/^\/done\/([\w-]+)$/, done], [/^\/track(?:\/([\w-]+))?$/, track], [/^\/idea$/, idea], [/^\/about$/, about], [/^\/faq$/, faqPage], [/^\/policies$/, policies]
  ];
  function parseHash() {
    var h = location.hash.replace(/^#/, '') || '/', q = {}, i = h.indexOf('?');
    if (i >= 0) { new URLSearchParams(h.slice(i + 1)).forEach(function (v, k) { q[k] = v; }); h = h.slice(0, i); }
    return { path: h, q: q };
  }
  function render(opt) {
    opt = opt || {};
    var r = parseHash(), m = null, fn = home;
    for (var i = 0; i < ROUTES.length; i++) { m = r.path.match(ROUTES[i][0]); if (m) { fn = ROUTES[i][1]; break; } }
    if (!m) m = [];
    closeMenu();
    var y = window.scrollY;
    document.getElementById('fab').hidden = /^\/book/.test(r.path);
    document.body.classList.toggle('has-bar', /^\/book/.test(r.path));
    fn(m[1], m[2], r.q);
    markNav(r.path);
    if (opt.keep) window.scrollTo(0, y);
    else {
      window.scrollTo(0, 0);
      if (!firstRender) { var h1 = app.querySelector('h1'); if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); } }
    }
    firstRender = false;
  }
  window.addEventListener('hashchange', function () { render(); });
  window.addEventListener('storage', function (e) {
    if (!e.key || e.key.indexOf('thoranam.v1.') !== 0 || e.key === DK) return;
    var p = parseHash().path;
    if (/^\/(track|themes|theme|$)/.test(p) || p === '/') render({ keep: true });
  });

  function divider() { return '<div class="divider" aria-hidden="true"><div class="bunting"></div></div>'; }
  function card(th) {
    return '<a class="tcard" href="#/theme/' + th.id + '"><div class="ph">' + img(th.imgs[0], 600, th.name + ' decor') +
      '<span class="pill pill-teal">' + esc(occName(th.occ)) + '</span>' + fromPrice(th.price) + '</div>' +
      '<div class="body"><h3>' + esc(th.name) + '</h3><p>' + esc(lang === 'ta' ? th.blurbTa : th.blurb) + '</p>' +
      '<div class="meta"><span><b>' + th.venues.map(venueName).join(' · ') + '</b></span><span>' + t('setupH', { h: hrs(th.setup) }) + '</span></div></div></a>';
  }
  function faqList(items) {
    return '<div class="faq">' + items.map(function (f) { return '<details><summary>' + esc(fill(lang === 'ta' ? f.ta_q : f.q)) + '</summary><p>' + esc(fill(lang === 'ta' ? f.ta_a : f.a)) + '</p></details>'; }).join('') + '</div>';
  }
  function visitBlock() {
    var s = TH.settings();
    return '<div class="visit"><div class="info-card"><h3>Thoranam Decor Studio</h3><p>' + t('visit.addr') + ' <span class="tag-sample">' + t('visit.sample') + '</span></p><p class="muted small">' + t('visit.by') + '</p></div>' +
      '<div class="info-card"><ul class="hours"><li><span>' + t('visit.studio') + '</span><b>' + TH.fmtTime(s.open) + ' to ' + TH.fmtTime(s.close) + '</b></li>' +
      '<li><span>' + t('visit.setups') + '</span><b>' + t('visit.setups2', { t: TH.fmtTime(s.setupFrom) }) + '</b></li>' +
      '<li><span>' + t('visit.cap') + '</span><b>' + t('visit.cap2', { n: s.maxPerDay }) + '</b></li></ul></div></div>';
  }

  /* ---------- home ---------- */
  function home() {
    document.title = 'Thoranam Decor Studio | Function decor in Madurai (sample)';
    var th = TH.themes(), s = TH.settings();
    var sig = th.filter(function (x) { return x.feat; });
    var zones = TH.ZONES.map(function (z) {
      var list = TH.areas().filter(function (a) { return a.zone === z.id; });
      var lo = Math.min.apply(null, list.map(function (a) { return a.charge; })), hi = Math.max.apply(null, list.map(function (a) { return a.charge; }));
      var range = hi === 0 ? t('sum.free') : (lo === hi ? '+' + money(lo) : '+' + money(lo) + ' to ' + money(hi));
      return '<div class="zone"><h3>' + (lang === 'ta' ? z.ta : z.en) + '<span>' + range + '</span></h3><ul>' + list.map(function (a) { return '<li>' + esc(a.name) + '</li>'; }).join('') + '</ul></div>';
    }).join('');
    app.innerHTML =
      '<section class="hero on-dark"><div class="wrap grid"><div>' +
        '<p class="kicker">' + t('hero.kicker') + '</p><h1>' + t('hero.title') + '</h1><p class="lead">' + t('hero.sub') + '</p>' +
        '<div class="ctas"><a class="btn btn-gold" href="#/themes">' + t('hero.cta') + '</a><a class="btn btn-ghost light" href="#/theme/' + (sig[0] ? sig[0].id : 'blush-ring') + '">' + t('hero.cta2') + '</a></div>' +
        '<ul class="hero-facts"><li>' + t('hero.f1') + '</li><li>' + t('hero.f2') + '</li><li>' + t('hero.f3') + '</li></ul></div>' +
        '<div class="fan">' +
          '<img src="' + TH.img('1741969494307-55394e3e4071', 600) + '" alt="Pink balloon ring backdrop for a birthday" width="600" height="800" fetchpriority="high">' +
          '<img src="' + TH.img('1789971649652-ae5dfeeaa7b4', 600) + '" alt="Fresh marigold and jasmine strings for a seemantham" width="600" height="800" fetchpriority="high">' +
          '<img src="' + TH.img('1745573673583-a51f665ae48e', 600) + '" alt="Reception stage with drapes and flowers" width="600" height="800">' +
        '</div></div></section><div class="scallop" aria-hidden="true"></div>' +

      '<section class="section"><div class="wrap"><div class="section-head"><h2>' + t('occ.title') + '</h2><p>' + t('occ.sub') + '</p></div><div class="occ-grid">' +
        TH.OCCASIONS.map(function (o) {
          var n = th.filter(function (x) { return x.occ === o.id; });
          var lo = n.length ? Math.min.apply(null, n.map(function (x) { return x.price; })) : 0;
          return '<a class="occ-card" href="#/themes?occ=' + o.id + '">' + img(o.img, 480, '') + '<span>' + (lang === 'ta' ? o.ta : o.en) + '<small>' + n.length + ' themes' + (lo ? ', ' + (lang === 'ta' ? money(lo) + ' ' + t('from') : t('from') + ' ' + money(lo)) : '') + '</small></span></a>';
        }).join('') + '</div></div></section>' + divider() +

      '<section class="section"><div class="wrap"><div class="section-head"><div class="row"><h2>' + t('sig.title') + '</h2><a class="more" href="#/themes">' + t('sig.all') + '</a></div><p>' + t('sig.sub') + '</p></div>' +
        '<div class="scroller" role="list">' + sig.map(function (x) { return '<div role="listitem">' + card(x) + '</div>'; }).join('') + '</div></div></section>' +

      '<section class="section tint"><div class="wrap"><div class="section-head"><h2>' + t('how.title') + '</h2></div><ol class="steps3">' +
        '<li><h3>' + t('how.1') + '</h3><p>' + t('how.1d') + '</p></li><li><h3>' + t('how.2') + '</h3><p>' + t('how.2d') + '</p></li><li><h3>' + t('how.3') + '</h3><p>' + t('how.3d') + '</p></li></ol></div></section>' +

      '<section class="section"><div class="wrap"><div class="section-head"><h2>' + t('add.title') + '</h2><p>' + t('add.sub') + '</p></div><div class="addon-strip">' +
        TH.addons().map(function (a) { return '<div class="addon-mini">' + img(a.img, 400, a.name) + '<b>' + esc(lang === 'ta' ? a.ta : a.name) + '</b><span>' + money(a.price) + (a.unit === 'piece' ? ' / pc' : '') + '</span></div>'; }).join('') +
        '</div></div></section>' + divider() +

      '<section class="section"><div class="wrap"><div class="section-head"><h2>' + t('area.title') + '</h2><p>' + t('area.sub') + '</p></div><div class="zones">' + zones + '</div></div></section>' +

      '<section class="section"><div class="wrap"><div class="callout on-dark"><div><h2>' + t('idea.title') + '</h2><p>' + t('idea.sub') + '</p></div><a class="btn btn-gold" href="#/idea">' + t('idea.cta') + '</a></div></div></section>' +

      '<section class="section"><div class="wrap"><div class="section-head"><h2>' + t('visit.title') + '</h2></div>' + visitBlock() + '</div></section>' + divider() +

      '<section class="section"><div class="wrap"><div class="section-head"><div class="row"><h2>' + t('faq.title') + '</h2><a class="more" href="#/faq">' + t('faq.all') + '</a></div></div>' + faqList(TH.FAQ.slice(0, 4)) + '</div></section>';
  }

  /* ---------- catalogue ---------- */
  var BUDGETS = [['', 'f.any'], ['u5', 'b.u5'], ['5', 'b.5'], ['10', 'b.10'], ['20', 'b.20']];
  function inBudget(p, b) { return !b || (b === 'u5' && p < 5000) || (b === '5' && p >= 5000 && p < 10000) || (b === '10' && p >= 10000 && p < 20000) || (b === '20' && p >= 20000); }
  function catalogue(a, b, q) {
    document.title = t('themes.title') + ' | Thoranam Decor Studio';
    var f = { occ: q.occ || '', budget: q.budget || '', venue: q.venue || '', sort: q.sort || 'feat' };
    app.innerHTML = '<div class="wrap"><div class="page-head"><h1>' + t('themes.title') + '</h1><p>' + t('themes.sub') + '</p></div>' +
      '<div class="filters"><div class="chips" role="group" aria-label="' + t('f.occ') + '">' +
        [['', t('f.all')]].concat(TH.OCCASIONS.map(function (o) { return [o.id, lang === 'ta' ? o.ta : o.en]; })).map(function (o) {
          return '<button type="button" class="chip" data-occ="' + o[0] + '" aria-pressed="' + (f.occ === o[0]) + '">' + esc(o[1]) + '</button>';
        }).join('') + '</div>' +
      '<div class="selects"><div class="field"><label for="f-budget">' + t('f.budget') + '</label><select id="f-budget">' + BUDGETS.map(function (x) { return '<option value="' + x[0] + '"' + (f.budget === x[0] ? ' selected' : '') + '>' + t(x[1]) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label for="f-venue">' + t('f.venue') + '</label><select id="f-venue"><option value="">' + t('f.any') + '</option>' + TH.VENUES.map(function (v) { return '<option value="' + v.id + '"' + (f.venue === v.id ? ' selected' : '') + '>' + venueName(v.id) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field sort"><label for="f-sort">' + t('f.sort') + '</label><select id="f-sort">' + [['feat', 's.feat'], ['low', 's.low'], ['high', 's.high']].map(function (x) { return '<option value="' + x[0] + '"' + (f.sort === x[0] ? ' selected' : '') + '>' + t(x[1]) + '</option>'; }).join('') + '</select></div></div></div>' +
      '<p class="count" id="count" aria-live="polite"></p><div class="cards" id="results"></div><div style="height:36px"></div></div>';
    function draw() {
      var list = TH.themes().filter(function (x) { return (!f.occ || x.occ === f.occ) && inBudget(x.price, f.budget) && (!f.venue || x.venues.indexOf(f.venue) >= 0); });
      if (f.sort === 'low') list.sort(function (x, y) { return x.price - y.price; });
      else if (f.sort === 'high') list.sort(function (x, y) { return y.price - x.price; });
      else list.sort(function (x, y) { return (y.feat - x.feat) || 0; });
      document.getElementById('count').textContent = list.length === 1 ? t('results1') : t('results', { n: list.length });
      document.getElementById('results').innerHTML = list.length ? list.map(card).join('') :
        '<div class="empty"><p>' + t('none') + '</p><button type="button" class="btn btn-teal" id="clear">' + t('clear') + '</button></div>';
      var c = document.getElementById('clear');
      if (c) c.addEventListener('click', function () { f = { occ: '', budget: '', venue: '', sort: 'feat' }; sync(); catalogue(0, 0, {}); });
    }
    function sync() {
      var p = new URLSearchParams(); Object.keys(f).forEach(function (k) { if (f[k] && !(k === 'sort' && f[k] === 'feat')) p.set(k, f[k]); });
      var s = p.toString(); history.replaceState(null, '', '#/themes' + (s ? '?' + s : ''));
    }
    app.querySelectorAll('[data-occ]').forEach(function (bt) {
      bt.addEventListener('click', function () {
        f.occ = bt.getAttribute('data-occ');
        app.querySelectorAll('[data-occ]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === bt)); });
        sync(); draw();
      });
    });
    [['f-budget', 'budget'], ['f-venue', 'venue'], ['f-sort', 'sort']].forEach(function (p) {
      document.getElementById(p[0]).addEventListener('change', function (e) { f[p[1]] = e.target.value; sync(); draw(); });
    });
    draw();
  }

  /* ---------- theme detail ---------- */
  function stateLabel(st) { return t('st.' + st); }
  function detail(id) {
    var th = TH.theme(id);
    if (!th || th.hidden) { app.innerHTML = '<div class="wrap"><div class="page-head"><a class="crumb" href="#/themes">' + t('d.back') + '</a><h1>' + t('d.notfound') + '</h1></div></div>'; return; }
    document.title = th.name + ' | Thoranam Decor Studio';
    var s = TH.settings(), list = TH.allBookings(), adv = Math.round(th.price * s.advancePct / 100 / 10) * 10;
    var chips = '';
    for (var i = 0; i < 14; i++) {
      var d = TH.iso(TH.addDays(TH.today(), i)), st = TH.dayState(d, list);
      var wd = TH.fmtDate(d, lang, { weekday: 'short' }), dn = TH.parse(d).getDate();
      var lab = dLong(d) + ': ' + t('st.' + st);
      chips += (st === 'free' || st === 'last')
        ? '<a class="dchip ' + st + '" href="#/book/' + th.id + '/1?date=' + d + '" aria-label="' + esc(lab) + '"><small>' + esc(wd) + '</small><b>' + dn + '</b><i>' + stateLabel(st) + '</i></a>'
        : '<span class="dchip ' + st + '" aria-label="' + esc(lab) + '"><small>' + esc(wd) + '</small><b>' + dn + '</b><i>' + stateLabel(st) + '</i></span>';
    }
    var incRows = [['backdrop', 'sq'], ['balloons', 'ring'], ['board', 'bar'], ['lights', ''], ['table', 'tri']].map(function (r) {
      return '<div><span class="ic ' + r[1] + '" aria-hidden="true"></span><dt>' + t('d.' + r[0]) + '</dt><dd>' + esc(th.inc[r[0]]) + '</dd></div>';
    }).join('');
    var related = TH.themes().filter(function (x) { return x.occ === th.occ && x.id !== th.id; }).slice(0, 3);
    app.innerHTML = '<div class="wrap"><div class="page-head" style="padding-bottom:0"><a class="crumb" href="#/themes?occ=' + th.occ + '">' + t('d.back') + '</a></div>' +
      '<div class="detail"><div class="gallery"><div class="main">' + img(th.imgs[0], 800, th.name + ' decor, photo 1', ' id="main-img"') + '</div>' +
        (th.imgs.length > 1 ? '<div class="thumbs">' + th.imgs.map(function (im, n) { return '<button type="button" data-img="' + im + '" aria-pressed="' + (n === 0) + '" aria-label="' + t('d.photo', { n: n + 1, m: th.imgs.length }) + '">' + img(im, 200, '') + '</button>'; }).join('') + '</div>' : '') +
      '</div><div><span class="pill pill-soft">' + esc(occName(th.occ)) + '</span><h1 style="margin-top:8px">' + esc(th.name) + '</h1><p>' + esc(lang === 'ta' ? th.blurbTa : th.blurb) + '</p>' +
        '<div class="d-price"><b>' + money(th.price) + '</b><span>' + t('adv.line', { p: s.advancePct, a: money(adv) }) + '</span></div>' +
        '<a class="btn btn-gold btn-block" href="#/book/' + th.id + '/1">' + t('d.book') + '</a><p class="small muted" style="margin:10px 2px 0">' + t('d.colour') + '</p>' +
        '<div class="facts"><div class="fact"><small>' + t('d.setup') + '</small><b>' + t('d.hours', { h: hrs(th.setup), c: th.crew }) + '</b></div><div class="fact"><small>' + t('d.venues') + '</small><b>' + th.venues.map(venueName).join(', ') + '</b></div></div>' +
      '</div></div>' +
      '<section class="section" style="padding-top:6px"><h2>' + t('d.inc') + '</h2><dl class="inc">' + incRows + '</dl></section>' +
      '<section class="section" style="padding-top:0"><h2>' + t('d.dates') + '</h2><p class="muted">' + t('d.datesub') + '</p><div class="datechips">' + chips + '</div>' +
        '<ul class="legend" aria-hidden="true"><li><i class="l-free"></i>' + t('st.free') + '</li><li><i class="l-last"></i>' + t('st.last') + '</li><li><i class="l-full"></i>' + t('st.full') + ' / ' + t('st.closed') + '</li></ul></section>' +
      '<section class="section" style="padding-top:0"><h2>' + t('d.addons') + '</h2><div class="addon-strip">' + TH.addons().map(function (a) { return '<div class="addon-mini">' + img(a.img, 400, a.name) + '<b>' + esc(lang === 'ta' ? a.ta : a.name) + '</b><span>' + money(a.price) + (a.unit === 'piece' ? ' / pc' : '') + '</span></div>'; }).join('') + '</div></section>' +
      (related.length ? divider() + '<section class="section"><h2>' + t('d.related', { o: occName(th.occ) }) + '</h2><div class="cards">' + related.map(card).join('') + '</div></section>' : '') +
      '</div>';
    app.querySelectorAll('[data-img]').forEach(function (b) {
      b.addEventListener('click', function () {
        var m = document.getElementById('main-img'); m.src = TH.img(b.getAttribute('data-img'), 800);
        app.querySelectorAll('[data-img]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      });
    });
  }

  /* ---------- booking wizard ---------- */
  function getDraft(themeId) {
    var d = null;
    try { d = JSON.parse(sessionStorage.getItem(DK) || 'null'); } catch (e) {}
    if (!d || d.theme !== themeId) {
      var k = d || {};
      d = { theme: themeId, date: '', time: '', venue: '', area: '', place: '', addons: {}, notes: '', photo: '', photoName: '', name: k.name || '', phone: k.phone || '', board: '', wa: true, pay: 'upi' };
    }
    return d;
  }
  function putDraft(d) { try { sessionStorage.setItem(DK, JSON.stringify(d)); } catch (e) { d.photo = ''; try { sessionStorage.setItem(DK, JSON.stringify(d)); } catch (e2) {} } }
  function pairs(d) { return Object.keys(d.addons).filter(function (k) { return d.addons[k] > 0 && TH.addon(k) && !TH.addon(k).hidden; }).map(function (k) { return [k, d.addons[k]]; }); }
  function draftQuote(d) { return TH.quote({ theme: d.theme, venue: d.venue, area: d.area, addons: pairs(d) }); }
  function lineLabel(l) {
    if (l.key === 'venue') return t('sum.venue', { v: venueName(lineVenue) });
    if (l.key === 'travel') return t('sum.travel', { a: l.label.replace(/^Travel to /, '') });
    if (l.key === 'addon') { var a = TH.addon(l.id); return a ? (lang === 'ta' ? a.ta : a.name) + (a.unit === 'piece' ? ' x ' + l.label.split(' x ')[1] : '') : l.label; }
    return l.label;
  }
  var lineVenue = '';
  function lineAmt(l) { return l.key === 'travel' && !l.amt ? t('sum.free') : money(l.amt); }
  function earliest(th) { var s = TH.settings(); var m = TH.toMin(s.setupFrom) + Math.round(th.setup * 60) + 30; m = Math.max(m, 7 * 60); return Math.ceil(m / 30) * 30; }

  function validStep(n, d, th, list) {
    var e = {};
    if (n === 1) {
      var st = d.date ? TH.dayState(d.date, list) : '';
      if (!d.date || (st !== 'free' && st !== 'last')) e.date = d.date ? t('bk.gotfull') : t('err.date');
      if (!d.time) e.time = t('err.time');
      if (!d.venue) e.venue = t('err.venue'); else if (th.venues.indexOf(d.venue) < 0) e.venue = t('err.venue2');
      if (!d.area || !TH.area(d.area)) e.area = t('err.area');
      if (!d.place || d.place.trim().length < 3) e.place = t('err.place');
    }
    if (n === 2) { if (d.addons.gifts && d.addons.gifts < 25) e.gifts = t('bk.min', { n: 25 }); }
    if (n === 3) {
      if (!d.name || d.name.trim().length < 2) e.name = t('err.name');
      if (!/^[6-9]\d{9}$/.test(digits(d.phone))) e.phone = t('err.phone');
      if (!d.board || d.board.trim().length < 2) e.board = t('err.board');
    }
    return e;
  }

  var calMonth = null;
  function book(themeId, stepStr, q) {
    var th = TH.theme(themeId);
    if (!th || th.hidden) { detail(themeId); return; }
    var step = Math.min(4, Math.max(1, parseInt(stepStr || '1', 10)));
    var d = getDraft(themeId), list = TH.allBookings();
    if (q.date && /^\d{4}-\d{2}-\d{2}$/.test(q.date)) { var qs = TH.dayState(q.date, list); if (qs === 'free' || qs === 'last') { d.date = q.date; calMonth = null; } }
    if (!d.venue && th.venues.length === 1) d.venue = th.venues[0];
    putDraft(d);
    for (var s = 1; s < step; s++) { if (Object.keys(validStep(s, d, th, list)).length) { location.replace('#/book/' + themeId + '/' + s); return; } }
    document.title = t('bk.title', { t: th.name }) + ' | Thoranam Decor Studio';
    var stepNames = ['bk.s1', 'bk.s2', 'bk.s3', 'bk.s4'];
    var body = step === 1 ? step1(d, th, list) : step === 2 ? step2(d, th) : step === 3 ? step3(d) : step4(d, th);
    app.innerHTML = '<div class="wrap"><div class="wiz-head">' + img(th.imgs[0], 200, '', ' loading="lazy"') + '<div><h1>' + esc(t('bk.title', { t: th.name })) + '</h1><p>' + esc(occName(th.occ)) + ' · ' + t('from') + ' ' + money(th.price) + '</p></div></div>' +
      '<div class="progress"><ol aria-hidden="true">' + [1, 2, 3, 4].map(function (n) { return '<li class="' + (n < step ? 'done' : n === step ? 'now' : '') + '"></li>'; }).join('') + '</ol>' +
      '<p>' + t('bk.step', { n: step }) + ': <span>' + t(stepNames[step - 1]) + '</span></p></div>' +
      '<div class="wiz-layout"><form id="wiz" class="wiz" novalidate>' +
        (step > 1 ? '<div><a class="crumb" href="#/book/' + th.id + '/' + (step - 1) + '">' + t('bk.back') + ': ' + t(stepNames[step - 2]) + '</a></div>' : '<div><a class="crumb" href="#/theme/' + th.id + '">' + esc(th.name) + '</a></div>') +
        body + '<p class="formerr" id="formerr" role="alert"></p></form>' +
        '<aside class="sum sum-side" aria-label="' + t('sum.title') + '" id="sum-side"></aside></div></div>' +
      '<div class="pricebar on-dark" id="pricebar"></div>';
    wire(step, d, th, list);
    paint(step, d);
  }

  function field(id, label, input, help, errKey) {
    return '<div class="field"><label for="' + id + '">' + label + '</label>' + input + (help ? '<p class="help" id="' + id + '-h">' + help + '</p>' : '') + '<p class="err" id="' + id + '-e"></p></div>';
  }

  function calendarHtml(d, list) {
    var s = TH.settings(), today = TH.today();
    if (!calMonth) { var base = d.date ? TH.parse(d.date) : TH.addDays(today, s.leadDays); calMonth = new Date(base.getFullYear(), base.getMonth(), 1); }
    var first = new Date(today.getFullYear(), today.getMonth(), 1), last = new Date(today.getFullYear(), today.getMonth() + 4, 1);
    var y = calMonth.getFullYear(), m = calMonth.getMonth();
    var startPad = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate();
    var wds = lang === 'ta' ? ['தி', 'செ', 'பு', 'வி', 'வெ', 'ச', 'ஞா'] : ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
    var html = '<div class="cal" id="cal"><div class="cal-head"><button type="button" id="cal-prev" aria-label="' + t('cal.prev') + '"' + (calMonth <= first ? ' disabled' : '') + '></button>' +
      '<b aria-live="polite">' + calMonth.toLocaleDateString(lang === 'ta' ? 'ta-IN' : 'en-IN', { month: 'long', year: 'numeric' }) + '</b>' +
      '<button type="button" class="nx" id="cal-next" aria-label="' + t('cal.next') + '"' + (new Date(y, m + 1, 1) >= last ? ' disabled' : '') + '></button></div>' +
      '<div class="cal-grid" role="group" aria-label="' + t('bk.date') + '">' + wds.map(function (w) { return '<span class="wd" aria-hidden="true">' + w + '</span>'; }).join('');
    for (var i = 0; i < startPad; i++) html += '<span></span>';
    for (var dd = 1; dd <= days; dd++) {
      var iso = TH.iso(new Date(y, m, dd)), st = TH.dayState(iso, list), ok = st === 'free' || st === 'last';
      var lab = dLong(iso) + (st === 'past' ? '' : ': ' + t('st.' + st));
      html += '<button type="button" class="cal-day ' + st + (iso === TH.iso(today) ? ' today' : '') + '" data-date="' + iso + '" aria-pressed="' + (d.date === iso) + '" aria-label="' + esc(lab) + '"' + (ok ? '' : ' disabled') + '>' + dd + '</button>';
    }
    html += '</div><ul class="legend" aria-hidden="true"><li><i class="l-free"></i>' + t('st.free') + '</li><li><i class="l-last"></i>' + t('st.last') + '</li><li><i class="l-full"></i>' + t('st.full') + ' / ' + t('st.closed') + '</li></ul>' +
      '<p class="picked" id="picked" aria-live="polite">' + (d.date ? esc(dLong(d.date)) + ' · ' + (TH.slotsLeft(d.date, list) === 1 ? t('bk.slots1') : t('bk.slots', { n: TH.slotsLeft(d.date, list) })) : t('bk.pickdate')) + '</p></div>';
    return html;
  }

  function step1(d, th, list) {
    var s = TH.settings(), e = earliest(th), opts = '<option value="">' + t('bk.timeph') + '</option>';
    for (var m = e; m <= 21 * 60; m += 30) { var v = String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); opts += '<option value="' + v + '"' + (d.time === v ? ' selected' : '') + '>' + TH.fmtTime(m) + '</option>'; }
    var areaOpts = '<option value="">' + t('bk.areaph') + '</option>' + TH.ZONES.map(function (z) {
      return '<optgroup label="' + esc(lang === 'ta' ? z.ta : z.en) + '">' + TH.areas().filter(function (a) { return a.zone === z.id; }).map(function (a) {
        return '<option value="' + a.id + '"' + (d.area === a.id ? ' selected' : '') + '>' + esc(a.name) + (a.charge ? ' (+' + money(a.charge) + ')' : '') + '</option>';
      }).join('') + '</optgroup>';
    }).join('');
    return '<div class="field"><span class="label" id="date-l">' + t('bk.date') + '</span><div id="cal-wrap">' + calendarHtml(d, list) + '</div><p class="err" id="date-e"></p></div>' +
      field('time', t('bk.time'), '<select id="time" aria-describedby="time-h time-e">' + opts + '</select>', t('bk.timehelp') + ' ' + t('bk.earliest', { t: TH.fmtTime(e), h: hrs(th.setup) })) +
      '<fieldset><legend>' + t('bk.venue') + '</legend><div class="venues">' + TH.VENUES.map(function (v) {
        var fits = th.venues.indexOf(v.id) >= 0, ch = s.venueCharge[v.id] || 0;
        return '<label class="opt"><input type="radio" name="venue" value="' + v.id + '"' + (d.venue === v.id ? ' checked' : '') + (fits ? '' : ' disabled') + '>' +
          '<span class="t"><b>' + venueName(v.id) + '</b><small>' + (fits ? esc(lang === 'ta' ? v.ta_note : v.note) : t('bk.notfit')) + '</small></span><span class="amt">' + (fits ? (ch ? '+' + money(ch) : t('sum.free')) : '') + '</span></label>';
      }).join('') + '</div><p class="err" id="venue-e"></p></fieldset>' +
      field('area', t('bk.area'), '<select id="area" aria-describedby="area-h area-e">' + areaOpts + '</select>', t('bk.areahelp')) +
      field('place', t('bk.place'), '<input type="text" id="place" autocomplete="street-address" value="' + esc(d.place) + '" aria-describedby="place-h place-e">', t('bk.placehelp'));
  }

  function step2(d, th) {
    return '<fieldset><legend>' + t('bk.addons') + '</legend><div class="addon-list">' + TH.addons().map(function (a) {
      var on = d.addons[a.id] > 0;
      return '<div class="addon-row' + (on ? ' on' : '') + '" data-row="' + a.id + '">' + img(a.img, 200, '') +
        '<div><b id="ad-' + a.id + '">' + esc(lang === 'ta' ? a.ta : a.name) + '</b><small>' + esc(a.desc) + '</small><span class="amt">' + money(a.price) + (a.unit === 'piece' ? ' / pc' : '') + '</span></div>' +
        '<label class="toggle"><input type="checkbox" data-addon="' + a.id + '" aria-labelledby="ad-' + a.id + '"' + (on ? ' checked' : '') + '><span></span></label>' +
        (a.unit === 'piece' ? '<div class="qty"' + (on ? '' : ' hidden') + '><label for="qty-' + a.id + '">' + t('bk.qty') + '</label><span class="stepper"><button type="button" data-step="-5" aria-label="Fewer pieces">&minus;</button><input type="number" id="qty-' + a.id + '" inputmode="numeric" min="25" step="5" value="' + (d.addons[a.id] || 25) + '"><button type="button" data-step="5" aria-label="More pieces">+</button></span><p class="err" id="gifts-e"></p></div>' : '') +
        '</div>';
    }).join('') + '</div></fieldset>' +
      field('notes', t('bk.notes'), '<textarea id="notes" aria-describedby="notes-h">' + esc(d.notes) + '</textarea>', t('bk.noteshelp')) +
      '<div class="field"><span class="label">' + t('bk.photo') + '</span><p class="help">' + t('bk.photohelp') + '</p><div class="upload"><input type="file" id="photo" accept="image/*"><label for="photo" class="btn btn-ghost">' + (d.photo ? t('bk.photochg') : t('bk.photoadd')) + '</label>' +
        '<div class="preview" id="preview">' + (d.photo ? '<img src="' + d.photo + '" alt="Your reference photo"><button type="button" class="link-btn" id="photo-rm">' + t('bk.photorm') + '</button>' : '') + '</div></div><p class="err" id="photo-e"></p></div>';
  }

  function step3(d) {
    return field('name', t('bk.name'), '<input type="text" id="name" autocomplete="name" value="' + esc(d.name) + '" aria-describedby="name-e">') +
      field('phone', t('bk.phone'), '<input type="tel" id="phone" autocomplete="tel-national" inputmode="numeric" maxlength="14" value="' + esc(d.phone) + '" aria-describedby="phone-h phone-e">', t('bk.phonehelp')) +
      field('board', t('bk.board'), '<input type="text" id="board" value="' + esc(d.board) + '" aria-describedby="board-h board-e">', t('bk.boardhelp')) +
      '<label class="check"><input type="checkbox" id="wa"' + (d.wa ? ' checked' : '') + '> ' + t('bk.wa') + '</label>';
  }

  function step4(d, th) {
    var sc = TH.schedule({ theme: d.theme, time: d.time, area: d.area }), ar = TH.area(d.area), ad = pairs(d);
    function rv(title, n, html) { return '<div class="rv"><header><h3>' + title + '</h3><a class="link-btn" href="#/book/' + th.id + '/' + n + '">' + t('bk.edit') + '</a></header>' + html + '</div>'; }
    return '<div class="review">' +
      rv(t('bk.when'), 1, '<p><b>' + esc(dLong(d.date)) + ', ' + TH.fmtTime(d.time) + '</b></p><p class="muted small">' + t('bk.setupline', { s: TH.fmtTime(sc.setupStart), r: TH.fmtTime(sc.ready) }) + '</p>') +
      rv(t('bk.where'), 1, '<p>' + venueName(d.venue) + ': ' + esc(d.place) + ', ' + esc(ar ? ar.name : '') + '</p>') +
      rv(t('bk.extras'), 2, '<p>' + (ad.length ? ad.map(function (p) { var a = TH.addon(p[0]); return esc(lang === 'ta' ? a.ta : a.name) + (a.unit === 'piece' ? ' x ' + p[1] : ''); }).join(', ') : t('bk.none')) + '</p>' + (d.notes ? '<p class="muted small">' + esc(d.notes) + '</p>' : '') + (d.photo ? '<p><img src="' + d.photo + '" alt="Your reference photo" style="width:64px;height:64px;object-fit:cover;border-radius:12px"></p>' : '')) +
      rv(t('bk.you'), 3, '<p>' + esc(d.name) + ', ' + esc(d.phone) + '</p><p class="muted small">' + t('bk.board') + ': ' + esc(d.board) + '</p>') +
      '</div>' +
      '<fieldset><legend>' + t('bk.pay') + '</legend><div class="venues">' + [['upi', 'bk.upi'], ['card', 'bk.card'], ['nb', 'bk.nb']].map(function (p) {
        return '<label class="opt"><input type="radio" name="pay" value="' + p[0] + '"' + (d.pay === p[0] ? ' checked' : '') + '><span class="t"><b>' + t(p[1]) + '</b></span></label>';
      }).join('') + '</div></fieldset>' +
      '<p class="demo-note" role="note">Demo: no payment is taken. On your own site this is a real UPI or card payment.</p>' +
      '<p class="small muted">' + t('bk.agree') + ' <a href="#/policies">' + t('nav.policies') + '</a></p>';
  }

  function paint(step, d) {
    var q = draftQuote(d); lineVenue = d.venue;
    var rows = q.lines.map(function (l) { return '<div><dt>' + esc(lineLabel(l)) + '</dt><dd>' + lineAmt(l) + '</dd></div>'; }).join('');
    var ready = d.venue && d.area;
    var side = document.getElementById('sum-side');
    if (side) side.innerHTML = '<h2>' + t('sum.title') + '</h2><dl>' + rows + '<div class="tot"><dt>' + t('bk.total') + '</dt><dd>' + money(q.total) + '</dd></div>' +
      '<div class="adv"><dt>' + t('bk.adv') + ' (' + q.pct + '%)</dt><dd>' + money(q.advance) + '</dd></div><div><dt>' + t('bk.bal') + '</dt><dd>' + money(q.balance) + '</dd></div></dl>' +
      (ready ? '' : '<p class="small muted" style="margin:10px 0 0">' + t('sum.pick') + '</p>');
    var bar = document.getElementById('pricebar'), open = bar.getAttribute('data-open') === '1';
    bar.innerHTML = (open ? '<div class="break" id="break">' + q.lines.map(function (l) { return '<div><span>' + esc(lineLabel(l)) + '</span><span>' + lineAmt(l) + '</span></div>'; }).join('') + '<div><span>' + t('bk.bal') + '</span><span>' + money(q.balance) + '</span></div></div>' : '') +
      '<div class="in"><div class="tl"><b>' + money(q.total) + '</b><span>' + t('bk.adv') + ': ' + money(q.advance) + '</span> <button type="button" id="bk-det" aria-expanded="' + open + '">' + (open ? t('bk.hide') : t('bk.details')) + '</button></div>' +
      '<button type="submit" form="wiz" class="btn btn-gold" id="bk-next">' + (step === 4 ? t('bk.paybtn', { a: money(q.advance) }) : t('bk.next')) + '</button></div>';
    document.getElementById('bk-det').addEventListener('click', function () { bar.setAttribute('data-open', open ? '0' : '1'); paint(step, d); var b = document.getElementById('bk-det'); if (b) b.focus(); });
  }

  function showErrors(e) {
    app.querySelectorAll('.field .err, fieldset .err').forEach(function (p) { p.textContent = ''; });
    app.querySelectorAll('[aria-invalid]').forEach(function (x) { x.removeAttribute('aria-invalid'); });
    var keys = Object.keys(e);
    keys.forEach(function (k) {
      var p = document.getElementById(k + '-e'); if (p) p.textContent = e[k];
      var inp = document.getElementById(k); if (inp) inp.setAttribute('aria-invalid', 'true');
    });
    var fe = document.getElementById('formerr'); if (fe) fe.textContent = keys.length ? t('err.fix') : '';
    if (keys.length) {
      var k0 = keys[0], target = document.getElementById(k0) || (k0 === 'venue' ? app.querySelector('input[name=venue]:not([disabled])') : null) || (k0 === 'date' ? app.querySelector('.cal-day:not([disabled])') : null) || (k0 === 'gifts' ? document.getElementById('qty-gifts') : null);
      var anchor = document.getElementById(k0 + '-e');
      if (anchor) anchor.scrollIntoView({ block: 'center' });
      if (target) target.focus({ preventScroll: true });
    }
  }

  function clearErrOn(form) {
    function clr(e) {
      var box = e.target.closest('.field, fieldset'); if (!box) return;
      var er = box.querySelector('.err'); if (er) er.textContent = '';
      if (e.target.removeAttribute) e.target.removeAttribute('aria-invalid');
    }
    form.addEventListener('input', clr); form.addEventListener('change', clr);
  }
  function wire(step, d, th, list) {
    var form = document.getElementById('wiz');
    clearErrOn(form);
    function upd() { putDraft(d); paint(step, d); }
    if (step === 1) {
      var wireCal = function () {
        var cw = document.getElementById('cal-wrap');
        cw.querySelectorAll('[data-date]').forEach(function (b) {
          b.addEventListener('click', function () {
            d.date = b.getAttribute('data-date'); upd(); cw.innerHTML = calendarHtml(d, list); wireCal();
            var sel = cw.querySelector('[aria-pressed="true"]'); if (sel) sel.focus();
            document.getElementById('date-e').textContent = '';
          });
        });
        var pv = document.getElementById('cal-prev'), nx = document.getElementById('cal-next');
        pv.addEventListener('click', function () { calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() - 1, 1); cw.innerHTML = calendarHtml(d, list); wireCal(); var p = document.getElementById('cal-prev'); (p.disabled ? document.getElementById('cal-next') : p).focus(); });
        nx.addEventListener('click', function () { calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() + 1, 1); cw.innerHTML = calendarHtml(d, list); wireCal(); var n = document.getElementById('cal-next'); (n.disabled ? document.getElementById('cal-prev') : n).focus(); });
      };
      wireCal();
      document.getElementById('time').addEventListener('change', function (e) { d.time = e.target.value; upd(); });
      form.querySelectorAll('input[name=venue]').forEach(function (r) { r.addEventListener('change', function () { d.venue = r.value; upd(); }); });
      document.getElementById('area').addEventListener('change', function (e) { d.area = e.target.value; upd(); });
      document.getElementById('place').addEventListener('input', function (e) { d.place = e.target.value; putDraft(d); });
    }
    if (step === 2) {
      form.querySelectorAll('[data-addon]').forEach(function (c) {
        c.addEventListener('change', function () {
          var id = c.getAttribute('data-addon'), row = form.querySelector('[data-row="' + id + '"]'), a = TH.addon(id);
          if (c.checked) d.addons[id] = a.unit === 'piece' ? Math.max(25, +(document.getElementById('qty-' + id) || {}).value || 25) : 1; else delete d.addons[id];
          row.classList.toggle('on', c.checked);
          var qd = row.querySelector('.qty'); if (qd) qd.hidden = !c.checked;
          upd();
        });
      });
      var qi = document.getElementById('qty-gifts');
      if (qi) {
        var setQ = function (v) { v = Math.max(25, Math.min(1000, Math.round((+v || 25) / 5) * 5)); qi.value = v; if (d.addons.gifts) { d.addons.gifts = v; upd(); } };
        qi.addEventListener('change', function () { setQ(qi.value); });
        form.querySelectorAll('[data-step]').forEach(function (b) { b.addEventListener('click', function () { setQ((+qi.value || 25) + (+b.getAttribute('data-step'))); }); });
      }
      document.getElementById('notes').addEventListener('input', function (e) { d.notes = e.target.value; putDraft(d); });
      var ph = document.getElementById('photo');
      ph.addEventListener('change', function () {
        var f = ph.files && ph.files[0]; if (!f) return;
        shrink(f, function (url) {
          if (!url) { document.getElementById('photo-e').textContent = t('bk.photoerr'); return; }
          d.photo = url; d.photoName = f.name; putDraft(d); render({ keep: true });
        });
      });
      var rm = document.getElementById('photo-rm');
      if (rm) rm.addEventListener('click', function () { d.photo = ''; d.photoName = ''; putDraft(d); render({ keep: true }); });
    }
    if (step === 3) {
      ['name', 'phone', 'board'].forEach(function (k) { document.getElementById(k).addEventListener('input', function (e) { d[k] = e.target.value; putDraft(d); }); });
      document.getElementById('wa').addEventListener('change', function (e) { d.wa = e.target.checked; putDraft(d); });
    }
    if (step === 4) {
      form.querySelectorAll('input[name=pay]').forEach(function (r) { r.addEventListener('change', function () { d.pay = r.value; putDraft(d); }); });
    }
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var fresh = TH.allBookings();
      var e = validStep(step, d, th, fresh);
      if (step === 4) { for (var s = 1; s <= 3; s++) { var es = validStep(s, d, th, fresh); if (Object.keys(es).length) { location.hash = '#/book/' + th.id + '/' + s; return; } } }
      showErrors(e);
      if (Object.keys(e).length) return;
      if (step < 4) { location.hash = '#/book/' + th.id + '/' + (step + 1); return; }
      pay(d, th);
    });
  }

  function shrink(file, cb) {
    var r = new FileReader();
    r.onload = function () {
      var im = new Image();
      im.onload = function () {
        var max = 360, w = im.width, h = im.height, k = Math.min(1, max / Math.max(w, h));
        var c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        try { cb(c.toDataURL('image/jpeg', 0.72)); } catch (e) { cb(''); }
      };
      im.onerror = function () { cb(''); };
      im.src = r.result;
    };
    r.onerror = function () { cb(''); };
    r.readAsDataURL(file);
  }

  function prettyPhone(p) { var x = digits(p); return x.length === 10 ? x.slice(0, 5) + ' ' + x.slice(5) : p; }

  function pay(d, th) {
    var btn = document.getElementById('bk-next');
    btn.disabled = true; btn.textContent = t('bk.paying');
    setTimeout(function () {
      var q = draftQuote(d), id = TH.newId();
      var b = { id: id, src: 'site', type: 'booking', created: new Date().toISOString(), name: d.name.trim(), phone: prettyPhone(d.phone), occ: th.occ, theme: th.id,
        date: d.date, time: d.time, venue: d.venue, area: d.area, place: d.place.trim(), addons: pairs(d), board: d.board.trim(), notes: d.notes.trim(),
        photo: d.photo || '', photoName: d.photoName || '', wa: !!d.wa, payMethod: { upi: 'UPI', card: 'Card', nb: 'Net banking' }[d.pay] || 'UPI',
        total: q.total, advance: q.advance, lines: q.lines, status: 'confirmed', team: null, check: {}, balPaid: false, ack: false };
      if (!TH.addBooking(b)) { b.photo = ''; TH.addBooking(b); }
      TH.save('last', { id: id, phone: digits(d.phone) });
      try { sessionStorage.removeItem(DK); } catch (e) {}
      location.hash = '#/done/' + id;
      if (window.demoKit) window.demoKit.notifyOwner({ title: 'New booking', body: b.name + ', ' + TH.fmtDate(b.date, 'en', { day: 'numeric', month: 'short' }) + ', ' + money(b.advance) + ' advance paid' });
    }, 900);
  }

  /* ---------- receipt ---------- */
  function done(id) {
    var b = TH.booking(id);
    if (!b || b.type !== 'booking') { app.innerHTML = '<div class="wrap"><div class="page-head"><h1>' + t('done.missing') + '</h1><a class="btn btn-teal" href="#/track">' + t('tr.title') + '</a></div></div>'; return; }
    document.title = t('done.title') + ' ' + b.id + ' | Thoranam Decor Studio';
    var th = TH.theme(b.theme), sc = TH.schedule(b), ar = TH.area(b.area);
    lineVenue = b.venue;
    var addonRows = (b.lines || []).filter(function (l) { return l.key !== 'theme'; }).map(function (l) { return '<div><dt>' + esc(lineLabel(l)) + '</dt><dd>' + lineAmt(l) + '</dd></div>'; }).join('');
    app.innerHTML = '<div class="wrap"><div class="receipt-wrap"><div class="receipt"><div class="top on-dark"><div class="tick" aria-hidden="true"></div><h1>' + t('done.title') + '</h1><p>' + t('done.sub') + '</p>' +
      '<div class="idbox"><small>' + t('done.id') + '</small><b>' + esc(b.id) + '</b></div></div>' +
      '<dl class="rows"><div><dt>' + t('done.when') + '</dt><dd>' + esc(occName(b.occ)) + '<br>' + esc(dLong(b.date)) + ', ' + TH.fmtTime(b.time) + '</dd></div>' +
      '<div><dt>' + t('done.setup') + '</dt><dd>' + TH.fmtTime(sc.setupStart) + ' to ' + TH.fmtTime(sc.ready) + '</dd></div>' +
      '<div><dt>' + t('done.venue') + '</dt><dd>' + venueName(b.venue) + ', ' + esc(b.place) + ', ' + esc(ar ? ar.name : '') + '</dd></div>' +
      '<div><dt>' + esc(th ? th.name : 'Theme') + '</dt><dd>' + money((b.lines || [])[0] ? b.lines[0].amt : 0) + '</dd></div>' + addonRows +
      '<div class="grand"><dt>' + t('done.total') + '</dt><dd>' + money(b.total) + '</dd></div>' +
      '<div class="paid"><dt>' + t('done.paid') + '</dt><dd>' + money(b.advance) + '<br><small class="muted">' + t('done.method', { m: esc(b.payMethod || 'UPI') }) + '</small></dd></div>' +
      '<div><dt>' + t('done.bal') + '</dt><dd>' + money(b.total - b.advance) + '</dd></div></dl></div><div class="receipt-edge" aria-hidden="true"></div>' +
      '<p class="small muted" style="text-align:center;margin-top:8px">' + t('done.demo') + '</p>' +
      '<h2 style="margin-top:22px">' + t('done.next') + '</h2><ol class="next-steps"><li>' + t('done.n1') + '</li><li>' + t('done.n2') + '</li><li>' + t('done.n3', { t: TH.fmtTime(sc.leave), s: TH.fmtTime(sc.setupStart), r: TH.fmtTime(sc.ready) }) + '</li><li>' + t('done.n4') + '</li></ol>' +
      '<div class="btn-row"><a class="btn btn-gold" href="#/track/' + b.id + '">' + t('done.track') + '</a><button type="button" class="btn btn-ghost" id="done-wa">' + t('wa') + '</button><a class="btn btn-ghost" href="#/">' + t('done.home') + '</a></div></div></div>';
    document.getElementById('done-wa').addEventListener('click', function () { toast(t('wa.note')); });
  }

  /* ---------- tracking ---------- */
  function track(id) {
    document.title = t('tr.title') + ' | Thoranam Decor Studio';
    var last = TH.load('last', null), pre = { id: id || '', phone: '' };
    if (last && (!id || last.id === id)) { pre.id = pre.id || last.id; pre.phone = last.phone; }
    var keep = track._state && (!id || track._state.id === id) ? track._state : null;
    if (keep) pre = keep;
    app.innerHTML = '<div class="wrap" style="padding-bottom:30px"><div class="page-head"><h1>' + t('tr.title') + '</h1><p>' + t('tr.sub') + '</p></div>' +
      '<form class="track-form" id="tf" novalidate>' + field('tphone', t('bk.phone'), '<input type="tel" id="tphone" inputmode="numeric" autocomplete="tel-national" value="' + esc(pre.phone) + '" aria-describedby="tphone-e">') +
      field('tid', t('tr.id'), '<input type="text" id="tid" autocapitalize="characters" value="' + esc(pre.id) + '" placeholder="TH-2250" aria-describedby="tid-e">') +
      '<button class="btn btn-teal" type="submit">' + t('tr.btn') + '</button><button type="button" class="link-btn" id="tsample" style="justify-self:start">' + t('tr.try') + '</button></form>' +
      '<div id="tres" aria-live="polite"></div></div>';
    var tf = document.getElementById('tf');
    function show(silent) {
      var ph = digits(document.getElementById('tphone').value), bid = document.getElementById('tid').value.trim().toUpperCase();
      var e = {};
      if (!/^\d{10}$/.test(ph)) e.tphone = t('err.phone');
      if (!/^TH-\d{3,5}$/.test(bid)) e.tid = t('tr.notfound');
      if (!silent) showErrors(e); else if (Object.keys(e).length) return;
      if (Object.keys(e).length) return;
      var b = TH.booking(bid), out = document.getElementById('tres');
      if (!b || digits(b.phone) !== ph) { out.innerHTML = '<div class="track-card"><p class="formerr">' + t('tr.notfound') + '</p></div>'; track._state = null; return; }
      track._state = { id: bid, phone: ph };
      out.innerHTML = trackCard(b);
      if (!silent) out.querySelector('.track-card').scrollIntoView({ block: 'start' });
    }
    tf.addEventListener('submit', function (ev) { ev.preventDefault(); show(false); });
    document.getElementById('tsample').addEventListener('click', function () { document.getElementById('tphone').value = '98000 03478'; document.getElementById('tid').value = 'TH-2233'; show(false); });
    if (pre.id && pre.phone) show(true);
  }
  function trackCard(b) {
    var th = TH.theme(b.theme), ar = TH.area(b.area);
    var head = '<h2>' + esc(th ? th.name : occName(b.occ)) + '</h2><p class="muted" style="margin:0">' + esc(b.id) + ' · ' + esc(occName(b.occ)) + '</p>' +
      (b.date ? '<p style="margin:6px 0 0"><b>' + t('tr.when', { d: esc(dLong(b.date)), t: b.time ? TH.fmtTime(b.time) : '' }) + '</b>' + (ar ? ', ' + esc(ar.name) : '') + '</p>' : '');
    if (b.type === 'enquiry') return '<div class="track-card">' + head + '<p class="demo-note" style="margin-top:14px">' + (b.status === 'quoted' && b.quote ? t('tr.quoted', { a: money(b.quote) }) : t('tr.quote')) + '</p></div>';
    if (b.status === 'cancelled') return '<div class="track-card">' + head + '<p class="formerr" style="margin-top:14px">' + t('tr.cancelled') + '</p></div>';
    var sc = TH.schedule(b), order = ['confirmed', 'materials', 'onway', 'done'], cur = order.indexOf(b.status);
    var team = b.team ? (TH.settings().teams.filter(function (x) { return x.id === b.team; })[0] || {}).name : '';
    var sub = [t('tr.conf', { a: money(b.advance) }), t('tr.mat'), t('tr.leave', { t: TH.fmtTime(sc.leave) }), t('tr.ready', { t: TH.fmtTime(sc.ready), b: money(b.total - b.advance) })];
    return '<div class="track-card">' + head +
      '<p class="small" style="margin:10px 0 0"><b>' + t('tr.team') + ':</b> ' + (team ? esc(team) : t('tr.teamnone')) + '</p>' +
      '<ol class="tsteps">' + TH.STATUSES.map(function (s, i) {
        var cls = i < cur ? 'done' : i === cur ? 'done now' : 'todo';
        return '<li class="' + cls + '"' + (i === cur ? ' aria-current="step"' : '') + '><span class="dot" aria-hidden="true"></span><b>' + (lang === 'ta' ? s.ta : s.en) + (i === cur ? ' <span class="pill pill-gold">' + t('tr.now') + '</span>' : '') + '</b><small>' + sub[i] + '</small></li>';
      }).join('') + '</ol><p class="small muted" style="margin:0">' + t('tr.live') + '</p></div>';
  }

  /* ---------- own idea ---------- */
  var BUD = ['u5', '5', '10', '15', '25', '50'];
  function idea() {
    document.title = t('idea.page') + ' | Thoranam Decor Studio';
    var st = { photo: '', photoName: '' };
    var areaOpts = '<option value="">' + t('bk.areaph') + '</option>' + TH.ZONES.map(function (z) {
      return '<optgroup label="' + esc(lang === 'ta' ? z.ta : z.en) + '">' + TH.areas().filter(function (a) { return a.zone === z.id; }).map(function (a) { return '<option value="' + a.id + '">' + esc(a.name) + '</option>'; }).join('') + '</optgroup>';
    }).join('');
    app.innerHTML = '<div class="wrap" style="padding-bottom:30px"><div class="page-head"><h1>' + t('idea.page') + '</h1><p>' + t('idea.pagesub') + '</p></div>' +
      '<form class="track-form" id="if" novalidate style="max-width:640px">' +
      field('i-occ', t('occ.label'), '<select id="i-occ">' + TH.OCCASIONS.map(function (o) { return '<option value="' + o.id + '">' + esc(lang === 'ta' ? o.ta : o.en) + '</option>'; }).join('') + '</select>') +
      field('i-desc', t('idea.describe'), '<textarea id="i-desc" aria-describedby="i-desc-h i-desc-e"></textarea>', t('idea.describehelp')) +
      '<div class="field"><span class="label">' + t('bk.photo') + '</span><div class="upload"><input type="file" id="i-photo" accept="image/*"><label for="i-photo" class="btn btn-ghost">' + t('bk.photoadd') + '</label><div class="preview" id="i-prev"></div></div><p class="err" id="i-photo-e"></p></div>' +
      field('i-budget', t('idea.budget'), '<select id="i-budget"><option value="">' + t('idea.pick') + '</option>' + BUD.map(function (b) { return '<option value="' + b + '">' + t('budget.' + b) + '</option>'; }).join('') + '</select>') +
      field('i-date', t('idea.date'), '<input type="date" id="i-date" min="' + TH.iso(TH.addDays(TH.today(), 1)) + '">') +
      '<fieldset><legend>' + t('bk.venue') + '</legend><div class="venues">' + TH.VENUES.map(function (v, n) { return '<label class="opt"><input type="radio" name="i-venue" value="' + v.id + '"' + (n === 0 ? ' checked' : '') + '><span class="t"><b>' + venueName(v.id) + '</b></span></label>'; }).join('') + '</div></fieldset>' +
      field('i-area', t('bk.area'), '<select id="i-area" aria-describedby="i-area-e">' + areaOpts + '</select>') +
      field('i-name', t('bk.name'), '<input type="text" id="i-name" autocomplete="name" aria-describedby="i-name-e">') +
      field('i-phone', t('bk.phone'), '<input type="tel" id="i-phone" inputmode="numeric" autocomplete="tel-national" aria-describedby="i-phone-h i-phone-e">', t('bk.phonehelp')) +
      '<p class="formerr" id="formerr" role="alert"></p><button type="submit" class="btn btn-gold">' + t('idea.send') + '</button></form></div>';
    var ph = document.getElementById('i-photo');
    ph.addEventListener('change', function () {
      var f = ph.files && ph.files[0]; if (!f) return;
      shrink(f, function (url) {
        if (!url) { document.getElementById('i-photo-e').textContent = t('bk.photoerr'); return; }
        st.photo = url; st.photoName = f.name;
        document.getElementById('i-prev').innerHTML = '<img src="' + url + '" alt="Your reference photo">';
      });
    });
    clearErrOn(document.getElementById('if'));
    document.getElementById('if').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var g = function (id) { return document.getElementById(id).value.trim(); };
      var e = {};
      if (g('i-desc').length < 10) e['i-desc'] = t('idea.err');
      if (!g('i-area')) e['i-area'] = t('err.area');
      if (g('i-name').length < 2) e['i-name'] = t('err.name');
      if (!/^[6-9]\d{9}$/.test(digits(g('i-phone')))) e['i-phone'] = t('err.phone');
      showErrors(e);
      if (Object.keys(e).length) return;
      var id = TH.newId(), venue = (app.querySelector('input[name=i-venue]:checked') || {}).value || 'home';
      var b = { id: id, src: 'site', type: 'enquiry', created: new Date().toISOString(), name: g('i-name'), phone: prettyPhone(g('i-phone')), occ: g('i-occ'), theme: null,
        date: g('i-date'), time: '', venue: venue, area: g('i-area'), place: '', addons: [], board: '', idea: g('i-desc'), budget: g('i-budget'),
        photo: st.photo, photoName: st.photoName, status: 'quote', total: 0, advance: 0, team: null, check: {}, ack: false };
      if (!TH.addBooking(b)) { b.photo = ''; TH.addBooking(b); }
      TH.save('last', { id: id, phone: digits(b.phone) });
      app.querySelector('.wrap').innerHTML = '<div class="page-head"><div class="receipt" style="border-radius:24px;border-bottom:1px solid var(--line)"><div class="top on-dark"><div class="tick" aria-hidden="true"></div><h1 tabindex="-1" id="sent-h">' + t('idea.sent') + '</h1><p>' + t('idea.sentsub', { id: id }) + '</p></div></div>' +
        '<div class="btn-row"><a class="btn btn-teal" href="#/track/' + id + '">' + t('tr.title') + '</a><a class="btn btn-ghost" href="#/themes">' + t('hero.cta') + '</a></div></div>';
      window.scrollTo(0, 0); document.getElementById('sent-h').focus({ preventScroll: true });
      if (window.demoKit) window.demoKit.notifyOwner({ title: 'New idea to quote', body: b.name + ', ' + TH.occasion(b.occ).en + (b.budget ? ', budget ' + TH.BUDGET[b.budget] : '') });
    });
  }

  /* ---------- about, faq, policies ---------- */
  function about() {
    document.title = t('about.title') + ' | Thoranam Decor Studio';
    var s = TH.settings(), ta = lang === 'ta';
    app.innerHTML = '<div class="wrap prose"><div class="page-head"><h1>' + t('about.title') + '</h1><p>' + (ta
      ? 'Thoranam என்பது மதுரை பைபாஸ் ரோட்டில் உள்ள ஒரு சின்ன அலங்கார studio. மூன்று setup team இருக்கு, அதனால ஒரு நாளைக்கு ' + s.maxPerDay + ' விழா மட்டும் எடுப்போம்: அடுத்த விழாவுக்கு அவசரப்பட்டு எந்த team-உம் தாமதமாக வராது.'
      : 'Thoranam is a small decor studio on Bypass Road, Madurai. We have three setup teams, so we take at most ' + s.maxPerDay + ' functions a day and no team rushes off to the next job.') + '</p></div>' +
      '<ol class="steps3"><li><h3>' + t('how.1') + '</h3><p>' + t('how.1d') + '</p></li><li><h3>' + t('how.2') + '</h3><p>' + t('how.2d') + '</p></li><li><h3>' + t('how.3') + '</h3><p>' + t('how.3d') + '</p></li></ol>' +
      divider() +
      '<h2>' + (ta ? 'ஒவ்வொரு booking-லயும் அடங்கியவை' : 'Included in every booking') + '</h2><ul>' + (ta
        ? '<li>அலங்காரம், விழா முடிஞ்சதும் எடுப்பது.</li><li>மதுரை நகருக்குள் travel. வெளியே என்றால் fixed கட்டணம், கட்டுவதற்கு முன்னே தெரியும்.</li><li>நிறம் மாற்றம் (3 நாள் முன்னாடி சொன்னா), கூடுதல் கட்டணம் இல்லை.</li><li>பலகையில் பெயர் தமிழிலோ ஆங்கிலத்திலோ.</li>'
        : '<li>Setup, and removal after the function.</li><li>Travel inside Madurai city. Outside, a fixed charge shown before you pay.</li><li>Colour changes at no cost if you tell us 3 days before.</li><li>Names on boards in Tamil or English.</li>') + '</ul>' +
      '<h2>' + (ta ? 'எங்க team-கள்' : 'Our setup teams') + '</h2><div class="teams">' + s.teams.map(function (tm) { return '<div class="info-card"><h3>' + esc(tm.name) + '</h3><p class="muted small" style="margin:0">' + (ta ? '2 முதல் 5 பேர், theme-ஐ பொறுத்து' : '2 to 5 people, depending on the theme') + '</p></div>'; }).join('') + '</div>' +
      '<h2>' + t('visit.title') + '</h2>' + visitBlock() +
      '<p style="margin-top:20px"><a class="btn btn-gold" href="#/themes">' + t('hero.cta') + '</a></p></div>';
  }
  function faqPage() {
    document.title = t('faq.page') + ' | Thoranam Decor Studio';
    app.innerHTML = '<div class="wrap prose"><div class="page-head"><h1>' + t('faq.page') + '</h1></div>' + faqList(TH.FAQ) +
      '<div class="callout on-dark" style="margin-top:22px"><div><h2>' + t('home.idea') + '</h2><p>' + t('idea.sub') + '</p></div><a class="btn btn-gold" href="#/idea">' + t('idea.cta') + '</a></div></div>';
  }
  function policies() {
    document.title = t('pol.title') + ' | Thoranam Decor Studio';
    var s = TH.settings(), ta = lang === 'ta';
    var P = ta ? [
      ['Advance & payment', s.advancePct + '% advance online கட்டினா மட்டுமே தேதி உறுதி. மீதியை அலங்காரம் முடிஞ்சு நீங்க பார்த்த பிறகு அன்னைக்கே UPI அல்லது cash-ல கட்டுங்க.'],
      ['Cancel செய்தால்', '10 நாளுக்கு மேல் முன்னாடி: advance-ல ₹500 கழித்து மீதி திருப்பி தருவோம். 3 முதல் 9 நாள்: advance-ல பாதி. 2 நாளுக்குள்: advance திருப்பி தர முடியாது, ஏனென்றால் பூ, பலூன் ஏற்கனவே வாங்கியிருப்போம்.'],
      ['தேதி மாற்றம்', '5 நாள் முன்னாடி சொன்னா ஒரு முறை இலவசமாக தேதி மாற்றலாம், புதிய தேதியில் இடம் இருந்தால். Advance புதிய தேதிக்கு மாறும்.'],
      ['இடம், மின்சாரம்', 'Setup தொடங்க ஒரு மணி நேரம் முன்னாடியே இடம் திறந்திருக்கணும். 10 மீட்டருக்குள் ஒரு power point வேணும். மண்டபம் entry fee கேட்டால் அது தனி.'],
      ['வாடகை பொருட்கள்', 'Stand, letters, props, oonjal எல்லாம் வாடகைக்கு. விழா முடிஞ்சதும் நாங்களே எடுப்போம். காணாமல் போனால் அடக்க விலை மட்டும்.'],
      ['பலூன், வானிலை', 'வெயிலில் வெளியே வைத்த பலூன் 8 முதல் 10 மணி நேரத்தில் சுருங்கலாம். மழை என்றால் setup-ஐ உள்ளே மாற்றுவோம், கூடுதல் கட்டணம் இல்லை.']
    ] : [
      ['Advance and payment', 'Your date is blocked only after the ' + s.advancePct + '% advance is paid online. The balance is paid on the day by UPI or cash, after the setup is done and you have seen it.'],
      ['Cancellation', 'More than 10 days before: we refund the advance minus ₹500. 3 to 9 days before: half the advance. Within 2 days: the advance is not refunded, because flowers and balloons are already bought.'],
      ['Changing the date', 'One date change is free if you tell us 5 days before and the new date has a slot. The advance moves to the new date.'],
      ['Venue access and power', 'The venue should be open one hour before setup starts, with a power point within 10 m. Any entry fee the hall charges for outside decor is paid to the hall.'],
      ['Hired items', 'Stands, letters, props and the oonjal are on hire and we collect them after the function. Lost items are charged at cost.'],
      ['Balloons and weather', 'Balloons kept outdoors in the sun can lose shape after 8 to 10 hours. If it rains we move the setup indoors at no extra cost.']
    ];
    app.innerHTML = '<div class="wrap prose"><div class="page-head"><h1>' + t('pol.title') + '</h1></div>' + P.map(function (p) { return '<div class="policy"><h2>' + esc(p[0]) + '</h2><p>' + esc(p[1]) + '</p></div>'; }).join('') + '</div>';
  }

  shell();
  render();
})();
