/* Ilavam demo: customer site. Hash routes (#/page), booking flows, receipt, tracking, prep checklist, English/Tamil. */
(function () {
  'use strict';
  var I = window.Ilavam, TX = window.IlavamText, esc = I.esc, R = I.rupee;
  var main = document.getElementById('main');
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var lang = 'en';
  try { if (localStorage.getItem('ilavam-lang') === 'ta') lang = 'ta'; } catch (e) {}

  function t(k, v) {
    var s = TX[lang][k]; if (s == null) s = TX.en[k]; if (s == null) return k;
    return v ? s.replace(/\{(\w+)\}/g, function (m, x) { return v[x] != null ? v[x] : m; }) : s;
  }
  function L(o) { return I.L(o, lang); }
  function ST() { return I.settings(); }
  function fillVars(s) {
    var st = ST();
    return s.replace(/\{(pct|fee|token)\}/g, function (m, x) { return x === 'pct' ? st.advancePct : x === 'fee' ? R(st.trialFee) : R(st.token); });
  }
  var FMT = { short: { weekday: 'short', day: 'numeric', month: 'short' }, mid: { weekday: 'short', day: 'numeric', month: 'long' },
    long: { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' } };
  function fd(k, style) { return I.fmtDate(k, FMT[style || 'short'], lang); }
  function fdEn(k) { return I.fmtDate(k, { day: 'numeric', month: 'short' }, 'en'); }
  function tl(x) { return I.timeLabel(x, lang); }
  function todayK() { return I.key(I.today()); }
  function locale() { return lang === 'ta' ? 'ta-IN' : 'en-IN'; }
  function dayName(i) { return new Date(2023, 0, 1 + i).toLocaleDateString(locale(), { weekday: 'long' }); }
  var DOW = { en: ['S', 'M', 'T', 'W', 'T', 'F', 'S'], ta: ['ஞா', 'தி', 'செ', 'பு', 'வி', 'வெ', 'ச'] };
  var HERO = '1783495679231-bf9dc5d4a90f';

  function pic(id, alt, o) {
    o = o || {};
    return '<img src="' + I.img(id, o.size || 480) + '" width="' + (o.w || 480) + '" height="' + (o.h || 600) + '" alt="' + esc(alt) + '"' +
      (o.eager ? ' fetchpriority="high"' : ' loading="lazy"') + (o.cls ? ' class="' + o.cls + '"' : '') + '>';
  }

  /* ---------- Session state ---------- */
  var mem = {};
  var draft = {
    get: function (f) { try { var v = JSON.parse(sessionStorage.getItem('ilavam-draft-' + f)); if (v) return v; } catch (e) {} return mem[f] || {}; },
    set: function (f, d) { mem[f] = d; try { sessionStorage.setItem('ilavam-draft-' + f, JSON.stringify(d)); } catch (e) {} },
    clear: function (f) { delete mem[f]; try { sessionStorage.removeItem('ilavam-draft-' + f); } catch (e) {} }
  };
  var memVerified = [];
  function verified() { try { return JSON.parse(sessionStorage.getItem('ilavam-verified')) || memVerified; } catch (e) { return memVerified; } }
  function verify(id) { var v = verified(); if (v.indexOf(id) < 0) v.push(id); memVerified = v; try { sessionStorage.setItem('ilavam-verified', JSON.stringify(v)); } catch (e) {} }
  function canSee(id) { return verified().indexOf(id) >= 0 || I.local().some(function (b) { return b.id === id; }); }

  function normPhone(v) {
    var d = String(v || '').replace(/\D/g, '');
    if (d.length === 12 && d.slice(0, 2) === '91') d = d.slice(2);
    if (d.length === 11 && d.charAt(0) === '0') d = d.slice(1);
    return /^[6-9]\d{9}$/.test(d) ? d.slice(0, 5) + ' ' + d.slice(5) : '';
  }
  function notify(title, body) { if (window.demoKit && window.demoKit.notifyOwner) window.demoKit.notifyOwner({ title: title, body: body }); }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }

  /* ---------- Small templates ---------- */
  function secHead(eyebrow, title, lede) {
    return '<div class="sec-head"><p class="eyebrow">' + eyebrow + '</p><h2>' + title + '</h2>' + (lede ? '<p class="sec-lede">' + lede + '</p>' : '') + '</div>';
  }
  function pageHead(eyebrow, title, lede) {
    return '<header class="page-head"><p class="eyebrow">' + eyebrow + '</p><h1>' + title + '</h1>' + (lede ? '<p class="lede">' + lede + '</p>' : '') + '</header>';
  }
  function crumbs(href, label) { return '<a class="crumb" href="' + href + '"><span aria-hidden="true">&larr;</span> ' + label + '</a>'; }
  function sumRows(rows) {
    return rows.map(function (r) { return '<div' + (r[2] ? ' class="' + r[2] + '"' : '') + '><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('');
  }
  function pkgCard(p, cls) {
    var off = p.state === 'full';
    return '<article class="pk-card ' + (cls || '') + '">' +
      '<a class="pk-photo arch" href="#/package/' + p.id + '" tabindex="-1" aria-hidden="true">' + pic(p.photos[0], p.alts[0], { w: 480, h: 600 }) + '</a>' +
      '<div class="pk-body"><h3><a href="#/package/' + p.id + '">' + esc(p.name) + '</a></h3>' +
      '<p class="pk-price">' + R(p.price) + '</p><p class="pk-short">' + esc(L(p.short)) + '</p>' +
      (off ? '<p><span class="tag tag-wait">' + t('full_now') + '</span></p>' : '') +
      '<div class="pk-actions"><a class="btn btn-outline btn-sm" href="#/package/' + p.id + '">' + t('view') + '</a>' +
      (off ? '' : '<a class="btn btn-primary btn-sm" href="#/book/1?pkg=' + p.id + '">' + t('book_pkg') + '</a>') + '</div></div></article>';
  }
  function lookTile(l) {
    return '<li><a class="look-tile" href="#/look/' + l.id + '"><figure>' + pic(l.photo, l.alt, { w: 480, h: 600 }) +
      '<figcaption>' + t('ev_' + l.event) + '</figcaption></figure><span class="look-name">' + esc(L(l.title)) + '</span></a></li>';
  }
  function chips(group, items, current, label) {
    return '<div class="chips" role="group" aria-label="' + esc(label) + '">' + items.map(function (it) {
      return '<button type="button" class="chip" data-' + group + '="' + it[0] + '" aria-pressed="' + (it[0] === current) + '">' + esc(it[1]) + '</button>';
    }).join('') + '</div>';
  }
  function hoursText(st) {
    var c = +st.closedDay;
    return t('hours_line', { from: dayName((c + 1) % 7), to: dayName((c + 6) % 7), open: tl(st.open), close: tl(st.close) }) + ' ' + t('closed_line', { day: dayName(c) });
  }
  function studioCard(st) {
    return '<div class="studio-card"><p><span class="tag tag-line">' + t('sample_addr') + '</span></p>' +
      '<address>Ilavam Bridal Studio<br>' + t('addr') + '</address>' +
      '<p>' + hoursText(st) + '</p><p>' + t('early_line') + '</p><p class="muted">' + t('ab_parking') + '</p>' +
      '<button type="button" class="btn btn-outline btn-sm" data-wa>' + t('wa') + '</button></div>';
  }
  function zonesList(st) {
    return '<ul class="zones">' + I.ZONES.map(function (z) {
      var c = st.travel[z.id] || 0;
      return '<li><span>' + esc(L(z.name)) + '</span><b>' + (c ? R(c) : t('free')) + '</b></li>';
    }).join('') + '</ul>';
  }
  function faqList(items) {
    return '<div class="faq">' + items.map(function (f) {
      return '<details><summary>' + esc(L(f.q)) + '</summary><p>' + esc(fillVars(L(f.a))) + '</p></details>';
    }).join('') + '</div>';
  }

  /* ---------- Home ---------- */
  function viewHome() {
    var st = ST(), pk = I.packages();
    var looks = ['l1', 'l7', 'l11', 'l14'].map(I.look);
    var svcs = I.services();
    var cats = I.CATS.filter(function (c) { return svcs.some(function (s) { return s.cat === c.id; }); });
    var html =
      '<section class="hero" aria-labelledby="hero-title">' +
        '<div class="hero-photo arch">' + pic(HERO, 'Bride with jasmine and red flowers in her hair, gold jewellery and soft bridal makeup', { size: 800, w: 800, h: 1000, eager: true }) + '</div>' +
        '<div class="hero-copy"><p class="eyebrow">' + t('hero_eyebrow') + '</p><h1 id="hero-title">' + t('hero_title') + '</h1>' +
        '<p class="lede">' + t('hero_lede') + '</p>' +
        '<div class="hero-actions"><a class="btn btn-primary" href="#/book/1">' + t('cta_date') + '</a><a class="btn btn-ghost" href="#/packages">' + t('hero_see') + '</a></div>' +
        '<p class="hero-note">' + t('hero_note', { pct: st.advancePct }) + '</p></div>' +
      '</section>' +
      '<section class="section how" aria-label="' + esc(t('how_title')) + '">' + secHead(t('how_eyebrow'), t('how_title')) +
        '<ol class="how-list">' + [1, 2, 3].map(function (n) {
          return '<li><span class="how-n" aria-hidden="true">' + n + '</span><div><b>' + t('how' + n + '_t') + '</b><p>' + t('how' + n + '_d', { pct: st.advancePct }) + '</p></div></li>';
        }).join('') + '</ol></section>' +
      '<section class="section" aria-label="' + esc(t('sig_title')) + '">' + secHead(t('sig_eyebrow'), t('sig_title')) +
        '<ul class="rail">' + pk.map(function (p) { return '<li>' + pkgCard(p, 'pk-rail') + '</li>'; }).join('') + '</ul>' +
        '<p class="more-link"><a href="#/packages">' + t('see_all') + ' <span aria-hidden="true">&rarr;</span></a></p></section>' +
      '<section class="band" aria-label="' + esc(t('trial_band_t')) + '"><div><h2>' + t('trial_band_t') + '</h2><p>' + fillVars(t('trial_band_d')) + '</p></div>' +
        '<a class="btn btn-light" href="#/trial/1">' + t('nav_trial') + '</a></section>' +
      '<section class="section tint" aria-label="' + esc(t('salon_title')) + '">' + secHead(t('salon_eyebrow'), t('salon_title'), t('salon_lede')) +
        '<ul class="cat-tiles">' + cats.map(function (c) {
          var min = Math.min.apply(null, svcs.filter(function (s) { return s.cat === c.id; }).map(function (s) { return s.price; }));
          return '<li><a href="#/salon?cat=' + c.id + '">' + pic(c.photo, c.alt, { w: 480, h: 360 }) + '<span class="cat-name">' + esc(L(c.name)) + '</span><span class="cat-from">' + t('from', { amt: R(min) }) + '</span></a></li>';
        }).join('') + '</ul><p class="more-link"><a href="#/salon">' + t('see_menu') + ' <span aria-hidden="true">&rarr;</span></a></p></section>' +
      '<section class="section" aria-label="' + esc(t('looks_title')) + '">' + secHead(t('looks_eyebrow'), t('looks_title')) +
        '<ul class="look-grid">' + looks.map(lookTile).join('') + '</ul>' +
        '<p class="more-link"><a href="#/looks">' + t('see_looks') + ' <span aria-hidden="true">&rarr;</span></a></p></section>' +
      '<section class="section tint" aria-label="' + esc(t('area_title')) + '">' + secHead(t('area_eyebrow'), t('area_title'), t('area_lede')) + zonesList(st) + '</section>' +
      '<section class="section" aria-label="' + esc(t('studio_title')) + '">' + secHead(t('studio_eyebrow'), t('studio_title')) + studioCard(st) + '</section>' +
      '<section class="section" aria-label="' + esc(t('faq_title')) + '">' + secHead(t('faq_eyebrow'), t('faq_title')) + faqList(TX.faq.slice(0, 4)) +
        '<p class="more-link"><a href="#/faq">' + t('all_faq') + ' <span aria-hidden="true">&rarr;</span></a></p></section>';
    return { html: html };
  }

  /* ---------- Packages ---------- */
  var pkFilter = 'all', pkSort = 'rec';
  function viewPackages() {
    var list = I.packages();
    if (pkFilter !== 'all') list = list.filter(function (p) { return p.group === pkFilter; });
    list.sort(function (a, b) { return pkSort === 'low' ? a.price - b.price : pkSort === 'high' ? b.price - a.price : a.rank - b.rank; });
    var html = pageHead(t('sig_eyebrow'), t('pk_title'), t('pk_lede')) +
      '<div class="toolbar">' + chips('f', [['all', t('f_all')], ['wedding', t('f_wedding')], ['reception', t('f_reception')]], pkFilter, t('filter_pk')) +
      '<div class="sort"><label for="pk-sort">' + t('sort') + '</label><select id="pk-sort">' +
      [['rec', t('sort_rec')], ['low', t('sort_low')], ['high', t('sort_high')]].map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === pkSort ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') +
      '</select></div></div><p class="count" role="status">' + t('count_pk', { n: list.length }) + '</p>' +
      '<div class="pk-list">' + list.map(function (p) { return pkgCard(p, 'pk-wide'); }).join('') + '</div>' +
      '<section class="section-in" aria-label="' + esc(t('addons_title')) + '"><h2 class="h-sm">' + t('addons_title') + '</h2>' +
      '<ul class="addon-list">' + I.addons().map(function (a) {
        return '<li><span>' + esc(L(a.name)) + '</span><b>' + R(a.price) + (a.qty ? ' <small>' + t('per_person') + '</small>' : '') + '</b></li>';
      }).join('') + '</ul><p class="fine">' + t('travel_note') + '</p></section>';
    return {
      title: t('pk_title'), html: html, mount: function (root) {
        $$('[data-f]', root).forEach(function (b) { b.addEventListener('click', function () { pkFilter = b.dataset.f; rerender('[data-f="' + pkFilter + '"]'); }); });
        $('#pk-sort', root).addEventListener('change', function (e) { pkSort = e.target.value; rerender('#pk-sort'); });
      }
    };
  }

  function viewPackage(r) {
    var p = I.pkg(r.parts[1]);
    if (!p || p.state === 'hidden') { go('#/packages', true); return null; }
    var st = ST(), adv = I.advanceFor(p.price, st), off = p.state === 'full';
    var open = off ? [] : I.nextOpenDates(6);
    var others = I.packages().filter(function (x) { return x.id !== p.id; });
    var looks = I.LOOKS.filter(function (l) { return l.link === p.id; });
    var html = crumbs('#/packages', t('back_pk')) +
      '<article class="pd">' +
        '<div class="gal-wrap"><div class="gal" tabindex="0" role="region" aria-label="' + esc(t('photos_label')) + '">' +
          p.photos.map(function (ph, i) { return '<figure class="gal-item">' + pic(ph, p.alts[i], { size: 800, w: 800, h: 1000, eager: i === 0 }) + '</figure>'; }).join('') +
        '</div><p class="gal-count" aria-hidden="true"><span id="gal-n">1</span> / ' + p.photos.length + '</p></div>' +
        '<div class="pd-body"><p class="eyebrow">' + t(p.group === 'wedding' ? 'f_wedding' : 'f_reception') + '</p><h1>' + esc(p.name) + '</h1>' +
          '<p class="pd-price">' + R(p.price) + '</p><p class="lede">' + esc(L(p.short)) + '</p>' +
          (off ? '<p><span class="tag tag-wait">' + t('full_now') + '</span></p>' : '<p class="adv-line">' + t('adv_line', { amt: R(adv), pct: st.advancePct }) + '</p>') +
          '<h2 class="h-sm">' + t('included') + '</h2><ul class="ticks">' + L(p.includes).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
          '<dl class="facts"><div><dt>' + t('time_with') + '</dt><dd>' + esc(L(p.hours)) + '</dd></div></dl>' +
          (open.length ? '<h2 class="h-sm">' + t('next_open') + '</h2><ul class="date-chips">' + open.map(function (o) {
            return '<li><a href="#/book/2?pkg=' + p.id + '&date=' + o.k + '"><b>' + esc(fd(o.k)) + '</b>' + (o.s === 'few' ? '<small>' + t('one_left') + '</small>' : '') + '</a></li>';
          }).join('') + '</ul><p class="more-link"><a href="#/book/2?pkg=' + p.id + '">' + t('check_all') + ' <span aria-hidden="true">&rarr;</span></a></p>' : '') +
          '<h2 class="h-sm">' + t('addons_avail') + '</h2><ul class="addon-list">' + I.addons().map(function (a) {
            return '<li><span>' + esc(L(a.name)) + '</span><b>' + R(a.price) + (a.qty ? ' <small>' + t('per_person') + '</small>' : '') + '</b></li>';
          }).join('') + '</ul><p class="fine">' + t('travel_note') + '</p>' +
        '</div></article>' +
      (looks.length ? '<section class="section-in" aria-label="' + esc(t('looks_with')) + '"><h2 class="h-sm">' + t('looks_with') + '</h2><ul class="look-grid">' + looks.slice(0, 4).map(lookTile).join('') + '</ul></section>' : '') +
      '<section class="section-in" aria-label="' + esc(t('other_pk')) + '"><h2 class="h-sm">' + t('other_pk') + '</h2><ul class="rail">' + others.map(function (x) { return '<li>' + pkgCard(x, 'pk-rail') + '</li>'; }).join('') + '</ul></section>' +
      (off ? '' : '<div class="buy-bar"><div class="buy-in"><p><b>' + R(p.price) + '</b><small>' + t('adv_line', { amt: R(adv), pct: st.advancePct }) + '</small></p><a class="btn btn-primary" href="#/book/2?pkg=' + p.id + '">' + t('book_pkg') + '</a></div></div>');
    return {
      title: p.name, html: html, bar: !off, mount: function (root) {
        var g = $('.gal', root), n = $('#gal-n', root);
        g.addEventListener('scroll', function () { n.textContent = Math.round(g.scrollLeft / g.clientWidth) + 1; }, { passive: true });
      }
    };
  }

  /* ---------- Looks ---------- */
  var lkFilter = 'all';
  function viewLooks() {
    var list = I.LOOKS.filter(function (l) { return lkFilter === 'all' || l.event === lkFilter; });
    var html = pageHead(t('looks_eyebrow'), t('lk_title'), t('lk_lede')) +
      chips('ev', ['all', 'wedding', 'reception', 'engagement', 'mehendi', 'party'].map(function (e) { return [e, t('ev_' + e)]; }), lkFilter, t('filter_looks')) +
      '<ul class="look-grid look-grid-all">' + list.map(lookTile).join('') + '</ul>';
    return {
      title: t('lk_title'), html: html, mount: function (root) {
        $$('[data-ev]', root).forEach(function (b) { b.addEventListener('click', function () { lkFilter = b.dataset.ev; rerender('[data-ev="' + lkFilter + '"]'); }); });
      }
    };
  }
  function lookLink(l) {
    var p = l.link.split(':');
    if (p[0] === 'service') { var s = I.service(p[1]); return s ? { name: L(s.name), href: '#/salon?cat=' + s.cat, book: '#/salon-book/1?s=' + s.id } : null; }
    if (p[0] === 'addon') { var a = I.addon(p[1]); return a ? { name: L(a.name), href: '#/packages', book: '#/book/1?addon=' + a.id } : null; }
    var pk = I.pkg(l.link); return pk && pk.state !== 'hidden' ? { name: pk.name, href: '#/package/' + pk.id, book: pk.state === 'on' ? '#/book/2?pkg=' + pk.id : '' } : null;
  }
  function viewLook(r) {
    var l = I.look(r.parts[1]);
    if (!l) { go('#/looks', true); return null; }
    var link = lookLink(l);
    var more = I.LOOKS.filter(function (x) { return x.id !== l.id && x.event === l.event; })
      .concat(I.LOOKS.filter(function (x) { return x.event !== l.event; })).slice(0, 4);
    var html = crumbs('#/looks', t('back_looks')) +
      '<article class="ld"><figure class="ld-photo arch">' + pic(l.photo, l.alt, { size: 800, w: 800, h: 1000, eager: true }) + '</figure>' +
      '<div class="ld-body"><p class="eyebrow">' + t('ev_' + l.event) + '</p><h1>' + esc(L(l.title)) + '</h1>' +
      '<h2 class="h-sm">' + t('lk_how') + '</h2><p>' + esc(L(l.notes)) + '</p>' +
      (link ? '<dl class="facts"><div><dt>' + t('lk_pkg') + '</dt><dd><a href="' + link.href + '">' + esc(link.name) + '</a></dd></div></dl>' +
        (link.book ? '<a class="btn btn-primary btn-block" href="' + link.book + '">' + t('lk_book') + '</a>' : '') : '') +
      '</div></article>' +
      '<section class="section-in" aria-label="' + esc(t('lk_more')) + '"><h2 class="h-sm">' + t('lk_more') + '</h2><ul class="look-grid">' + more.map(lookTile).join('') + '</ul></section>';
    return { title: L(l.title), html: html };
  }

  /* ---------- Salon menu ---------- */
  function okSvc(id) { var s = I.service(id); return !!s && s.state === 'on'; }
  function viewSalon(r) {
    var st = ST(), d = draft.get('salon'), svcs = I.services();
    d.services = (d.services || []).filter(okSvc);
    var cats = I.CATS.filter(function (c) { return svcs.some(function (s) { return s.cat === c.id; }); });
    var html = pageHead(t('salon_eyebrow'), t('sl_title'), fillVars(t('sl_lede'))) +
      '<div class="chips" role="group" aria-label="' + esc(t('jump_cat')) + '">' + cats.map(function (c) {
        return '<button type="button" class="chip" data-jump="' + c.id + '">' + esc(L(c.name)) + '</button>';
      }).join('') + '</div>' +
      cats.map(function (c) {
        return '<section class="svc-sec" id="cat-' + c.id + '" aria-labelledby="h-' + c.id + '"><div class="svc-photo">' + pic(c.photo, c.alt, { w: 480, h: 300 }) + '</div>' +
          '<h2 id="h-' + c.id + '">' + esc(L(c.name)) + '</h2><ul class="svc-list">' + svcs.filter(function (s) { return s.cat === c.id; }).map(function (s) {
            var on = d.services.indexOf(s.id) >= 0, full = s.state === 'full';
            return '<li class="svc"><div class="svc-main"><b>' + esc(L(s.name)) + '</b><small>' + esc(L(s.note)) + '</small>' +
              '<span class="svc-meta">' + t('mins', { n: s.mins }) + ' · <b>' + R(s.price) + '</b></span>' + (full ? '<span class="tag tag-wait">' + t('full_now') + '</span>' : '') + '</div>' +
              (full ? '' : '<button type="button" class="add-btn" data-add="' + s.id + '" aria-pressed="' + on + '"><span class="add-l">' + t(on ? 'added' : 'add') + '</span><span class="vh"> ' + esc(L(s.name)) + '</span></button>') + '</li>';
          }).join('') + '</ul></section>';
      }).join('') +
      '<section class="section-in" aria-label="' + esc(t('team')) + '"><h2 class="h-sm">' + t('team') + '</h2><ul class="team">' + I.STAFF.map(function (s) {
        return '<li><span class="avatar" aria-hidden="true">' + s.name.charAt(0) + '</span><span><b>' + esc(s.name) + '</b><small>' + esc(L(s.role)) + '</small></span></li>';
      }).join('') + '</ul></section>' +
      '<div class="sel-bar" id="sel-bar" hidden><div class="buy-in"><p id="sel-text" aria-live="polite"></p><a class="btn btn-primary" href="#/salon-book/1">' + t('choose_time') + '</a></div></div>';
    return {
      title: t('sl_title'), html: html, mount: function (root) {
        function upd() {
          var ids = d.services, bar = $('#sel-bar', root);
          bar.hidden = !ids.length;
          document.body.classList.toggle('has-bar', !!ids.length);
          if (ids.length) {
            var amt = ids.reduce(function (s, id) { return s + I.service(id).price; }, 0);
            $('#sel-text', root).textContent = t('selected_n', { n: ids.length, mins: I.duration(ids), amt: R(amt) });
          }
        }
        $$('[data-add]', root).forEach(function (b) {
          b.addEventListener('click', function () {
            var id = b.dataset.add, i = d.services.indexOf(id);
            if (i >= 0) d.services.splice(i, 1); else d.services.push(id);
            draft.set('salon', d);
            b.setAttribute('aria-pressed', i < 0);
            $('.add-l', b).textContent = t(i < 0 ? 'added' : 'add');
            upd();
          });
        });
        $$('[data-jump]', root).forEach(function (b) {
          b.addEventListener('click', function () { var s = $('#cat-' + b.dataset.jump, root); if (s) s.scrollIntoView({ block: 'start' }); });
        });
        upd();
        var c = r.q.get('cat');
        if (c && $('#cat-' + c, root)) setTimeout(function () { $('#cat-' + c, root).scrollIntoView({ block: 'start' }); }, 30);
      }
    };
  }

  /* ---------- Flow helpers ---------- */
  function stepper(flow, n, title, lede) {
    var names = t('steps_' + flow).split('|');
    return '<div class="flow-head"><p class="eyebrow">' + t('step_of', { n: n, total: names.length }) + '</p><h1>' + title + '</h1>' +
      (lede ? '<p class="lede">' + lede + '</p>' : '') +
      '<ol class="progress" aria-label="' + esc(t('progress')) + '">' + names.map(function (s, i) {
        return '<li class="' + (i + 1 < n ? 'is-done' : '') + '"' + (i + 1 === n ? ' aria-current="step"' : '') + '><span>' + esc(s) + '</span></li>';
      }).join('') + '</ol></div>';
  }
  function flowBar(back, label, line) {
    return '<div class="flow-bar"><div class="flow-in"><p class="flow-total" id="flow-total" aria-live="polite">' + (line || '') + '</p><div class="flow-btns">' +
      (back ? '<a class="btn btn-ghost" href="' + back + '">' + t('back') + '</a>' : '') +
      '<button type="submit" class="btn btn-primary" id="next">' + label + '</button></div></div></div>';
  }
  function dayBtn(k, sel, off, note) {
    var dt = I.fromKey(k);
    var top = k === todayK() ? t('today') : k === I.dayKey(1) ? t('tomorrow') : dt.toLocaleDateString(locale(), { weekday: 'short' });
    return '<button type="button" class="day' + (off ? ' is-off' : '') + '" data-day="' + k + '" aria-pressed="' + (k === sel) + '"' + (off ? ' aria-disabled="true"' : '') +
      ' aria-label="' + esc(fd(k, 'long') + (note ? ', ' + note : '')) + '"><span class="day-w">' + esc(top) + '</span><span class="day-n">' + dt.getDate() + '</span>' +
      '<span class="day-m">' + esc(note || dt.toLocaleDateString(locale(), { month: 'short' })) + '</span></button>';
  }
  function slotBtns(slots, sel) {
    return slots.map(function (s) {
      return '<button type="button" class="slot" data-slot="' + s.time + '" aria-pressed="' + (s.time === sel) + '"' + (s.ok ? '' : ' aria-disabled="true"') + '>' + esc(tl(s.time)) + '</button>';
    }).join('');
  }
  function fieldBox(id, name, label, input, help) {
    return '<div class="field"><label for="' + id + '">' + label + '</label>' + input + (help ? '<p class="help" id="' + id + '-help">' + help + '</p>' : '') +
      '<p class="field-error" id="err-' + name + '" hidden></p></div>';
  }
  function detailsFields(d, nameKey) {
    return fieldBox('f-name', 'name', t(nameKey), '<input id="f-name" name="name" autocomplete="name" maxlength="60" value="' + esc(d.name || '') + '" aria-describedby="err-name" required>') +
      fieldBox('f-phone', 'phone', t('phone'), '<input id="f-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="16" value="' + esc(d.phone || '') + '" aria-describedby="f-phone-help err-phone" required>', t('phone_help'));
  }
  function fieldCheck(root, name, ok, key) {
    var el = root.querySelector('[name="' + name + '"]'), er = $('#err-' + name, root);
    if (el) el.setAttribute('aria-invalid', ok ? 'false' : 'true');
    if (er) { er.textContent = t(key); er.hidden = ok; }
    return ok;
  }
  function checkDetails(root, d) {
    var a = fieldCheck(root, 'name', !!(d.name || '').trim(), 'err_name');
    var b = fieldCheck(root, 'phone', !!normPhone(d.phone), 'err_phone');
    var bad = root.querySelector('[aria-invalid="true"]'); if (bad) bad.focus();
    return a && b;
  }
  function bindInputs(root, d, flow, names) {
    names.forEach(function (n) {
      var el = root.querySelector('[name="' + n + '"]'); if (!el) return;
      el.addEventListener('input', function () {
        d[n] = el.value; draft.set(flow, d);
        if (el.getAttribute('aria-invalid') === 'true') {
          if (n === 'name') fieldCheck(root, 'name', !!el.value.trim(), 'err_name');
          if (n === 'phone') fieldCheck(root, 'phone', !!normPhone(el.value), 'err_phone');
        }
      });
    });
  }
  function payMethods(d, name) {
    return '<fieldset class="block"><legend class="block-title">' + t('pay_by') + '</legend><div class="opt-list">' +
      '<label class="opt"><input type="radio" name="' + name + '" value="UPI"' + (d.method !== 'Card' ? ' checked' : '') + '><span><b>' + t('upi') + '</b><small>' + t('upi_d') + '</small></span></label>' +
      '<label class="opt"><input type="radio" name="' + name + '" value="Card"' + (d.method === 'Card' ? ' checked' : '') + '><span><b>' + t('card') + '</b><small>' + t('card_d') + '</small></span></label>' +
      '</div></fieldset>';
  }
  function demoPay() {
    return '<p class="demo-note">' + t('demo_pay') + '</p><p class="fine">' + t('agree') + ' <a href="#/policies">' + t('agree_link') + '</a>.</p>';
  }
  function errBox(id) { return '<p class="field-error" id="' + id + '" role="alert" hidden></p>'; }
  function showErr(root, id, key) { var e = $('#' + id, root); e.textContent = key ? t(key) : ''; e.hidden = !key; if (key) e.scrollIntoView({ block: 'center' }); }
  function fakePay(btn, done) { btn.disabled = true; btn.textContent = t('processing'); setTimeout(done, 900); }

  /* ---------- Bridal booking: #/book/1..4 ---------- */
  function okPkg(id) { var p = I.pkg(id); return !!p && p.state === 'on'; }
  function dateOk(k) { return !!k && ['open', 'few'].indexOf(I.dateState(k)) >= 0; }
  function trialOk(d) {
    if (!d.trial) return true;
    return !!(d.trialDate && d.trialSlot && d.trialDate < d.date && I.trialSlots(d.trialDate).some(function (s) { return s.time === d.trialSlot && s.ok; }));
  }
  function addonList(d) {
    return Object.keys(d.addons || {}).filter(function (id) { var a = I.addon(id); return d.addons[id] > 0 && a && a.state !== 'hidden'; })
      .map(function (id) { return [id, d.addons[id]]; });
  }
  function bridalCalc(d) {
    var st = ST(), tot = I.bridalTotal(d.pkg, addonList(d), d.zone, st), adv = I.advanceFor(tot.total, st);
    return { st: st, tot: tot, adv: adv, bal: tot.total - adv };
  }
  function bridalSummary(d) {
    var p = I.pkg(d.pkg);
    if (!p) return '<h2 class="sum-title">' + t('sum_title') + '</h2><p class="muted">' + t('err_pkg') + '</p>';
    var c = bridalCalc(d), rows = [[t('s_package'), esc(p.name) + '<br><span class="muted">' + R(p.price) + '</span>']];
    c.tot.addonLines.forEach(function (x) { rows.push([esc(L(x[0].name)) + (x[0].qty ? ' &times; ' + x[1] : ''), R(x[0].price * x[1])]); });
    if (d.date) rows.push([t('s_date'), esc(fd(d.date, 'mid'))]);
    if (d.date && d.window) rows.push([t('s_time'), esc(L(I.WINDOWS[d.window]))]);
    if (d.trial && d.trialDate && d.trialSlot) rows.push([t('s_trial'), esc(fd(d.trialDate)) + ', ' + esc(tl(d.trialSlot)) + '<br><span class="muted">' + t('s_included') + '</span>']);
    if (d.zone) rows.push([t('s_travel'), c.tot.travel ? R(c.tot.travel) : t('free')]);
    rows.push([t('s_total'), R(c.tot.total), 'is-total']);
    rows.push([t('s_adv', { pct: c.st.advancePct }), R(c.adv), 'is-strong']);
    rows.push([t('s_bal'), R(c.bal)]);
    return '<h2 class="sum-title">' + t('sum_title') + '</h2><dl class="sum-list">' + sumRows(rows) + '</dl>';
  }
  function bridalLine(d) {
    if (!I.pkg(d.pkg)) return '';
    var c = bridalCalc(d);
    return '<span>' + t('s_total') + ' <b>' + R(c.tot.total) + '</b></span><span>Advance <b>' + R(c.adv) + '</b></span>';
  }
  function bridalCalStatus() {
    var list = I.all(), st = ST();
    return function (k) {
      var s = I.dateState(k, list, st);
      if (s === 'past') return { state: 'past', disabled: true };
      if (s === 'full' || s === 'blocked') return { state: 'full', disabled: true, label: t('k_full') };
      if (s === 'few') return { state: 'few', label: t('k_few'), extra: '<span class="cal-dot" aria-hidden="true"></span>' };
      return { state: 'open', label: t('k_open') };
    };
  }
  function calOpts(o) {
    return Object.assign({ lang: lang, dow: DOW[lang], prevLabel: lang === 'ta' ? 'முந்தைய மாதம்' : 'Previous month', nextLabel: lang === 'ta' ? 'அடுத்த மாதம்' : 'Next month', minMonth: I.today() }, o);
  }

  function viewBook(r) {
    var d = draft.get('bridal'); d.addons = d.addons || {}; d.window = d.window || 'early';
    var q = r.q;
    if (q.get('pkg') || q.get('date') || q.get('addon')) {
      if (q.get('pkg')) d.pkg = q.get('pkg');
      if (q.get('date')) { d.date = q.get('date'); d.month = ''; }
      if (q.get('addon')) d.addons[q.get('addon')] = 1;
      draft.set('bridal', d);
      go('#/book/' + (okPkg(d.pkg) ? 2 : 1), true); return null;
    }
    var step = clamp(+r.parts[1] || 1, 1, 4);
    var need = !okPkg(d.pkg) ? 1 : !(dateOk(d.date) && trialOk(d)) ? 2 : !((d.name || '').trim() && normPhone(d.phone) && d.zone) ? 3 : 4;
    if (step > need) { go('#/book/' + need, true); return null; }
    var st = ST(), titles = ['bk_t1', 'bk_t2', 'bk_t3', 'bk_t4'], body = '';

    if (step === 1) {
      body = '<fieldset class="block"><legend class="vh">' + t('s_package') + '</legend><div class="pick-list">' + I.packages().map(function (p) {
        var off = p.state !== 'on';
        return '<label class="pick' + (off ? ' is-off' : '') + '"><input type="radio" name="pkg" value="' + p.id + '"' + (d.pkg === p.id ? ' checked' : '') + (off ? ' disabled' : '') + '>' +
          '<span class="pick-img arch">' + pic(p.photos[0], '', { w: 240, h: 300 }) + '</span>' +
          '<span class="pick-main"><b>' + esc(p.name) + '</b><small>' + esc(L(p.short)) + '</small>' +
          (off ? '<small class="warn">' + t('full_now') + '</small>' : '<span class="pick-price">' + R(p.price) + '</span>') + '</span></label>';
      }).join('') + '</div>' + errBox('err-step') + '</fieldset>' +
      '<fieldset class="block"><legend class="block-title">' + t('addons_title') + '</legend><div class="opt-list">' + I.addons().filter(function (a) { return a.state === 'on'; }).map(function (a) {
        var n = d.addons[a.id] || 0;
        if (!a.qty) return '<label class="opt"><input type="checkbox" data-addon="' + a.id + '"' + (n ? ' checked' : '') + '><span><b>' + esc(L(a.name)) + '</b><small>+' + R(a.price) + '</small></span></label>';
        return '<div class="opt opt-qty"><span><b id="qn-' + a.id + '">' + esc(L(a.name)) + '</b><small>+' + R(a.price) + ' ' + t('per_person') + '</small></span>' +
          '<span class="qty" role="group" aria-labelledby="qn-' + a.id + '"><button type="button" class="qty-b" data-q="' + a.id + '" data-d="-1" aria-label="' + esc(t('less')) + '">&minus;</button>' +
          '<output id="qo-' + a.id + '" aria-live="polite">' + n + '</output><button type="button" class="qty-b" data-q="' + a.id + '" data-d="1" aria-label="' + esc(t('more')) + '">+</button></span></div>';
      }).join('') + '</div></fieldset>';
    } else if (step === 2) {
      body = '<div class="block"><div class="legend-keys" aria-hidden="true"><span class="key key-open">' + t('k_open') + '</span><span class="key key-few">' + t('k_few') + '</span>' +
        '<span class="key key-full">' + t('k_full') + '</span><span class="key key-sel">' + t('k_sel') + '</span></div>' +
        '<div class="cal" id="cal"></div><p class="picked" id="picked" aria-live="polite"></p>' + errBox('err-step') + '</div>' +
        '<fieldset class="block"><legend class="block-title">' + t('ready_time') + '</legend><div class="opt-list opt-2">' + Object.keys(I.WINDOWS).map(function (w) {
          return '<label class="opt opt-sm"><input type="radio" name="window" value="' + w + '"' + (d.window === w ? ' checked' : '') + '><span><b>' + esc(L(I.WINDOWS[w])) + '</b></span></label>';
        }).join('') + '</div></fieldset>' +
        '<div class="block"><label class="opt"><input type="checkbox" id="trial"' + (d.trial ? ' checked' : '') + '><span><b>' + t('add_trial') + '</b><small>' + t('add_trial_help') + '</small></span></label>' +
        '<div id="trial-pick" class="trial-pick"' + (d.trial ? '' : ' hidden') + '><p class="sub">' + t('trial_date') + '</p><p class="help">' + t('trial_pick_help') + '</p>' +
        '<div class="days" id="trial-days" role="group" aria-label="' + esc(t('trial_date')) + '"></div><p class="sub">' + t('trial_time') + '</p>' +
        '<div class="slots" id="trial-slots" role="group" aria-label="' + esc(t('trial_time')) + '"></div></div>' + errBox('err-trial') + '</div>';
    } else if (step === 3) {
      body = '<div class="block">' + detailsFields(d, 'name_bride') + '</div>' +
        '<fieldset class="block" aria-describedby="area-help"><legend class="block-title">' + t('area') + '</legend><p class="help" id="area-help">' + t('area_help') + '</p><div class="opt-list">' +
        I.ZONES.map(function (z) {
          var c = st.travel[z.id] || 0;
          return '<label class="opt opt-sm"><input type="radio" name="zone" value="' + z.id + '"' + (d.zone === z.id ? ' checked' : '') + '><span><b>' + esc(L(z.name)) + '</b><small>' + (c ? '+' + R(c) : t('free')) + '</small></span></label>';
        }).join('') + '</div><p class="field-error" id="err-zone" hidden></p></fieldset>' +
        '<div class="block">' + fieldBox('f-venue', 'venue', t('venue') + ' <span class="opt-l">' + t('optional') + '</span>', '<input id="f-venue" name="venue" maxlength="80" autocomplete="street-address" placeholder="' + esc(t('venue_ph')) + '" value="' + esc(d.venue || '') + '">') +
        fieldBox('f-notes', 'notes', t('notes') + ' <span class="opt-l">' + t('optional') + '</span>', '<textarea id="f-notes" name="notes" rows="3" maxlength="300" placeholder="' + esc(t('notes_ph')) + '">' + esc(d.notes || '') + '</textarea>') + '</div>';
    } else {
      body = '<div class="block review"><dl class="sum-list">' + sumRows([[t('s_name'), esc(d.name)], [t('s_phone'), esc(normPhone(d.phone))],
        [t('s_area'), esc(L(I.ZONES.filter(function (z) { return z.id === d.zone; })[0].name))]].concat(d.venue ? [[t('s_venue'), esc(d.venue)]] : [])) + '</dl></div>' +
        payMethods(d, 'method') + demoPay();
    }
    var c = I.pkg(d.pkg) ? bridalCalc(d) : null;
    var html = '<form class="flow" id="flow-form" novalidate>' + stepper('bridal', step, t(titles[step - 1])) +
      '<div class="flow-grid"><div class="flow-main">' + body + '</div><aside class="sum" id="sum" aria-live="polite">' + bridalSummary(d) + '</aside></div>' +
      flowBar(step > 1 ? '#/book/' + (step - 1) : '', step === 4 && c ? t('pay_adv', { amt: R(c.adv) }) : t('continue'), bridalLine(d)) + '</form>';

    return {
      title: t(titles[step - 1]), html: html, flow: true, mount: function (root) {
        function save() { draft.set('bridal', d); $('#sum', root).innerHTML = bridalSummary(d); $('#flow-total', root).innerHTML = bridalLine(d); }
        if (step === 1) {
          $$('input[name="pkg"]', root).forEach(function (x) { x.addEventListener('change', function () { d.pkg = x.value; showErr(root, 'err-step'); save(); }); });
          $$('[data-addon]', root).forEach(function (x) { x.addEventListener('change', function () { d.addons[x.dataset.addon] = x.checked ? 1 : 0; save(); }); });
          $$('.qty-b', root).forEach(function (b) {
            b.addEventListener('click', function () {
              var id = b.dataset.q, n = clamp((d.addons[id] || 0) + (+b.dataset.d), 0, 8);
              d.addons[id] = n; $('#qo-' + id, root).textContent = n; save();
            });
          });
        }
        if (step === 2) {
          var calEl = $('#cal', root);
          var month = function () { return d.month ? I.fromKey(d.month) : d.date ? I.fromKey(d.date) : I.today(); };
          var updPicked = function () {
            var s = d.date && I.dateState(d.date);
            $('#picked', root).textContent = d.date ? t('picked', { date: fd(d.date, 'long') }) + (s === 'few' ? ' ' + t('picked_few') : '') : t('no_date');
          };
          var drawCal = function () {
            I.calendar(calEl, calOpts({ month: month(), selected: d.date, label: t('s_date'), status: bridalCalStatus(),
              onPick: function (k) {
                d.date = k; d.month = '';
                if (d.trialDate && d.trialDate >= k) { d.trialDate = ''; d.trialSlot = ''; }
                showErr(root, 'err-step'); save(); drawCal(); updPicked(); drawTrial();
                var sel = $('.is-selected', calEl); if (sel) sel.focus();
              },
              onMonth: function (m) { d.month = I.key(m); save(); drawCal(); }
            }));
          };
          var drawTrial = function () {
            var days = $('#trial-days', root), slots = $('#trial-slots', root), out = [];
            if (!d.date) { days.innerHTML = '<p class="help">' + t('no_date') + '</p>'; slots.innerHTML = ''; return; }
            for (var i = 1; i < 60 && out.length < 12; i++) {
              var k = I.dayKey(i); if (k >= d.date) break;
              var sl = I.trialSlots(k); if (sl.some(function (s) { return s.ok; })) out.push(k);
            }
            days.innerHTML = out.length ? out.map(function (k) { return dayBtn(k, d.trialDate); }).join('') : '<p class="help">' + t('err_trial') + '</p>';
            slots.innerHTML = d.trialDate ? slotBtns(I.trialSlots(d.trialDate), d.trialSlot) : '<p class="help">' + t('err_day') + '</p>';
          };
          root.addEventListener('click', function (e) {
            var b = e.target.closest('#trial-days .day, #trial-slots .slot');
            if (!b || b.getAttribute('aria-disabled') === 'true') return;
            if (b.dataset.day) { d.trialDate = b.dataset.day; d.trialSlot = ''; }
            else d.trialSlot = b.dataset.slot;
            showErr(root, 'err-trial'); save(); drawTrial();
            var f = $('#trial-' + (b.dataset.day ? 'days' : 'slots') + ' [aria-pressed="true"]', root); if (f) f.focus();
          });
          $$('input[name="window"]', root).forEach(function (x) { x.addEventListener('change', function () { d.window = x.value; save(); }); });
          $('#trial', root).addEventListener('change', function (e) {
            d.trial = e.target.checked; $('#trial-pick', root).hidden = !d.trial;
            if (!d.trial) showErr(root, 'err-trial');
            save(); drawTrial();
          });
          drawCal(); updPicked(); drawTrial();
        }
        if (step === 3) {
          bindInputs(root, d, 'bridal', ['name', 'phone', 'venue', 'notes']);
          $$('input[name="zone"]', root).forEach(function (x) { x.addEventListener('change', function () { d.zone = x.value; $('#err-zone', root).hidden = true; save(); }); });
        }
        if (step === 4) {
          $$('input[name="method"]', root).forEach(function (x) { x.addEventListener('change', function () { d.method = x.value; draft.set('bridal', d); }); });
        }
        $('#flow-form', root).addEventListener('submit', function (e) {
          e.preventDefault();
          if (step === 1) { if (!okPkg(d.pkg)) return showErr(root, 'err-step', 'err_pkg'); return go('#/book/2'); }
          if (step === 2) {
            if (!dateOk(d.date)) return showErr(root, 'err-step', 'err_date');
            if (!trialOk(d)) return showErr(root, 'err-trial', 'err_trial');
            return go('#/book/3');
          }
          if (step === 3) {
            var ok = checkDetails(root, d);
            if (!d.zone) { $('#err-zone', root).textContent = t('err_area'); $('#err-zone', root).hidden = false; if (ok) $('input[name="zone"]', root).focus(); ok = false; }
            if (ok) go('#/book/4');
            return;
          }
          if (!dateOk(d.date)) { go('#/book/2'); return; }
          fakePay($('#next', root), function () {
            var calc = bridalCalc(d), tk = todayK(), list = addonList(d);
            var b = {
              id: I.newId('IB'), type: 'bridal', name: d.name.trim(), phone: normPhone(d.phone), pkg: d.pkg, addons: list, window: d.window, zone: d.zone,
              venue: (d.venue || '').trim(), trialDate: d.trial ? d.trialDate : '', trialSlot: d.trial ? d.trialSlot : '', artist: '', status: 'booked',
              source: 'site', created: tk, date: d.date, total: calc.tot.total, notes: (d.notes || '').trim(), isNew: true, createdAt: new Date().toISOString(),
              payments: [{ amt: calc.adv, date: tk, method: d.method || 'UPI', kind: 'advance' }]
            };
            I.add(b); verify(b.id); draft.clear('bridal');
            notify('New bridal booking', b.name + ', ' + fdEn(b.date) + ', ' + R(calc.adv) + ' advance paid');
            go('#/receipt/' + b.id, true);
          });
        });
      }
    };
  }

  /* ---------- Salon slot booking: #/salon-book/1..3 ---------- */
  function salonSummary(d) {
    var svcs = d.services.map(I.service).filter(Boolean);
    if (!svcs.length) return '<h2 class="sum-title">' + t('sum_title') + '</h2><p class="muted">' + t('err_svc') + '</p>';
    var total = svcs.reduce(function (s, x) { return s + x.price; }, 0), st = ST();
    var rows = svcs.map(function (s) { return [esc(L(s.name)) + '<br><span class="muted">' + t('mins', { n: s.mins }) + '</span>', R(s.price)]; });
    rows.push([t('total_time'), t('mins', { n: I.duration(d.services) })]);
    if (d.date) rows.push([t('s_date'), esc(fd(d.date, 'mid'))]);
    if (d.slot) rows.push([t('s_time'), esc(tl(d.slot))]);
    rows.push([t('s_stylist'), d.stylist && d.stylist !== 'any' ? esc(I.staff(d.stylist).name) : t('any')]);
    rows.push([t('s_total'), R(total), 'is-total']);
    if (d.pay !== 'studio') { rows.push([t('s_token'), R(st.token), 'is-strong']); rows.push([t('s_atstudio'), R(total - st.token)]); }
    else rows.push([t('s_atstudio'), R(total), 'is-strong']);
    return '<h2 class="sum-title">' + t('sum_title') + '</h2><dl class="sum-list">' + sumRows(rows) + '</dl>';
  }
  function salonLine(d) {
    if (!d.services.length) return '';
    var total = d.services.reduce(function (s, id) { return s + I.service(id).price; }, 0);
    return '<span>' + t('total_time') + ' <b>' + t('mins', { n: I.duration(d.services) }) + '</b></span><span>' + t('s_total') + ' <b>' + R(total) + '</b></span>';
  }
  function viewSalonBook(r) {
    var d = draft.get('salon');
    d.services = (d.services || []).filter(okSvc); d.stylist = d.stylist || 'any'; d.pay = d.pay || 'token';
    var s0 = r.q.get('s');
    if (s0) { if (okSvc(s0) && d.services.indexOf(s0) < 0) d.services.push(s0); draft.set('salon', d); go('#/salon-book/1', true); return null; }
    var elig = I.stylistsFor(d.services);
    if (d.stylist !== 'any' && !elig.some(function (s) { return s.id === d.stylist; })) d.stylist = 'any';
    var slotOk = function () { return !!(d.date && d.slot && I.salonSlots(d.date, d.services, d.stylist).some(function (s) { return s.time === d.slot && s.ok; })); };
    var step = clamp(+r.parts[1] || 1, 1, 3);
    var need = !d.services.length ? 1 : !slotOk() ? 2 : 3;
    if (step > need) { go('#/salon-book/' + need, true); return null; }
    var st = ST(), body = '', titles = ['sb_t1', 'sb_t2', 'sb_t3'];

    if (step === 1) {
      var svcs = I.services();
      body = '<fieldset class="block"><legend class="block-title">' + t('services_label') + '</legend>' + I.CATS.map(function (c) {
        var list = svcs.filter(function (s) { return s.cat === c.id; });
        if (!list.length) return '';
        return '<p class="sub">' + esc(L(c.name)) + '</p><div class="opt-list">' + list.map(function (s) {
          var off = s.state !== 'on';
          return '<label class="opt' + (off ? ' is-off' : '') + '"><input type="checkbox" name="svc" value="' + s.id + '"' + (d.services.indexOf(s.id) >= 0 ? ' checked' : '') + (off ? ' disabled' : '') + '>' +
            '<span><b>' + esc(L(s.name)) + '</b><small>' + (off ? t('full_now') : t('mins', { n: s.mins }) + ' · ' + R(s.price)) + '</small></span></label>';
        }).join('') + '</div>';
      }).join('') + errBox('err-step') + '</fieldset>' +
      '<fieldset class="block"><legend class="block-title">' + t('stylist') + '</legend><div class="opt-list" id="stylists"></div></fieldset>';
    } else if (step === 2) {
      body = '<div class="block"><p class="sub" id="day-l">' + t('choose_day') + '</p><div class="days days-scroll" id="days" role="group" aria-labelledby="day-l"></div>' + errBox('err-day') + '</div>' +
        '<div class="block"><p class="sub" id="slot-l">' + t('choose_slot') + '</p><p class="help">' + t('slot_help') + '</p><div class="slots" id="slots" role="group" aria-labelledby="slot-l"></div>' + errBox('err-step') + '</div>';
    } else {
      body = '<div class="block">' + detailsFields(d, 'name') + '</div>' +
        '<fieldset class="block"><legend class="block-title">' + t('how_pay') + '</legend><div class="opt-list">' +
        '<label class="opt"><input type="radio" name="pay" value="token"' + (d.pay !== 'studio' ? ' checked' : '') + '><span><b>' + t('token_opt', { token: R(st.token) }) + '</b><small>' + t('token_opt_d') + '</small></span></label>' +
        '<label class="opt"><input type="radio" name="pay" value="studio"' + (d.pay === 'studio' ? ' checked' : '') + '><span><b>' + t('studio_pay') + '</b><small>' + t('studio_pay_d') + '</small></span></label>' +
        '</div></fieldset><div id="pay-extra"' + (d.pay === 'studio' ? ' hidden' : '') + '>' + payMethods(d, 'method') + demoPay() + '</div>';
    }
    var nextLabel = step < 3 ? t('continue') : d.pay === 'studio' ? t('confirm_book') : t('pay_amt', { amt: R(st.token) });
    var html = '<form class="flow" id="flow-form" novalidate>' + stepper('salon', step, t(titles[step - 1])) +
      '<div class="flow-grid"><div class="flow-main">' + body + '</div><aside class="sum" id="sum" aria-live="polite">' + salonSummary(d) + '</aside></div>' +
      flowBar(step > 1 ? '#/salon-book/' + (step - 1) : '#/salon', nextLabel, salonLine(d)) + '</form>';

    return {
      title: t(titles[step - 1]), html: html, flow: true, mount: function (root) {
        function save() { draft.set('salon', d); $('#sum', root).innerHTML = salonSummary(d); $('#flow-total', root).innerHTML = salonLine(d); }
        if (step === 1) {
          var drawStylists = function () {
            var el = I.stylistsFor(d.services);
            if (d.stylist !== 'any' && !el.some(function (s) { return s.id === d.stylist; })) d.stylist = 'any';
            $('#stylists', root).innerHTML =
              '<label class="opt opt-sm"><input type="radio" name="stylist" value="any"' + (d.stylist === 'any' ? ' checked' : '') + '><span><b>' + t('any') + '</b><small>' + t('any_d') + '</small></span></label>' +
              el.map(function (s) {
                return '<label class="opt opt-sm"><input type="radio" name="stylist" value="' + s.id + '"' + (d.stylist === s.id ? ' checked' : '') + '><span><b>' + esc(s.name) + '</b><small>' + esc(L(s.role)) + '</small></span></label>';
              }).join('') + (d.services.length && !el.length ? '<p class="help">' + t('two_people') + '</p>' : '');
          };
          root.addEventListener('change', function (e) {
            if (e.target.name === 'svc') {
              var id = e.target.value, i = d.services.indexOf(id);
              if (e.target.checked && i < 0) d.services.push(id); if (!e.target.checked && i >= 0) d.services.splice(i, 1);
              d.slot = ''; showErr(root, 'err-step'); drawStylists(); save();
            }
            if (e.target.name === 'stylist') { d.stylist = e.target.value; d.slot = ''; save(); }
          });
          drawStylists();
        }
        if (step === 2) {
          var days = [];
          for (var i = 0; i < 14; i++) days.push(I.dayKey(i));
          var hasSlot = function (k) { return I.salonSlots(k, d.services, d.stylist).some(function (s) { return s.ok; }); };
          if (!d.date || d.date < todayK() || !hasSlot(d.date)) d.date = days.filter(hasSlot)[0] || days.filter(function (k) { return !I.studioClosed(k); })[0];
          var drawDays = function () {
            $('#days', root).innerHTML = days.map(function (k) { var c = I.studioClosed(k); return dayBtn(k, d.date, c, c ? t('closed') : ''); }).join('');
          };
          var drawSlots = function () {
            var sl = I.salonSlots(d.date, d.services, d.stylist);
            if (d.slot && !sl.some(function (s) { return s.time === d.slot && s.ok; })) d.slot = '';
            $('#slots', root).innerHTML = sl.some(function (s) { return s.ok; }) ? slotBtns(sl, d.slot) : '<p class="help">' + t('no_slots') + '</p>';
          };
          root.addEventListener('click', function (e) {
            var b = e.target.closest('.day, .slot');
            if (!b || b.getAttribute('aria-disabled') === 'true') return;
            if (b.dataset.day) { d.date = b.dataset.day; drawDays(); drawSlots(); showErr(root, 'err-day'); }
            else { d.slot = b.dataset.slot; drawSlots(); showErr(root, 'err-step'); }
            save();
            var f = $((b.dataset.day ? '#days' : '#slots') + ' [aria-pressed="true"]', root); if (f) f.focus();
          });
          drawDays(); drawSlots(); save();
          var cur = $('#days [aria-pressed="true"]', root); if (cur) cur.scrollIntoView({ block: 'nearest', inline: 'center' });
        }
        if (step === 3) {
          bindInputs(root, d, 'salon', ['name', 'phone']);
          $$('input[name="pay"]', root).forEach(function (x) {
            x.addEventListener('change', function () {
              d.pay = x.value; $('#pay-extra', root).hidden = d.pay === 'studio';
              $('#next', root).textContent = d.pay === 'studio' ? t('confirm_book') : t('pay_amt', { amt: R(ST().token) }); save();
            });
          });
          $$('input[name="method"]', root).forEach(function (x) { x.addEventListener('change', function () { d.method = x.value; draft.set('salon', d); }); });
        }
        $('#flow-form', root).addEventListener('submit', function (e) {
          e.preventDefault();
          if (step === 1) { if (!d.services.length) return showErr(root, 'err-step', 'err_svc'); return go('#/salon-book/2'); }
          if (step === 2) {
            if (!d.date) return showErr(root, 'err-day', 'err_day');
            if (!slotOk()) return showErr(root, 'err-step', 'err_slot');
            return go('#/salon-book/3');
          }
          if (!checkDetails(root, d)) return;
          if (!slotOk()) { go('#/salon-book/2'); return; }
          var finish = function () {
            var st2 = ST(), tk = todayK(), total = d.services.reduce(function (s, id) { return s + I.service(id).price; }, 0);
            var who = d.stylist === 'any' ? I.pickStylist(d.date, d.services, d.slot) : d.stylist;
            var b = {
              id: I.newId('IS'), type: 'salon', name: d.name.trim(), phone: normPhone(d.phone), services: d.services.slice(), slot: d.slot, stylist: who,
              status: 'booked', source: 'site', created: tk, date: d.date, total: total, notes: '', isNew: true, createdAt: new Date().toISOString(),
              payments: d.pay === 'studio' ? [] : [{ amt: st2.token, date: tk, method: d.method || 'UPI', kind: 'token' }]
            };
            I.add(b); verify(b.id); draft.clear('salon');
            notify('New salon booking', b.name + ', ' + fdEn(b.date) + ' ' + I.timeLabel(b.slot, 'en') + ', ' + (d.pay === 'studio' ? 'pays at the studio' : R(st2.token) + ' token paid'));
            go('#/receipt/' + b.id, true);
          };
          if (d.pay === 'studio') { var btn = $('#next', root); btn.disabled = true; setTimeout(finish, 300); } else fakePay($('#next', root), finish);
        });
      }
    };
  }

  /* ---------- Trial booking: #/trial/1..2 ---------- */
  function trialSummary(d) {
    var st = ST(), p = d.pkg ? I.pkg(d.pkg) : null;
    var rows = [[t('s_pkg_interest'), p ? esc(p.name) : t('not_sure')]];
    if (d.date) rows.push([t('s_date'), esc(fd(d.date, 'mid'))]);
    if (d.slot) rows.push([t('s_time'), esc(tl(d.slot))]);
    rows.push([t('s_fee'), R(st.trialFee), 'is-strong']);
    return '<h2 class="sum-title">' + t('sum_title') + '</h2><dl class="sum-list">' + sumRows(rows) + '</dl><p class="fine">' + fillVars(t('rc_t3')) + '</p>';
  }
  function viewTrial(r) {
    var d = draft.get('trial'), st = ST();
    var slotOk = function () { return !!(d.date && d.slot && I.trialSlots(d.date).some(function (s) { return s.time === d.slot && s.ok; })); };
    var step = clamp(+r.parts[1] || 1, 1, 2);
    if (step === 2 && !slotOk()) { go('#/trial/1', true); return null; }
    var body;
    if (step === 1) {
      body = '<div class="block trial-intro"><span class="trial-img arch">' + pic('1596462502278-27bfdc403348', 'Makeup brushes, lipsticks and a compact laid out on a pale pink table', { w: 240, h: 300 }) + '</span>' +
        '<p>' + fillVars(t('tr_lede')) + '</p></div>' +
        '<fieldset class="block"><legend class="block-title">' + t('tr_pkg') + '</legend><div class="opt-list opt-2">' +
        I.packages().map(function (p) { return '<label class="opt opt-sm"><input type="radio" name="pkg" value="' + p.id + '"' + (d.pkg === p.id ? ' checked' : '') + '><span><b>' + esc(p.name) + '</b></span></label>'; }).join('') +
        '<label class="opt opt-sm"><input type="radio" name="pkg" value=""' + (!d.pkg ? ' checked' : '') + '><span><b>' + t('not_sure') + '</b></span></label></div></fieldset>' +
        '<div class="block"><p class="sub" id="day-l">' + t('trial_date') + '</p><div class="days days-scroll" id="days" role="group" aria-labelledby="day-l"></div>' + errBox('err-day') + '</div>' +
        '<div class="block"><p class="sub" id="slot-l">' + t('trial_time') + '</p><div class="slots" id="slots" role="group" aria-labelledby="slot-l"></div>' + errBox('err-step') + '</div>';
    } else {
      body = '<div class="block">' + detailsFields(d, 'name_bride') + '<p class="help">' + t('tr_bring') + '</p></div>' + payMethods(d, 'method') + demoPay();
    }
    var html = '<form class="flow" id="flow-form" novalidate>' + stepper('trial', step, t(step === 1 ? 'tr_t1' : 'tr_t2')) +
      '<div class="flow-grid"><div class="flow-main">' + body + '</div><aside class="sum" id="sum" aria-live="polite">' + trialSummary(d) + '</aside></div>' +
      flowBar(step > 1 ? '#/trial/1' : '', step === 1 ? t('continue') : t('pay_amt', { amt: R(st.trialFee) }), '<span>' + t('s_fee') + ' <b>' + R(st.trialFee) + '</b></span>') + '</form>';
    return {
      title: t('tr_title'), html: html, flow: true, mount: function (root) {
        function save() { draft.set('trial', d); $('#sum', root).innerHTML = trialSummary(d); }
        if (step === 1) {
          var days = [];
          for (var i = 1; i <= 21; i++) days.push(I.dayKey(i));
          var drawDays = function () {
            $('#days', root).innerHTML = days.map(function (k) {
              var c = I.studioClosed(k), full = !c && !I.trialSlots(k).some(function (s) { return s.ok; });
              return dayBtn(k, d.date, c || full, c ? t('closed') : full ? t('k_full') : '');
            }).join('');
          };
          var drawSlots = function () {
            $('#slots', root).innerHTML = d.date ? slotBtns(I.trialSlots(d.date), d.slot) : '<p class="help">' + t('err_day') + '</p>';
          };
          root.addEventListener('click', function (e) {
            var b = e.target.closest('.day, .slot');
            if (!b || b.getAttribute('aria-disabled') === 'true') return;
            if (b.dataset.day) { d.date = b.dataset.day; d.slot = ''; drawDays(); drawSlots(); showErr(root, 'err-day'); }
            else { d.slot = b.dataset.slot; drawSlots(); showErr(root, 'err-step'); }
            save();
            var f = $((b.dataset.day ? '#days' : '#slots') + ' [aria-pressed="true"]', root); if (f) f.focus();
          });
          $$('input[name="pkg"]', root).forEach(function (x) { x.addEventListener('change', function () { d.pkg = x.value; save(); }); });
          drawDays(); drawSlots();
        } else {
          bindInputs(root, d, 'trial', ['name', 'phone']);
          $$('input[name="method"]', root).forEach(function (x) { x.addEventListener('change', function () { d.method = x.value; draft.set('trial', d); }); });
        }
        $('#flow-form', root).addEventListener('submit', function (e) {
          e.preventDefault();
          if (step === 1) {
            if (!d.date) return showErr(root, 'err-day', 'err_day');
            if (!slotOk()) return showErr(root, 'err-step', 'err_slot');
            return go('#/trial/2');
          }
          if (!checkDetails(root, d)) return;
          fakePay($('#next', root), function () {
            var st2 = ST(), tk = todayK();
            var b = {
              id: I.newId('IT'), type: 'trial', name: d.name.trim(), phone: normPhone(d.phone), pkg: d.pkg || '', slot: d.slot, status: 'booked', source: 'site',
              created: tk, date: d.date, total: st2.trialFee, notes: '', isNew: true, createdAt: new Date().toISOString(),
              payments: [{ amt: st2.trialFee, date: tk, method: d.method || 'UPI', kind: 'trial fee' }]
            };
            I.add(b); verify(b.id); draft.clear('trial');
            notify('New trial booking', b.name + ', ' + fdEn(b.date) + ' ' + I.timeLabel(b.slot, 'en') + ', ' + R(st2.trialFee) + ' paid');
            go('#/receipt/' + b.id, true);
          });
        });
      }
    };
  }

  /* ---------- Receipt ---------- */
  function bookingRows(b) {
    var rows = [];
    if (b.type === 'bridal') {
      var p = I.pkg(b.pkg);
      rows.push([t('s_package'), esc(p ? p.name : b.pkg)]);
      (b.addons || []).forEach(function (a) { var x = I.addon(a[0]); if (x) rows.push([esc(L(x.name)) + (x.qty ? ' &times; ' + a[1] : ''), '']); });
      rows.push([t('s_date'), esc(fd(b.date, 'long'))]);
      rows.push([t('s_time'), esc(L(I.WINDOWS[b.window]))]);
      rows.push([t('s_trial'), b.trialDate ? esc(fd(b.trialDate)) + ', ' + esc(tl(b.trialSlot)) : t('no_trial')]);
      var z = I.ZONES.filter(function (x) { return x.id === b.zone; })[0];
      if (z) rows.push([t('s_area'), esc(L(z.name))]);
      if (b.venue) rows.push([t('s_venue'), esc(b.venue)]);
    } else if (b.type === 'salon') {
      rows.push([t('s_services'), b.services.map(function (id) { var s = I.service(id); return esc(s ? L(s.name) : id); }).join('<br>')]);
      rows.push([t('s_date'), esc(fd(b.date, 'long'))]);
      rows.push([t('s_time'), esc(tl(b.slot)) + ' · ' + t('mins', { n: I.duration(b.services) })]);
      if (b.stylist) rows.push([t('s_stylist'), esc(I.staff(b.stylist).name)]);
    } else {
      var tp = b.pkg ? I.pkg(b.pkg) : null;
      rows.push([t('s_pkg_interest'), tp ? esc(tp.name) : t('not_sure')]);
      rows.push([t('s_date'), esc(fd(b.date, 'long'))]);
      rows.push([t('s_time'), esc(tl(b.slot))]);
    }
    return rows;
  }
  function moneyRows(b) {
    var paidNow = I.paid(b), bal = I.balance(b), last = (b.payments || [])[0];
    var rows = [[t('s_total'), R(b.total), 'is-total']];
    rows.push([t('s_paid') + (last ? ' · ' + esc(last.method) : ''), R(paidNow), 'is-strong']);
    rows.push([b.type === 'bridal' ? t('s_bal') : t('s_bal_due'), bal ? R(bal) : t('tk_full')]);
    return rows;
  }
  function viewReceipt(r) {
    var id = String(r.parts[1] || '').toUpperCase(), b = id && canSee(id) ? I.get(id) : null;
    if (!b) return { title: t('rc_receipt'), html: pageHead(t('rc_receipt'), t('nav_track'), t('rc_notfound')) + '<p><a class="btn btn-primary" href="#/track">' + t('tk_find') + '</a></p>' };
    var st = ST(), next;
    if (b.type === 'bridal') next = ['rc_b1', 'rc_b2', 'rc_b3', 'rc_b4'].map(function (k) { return t(k); });
    else if (b.type === 'salon') next = [t('rc_s1', { stylist: b.stylist ? I.staff(b.stylist).name : t('any') }), t(I.paid(b) ? 'rc_s2' : 'rc_s2b'), t('rc_s3')];
    else next = [t('rc_t1'), t('rc_t2'), fillVars(t('rc_t3'))];
    var html = '<div class="receipt-wrap"><article class="ticket" aria-labelledby="rc-title">' +
      '<header class="ticket-head"><p class="eyebrow">' + t('rc_receipt') + ' · ' + t('type_' + b.type) + '</p>' +
      '<div class="done-mark" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>' +
      '<h1 id="rc-title">' + t('rc_' + b.type) + '</h1><p>' + esc(t('rc_thanks', { name: b.name.split(' ')[0] })) + '</p>' +
      '<p class="ticket-id"><span>' + t('s_id') + '</span><b>' + esc(b.id) + '</b></p></header>' +
      '<div class="ticket-body"><dl class="sum-list">' + sumRows([[t('s_name'), esc(b.name)], [t('s_phone'), esc(b.phone)]].concat(bookingRows(b))) + '</dl>' +
      '<div class="perf" aria-hidden="true"></div><dl class="sum-list">' + sumRows(moneyRows(b)) + '</dl>' +
      '<p class="fine">Ilavam Bridal Studio · ' + t('addr') + ' (' + t('sample_addr').toLowerCase() + ') · ' + esc(fd(b.created, 'short')) + '</p></div></article>' +
      '<section class="next-steps" aria-labelledby="nx-title"><h2 id="nx-title" class="h-sm">' + t('rc_next') + '</h2><ol>' + next.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol></section>' +
      '<div class="rc-actions"><a class="btn btn-primary" href="#/track/' + b.id + '">' + t('rc_track') + '</a>' +
      (b.type === 'bridal' ? '<a class="btn btn-outline" href="#/prep">' + t('rc_prep') + '</a>' : '') +
      '<button type="button" class="btn btn-ghost" id="print">' + t('rc_pdf') + '</button><a class="btn btn-ghost" href="#/">' + t('rc_home') + '</a></div>' +
      (b.seeded ? '' : '<p class="demo-note">' + t('rc_demo') + '</p>') + '</div>';
    return { title: t('rc_receipt') + ' ' + b.id, html: html, mount: function (root) { $('#print', root).addEventListener('click', function () { window.print(); }); } };
  }

  /* ---------- Tracking ---------- */
  function sampleBooking() {
    var all = I.all();
    return all.filter(function (b) { return b.seeded && b.type === 'bridal' && b.status === 'final' && b.date >= todayK(); })[0] ||
      all.filter(function (b) { return b.seeded && b.type === 'bridal' && b.date > todayK(); })[0];
  }
  function trackForm(id, phone, err) {
    var mine = I.local().slice().reverse();
    return pageHead(t('nav_track'), t('tk_title'), t('tk_lede')) +
      '<form class="track-form" id="track-form" novalidate>' +
      fieldBox('t-id', 'tid', t('tk_id'), '<input id="t-id" name="tid" autocapitalize="characters" autocomplete="off" maxlength="9" placeholder="IB-2413" value="' + esc(id || '') + '" required>') +
      fieldBox('t-phone', 'tphone', t('phone'), '<input id="t-phone" name="tphone" type="tel" inputmode="tel" autocomplete="tel" maxlength="16" value="' + esc(phone || '') + '" required>') +
      '<p class="field-error" id="err-track" role="alert"' + (err ? '' : ' hidden') + '>' + (err ? t('tk_none') : '') + '</p>' +
      '<button type="submit" class="btn btn-primary btn-block">' + t('tk_find') + '</button>' +
      '<button type="button" class="btn btn-ghost btn-block" id="sample">' + t('tk_sample') + '</button><p class="help">' + t('tk_sample_d') + '</p></form>' +
      (mine.length ? '<section class="section-in" aria-label="' + esc(t('sum_title')) + '"><h2 class="h-sm">' + t('sum_title') + '</h2><ul class="mine">' + mine.map(function (b) {
        return '<li><a href="#/track/' + b.id + '"><b>' + esc(b.id) + '</b><span>' + t('type_' + b.type) + ' · ' + esc(fd(b.date)) + '</span></a></li>';
      }).join('') + '</ul></section>' : '');
  }
  function bindTrackForm(root) {
    $('#track-form', root).addEventListener('submit', function (e) {
      e.preventDefault();
      var id = $('#t-id', root).value, ph = $('#t-phone', root).value, b = I.find(id, ph);
      if (!b) { var er = $('#err-track', root); er.textContent = t('tk_none'); er.hidden = false; $('#t-id', root).focus(); return; }
      verify(b.id); go('#/track/' + b.id);
    });
    $('#sample', root).addEventListener('click', function () {
      var s = sampleBooking(); if (!s) return;
      $('#t-id', root).value = s.id; $('#t-phone', root).value = s.phone; $('#t-id', root).focus();
    });
  }
  function timeline(b) {
    if (b.status === 'cancelled') return '<p class="status-banner is-cancel">' + t('st_cancelled') + '</p>';
    if (b.status === 'noshow') return '<p class="status-banner is-cancel">' + t('st_noshow') + '</p>';
    var steps, idx;
    if (b.type === 'bridal') {
      steps = [['booked', 'st_b_booked'], ['trial', 'st_b_trial'], ['final', 'st_b_final'], ['done', 'st_b_done']];
      idx = { booked: 0, trial: 1, final: 2, done: 3 }[b.status] || 0;
    } else {
      var pre = b.type === 'salon' ? 'st_s_' : 'st_t_';
      steps = [['booked', pre + 'booked'], ['done', pre + 'done']];
      idx = b.status === 'done' ? 1 : 0;
    }
    return '<ol class="timeline">' + steps.map(function (s, i) {
      var skipped = b.type === 'bridal' && s[0] === 'trial' && !b.trialDate && idx >= 1;
      var cls = skipped ? 'is-skip' : i < idx ? 'is-done' : i === idx ? 'is-now' : '';
      var label = skipped ? t('no_trial') : t(s[1]);
      var sub = skipped ? '' : i <= idx ? t(s[1] + '_d') : '';
      if (b.type === 'bridal' && s[0] === 'trial' && b.trialDate && i > idx) sub = t('tk_trial_on', { date: fd(b.trialDate), time: tl(b.trialSlot) });
      return '<li class="' + cls + '"' + (i === idx ? ' aria-current="step"' : '') + '><span class="tl-dot" aria-hidden="true"></span><div><b>' + esc(label) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</div></li>';
    }).join('') + '</ol>';
  }
  function viewTrack(r) {
    var id = String(r.parts[1] || '').toUpperCase();
    if (!id || !canSee(id) || !I.get(id)) {
      return { title: t('tk_title'), html: trackForm(id, '', false), mount: bindTrackForm };
    }
    var b = I.get(id), st = ST(), days = I.diffDays(todayK(), b.date);
    var who = b.type === 'bridal' ? (b.artist ? I.staff(b.artist).name : t('tk_artist_none')) : b.type === 'salon' ? (b.stylist ? I.staff(b.stylist).name : t('any')) : '';
    var rs = b.reschedule, canAsk = b.status !== 'done' && b.status !== 'cancelled' && b.status !== 'noshow' && b.date >= todayK() && !(rs && rs.state === 'pending');
    var rsMsg = rs ? '<p class="rs-msg is-' + rs.state + '" role="status">' + t(rs.state === 'pending' ? 'tk_pending' : rs.state === 'approved' ? 'tk_approved' : 'tk_declined', { date: fd(rs.date, 'mid') }) + '</p>' : '';
    var html = crumbs('#/track', t('tk_other')) +
      '<header class="track-head"><p class="eyebrow">' + t('type_' + b.type) + ' · ' + esc(b.id) + '</p><h1>' + esc(b.name) + '</h1>' +
      '<p class="track-date"><b>' + esc(fd(b.date, 'long')) + '</b>' + (days > 0 && b.status !== 'done' ? '<span class="pill">' + t('tk_days', { n: days }) + '</span>' : days === 0 ? '<span class="pill">' + t('tk_today') + '</span>' : '') + '</p></header>' +
      '<section class="card" aria-labelledby="ts-h"><h2 id="ts-h" class="h-sm">' + t('tk_status') + '</h2>' + timeline(b) + '</section>' +
      '<section class="card" aria-labelledby="td-h"><h2 id="td-h" class="h-sm">' + t('tk_details') + '</h2><dl class="sum-list">' +
        sumRows(bookingRows(b).concat(who ? [[b.type === 'bridal' ? t('s_artist') : t('s_stylist'), esc(who)]] : [])) + '</dl></section>' +
      '<section class="card" aria-labelledby="tp-h"><h2 id="tp-h" class="h-sm">' + t('tk_payment') + '</h2><dl class="sum-list">' +
        sumRows([[t('s_total'), R(b.total)], [t('tk_paid'), R(I.paid(b)), 'is-strong'], [t('s_bal_due'), I.balance(b) ? R(I.balance(b)) : t('tk_full')]]) + '</dl></section>' +
      '<section class="card" aria-labelledby="tc-h"><h2 id="tc-h" class="h-sm">' + t('tk_change') + '</h2>' + rsMsg +
        (canAsk ? '<form id="rs-form" novalidate>' + (b.type === 'bridal' ? '<p class="help">' + t('tk_rule') + '</p>' : '') +
          fieldBox('rs-date', 'rsdate', t('tk_new_date'), '<input id="rs-date" name="rsdate" type="date" min="' + I.dayKey(1) + '" max="' + I.dayKey(365) + '" required>') +
          fieldBox('rs-note', 'rsnote', t('tk_reason') + ' <span class="opt-l">' + t('optional') + '</span>', '<input id="rs-note" name="rsnote" maxlength="120">') +
          '<button type="submit" class="btn btn-outline btn-block">' + t('tk_send') + '</button></form>' : '') + '</section>' +
      '<div class="rc-actions"><a class="btn btn-ghost" href="#/receipt/' + b.id + '">' + t('tk_receipt') + '</a>' + (b.type === 'bridal' ? '<a class="btn btn-ghost" href="#/prep">' + t('nav_prep') + '</a>' : '') + '</div>';
    return {
      title: t('tk_title'), html: html, mount: function (root) {
        var f = $('#rs-form', root); if (!f) return;
        f.addEventListener('submit', function (e) {
          e.preventDefault();
          var k = $('#rs-date', root).value;
          var ok = /^\d{4}-\d{2}-\d{2}$/.test(k) && k > todayK() && k !== b.date &&
            (b.type === 'bridal' ? ['open', 'few'].indexOf(I.dateState(k)) >= 0 : !I.studioClosed(k));
          if (!fieldCheck(root, 'rsdate', ok, 'tk_err_date')) { $('#rs-date', root).focus(); return; }
          I.update(b.id, { reschedule: { date: k, note: $('#rs-note', root).value.trim(), state: 'pending', at: todayK() } });
          notify('Date change request', b.name + ' asks to move ' + b.id + ' to ' + fdEn(k));
          rerender();
        });
      }
    };
  }

  /* ---------- Prep checklist ---------- */
  function viewPrep() {
    var ticks = I.read('ilavam-prep', {});
    var mine = I.local().filter(function (b) { return b.type === 'bridal' && b.date >= todayK() && b.status !== 'cancelled'; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; })[0];
    var left = mine ? I.diffDays(todayK(), mine.date) : null;
    var total = 0; TX.prep.forEach(function (s) { total += s.items.length; });
    var html = pageHead(t('sig_eyebrow'), t('pr_title'), t('pr_lede')) +
      (mine ? '<p class="countdown">' + t('pr_days', { date: fd(mine.date, 'long'), n: left }) + '</p>' : '') +
      '<p class="prep-count" id="prep-count" role="status"></p><div class="bar" aria-hidden="true"><span id="prep-bar"></span></div>' +
      TX.prep.map(function (s, si) {
        var now = left != null && left <= s.days && (si === TX.prep.length - 1 || left > TX.prep[si + 1].days);
        return '<section class="prep-sec' + (now ? ' is-now' : '') + '" aria-labelledby="pr-' + s.id + '"><h2 id="pr-' + s.id + '" class="h-sm">' + esc(L(s.h)) + '</h2><ul class="checks">' +
          s.items.map(function (it, i) {
            var id = s.id + '-' + i;
            return '<li><label class="check"><input type="checkbox" data-prep="' + id + '"' + (ticks[id] ? ' checked' : '') + '><span>' + esc(L(it)) + '</span></label></li>';
          }).join('') + '</ul></section>';
      }).join('') +
      '<p><button type="button" class="btn btn-ghost" id="prep-reset">' + t('pr_reset') + '</button></p>';
    return {
      title: t('pr_title'), html: html, mount: function (root) {
        function count() {
          var n = Object.keys(ticks).filter(function (k) { return ticks[k]; }).length;
          $('#prep-count', root).textContent = t('pr_done', { n: n, total: total });
          $('#prep-bar', root).style.width = Math.round(n / total * 100) + '%';
        }
        $$('[data-prep]', root).forEach(function (c) {
          c.addEventListener('change', function () { ticks[c.dataset.prep] = c.checked; if (!c.checked) delete ticks[c.dataset.prep]; I.write('ilavam-prep', ticks); count(); });
        });
        $('#prep-reset', root).addEventListener('click', function () { ticks = {}; I.write('ilavam-prep', ticks); rerender('#prep-reset'); });
        count();
      }
    };
  }

  /* ---------- FAQ, policies, about ---------- */
  function viewFaq() {
    return { title: t('fq_title'), html: pageHead(t('faq_eyebrow'), t('fq_title'), t('fq_lede')) + faqList(TX.faq) +
      '<p class="more-link"><button type="button" class="btn btn-outline" data-wa>' + t('wa') + '</button></p>' };
  }
  function viewPolicies() {
    var st = ST();
    return { title: t('po_title'), html: pageHead(t('nav_policies'), t('po_title'), t('po_lede')) + TX.policies.map(function (p) {
      return '<section class="policy"><h2 class="h-sm">' + esc(L(p.h)) + '</h2><ul class="ticks">' + L(p.items).map(function (x) { return '<li>' + esc(fillVars(x)) + '</li>'; }).join('') + '</ul></section>';
    }).join('') + '<section class="policy"><h2 class="h-sm">' + t('area_title') + '</h2>' + zonesList(st) + '</section>' };
  }
  function viewAbout() {
    var st = ST();
    return { title: t('ab_title'), html: pageHead(t('nav_about'), t('ab_title')) +
      '<div class="about"><figure class="about-photo arch">' + pic('1769500802903-bf725cc1efbd', 'Bride in a maroon and white silk saree with layered gold necklaces', { size: 800, w: 800, h: 1000 }) + '</figure>' +
      '<div><p class="lede">' + t('ab_p1') + '</p><p>' + t('ab_p2') + '</p></div></div>' +
      '<section class="section-in" aria-labelledby="ab-how"><h2 id="ab-how" class="h-sm">' + t('ab_how') + '</h2><ol class="how-list">' + ['ab_h1', 'ab_h2', 'ab_h3', 'ab_h4'].map(function (k, i) {
        return '<li><span class="how-n" aria-hidden="true">' + (i + 1) + '</span><div><p>' + t(k) + '</p></div></li>';
      }).join('') + '</ol></section>' +
      '<section class="section-in" aria-labelledby="ab-team"><h2 id="ab-team" class="h-sm">' + t('ab_team') + '</h2><ul class="team">' + I.STAFF.map(function (s) {
        return '<li><span class="avatar" aria-hidden="true">' + s.name.charAt(0) + '</span><span><b>' + esc(s.name) + '</b><small>' + esc(L(s.role)) + '</small></span></li>';
      }).join('') + '</ul></section>' +
      '<section class="section-in" aria-labelledby="ab-hyg"><h2 id="ab-hyg" class="h-sm">' + t('ab_hyg') + '</h2><p>' + t('ab_hyg_d') + '</p></section>' +
      '<section class="section-in" aria-labelledby="ab-st"><h2 id="ab-st" class="h-sm">' + t('studio_title') + '</h2>' + studioCard(st) + '</section>' +
      '<p class="more-link"><a class="btn btn-primary" href="#/trial/1">' + t('nav_trial') + '</a></p>' };
  }

  /* ---------- Router and chrome ---------- */
  var routes = { '': viewHome, packages: viewPackages, package: viewPackage, looks: viewLooks, look: viewLook, salon: viewSalon,
    'salon-book': viewSalonBook, book: viewBook, trial: viewTrial, receipt: viewReceipt, track: viewTrack, prep: viewPrep,
    faq: viewFaq, policies: viewPolicies, about: viewAbout };
  var NAV = [['#/', 'nav_home', ''], ['#/packages', 'nav_packages', 'packages'], ['#/salon', 'nav_salon', 'salon'], ['#/looks', 'nav_looks', 'looks'],
    ['#/trial/1', 'nav_trial', 'trial'], ['#/track', 'nav_track', 'track'], ['#/prep', 'nav_prep', 'prep'], ['#/faq', 'nav_faq', 'faq'],
    ['#/policies', 'nav_policies', 'policies'], ['#/about', 'nav_about', 'about']];
  var TOP = ['packages', 'salon', 'looks', 'track'];

  function parse() {
    var h = location.hash.replace(/^#\/?/, ''), qi = h.indexOf('?');
    var path = qi >= 0 ? h.slice(0, qi) : h, qs = qi >= 0 ? h.slice(qi + 1) : '';
    return { parts: path.split('/').filter(Boolean).map(decodeURIComponent), q: new URLSearchParams(qs) };
  }
  function go(h, replace) { if (replace) location.replace(h); else location.hash = h; }

  var first = true;
  function render(keep, focusSel) {
    var r = parse(), name = r.parts[0] || '';
    var fn = routes[name] || viewHome;
    closeMenu();
    var out = fn(r);
    if (!out) return;
    var y = window.scrollY;
    main.innerHTML = '<div class="view">' + out.html + '</div>';
    var view = main.firstChild;
    document.title = (out.title ? out.title + ' · ' : '') + 'Ilavam Bridal Studio, Anna Nagar (demo website)';
    document.body.classList.toggle('in-flow', !!out.flow);
    document.body.classList.toggle('has-bar', !!out.bar);
    if (out.mount) out.mount(view, r);
    var cur = name === 'book' || name === 'salon-book' ? (name === 'book' ? 'packages' : 'salon') : name === 'look' ? 'looks' : name === 'package' ? 'packages' : name;
    $$('.site-nav a, #menu-panel a').forEach(function (a) {
      if (a.dataset.key === cur) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    if (keep) {
      window.scrollTo(0, y);
      if (focusSel) { var f = $(focusSel, view); if (f) f.focus({ preventScroll: true }); }
    } else {
      window.scrollTo(0, 0);
      if (!first) { var h = $('h1', view); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } }
    }
    first = false;
  }
  function rerender(focusSel) { render(true, focusSel); }

  function chrome() {
    document.documentElement.lang = lang === 'ta' ? 'ta' : 'en-IN';
    $$('[data-t]').forEach(function (el) { el.textContent = t(el.dataset.t); });
    var lb = $('#lang-btn');
    lb.textContent = t('lang_btn'); lb.setAttribute('aria-label', t('lang_aria')); lb.setAttribute('lang', lang === 'ta' ? 'en' : 'ta');
    $('#site-nav').setAttribute('aria-label', t('nav_label'));
    $('#site-nav').innerHTML = NAV.filter(function (n) { return TOP.indexOf(n[2]) >= 0; }).map(function (n) { return '<a href="' + n[0] + '" data-key="' + n[2] + '">' + t(n[1]) + '</a>'; }).join('');
    $('#menu-links').innerHTML = NAV.map(function (n) { return '<li><a href="' + n[0] + '" data-key="' + n[2] + '">' + t(n[1]) + '</a></li>'; }).join('');
    $('#menu-nav').setAttribute('aria-label', t('nav_label'));
    var st = ST();
    $('#site-foot').innerHTML = '<div class="foot-in"><div><p class="foot-name">Ilavam <span>Bridal Studio</span></p><p>' + t('ft_tag') + '</p>' +
      '<p class="foot-addr"><span class="tag tag-line">' + t('sample_addr') + '</span><br>' + t('addr') + '</p><p>' + hoursText(st) + '</p></div>' +
      '<nav aria-label="' + esc(t('ft_links')) + '"><ul class="foot-links">' + NAV.map(function (n) { return '<li><a href="' + n[0] + '">' + t(n[1]) + '</a></li>'; }).join('') + '</ul></nav></div>';
  }

  /* Menu */
  var menuBtn = $('#menu-btn'), panel = $('#menu-panel');
  function closeMenu() { if (!panel.hidden) { panel.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); } }
  menuBtn.addEventListener('click', function () {
    var open = panel.hidden;
    panel.hidden = !open; menuBtn.setAttribute('aria-expanded', String(open));
    if (open) { var a = $('a', panel); if (a) a.focus(); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { closeMenu(); menuBtn.focus(); } });
  panel.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(); });

  /* Language */
  $('#lang-btn').addEventListener('click', function () {
    lang = lang === 'ta' ? 'en' : 'ta';
    try { localStorage.setItem('ilavam-lang', lang); } catch (e) {}
    chrome(); rerender();
    $('#lang-btn').focus();
  });

  /* WhatsApp note */
  var toast = $('#wa-note'), toastT;
  function waNote() {
    toast.textContent = t('wa_note');
    toast.hidden = false;
    requestAnimationFrame(function () { toast.classList.add('show'); });
    clearTimeout(toastT);
    toastT = setTimeout(function () { toast.classList.remove('show'); setTimeout(function () { toast.hidden = true; }, 250); }, 3500);
  }
  document.addEventListener('click', function (e) { if (e.target.closest('[data-wa], #wa-btn')) waNote(); });

  /* Owner changes in another tab (prices, blocked dates, status) refresh this page, except mid-booking */
  window.addEventListener('storage', function (e) {
    if (!e.key || e.key.indexOf('ilavam-') !== 0 || e.key.indexOf('ilavam-draft') === 0) return;
    chrome();
    if (!document.body.classList.contains('in-flow')) rerender();
  });

  window.addEventListener('hashchange', function () { if (location.hash && location.hash.indexOf('#/') !== 0) return; render(false); });
  $('.skip').addEventListener('click', function (e) { e.preventDefault(); main.focus(); });
  chrome();
  render(false);
})();
