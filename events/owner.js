/* Thoranam Decor Studio: owner's app (day plan, bookings, calendar, customers, prices, reports, settings). */
(function () {
  'use strict';
  var main = document.getElementById('ow'), sheet = document.getElementById('sheet');
  var OWNER = 'Bhuvana';
  var state = { day: null, f: 'all', q: '', sort: 'new', month: null, sel: null, cq: '' };
  var opener = null, openId = null, firstRender = true;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var money = TH.money;
  function todayIso() { return TH.iso(TH.today()); }
  function teams() { return TH.settings().teams; }
  function teamName(id) { var t = teams().filter(function (x) { return x.id === id; })[0]; return t ? t.name : 'No team yet'; }
  function teamChip(id) { return '<span class="teamchip ' + (id ? id : 'none') + '">' + esc(teamName(id)) + '</span>'; }
  function themeName(b) { var t = TH.theme(b.theme); return t ? t.name : (b.type === 'enquiry' ? 'Own idea' : 'Theme'); }
  function areaName(id) { var a = TH.area(id); return a ? a.name : ''; }
  function occName(id) { var o = TH.occasion(id); return o ? o.en : ''; }
  var ST = { confirmed: 'Confirmed', materials: 'Materials ready', onway: 'Team on the way', done: 'Setup done', cancelled: 'Cancelled', quote: 'To quote', quoted: 'Quote sent' };
  function stChip(s) { return '<span class="st st-' + s + '">' + (ST[s] || s) + '</span>'; }
  function payTxt(b) {
    if (b.type === 'enquiry') return b.status === 'quoted' && b.quote ? '<small class="muted">Quoted ' + money(b.quote) + '</small>' : '<small class="muted">No payment yet</small>';
    if (b.status === 'cancelled') return '<small class="muted">Cancelled</small>';
    return b.balPaid ? '<small class="paid">Fully paid</small>' : '<small class="due">Advance paid</small>';
  }
  function dShort(s) { return TH.fmtDate(s, 'en', { weekday: 'short', day: 'numeric', month: 'short' }); }
  function dLong(s) { return TH.fmtDate(s, 'en', { weekday: 'long', day: 'numeric', month: 'long' }); }
  function digits(s) { return String(s || '').replace(/\D/g, ''); }
  var toastEl = document.getElementById('toast'), tt;
  function toast(m) { var host = sheet.open ? sheet : document.body; if (toastEl.parentNode !== host) host.appendChild(toastEl); toastEl.textContent = m; toastEl.classList.add('show'); clearTimeout(tt); tt = setTimeout(function () { toastEl.classList.remove('show'); }, 3600); }
  function isNew(b) { return b.src === 'site' && !b.ack; }
  function active(b) { return TH.isActive(b); }

  /* ---------- money ---------- */
  function payments(list) {
    var out = [];
    list.forEach(function (b) {
      if (b.type !== 'booking' || b.status === 'cancelled') return;
      out.push({ date: TH.iso(new Date(b.created)), amt: b.advance, kind: 'advance', b: b });
      if (b.balPaid) out.push({ date: b.balPaidAt ? TH.iso(new Date(b.balPaidAt)) : b.date, amt: b.total - b.advance, kind: 'balance', b: b });
    });
    return out;
  }
  function weekStart(d) { var x = new Date(d); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); x.setHours(0, 0, 0, 0); return x; }

  /* ---------- needs action ---------- */
  function actions(list) {
    var t0 = todayIso(), out = [];
    list.forEach(function (b) {
      var diff = b.date ? TH.dayDiff(t0, b.date) : 99;
      if (b.type === 'enquiry' && b.status === 'quote') out.push({ cls: '', id: b.id, t: 'Idea to quote: ' + b.name, s: occName(b.occ) + (b.budget ? ', budget ' + TH.BUDGET[b.budget] : '') + (b.date ? ', ' + dShort(b.date) : ''), o: 0 });
      if (b.type !== 'booking' || b.status === 'cancelled') return;
      if (isNew(b)) out.push({ cls: '', id: b.id, t: 'New booking from your site: ' + b.name, s: themeName(b) + ', ' + dShort(b.date) + ', ' + money(b.advance) + ' advance paid', o: 1 });
      if (!b.team && diff >= 0 && diff <= 7 && b.status !== 'done') out.push({ cls: 'red', id: b.id, t: 'No team for ' + b.name, s: dShort(b.date) + ', ' + themeName(b), o: 2 });
      if (b.status === 'confirmed' && diff >= 0 && diff <= 2) {
        var n = TH.checklist(b).length, c = Object.keys(b.check || {}).filter(function (k) { return b.check[k]; }).length;
        out.push({ cls: 'red', id: b.id, t: 'Materials not ready: ' + b.name, s: (diff === 0 ? 'Today' : diff === 1 ? 'Tomorrow' : dShort(b.date)) + ', ' + c + ' of ' + n + ' packed', o: 3 });
      }
      if (b.status === 'done' && !b.balPaid && diff <= 0) out.push({ cls: 'teal', id: b.id, t: 'Collect balance ' + money(b.total - b.advance), s: b.name + ', function on ' + dShort(b.date), o: 4 });
    });
    return out.sort(function (a, b) { return a.o - b.o; });
  }

  /* ---------- shell ---------- */
  var TITLES = { today: 'Today', bookings: 'Bookings', calendar: 'Calendar', customers: 'Customers', more: 'More', prices: 'Themes and prices', reports: 'Reports', settings: 'Settings' };
  var VIEWS = { today: vToday, bookings: vBookings, calendar: vCalendar, customers: vCustomers, more: vMore, prices: vPrices, reports: vReports, settings: vSettings };
  function route() {
    var h = location.hash.replace(/^#\/?/, '') || 'today', q = {}, i = h.indexOf('?');
    if (i >= 0) { new URLSearchParams(h.slice(i + 1)).forEach(function (v, k) { q[k] = v; }); h = h.slice(0, i); }
    return { name: VIEWS[h] ? h : 'today', q: q };
  }
  function render(opt) {
    opt = opt || {};
    var r = route(), list = TH.allBookings(), y = window.scrollY;
    if (r.q.f) state.f = r.q.f;
    document.getElementById('ow-title').textContent = TITLES[r.name];
    document.title = TITLES[r.name] + ' | Owner | Thoranam Decor Studio (sample)';
    var tab = { prices: 'more', reports: 'more', settings: 'more' }[r.name] || r.name;
    document.querySelectorAll('.ow-tabs a').forEach(function (a) { if (a.getAttribute('data-tab') === tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    var nNew = list.filter(function (b) { return isNew(b) || (b.type === 'enquiry' && b.status === 'quote'); }).length;
    var nb = document.getElementById('ow-new'); nb.hidden = !nNew; document.getElementById('ow-new-n').textContent = nNew;
    nb.setAttribute('aria-label', nNew + ' new from your site');
    var badge = document.getElementById('tab-badge'); badge.hidden = !nNew; badge.textContent = nNew;
    VIEWS[r.name](list, r.q);
    if (opt.keep) window.scrollTo(0, y);
    else { window.scrollTo(0, 0); if (!firstRender) main.focus({ preventScroll: true }); }
    firstRender = false;
  }
  window.addEventListener('hashchange', function () { render(); });
  window.addEventListener('storage', function (e) { if (e.key && e.key.indexOf('thoranam.v1.') === 0) { render({ keep: true }); if (sheet.open && openId) openBooking(openId, true); } });

  /* ---------- today ---------- */
  function planCard(b) {
    var sc = TH.schedule(b), n = TH.checklist(b).length, c = Object.keys(b.check || {}).filter(function (k) { return b.check[k]; }).length;
    var next = { confirmed: ['materials', 'Mark materials ready'], materials: ['onway', 'Team has left'], onway: ['done', 'Setup done'] }[b.status];
    return '<article class="pcard"><div class="when"><small>Leave</small><b>' + TH.fmtTime(sc.leave) + '</b><small>Setup</small><b>' + TH.fmtTime(sc.setupStart) + '</b><small>Ready</small><b>' + TH.fmtTime(sc.ready) + '</b></div>' +
      '<div class="body"><div class="top">' + teamChip(b.team) + stChip(b.status) + (isNew(b) ? '<span class="newtag">New from your site</span>' : '') + '</div>' +
      '<h3>' + esc(themeName(b)) + '</h3><p><b style="color:var(--ink)">' + esc(b.name) + '</b> · ' + esc(occName(b.occ)) + '</p>' +
      '<p>' + esc(TH.VENUES.filter(function (v) { return v.id === b.venue; })[0].en) + ': ' + esc(b.place) + ', ' + esc(areaName(b.area)) + ' · function ' + TH.fmtTime(b.time) + ' · ' + sc.crew + ' people</p>' +
      '<div class="mrow"><span>Materials ' + c + '/' + n + '</span><span class="meter" aria-hidden="true"><span style="width:' + (n ? Math.round(c / n * 100) : 0) + '%"></span></span></div>' +
      '<div class="acts2"><label class="sr" for="tm-' + b.id + '">Team for ' + esc(b.name) + '</label><select id="tm-' + b.id + '" data-team="' + b.id + '"><option value="">No team</option>' +
        teams().map(function (t) { return '<option value="' + t.id + '"' + (b.team === t.id ? ' selected' : '') + '>' + esc(t.name) + '</option>'; }).join('') + '</select>' +
        (next ? '<button type="button" class="sbtn gold" data-next="' + b.id + '" data-to="' + next[0] + '">' + next[1] + '</button>' : (!b.balPaid ? '<button type="button" class="sbtn" data-bal="' + b.id + '">Balance received</button>' : '')) +
        '<button type="button" class="sbtn" data-open="' + b.id + '">Details</button></div></div></article>';
  }
  function wirePlan(list) {
    main.querySelectorAll('[data-team]').forEach(function (s) {
      s.addEventListener('change', function () {
        var id = s.getAttribute('data-team'), b = TH.booking(id), clash = list.filter(function (x) { return active(x) && x.date === b.date && x.id !== id && x.team && x.team === s.value; });
        TH.patch(id, { team: s.value || null });
        toast(s.value ? teamName(s.value) + ' assigned to ' + b.name + (clash.length ? '. Note: they also have ' + clash[0].name + ' that day.' : '.') : 'Team removed.');
        render({ keep: true });
        var again = document.getElementById('tm-' + id); if (again) again.focus();
      });
    });
    main.querySelectorAll('[data-next]').forEach(function (bt) {
      bt.addEventListener('click', function () {
        var id = bt.getAttribute('data-next'), to = bt.getAttribute('data-to'), b = TH.booking(id), p = { status: to };
        if (to === 'materials') { var all = {}; TH.checklist(b).forEach(function (x, i) { all[i] = true; }); p.check = all; }
        TH.patch(id, p); toast(b.name + ': ' + ST[to] + '. The customer sees this on their tracking page.'); render({ keep: true });
      });
    });
    main.querySelectorAll('[data-bal]').forEach(function (bt) { bt.addEventListener('click', function () { var b = TH.booking(bt.getAttribute('data-bal')); TH.patch(b.id, { balPaid: true, balPaidAt: new Date().toISOString() }); toast('Balance ' + money(b.total - b.advance) + ' received from ' + b.name + '.'); render({ keep: true }); }); });
    main.querySelectorAll('[data-open]').forEach(function (bt) { bt.addEventListener('click', function () { openBooking(bt.getAttribute('data-open')); }); });
  }

  function vToday(list) {
    var t0 = TH.today(), ti = todayIso();
    if (!state.day) state.day = ti;
    var pays = payments(list), ws = weekStart(t0), ms = new Date(t0.getFullYear(), t0.getMonth(), 1);
    var wk = pays.filter(function (p) { return TH.parse(p.date) >= ws && TH.parse(p.date) <= t0; }).reduce(function (s, p) { return s + p.amt; }, 0);
    var mo = pays.filter(function (p) { return TH.parse(p.date) >= ms && TH.parse(p.date) <= t0; }).reduce(function (s, p) { return s + p.amt; }, 0);
    var todayList = list.filter(function (b) { return active(b) && b.date === ti; });
    var bal = list.filter(function (b) { return active(b) && !b.balPaid && b.date <= ti && b.status === 'done'; }).reduce(function (s, b) { return s + b.total - b.advance; }, 0);
    var ahead = list.filter(function (b) { return active(b) && b.date > ti && TH.dayDiff(ti, b.date) <= 30; });
    var acts = actions(list), max = TH.settings().maxPerDay;
    var strip = '';
    for (var i = 0; i < 7; i++) {
      var d = TH.iso(TH.addDays(t0, i)), n = TH.countOn(d, list), dots = '';
      for (var k = 0; k < max; k++) dots += '<span class="' + (k < n ? 'on' : '') + '"></span>';
      strip += '<button type="button" data-day="' + d + '" aria-pressed="' + (state.day === d) + '" aria-label="' + esc(dLong(d)) + ', ' + n + ' of ' + max + ' booked"><small>' + (i === 0 ? 'Today' : TH.fmtDate(d, 'en', { weekday: 'short' })) + '</small><b>' + TH.parse(d).getDate() + '</b><i aria-hidden="true">' + dots + '</i></button>';
    }
    var dayList = list.filter(function (b) { return active(b) && b.date === state.day; }).sort(function (a, b) { return TH.schedule(a).leave - TH.schedule(b).leave; });
    var h = new Date().getHours(), greet = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
    main.innerHTML = '<p class="muted" style="margin:0">' + esc(dLong(ti)) + '</p><h1>' + greet + ', ' + OWNER + '</h1>' +
      '<div class="kpis"><div class="kpi hl"><small>Functions today</small><b>' + todayList.length + ' of ' + max + '</b><span>' + todayList.filter(function (b) { return b.status === 'done'; }).length + ' set up so far</span></div>' +
      '<div class="kpi"><small>Received this week</small><b>' + money(wk) + '</b><span>Advances and balances</span></div>' +
      '<div class="kpi"><small>Received this month</small><b>' + money(mo) + '</b><span>' + TH.fmtDate(ti, 'en', { month: 'long' }) + '</span></div>' +
      '<div class="kpi"><small>Booked, next 30 days</small><b>' + ahead.length + '</b><span>' + money(ahead.reduce(function (s, b) { return s + b.total; }, 0)) + ' total' + (bal ? ', ' + money(bal) + ' balance due' : '') + '</span></div></div>' +
      '<section class="ow-sec" aria-labelledby="na-h"><header><h2 id="na-h">Needs your action (' + acts.length + ')</h2></header>' +
        (acts.length ? '<ul class="acts">' + acts.map(function (a) { return '<li><button type="button" class="act ' + a.cls + '" data-open="' + a.id + '"><span><b>' + esc(a.t) + '</b><small>' + esc(a.s) + '</small></span><span class="go" aria-hidden="true"></span></button></li>'; }).join('') + '</ul>' : '<p class="allclear">All clear. Nothing waiting on you.</p>') + '</section>' +
      '<section class="ow-sec" aria-labelledby="dp-h"><header><h2 id="dp-h">Day plan: ' + (state.day === ti ? 'today' : esc(dShort(state.day))) + '</h2><a href="#/calendar">Calendar</a></header>' +
        '<div class="daystrip" role="group" aria-label="Pick a day">' + strip + '</div>' +
        '<div class="plan">' + (dayList.length ? dayList.map(planCard).join('') : '<p class="allclear">No functions on this day. ' + (TH.blocked().indexOf(state.day) >= 0 ? 'The day is blocked on your site.' : TH.slotsLeft(state.day, list) + ' slots open on your site.') + '</p>') + '</div>' +
        '<p class="ow-note">Leave time includes travel to the area. Every team finishes 30 minutes before the function starts.</p></section>';
    main.querySelectorAll('[data-day]').forEach(function (b) { b.addEventListener('click', function () { state.day = b.getAttribute('data-day'); render({ keep: true }); var x = main.querySelector('[data-day="' + state.day + '"]'); if (x) x.focus(); }); });
    wirePlan(list);
  }

  /* ---------- bookings ---------- */
  var FILTERS = [['all', 'All'], ['new', 'New from site'], ['upcoming', 'Upcoming'], ['quote', 'To quote'], ['past', 'Past'], ['cancelled', 'Cancelled']];
  function filt(list) {
    var ti = todayIso(), q = state.q.trim().toLowerCase(), qd = digits(q);
    var out = list.filter(function (b) {
      switch (state.f) {
        case 'new': if (b.src !== 'site') return false; break;
        case 'upcoming': if (!(active(b) && b.date >= ti)) return false; break;
        case 'quote': if (b.type !== 'enquiry') return false; break;
        case 'past': if (!(active(b) && b.date < ti)) return false; break;
        case 'cancelled': if (b.status !== 'cancelled') return false; break;
      }
      if (!q) return true;
      return b.name.toLowerCase().indexOf(q) >= 0 || b.id.toLowerCase().indexOf(q) >= 0 || (qd.length >= 3 && digits(b.phone).indexOf(qd) >= 0) || themeName(b).toLowerCase().indexOf(q) >= 0;
    });
    if (state.sort === 'date') out.sort(function (a, b) { return (a.date || '9').localeCompare(b.date || '9') || TH.toMin(a.time) - TH.toMin(b.time); });
    else out.sort(function (a, b) { return new Date(b.created) - new Date(a.created); });
    if (state.f === 'past' && state.sort === 'date') out.reverse();
    return out;
  }
  function brow(b) {
    var d = b.date ? TH.parse(b.date) : null;
    return '<button type="button" class="brow' + (isNew(b) ? ' unseen' : '') + '" data-open="' + b.id + '"><span class="dt">' + (d ? '<small>' + TH.fmtDate(b.date, 'en', { month: 'short' }) + '</small><b>' + d.getDate() + '</b><small>' + TH.fmtDate(b.date, 'en', { weekday: 'short' }) + '</small>' : '<small>Date</small><b>?</b>') + '</span>' +
      '<span class="mid"><b>' + esc(b.name) + '</b><small>' + esc(themeName(b)) + ' · ' + esc(areaName(b.area)) + '</small><span class="tags">' + stChip(b.status) + (b.src === 'site' ? '<span class="newtag">New from your site</span>' : '') + '</span></span>' +
      '<span class="rt"><b>' + (b.type === 'enquiry' ? (b.quote ? money(b.quote) : '-') : money(b.total)) + '</b>' + payTxt(b) + '</span></button>';
  }
  function vBookings(list) {
    var rows = filt(list), counts = {};
    FILTERS.forEach(function (f) { var s = state.f; state.f = f[0]; var q = state.q; state.q = ''; counts[f[0]] = filt(list).length; state.f = s; state.q = q; });
    var body = '', last = '';
    if (!rows.length) body = '<p class="allclear">No bookings match. ' + (state.f === 'new' ? 'Make one on the customer site and it lands here.' : '') + '</p>';
    rows.forEach(function (b) {
      if (state.sort === 'date') { var g = b.date ? dLong(b.date) : 'Date not fixed'; if (g !== last) { body += '<h3 class="daygroup">' + esc(g) + '</h3>'; last = g; } }
      body += brow(b);
    });
    main.innerHTML = '<div class="toolbar"><div class="field"><label for="bq">Search name, phone, ID or theme</label><input type="text" id="bq" value="' + esc(state.q) + '" autocomplete="off"></div>' +
      '<div class="chips" role="group" aria-label="Filter bookings">' + FILTERS.map(function (f) { return '<button type="button" class="chip" data-f="' + f[0] + '" aria-pressed="' + (state.f === f[0]) + '">' + f[1] + ' (' + counts[f[0]] + ')</button>'; }).join('') + '</div>' +
      '<div class="two"><p class="count" style="margin:0" aria-live="polite">' + rows.length + ' shown</p><div class="field"><label for="bs" class="sr">Sort</label><select id="bs"><option value="new"' + (state.sort === 'new' ? ' selected' : '') + '>Newest first</option><option value="date"' + (state.sort === 'date' ? ' selected' : '') + '>By function date</option></select></div></div></div>' +
      '<div class="rows" id="brows">' + body + '</div>';
    var bq = document.getElementById('bq');
    bq.addEventListener('input', function () { state.q = bq.value; var p = bq.selectionStart; render({ keep: true }); var n = document.getElementById('bq'); n.focus(); n.setSelectionRange(p, p); });
    main.querySelectorAll('[data-f]').forEach(function (c) { c.addEventListener('click', function () { state.f = c.getAttribute('data-f'); history.replaceState(null, '', '#/bookings' + (state.f !== 'all' ? '?f=' + state.f : '')); render({ keep: true }); var x = main.querySelector('[data-f="' + state.f + '"]'); if (x) x.focus(); }); });
    document.getElementById('bs').addEventListener('change', function (e) { state.sort = e.target.value; render({ keep: true }); document.getElementById('bs').focus(); });
    main.querySelectorAll('[data-open]').forEach(function (bt) { bt.addEventListener('click', function () { openBooking(bt.getAttribute('data-open')); }); });
  }

  /* ---------- calendar ---------- */
  function vCalendar(list) {
    var t0 = TH.today(), ti = todayIso(), max = TH.settings().maxPerDay, bl = TH.blocked();
    if (!state.month) state.month = new Date(t0.getFullYear(), t0.getMonth(), 1);
    if (!state.sel) state.sel = ti;
    var y = state.month.getFullYear(), m = state.month.getMonth(), pad = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate();
    var g = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(function (w) { return '<span class="wd" aria-hidden="true">' + w + '</span>'; }).join('');
    for (var i = 0; i < pad; i++) g += '<span></span>';
    for (var d = 1; d <= days; d++) {
      var iso = TH.iso(new Date(y, m, d)), n = TH.countOn(iso, list), closed = bl.indexOf(iso) >= 0, dots = '';
      for (var k = 0; k < max; k++) dots += '<span class="' + (k < n ? 'on' : '') + '"></span>';
      var cls = (closed ? 'closed' : n >= max ? 'full' : '') + (iso < ti ? ' past' : '') + (iso === ti ? ' today' : '');
      g += '<button type="button" class="oday ' + cls + '" data-cd="' + iso + '" aria-pressed="' + (state.sel === iso) + '" aria-label="' + esc(dLong(iso)) + ': ' + n + ' of ' + max + ' booked' + (closed ? ', blocked' : '') + '">' + d + '<span class="dots" aria-hidden="true">' + dots + '</span>' + (closed ? '<em>Closed</em>' : n >= max ? '<em>Full</em>' : '') + '</button>';
    }
    var sel = state.sel, selList = list.filter(function (b) { return b.date === sel && (active(b) || b.type === 'enquiry'); }), isB = bl.indexOf(sel) >= 0;
    main.innerHTML = '<div class="ocal"><div class="cal-head"><button type="button" class="sbtn" id="cm-p" aria-label="Previous month">Prev</button><b style="font-family:var(--head);font-size:1.15rem" aria-live="polite">' + state.month.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) + '</b><button type="button" class="sbtn" id="cm-n" aria-label="Next month">Next</button></div>' +
      '<div class="grid" role="group" aria-label="Days">' + g + '</div>' +
      '<p class="small muted" style="margin:10px 2px 0">Dots show functions booked out of ' + max + '. Full days are marigold, blocked days are striped.</p></div>' +
      '<section class="daypanel" aria-labelledby="dp"><header><h2 id="dp">' + esc(dLong(sel)) + '</h2>' + (sel >= ti ? '<button type="button" class="sbtn ' + (isB ? 'solid' : 'red') + '" id="blk">' + (isB ? 'Unblock this date' : 'Block this date') + '</button>' : '') + '</header>' +
      '<p class="muted small" style="margin:0 0 10px">' + (isB ? 'Blocked: your site shows this date as Closed.' : (TH.slotsLeft(sel, list) + ' of ' + max + ' slots open on your site.')) + '</p>' +
      '<div class="rows">' + (selList.length ? selList.map(brow).join('') : '<p class="allclear">No functions on this day.</p>') + '</div></section>' +
      '<p class="ow-note">Block a date for a family function, a temple festival day or when a team is on leave. Customers cannot book it.</p>';
    document.getElementById('cm-p').addEventListener('click', function () { state.month = new Date(y, m - 1, 1); render({ keep: true }); document.getElementById('cm-p').focus(); });
    document.getElementById('cm-n').addEventListener('click', function () { state.month = new Date(y, m + 1, 1); render({ keep: true }); document.getElementById('cm-n').focus(); });
    main.querySelectorAll('[data-cd]').forEach(function (b) { b.addEventListener('click', function () { state.sel = b.getAttribute('data-cd'); render({ keep: true }); var x = main.querySelector('[data-cd="' + state.sel + '"]'); if (x) x.focus(); }); });
    var blk = document.getElementById('blk');
    if (blk) blk.addEventListener('click', function () {
      var l = TH.blocked(), i = l.indexOf(sel);
      if (i >= 0) l.splice(i, 1); else l.push(sel);
      TH.setBlocked(l); toast(i >= 0 ? dShort(sel) + ' is open for bookings again.' : dShort(sel) + ' blocked. Your site shows it as Closed.');
      render({ keep: true }); var nb = document.getElementById('blk'); if (nb) nb.focus();
    });
    main.querySelectorAll('[data-open]').forEach(function (bt) { bt.addEventListener('click', function () { openBooking(bt.getAttribute('data-open')); }); });
  }

  /* ---------- customers ---------- */
  function families(list) {
    var map = {};
    list.forEach(function (b) { var k = digits(b.phone); (map[k] = map[k] || []).push(b); });
    return Object.keys(map).map(function (k) {
      var items = map[k].sort(function (a, b) { return (a.date || '').localeCompare(b.date || ''); });
      var real = items.filter(function (b) { return b.type === 'booking' && b.status !== 'cancelled'; });
      var lastB = items[items.length - 1];
      return { key: k, name: lastB.name, phone: lastB.phone, area: lastB.area, items: items, count: real.length, spent: real.reduce(function (s, b) { return s + b.total; }, 0), latest: items.reduce(function (m, b) { return b.created > m ? b.created : m; }, '') };
    }).sort(function (a, b) { return (b.count >= 2) - (a.count >= 2) || b.latest.localeCompare(a.latest); });
  }
  function vCustomers(list) {
    var fam = families(list), q = state.cq.trim().toLowerCase();
    var shown = fam.filter(function (f) { return !q || f.name.toLowerCase().indexOf(q) >= 0 || f.key.indexOf(digits(q) || '##') >= 0; });
    var rep = fam.filter(function (f) { return f.count >= 2; }).length;
    main.innerHTML = '<div class="kpis" style="margin-top:0"><div class="kpi"><small>Families</small><b>' + fam.length + '</b></div><div class="kpi hl"><small>Repeat families</small><b>' + rep + '</b><span>Booked 2 or more functions</span></div></div>' +
      '<div class="field" style="margin:14px 0 10px"><label for="cq">Search name or phone</label><input type="text" id="cq" value="' + esc(state.cq) + '" autocomplete="off"></div>' +
      '<div class="rows">' + shown.map(function (f) {
        var next = f.items.filter(function (b) { return active(b) && b.date >= todayIso(); })[0];
        return '<button type="button" class="crow" data-fam="' + f.key + '"><span class="av' + (f.count >= 2 ? ' rep' : '') + '" aria-hidden="true">' + esc(f.name.charAt(0)) + '</span><span class="mid"><b>' + esc(f.name) + (f.count >= 2 ? '<span class="reptag">Repeat family</span>' : '') + '</b><small>' + esc(areaName(f.area)) + ' · ' + f.count + ' function' + (f.count === 1 ? '' : 's') + (next ? ' · next ' + esc(dShort(next.date)) : '') + '</small></span><span class="rt">' + money(f.spent) + '</span></button>';
      }).join('') + '</div>';
    var cq = document.getElementById('cq');
    cq.addEventListener('input', function () { state.cq = cq.value; var p = cq.selectionStart; render({ keep: true }); var n = document.getElementById('cq'); n.focus(); n.setSelectionRange(p, p); });
    main.querySelectorAll('[data-fam]').forEach(function (b) { b.addEventListener('click', function () { openFamily(b.getAttribute('data-fam'), b); }); });
  }
  function openFamily(key, btn) {
    var f = families(TH.allBookings()).filter(function (x) { return x.key === key; })[0]; if (!f) return;
    opener = btn || document.activeElement; openId = null;
    var ti = todayIso(), hint = '';
    var naming = f.items.filter(function (b) { return b.occ === 'naming' && b.status !== 'cancelled' && b.date < ti; }).pop();
    if (naming) {
      var bday = TH.iso(TH.addDays(TH.parse(naming.date), 354)), booked = f.items.some(function (b) { return b.occ === 'birthday' && b.date > naming.date; });
      var dd = TH.dayDiff(ti, bday);
      if (!booked && dd > -15 && dd < 75) hint = '<p class="ow-note">First birthday for this baby is around ' + esc(dShort(bday)) + '. A short WhatsApp greeting with two themes often brings the booking.</p>';
    }
    var seem = f.items.filter(function (b) { return b.occ === 'seemantham' && b.status !== 'cancelled' && b.date < ti; }).pop();
    if (!hint && seem && !f.items.some(function (b) { return b.occ === 'naming' && b.date > seem.date; })) hint = '<p class="ow-note">Seemantham done on ' + esc(dShort(seem.date)) + '. The naming ceremony usually comes 2 to 3 months later.</p>';
    sheet.innerHTML = '<div class="sh-head on-dark"><div class="tt"><small>' + (f.count >= 2 ? 'REPEAT FAMILY' : 'CUSTOMER') + '</small><h2 id="sh-title">' + esc(f.name) + '</h2></div><button type="button" class="x" id="sh-x" aria-label="Close">&times;</button></div>' +
      '<div class="sh-body"><div class="blk"><dl class="kv"><dt>Phone</dt><dd>' + esc(f.phone) + '</dd><dt>Area</dt><dd>' + esc(areaName(f.area)) + '</dd><dt>Functions</dt><dd>' + f.count + '</dd><dt>Total booked</dt><dd>' + money(f.spent) + '</dd></dl>' +
      '<div class="btnrow" style="margin-top:10px"><button type="button" class="sbtn" data-demo>Call</button><button type="button" class="sbtn" data-demo>WhatsApp</button></div></div>' + hint +
      '<div class="blk"><h3>History</h3><ol class="timeline">' + f.items.map(function (b) {
        return '<li class="' + (b.date >= ti ? 'future' : '') + '"><b>' + esc(occName(b.occ)) + ': ' + esc(themeName(b)) + '</b><small>' + (b.date ? esc(dLong(b.date)) + ', ' + TH.fmtDate(b.date, 'en', { year: 'numeric' }) : 'Date not fixed') + ' · ' + (b.type === 'enquiry' ? 'enquiry' : money(b.total)) + ' · ' + (ST[b.status] || b.status) + '</small><br><button type="button" class="link-btn" data-open="' + b.id + '">Open ' + b.id + '</button></li>';
      }).join('') + '</ol></div></div>';
    wireSheetCommon();
    sheet.querySelectorAll('[data-open]').forEach(function (bt) { bt.addEventListener('click', function () { openBooking(bt.getAttribute('data-open'), false, true); }); });
    if (!sheet.open) sheet.showModal();
    document.getElementById('sh-x').focus();
  }

  /* ---------- more ---------- */
  function vMore(list) {
    main.innerHTML = '<ul class="menu-list">' +
      '<li><a href="#/prices"><span><b>Themes and prices</b><small>Change a price, hide a theme, add-on prices</small></span><span class="go" aria-hidden="true"></span></a></li>' +
      '<li><a href="#/calendar"><span><b>Blocked dates</b><small>Close a date on your site (' + TH.blocked().length + ' blocked)</small></span><span class="go" aria-hidden="true"></span></a></li>' +
      '<li><a href="#/reports"><span><b>Reports</b><small>Bookings and money by week, top themes and areas</small></span><span class="go" aria-hidden="true"></span></a></li>' +
      '<li><a href="#/settings"><span><b>Settings</b><small>Advance, functions a day, hours, teams, travel charges</small></span><span class="go" aria-hidden="true"></span></a></li>' +
      '<li><a href="index.html"><span><b>Open your website</b><small>See what customers see</small></span><span class="go" aria-hidden="true"></span></a></li></ul>' +
      '<p class="ow-note">Everything you change here shows on your website straight away: prices, hidden themes, blocked dates, advance and travel charges.</p>';
  }

  /* ---------- prices ---------- */
  function vPrices() {
    var th = TH.themes(true), ad = TH.addons(true);
    main.innerHTML = '<p class="crumb-wrap"><a class="crumb" href="#/more">More</a></p><p class="muted" style="margin-top:0">Prices save as you type and show on your site at once. Hidden themes disappear from the site but keep their bookings.</p>' +
      TH.OCCASIONS.map(function (o) {
        return '<section class="ow-sec"><header><h2>' + esc(o.en) + '</h2></header><div class="rows">' + th.filter(function (x) { return x.occ === o.id; }).map(function (x) {
          return '<div class="ed-row' + (x.hidden ? ' hid' : '') + '"><img src="' + TH.img(x.imgs[0], 200) + '" alt="" width="52" height="52" loading="lazy"><div class="nm"><b>' + esc(x.name) + '</b><small>' + (x.price !== x.basePrice ? 'Was ' + money(x.basePrice) + ' · ' : '') + x.setup + ' h setup</small></div>' +
            '<div class="ctl"><label class="sr" for="p-' + x.id + '">Price for ' + esc(x.name) + '</label><span class="money-in"><span aria-hidden="true">&#8377;</span><input type="number" inputmode="numeric" min="500" step="100" id="p-' + x.id + '" data-tp="' + x.id + '" value="' + x.price + '"></span>' +
            '<label class="sw"><input type="checkbox" data-th="' + x.id + '"' + (x.hidden ? '' : ' checked') + '> Show on site<span class="sr">, ' + esc(x.name) + '</span></label></div></div>';
        }).join('') + '</div></section>';
      }).join('') +
      '<section class="ow-sec"><header><h2>Add-ons</h2></header><div class="rows">' + ad.map(function (a) {
        return '<div class="ed-row' + (a.hidden ? ' hid' : '') + '"><img src="' + TH.img(a.img, 200) + '" alt="" width="52" height="52" loading="lazy"><div class="nm"><b>' + esc(a.name) + '</b><small>per ' + a.unit + '</small></div>' +
          '<div class="ctl"><label class="sr" for="ap-' + a.id + '">Price for ' + esc(a.name) + '</label><span class="money-in"><span aria-hidden="true">&#8377;</span><input type="number" inputmode="numeric" min="10" step="10" id="ap-' + a.id + '" data-ap="' + a.id + '" value="' + a.price + '"></span>' +
          '<label class="sw"><input type="checkbox" data-ah="' + a.id + '"' + (a.hidden ? '' : ' checked') + '> Show on site<span class="sr">, ' + esc(a.name) + '</span></label></div></div>';
      }).join('') + '</div></section>';
    main.querySelectorAll('[data-tp]').forEach(function (i) { i.addEventListener('change', function () { var v = Math.max(500, Math.round(+i.value || 0)); i.value = v; TH.setThemeEdit(i.getAttribute('data-tp'), { price: v }); toast('Saved. Your site now shows ' + money(v) + '.'); }); });
    main.querySelectorAll('[data-ap]').forEach(function (i) { i.addEventListener('change', function () { var v = Math.max(10, Math.round(+i.value || 0)); i.value = v; TH.setAddonEdit(i.getAttribute('data-ap'), { price: v }); toast('Saved. Add-on now ' + money(v) + '.'); }); });
    main.querySelectorAll('[data-th]').forEach(function (c) { c.addEventListener('change', function () { TH.setThemeEdit(c.getAttribute('data-th'), { hidden: !c.checked }); c.closest('.ed-row').classList.toggle('hid', !c.checked); toast(c.checked ? 'Theme is back on your site.' : 'Theme hidden from your site.'); }); });
    main.querySelectorAll('[data-ah]').forEach(function (c) { c.addEventListener('change', function () { TH.setAddonEdit(c.getAttribute('data-ah'), { hidden: !c.checked }); c.closest('.ed-row').classList.toggle('hid', !c.checked); toast(c.checked ? 'Add-on is back on your site.' : 'Add-on hidden from your site.'); }); });
  }

  /* ---------- reports ---------- */
  function vReports(list) {
    var t0 = TH.today(), ws = weekStart(t0), weeks = [];
    for (var i = 7; i >= 0; i--) { var s = TH.addDays(ws, -7 * i); weeks.push({ s: s, e: TH.addDays(s, 6), n: 0, v: 0 }); }
    var act = list.filter(active);
    act.forEach(function (b) { var d = TH.parse(b.date); weeks.forEach(function (w) { if (d >= w.s && d <= w.e) { w.n++; w.v += b.total; } }); });
    var maxN = Math.max.apply(null, weeks.map(function (w) { return w.n; }).concat([1])), maxV = Math.max.apply(null, weeks.map(function (w) { return w.v; }).concat([1]));
    function bars(key, fmt, mx) {
      return '<div class="bars" aria-hidden="true">' + weeks.map(function (w, i) { return '<div class="bar' + (i === 7 ? ' now' : '') + '"><span style="height:' + Math.max(2, Math.round(w[key] / mx * 100)) + '%"></span><em style="bottom:calc(' + Math.max(2, Math.round(w[key] / mx * 100)) + '% + 2px)">' + fmt(w[key]) + '</em></div>'; }).join('') + '</div>' +
        '<div class="bar-x" aria-hidden="true">' + weeks.map(function (w, i) { return '<span>' + (i === 7 ? 'This wk' : w.s.getDate() + ' ' + w.s.toLocaleDateString('en-IN', { month: 'short' })) + '</span>'; }).join('') + '</div>';
    }
    function short(v) { return v >= 100000 ? (v / 100000).toFixed(1) + 'L' : v >= 1000 ? Math.round(v / 1000) + 'k' : String(v); }
    var from = TH.iso(weeks[0].s), to = TH.iso(TH.addDays(t0, 60));
    var win = act.filter(function (b) { return b.date >= from && b.date <= to; });
    function tally(fn) { var m = {}; win.forEach(function (b) { var k = fn(b); if (!m[k]) m[k] = { n: 0, v: 0 }; m[k].n++; m[k].v += b.total; }); return Object.keys(m).map(function (k) { return { k: k, n: m[k].n, v: m[k].v }; }).sort(function (a, b) { return b.v - a.v; }); }
    function hb(rows, label, teal) { var mx = Math.max.apply(null, rows.map(function (r) { return r.v; }).concat([1])); return '<div class="hbars">' + rows.map(function (r) { return '<div class="hbar' + (teal ? ' teal' : '') + '"><div class="lbl"><b>' + esc(label(r.k)) + '</b><span>' + r.n + ' · ' + money(r.v) + '</span></div><div class="trk" aria-hidden="true"><span style="width:' + Math.round(r.v / mx * 100) + '%"></span></div></div>'; }).join('') + '</div>'; }
    var tot8 = weeks.reduce(function (s, w) { return s + w.v; }, 0), n8 = weeks.reduce(function (s, w) { return s + w.n; }, 0);
    var siteN = list.filter(function (b) { return b.src === 'site'; }).length;
    main.innerHTML = '<p><a class="crumb" href="#/more">More</a></p>' +
      '<div class="kpis" style="margin-top:0"><div class="kpi hl"><small>Last 8 weeks</small><b>' + money(tot8) + '</b><span>' + n8 + ' functions</span></div><div class="kpi"><small>Average function</small><b>' + money(n8 ? tot8 / n8 : 0) + '</b><span>Booking value</span></div>' +
      '<div class="kpi"><small>Booked ahead</small><b>' + act.filter(function (b) { return b.date > TH.iso(t0); }).length + '</b><span>Future functions</span></div><div class="kpi"><small>From your website</small><b>' + siteN + '</b><span>Bookings and ideas made on the site</span></div></div>' +
      '<section class="ow-sec"><header><h2>Functions per week</h2></header><div class="chart">' + bars('n', String, maxN) + '</div></section>' +
      '<section class="ow-sec"><header><h2>Booking value per week</h2></header><div class="chart">' + bars('v', short, maxV) + '<p class="small muted" style="margin:10px 0 0">By function date. This week in marigold.</p></div></section>' +
      '<table class="sr"><caption>Weekly bookings</caption><thead><tr><th>Week starting</th><th>Functions</th><th>Value</th></tr></thead><tbody>' + weeks.map(function (w) { return '<tr><td>' + dShort(TH.iso(w.s)) + '</td><td>' + w.n + '</td><td>' + money(w.v) + '</td></tr>'; }).join('') + '</tbody></table>' +
      '<section class="ow-sec"><header><h2>Top themes</h2></header><div class="chart">' + hb(tally(function (b) { return b.theme; }).slice(0, 6), function (k) { var t = TH.theme(k); return t ? t.name : k; }, true) + '</div></section>' +
      '<section class="ow-sec"><header><h2>By function</h2></header><div class="chart">' + hb(tally(function (b) { return b.occ; }), occName) + '</div></section>' +
      '<section class="ow-sec"><header><h2>Top areas</h2></header><div class="chart">' + hb(tally(function (b) { return b.area; }).slice(0, 6), areaName, true) + '<p class="small muted" style="margin:10px 0 0">Themes, functions and areas: last 8 weeks and the next 60 days.</p></div></section>';
  }

  /* ---------- settings ---------- */
  function vSettings() {
    var s = TH.settings(), ar = TH.areas();
    function sel(id, vals, cur, fmt) { return '<select id="' + id + '">' + vals.map(function (v) { return '<option value="' + v + '"' + (String(cur) === String(v) ? ' selected' : '') + '>' + (fmt ? fmt(v) : v) + '</option>'; }).join('') + '</select>'; }
    main.innerHTML = '<p><a class="crumb" href="#/more">More</a></p><form id="setf" class="set-grid" novalidate>' +
      '<div class="set-card"><h2>Bookings</h2><div class="two-col"><div class="field"><label for="s-adv">Advance to block a date</label>' + sel('s-adv', [20, 25, 30, 40, 50], s.advancePct, function (v) { return v + '%'; }) + '</div>' +
        '<div class="field"><label for="s-max">Functions per day</label>' + sel('s-max', [1, 2, 3, 4, 5], s.maxPerDay) + '</div></div>' +
        '<div class="field"><label for="s-lead">Book at least this many days before</label>' + sel('s-lead', [0, 1, 2, 3, 5, 7], s.leadDays, function (v) { return v === 0 ? 'Same day allowed' : v + (v === 1 ? ' day' : ' days'); }) + '</div></div>' +
      '<div class="set-card"><h2>Hours</h2><div class="two-col"><div class="field"><label for="s-open">Studio opens</label><input type="time" id="s-open" value="' + s.open + '"></div><div class="field"><label for="s-close">Studio closes</label><input type="time" id="s-close" value="' + s.close + '"></div></div>' +
        '<div class="field"><label for="s-setup">Setups can start from</label><input type="time" id="s-setup" value="' + s.setupFrom + '"></div></div>' +
      '<div class="set-card"><h2>Teams</h2>' + s.teams.map(function (t, i) { return '<div class="field"><label for="s-team' + i + '">Team ' + (i + 1) + ' name</label><input type="text" id="s-team' + i + '" value="' + esc(t.name) + '"></div>'; }).join('') + '</div>' +
      '<div class="set-card"><h2>Venue charges</h2><div class="two-col"><div class="field"><label for="s-hall">Hall</label><input type="number" inputmode="numeric" step="100" min="0" id="s-hall" value="' + s.venueCharge.hall + '"></div><div class="field"><label for="s-hotel">Hotel</label><input type="number" inputmode="numeric" step="100" min="0" id="s-hotel" value="' + s.venueCharge.hotel + '"></div></div></div>' +
      '<div class="set-card"><h2>Travel charge by area</h2><p class="small muted" style="margin:0">0 means free travel. Shown to customers before they pay.</p>' + ar.map(function (a) { return '<div class="area-row"><label for="ar-' + a.id + '">' + esc(a.name) + '</label><span class="money-in"><span aria-hidden="true">&#8377;</span><input type="number" inputmode="numeric" min="0" step="100" id="ar-' + a.id + '" data-ar="' + a.id + '" value="' + a.charge + '"></span></div>'; }).join('') + '</div>' +
      '<button type="submit" class="btn btn-teal btn-block">Save settings</button>' +
      '<div class="set-card"><h2>Demo data</h2><p class="small muted" style="margin:0">Clears bookings made on the site, your changes, prices and blocked dates on this phone.</p><button type="button" class="sbtn red" id="reset">Reset demo data</button></div></form>';
    document.getElementById('setf').addEventListener('submit', function (e) {
      e.preventDefault();
      var o = TH.load('settings', {}), g = function (id) { return document.getElementById(id).value; };
      o.advancePct = +g('s-adv'); o.maxPerDay = +g('s-max'); o.leadDays = +g('s-lead');
      o.open = g('s-open') || '09:00'; o.close = g('s-close') || '20:00'; o.setupFrom = g('s-setup') || '05:00';
      o.teams = s.teams.map(function (t, i) { return { id: t.id, name: (g('s-team' + i) || t.name).trim(), phone: t.phone }; });
      o.venueCharge = { home: 0, hall: Math.max(0, +g('s-hall') || 0), hotel: Math.max(0, +g('s-hotel') || 0) };
      o.area = {}; main.querySelectorAll('[data-ar]').forEach(function (i) { o.area[i.getAttribute('data-ar')] = Math.max(0, Math.round(+i.value || 0)); });
      TH.saveSettings(o); toast('Saved. Your site uses these settings now.');
    });
    var rs = document.getElementById('reset'), armed = false;
    rs.addEventListener('click', function () {
      if (!armed) { armed = true; rs.textContent = 'Tap again to clear everything'; setTimeout(function () { armed = false; rs.textContent = 'Reset demo data'; }, 4000); return; }
      TH.clearAll(); try { sessionStorage.clear(); } catch (e) {} state.day = null; toast('Demo data cleared.'); location.hash = '#/today'; render();
    });
  }

  /* ---------- booking sheet ---------- */
  function wireSheetCommon() {
    document.getElementById('sh-x').addEventListener('click', function () { sheet.close(); });
    sheet.querySelectorAll('[data-demo]').forEach(function (b) { b.addEventListener('click', function () { toast('On your own site this opens your phone or WhatsApp.'); }); });
  }
  sheet.addEventListener('close', function () { openId = null; if (opener && opener.isConnected) opener.focus(); });
  sheet.addEventListener('click', function (e) { if (e.target === sheet) sheet.close(); });

  function openBooking(id, refresh, fromFamily) {
    var b = TH.booking(id); if (!b) return;
    if (!refresh && !fromFamily) opener = document.activeElement;
    openId = id;
    if (isNew(b)) { TH.patch(id, { ack: true }); b.ack = true; render({ keep: true }); }
    var th = TH.theme(b.theme), sc = TH.schedule(b), ar = TH.area(b.area), list = TH.allBookings();
    var hist = list.filter(function (x) { return digits(x.phone) === digits(b.phone) && x.id !== b.id; });
    var venue = (TH.VENUES.filter(function (v) { return v.id === b.venue; })[0] || {}).en || '';
    var html = '<div class="sh-head on-dark"><div class="tt"><small>' + esc(b.id) + (b.src === 'site' ? ' · NEW FROM YOUR SITE' : '') + '</small><h2 id="sh-title">' + esc(b.name) + '</h2></div><button type="button" class="x" id="sh-x" aria-label="Close">&times;</button></div><div class="sh-body">';
    if (b.type === 'enquiry') {
      html += '<div class="blk"><h3>Their idea</h3><p>' + esc(b.idea) + '</p>' + (b.photo ? '<p><img class="refimg" src="' + b.photo + '" alt="Reference photo from the customer"></p>' : '') +
        '<dl class="kv"><dt>Function</dt><dd>' + esc(occName(b.occ)) + '</dd><dt>Date</dt><dd>' + (b.date ? esc(dLong(b.date)) + ' (' + TH.slotsLeft(b.date, list) + ' slots open)' : 'Not fixed') + '</dd><dt>Venue</dt><dd>' + esc(venue) + ', ' + esc(ar ? ar.name : '') + '</dd><dt>Budget</dt><dd>' + (b.budget ? esc(TH.BUDGET[b.budget]) : 'Not given') + '</dd></dl></div>' +
        '<div class="blk"><h3>Send a quote</h3>' + (b.status === 'quoted' ? '<p class="okmsg">Quote of ' + money(b.quote) + ' sent on WhatsApp.</p>' : '') +
        '<div class="field"><label for="qamt">Your price for this idea</label><span class="money-in"><span aria-hidden="true">&#8377;</span><input type="number" id="qamt" inputmode="numeric" min="500" step="100" value="' + (b.quote || '') + '"></span><p class="err" id="qamt-e"></p></div>' +
        '<div class="btnrow" style="margin-top:8px"><button type="button" class="sbtn gold" id="qsend">' + (b.status === 'quoted' ? 'Update quote' : 'Send quote on WhatsApp') + '</button></div><p class="small muted" style="margin:8px 0 0">The customer sees it on their tracking page with ID ' + esc(b.id) + '.</p></div>';
    } else {
      var order = ['confirmed', 'materials', 'onway', 'done'];
      var items = TH.checklist(b), c = items.filter(function (x, i) { return b.check && b.check[i]; }).length;
      var others = b.date ? list.filter(function (x) { return active(x) && x.date === b.date && x.id !== b.id && x.team && x.team === b.team; }) : [];
      html += (b.status === 'cancelled' ? '<div class="blk"><p class="warn">This booking is cancelled.</p>' + (b.ownerNote ? '<p class="small muted">' + esc(b.ownerNote) + '</p>' : '') + '</div>' :
        '<div class="blk"><h3>Status</h3><div class="seg" role="group" aria-label="Booking status">' + order.map(function (s) { return '<button type="button" data-st="' + s + '" aria-pressed="' + (b.status === s) + '">' + ST[s] + '</button>'; }).join('') + '</div><p class="small muted" style="margin:8px 0 0">The customer sees this on their tracking page.</p></div>') +
        '<div class="blk"><h3>Function</h3><p style="display:flex;gap:10px;align-items:center">' + (th ? '<img src="' + TH.img(th.imgs[0], 200) + '" alt="" width="56" height="56" style="width:56px;height:56px;border-radius:12px;object-fit:cover">' : '') + '<span><b>' + esc(themeName(b)) + '</b><br><span class="muted small">' + esc(occName(b.occ)) + '</span></span></p>' +
          '<dl class="kv"><dt>Date</dt><dd>' + esc(dLong(b.date)) + '</dd><dt>Starts</dt><dd>' + TH.fmtTime(b.time) + '</dd><dt>Venue</dt><dd>' + esc(venue) + ': ' + esc(b.place) + '</dd><dt>Area</dt><dd>' + esc(ar ? ar.name : '') + '</dd><dt>Name board</dt><dd>' + esc(b.board || '-') + '</dd>' +
          (b.addons && b.addons.length ? '<dt>Add-ons</dt><dd>' + b.addons.map(function (p) { var a = TH.addon(p[0]); return a ? esc(a.name) + (a.unit === 'piece' ? ' x ' + p[1] : '') : ''; }).join(', ') + '</dd>' : '') + '</dl>' +
          (b.notes ? '<p style="margin-top:8px"><b>Customer note:</b> ' + esc(b.notes) + '</p>' : '') + (b.photo ? '<p><img class="refimg" src="' + b.photo + '" alt="Reference photo from the customer"></p>' : '') + (b.ownerNote ? '<p class="small muted">' + esc(b.ownerNote) + '</p>' : '') + '</div>' +
        '<div class="blk"><h3>Team and timing</h3><div class="field"><label for="sh-team">Team</label><select id="sh-team"><option value="">No team yet</option>' + teams().map(function (t) { return '<option value="' + t.id + '"' + (b.team === t.id ? ' selected' : '') + '>' + esc(t.name) + '</option>'; }).join('') + '</select></div>' +
          (others.length ? '<p class="warn" style="margin-top:6px">' + esc(teamName(b.team)) + ' also has ' + esc(others[0].name) + ' that day (leave ' + TH.fmtTime(TH.schedule(others[0]).leave) + ').</p>' : '') +
          '<dl class="kv" style="margin-top:10px"><dt>Leave studio</dt><dd>' + TH.fmtTime(sc.leave) + '</dd><dt>Setup</dt><dd>' + TH.fmtTime(sc.setupStart) + ' to ' + TH.fmtTime(sc.ready) + '</dd><dt>Crew</dt><dd>' + sc.crew + ' people</dd><dt>Travel</dt><dd>' + (ar ? ar.mins : 30) + ' min each way</dd></dl></div>' +
        '<div class="blk"><h3>Materials checklist (' + c + ' of ' + items.length + ' packed)</h3><ul class="chk">' + items.map(function (x, i) { return '<li><label><input type="checkbox" data-ck="' + i + '"' + (b.check && b.check[i] ? ' checked' : '') + '><span>' + esc(x) + '</span></label></li>'; }).join('') + '</ul>' +
          '<div class="btnrow" style="margin-top:6px"><button type="button" class="sbtn" id="ck-all">Mark all packed</button></div></div>' +
        '<div class="blk"><h3>Payment</h3><dl class="kv">' + (b.lines || []).map(function (l) { return '<dt>' + esc(l.label) + '</dt><dd>' + (l.key === 'travel' && !l.amt ? 'Free' : money(l.amt)) + '</dd>'; }).join('') +
          '<dt class="tot">Total</dt><dd class="tot">' + money(b.total) + '</dd><dt>Advance paid</dt><dd class="paid">' + money(b.advance) + ' (' + esc(b.payMethod || 'UPI') + ', ' + esc(dShort(TH.iso(new Date(b.created)))) + ')</dd>' +
          '<dt>Balance</dt><dd class="' + (b.balPaid ? 'paid' : 'due') + '">' + money(b.total - b.advance) + (b.balPaid ? ' received' : ' due after setup') + '</dd></dl>' +
          (b.status !== 'cancelled' ? '<div class="btnrow" style="margin-top:10px">' + (b.balPaid ? '<button type="button" class="sbtn" id="bal-undo">Undo balance received</button>' : '<button type="button" class="sbtn gold" id="bal">Mark balance received</button>') + '</div>' : '') + '</div>';
    }
    html += '<div class="blk"><h3>Customer</h3><dl class="kv"><dt>Phone</dt><dd>' + esc(b.phone) + '</dd><dt>History</dt><dd>' + (hist.length ? hist.length + ' other function' + (hist.length > 1 ? 's' : '') + ' (repeat family)' : 'First function with you') + '</dd></dl>' +
      '<div class="btnrow" style="margin-top:10px"><button type="button" class="sbtn" data-demo>Call</button><button type="button" class="sbtn" data-demo>WhatsApp</button></div></div>';
    if (b.type === 'booking' && b.status !== 'cancelled' && b.status !== 'done') html += '<div class="blk"><button type="button" class="sbtn red" id="cancel">Cancel this booking</button><p class="small muted" style="margin:8px 0 0">Frees the slot on your site. Refund as per your policy.</p></div>';
    html += '</div>';
    var y = sheet.querySelector('.sh-body') ? sheet.scrollTop : 0;
    sheet.innerHTML = html;
    wireSheetCommon();
    function after(msg) { render({ keep: true }); openBooking(id, true); if (msg) toast(msg); }
    sheet.querySelectorAll('[data-st]').forEach(function (bt) {
      bt.addEventListener('click', function () {
        var s = bt.getAttribute('data-st'), p = { status: s };
        if (s === 'materials' || s === 'onway' || s === 'done') { var all = {}; TH.checklist(b).forEach(function (x, i) { all[i] = true; }); p.check = all; }
        TH.patch(id, p); after(ST[s] + '. The customer sees this now.');
        var x = sheet.querySelector('[data-st="' + s + '"]'); if (x) x.focus();
      });
    });
    var tm = document.getElementById('sh-team');
    if (tm) tm.addEventListener('change', function () { TH.patch(id, { team: tm.value || null }); after(tm.value ? teamName(tm.value) + ' assigned.' : 'Team removed.'); var n = document.getElementById('sh-team'); if (n) n.focus(); });
    sheet.querySelectorAll('[data-ck]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        var ck = Object.assign({}, TH.booking(id).check || {}); ck[cb.getAttribute('data-ck')] = cb.checked; TH.patch(id, { check: ck });
        var cur = TH.booking(id), n = TH.checklist(cur).length, cnt = Object.keys(ck).filter(function (k) { return ck[k]; }).length;
        after(cnt === n && cur.status === 'confirmed' ? 'All packed. Tap Materials ready to tell the customer.' : '');
        var again = sheet.querySelector('[data-ck="' + cb.getAttribute('data-ck') + '"]'); if (again) again.focus();
      });
    });
    var ca = document.getElementById('ck-all');
    if (ca) ca.addEventListener('click', function () { var all = {}; TH.checklist(b).forEach(function (x, i) { all[i] = true; }); TH.patch(id, { check: all }); after('All packed.'); var n = document.getElementById('ck-all'); if (n) n.focus(); });
    var bal = document.getElementById('bal');
    if (bal) bal.addEventListener('click', function () { TH.patch(id, { balPaid: true, balPaidAt: new Date().toISOString() }); after('Balance ' + money(b.total - b.advance) + ' received.'); var n = document.getElementById('bal-undo'); if (n) n.focus(); });
    var bu = document.getElementById('bal-undo');
    if (bu) bu.addEventListener('click', function () { TH.patch(id, { balPaid: false, balPaidAt: null }); after('Balance marked as due.'); var n = document.getElementById('bal'); if (n) n.focus(); });
    var cn = document.getElementById('cancel'), armed = false;
    if (cn) cn.addEventListener('click', function () {
      if (!armed) { armed = true; cn.textContent = 'Tap again to cancel ' + b.id; setTimeout(function () { armed = false; if (cn.isConnected) cn.textContent = 'Cancel this booking'; }, 4000); return; }
      TH.patch(id, { status: 'cancelled', ownerNote: 'Cancelled by the studio on ' + dShort(todayIso()) + '.' }); after('Booking cancelled. The date is open again on your site.');
    });
    var qs = document.getElementById('qsend');
    if (qs) qs.addEventListener('click', function () {
      var v = Math.round(+document.getElementById('qamt').value || 0);
      if (v < 500) { document.getElementById('qamt-e').textContent = 'Enter a price of ₹500 or more.'; document.getElementById('qamt').focus(); return; }
      TH.patch(id, { status: 'quoted', quote: v }); after('Quote of ' + money(v) + ' sent to ' + b.name + ' on WhatsApp (demo).');
    });
    if (!sheet.open) { sheet.showModal(); document.getElementById('sh-x').focus(); }
    else if (refresh) sheet.scrollTop = y;
    if (!refresh) document.getElementById('sh-x').focus();
  }

  render();
})();
