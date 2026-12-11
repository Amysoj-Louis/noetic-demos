/* Ilavam demo: owner's studio app. Tabs: Today, Bookings, Calendar, Clients, More (prices, settings, reports). */
(function () {
  'use strict';
  var I = window.Ilavam, esc = I.esc, R = I.rupee;
  var view = document.getElementById('view');
  var sheet = document.getElementById('sheet'), sheetIn = document.getElementById('sheet-in');
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function fd(k, o) { return I.fmtDate(k, o || { weekday: 'short', day: 'numeric', month: 'short' }, 'en'); }
  function tl(x) { return I.timeLabel(x, 'en'); }
  function TK() { return I.key(I.today()); }
  function byDate(a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : I.toMin(startTime(a)) - I.toMin(startTime(b)); }

  var TYPE = { bridal: 'Bridal', salon: 'Salon', trial: 'Trial' };
  var STATUS = {
    bridal: [['booked', 'Date blocked'], ['trial', 'Trial done'], ['final', 'Look and artist confirmed'], ['done', 'Wedding done']],
    salon: [['booked', 'Booked'], ['done', 'Done'], ['noshow', 'No-show']],
    trial: [['booked', 'Booked'], ['done', 'Trial done']]
  };
  var SOURCE = { site: 'Your site', instagram: 'Instagram DM', phone: 'Phone call', 'walk-in': 'Walk-in' };
  var OPEN = ['booked', 'trial', 'final'];

  function statusLabel(b) {
    if (b.status === 'cancelled') return 'Cancelled';
    var s = STATUS[b.type].filter(function (x) { return x[0] === b.status; })[0];
    return s ? s[1] : b.status;
  }
  function statusCls(b) { return b.status === 'cancelled' || b.status === 'noshow' ? 'st-off' : b.status === 'done' ? 'st-done' : b.status === 'booked' ? 'st-new' : 'st-mid'; }
  function pill(b) { return '<span class="st ' + statusCls(b) + '">' + esc(statusLabel(b)) + '</span>'; }
  function what(b) {
    if (b.type === 'bridal') { var p = I.pkg(b.pkg); return p ? p.name : b.pkg; }
    if (b.type === 'salon') return b.services.map(function (id) { var s = I.service(id); return s ? s.name.en : id; }).join(' + ');
    var tp = b.pkg ? I.pkg(b.pkg) : null; return 'Trial' + (tp ? ', ' + tp.name : '');
  }
  function startTime(b) { return b.type === 'bridal' ? I.WINDOWS[b.window].start : b.slot; }
  function when(b) { return b.type === 'bridal' ? 'Call ' + tl(I.WINDOWS[b.window].start) : tl(b.slot) + (b.type === 'salon' ? ', ' + I.duration(b.services) + ' min' : ', 2 h'); }
  function staffName(id) { var s = I.staff(id); return s ? s.name : ''; }
  function artists() { return I.STAFF.filter(function (s) { return s.skills.indexOf('bridal') >= 0; }); }
  function zoneName(id) { var z = I.ZONES.filter(function (x) { return x.id === id; })[0]; return z ? z.name.en : ''; }
  function money(b) {
    if (b.status === 'cancelled') return '<span class="muted">Cancelled</span>';
    var bal = I.balance(b), paid = I.paid(b);
    if (!bal) return '<span class="paid">Paid ' + R(paid) + '</span>';
    return (paid ? '<span class="paid">' + R(paid) + ' paid</span>' : '<span class="muted">Nothing paid yet</span>') + '<span class="due">' + R(bal) + ' due</span>';
  }
  function dateBlock(k) {
    var d = I.fromKey(k);
    return '<span class="dblock' + (k === TK() ? ' is-today' : '') + '" aria-hidden="true"><b>' + d.getDate() + '</b><small>' + d.toLocaleDateString('en-IN', { month: 'short' }) + '</small></span>';
  }
  function payments(list) {
    var out = [];
    list.forEach(function (b) { (b.payments || []).forEach(function (p) { out.push({ b: b, amt: p.amt, date: p.date, method: p.method, kind: p.kind }); }); });
    return out;
  }
  function sumPaid(list, from, to) { return payments(list).filter(function (p) { return p.date >= from && p.date <= to; }).reduce(function (s, p) { return s + p.amt; }, 0); }
  function monthRange(d) { d = d || I.today(); return [I.key(new Date(d.getFullYear(), d.getMonth(), 1)), I.key(new Date(d.getFullYear(), d.getMonth() + 1, 0))]; }

  /* ---------- Toast and chart tooltip ---------- */
  var toastEl = document.getElementById('app-toast'), toastT;
  function toast(msg) {
    var host = sheet.open ? sheet : document.body; if (toastEl.parentNode !== host) host.appendChild(toastEl);
    toastEl.textContent = msg; toastEl.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('show'); }, 3200);
  }
  var tip = document.getElementById('chart-tip');
  function showTip(el) {
    tip.textContent = el.dataset.tip; tip.hidden = false;
    var r = el.getBoundingClientRect(), w = tip.offsetWidth;
    tip.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
    tip.style.top = (r.top + window.scrollY - tip.offsetHeight - 8) + 'px';
  }
  document.addEventListener('pointerover', function (e) { var el = e.target.closest('[data-tip]'); if (el) showTip(el); });
  document.addEventListener('pointerout', function (e) { if (e.target.closest('[data-tip]')) tip.hidden = true; });
  document.addEventListener('focusin', function (e) { var el = e.target.closest('[data-tip]'); if (el) showTip(el); else tip.hidden = true; });

  /* ---------- Needs action ---------- */
  function actions(list) {
    var tk = TK(), soon = I.dayKey(14), out = [];
    list.filter(function (b) { return b.isNew && b.status !== 'cancelled'; })
      .sort(function (a, b) { return (b.createdAt || '') > (a.createdAt || '') ? 1 : -1; }).forEach(function (b) { out.push({ kind: 'new', b: b }); });
    list.filter(function (b) { return b.reschedule && b.reschedule.state === 'pending' && b.status !== 'cancelled'; })
      .forEach(function (b) { out.push({ kind: 'move', b: b }); });
    list.filter(function (b) { return b.type === 'bridal' && b.status !== 'cancelled' && !b.artist && b.date >= tk && b.date <= soon; })
      .sort(byDate).forEach(function (b) { out.push({ kind: 'artist', b: b }); });
    list.filter(function (b) { return b.date < tk && OPEN.indexOf(b.status) >= 0; }).sort(byDate).forEach(function (b) { out.push({ kind: 'close', b: b }); });
    return out;
  }
  function artistSelect(b, id) {
    var busy = I.bridalOn(b.date).filter(function (x) { return x.id !== b.id && x.artist; }).map(function (x) { return x.artist; });
    return '<select data-artist="' + b.id + '"' + (id ? ' id="' + id + '"' : ' aria-label="Artist for ' + esc(b.name) + '"') + '><option value="">Not assigned</option>' +
      artists().map(function (s) {
        return '<option value="' + s.id + '"' + (b.artist === s.id ? ' selected' : '') + '>' + esc(s.name) + (busy.indexOf(s.id) >= 0 ? ' (another bride that day)' : '') + '</option>';
      }).join('') + '</select>';
  }
  function moveCheck(b) {
    var k = b.reschedule.date;
    if (b.type === 'bridal') { var s = I.dateState(k); return s === 'full' || s === 'blocked' ? '<span class="st st-off">' + (s === 'blocked' ? 'You blocked that date' : 'That date is full') + '</span>' : '<span class="st st-done">That date is open</span>'; }
    return I.studioClosed(k) ? '<span class="st st-off">Studio closed that day</span>' : '<span class="st st-done">Studio open that day</span>';
  }
  function actionItem(a) {
    var b = a.b;
    if (a.kind === 'new') return '<li class="act"><p class="act-k">New from your site</p><p><b>' + esc(b.name) + '</b> · ' + esc(what(b)) + ' · ' + esc(fd(b.date)) + '</p>' +
      '<div class="act-btns"><button type="button" class="btn btn-primary btn-sm" data-open="' + b.id + '">Open booking</button></div></li>';
    if (a.kind === 'move') return '<li class="act"><p class="act-k">Date change request</p><p><b>' + esc(b.name) + '</b> asks to move ' + esc(what(b)) + ' from ' + esc(fd(b.date)) + ' to <b>' + esc(fd(b.reschedule.date)) + '</b>' +
      (b.reschedule.note ? '. "' + esc(b.reschedule.note) + '"' : '') + '</p><p>' + moveCheck(b) + '</p>' +
      '<div class="act-btns"><button type="button" class="btn btn-primary btn-sm" data-approve="' + b.id + '">Approve</button><button type="button" class="btn btn-ghost btn-sm" data-decline="' + b.id + '">Decline</button></div></li>';
    if (a.kind === 'artist') return '<li class="act"><p class="act-k">Assign an artist</p><p><b>' + esc(b.name) + '</b> · ' + esc(what(b)) + ' · ' + esc(fd(b.date)) + '</p>' +
      '<div class="act-btns">' + artistSelect(b) + '</div></li>';
    return '<li class="act"><p class="act-k">Close a past booking</p><p><b>' + esc(b.name) + '</b> · ' + esc(fd(b.date)) + ' · ' + (I.balance(b) ? R(I.balance(b)) + ' balance not recorded' : 'mark it done') + '</p>' +
      '<div class="act-btns"><button type="button" class="btn btn-outline btn-sm" data-open="' + b.id + '">Open booking</button></div></li>';
  }

  /* ---------- Today ---------- */
  function agendaItem(a, withActions) {
    var b = a.b, isTrialOfBridal = a.kind === 'trial' && b.type === 'bridal';
    var title = a.kind === 'trial' ? 'Trial' + (b.type === 'bridal' ? ' for ' + what(b) : b.pkg ? ' for ' + I.pkg(b.pkg).name : '') : what(b);
    var staff = a.kind === 'bridal' ? artistSelect(b) : a.kind === 'salon' ? '<span class="ag-staff">' + esc(staffName(b.stylist) || 'Any stylist') + '</span>' : '<span class="ag-staff">At the studio</span>';
    var doneBtn = '';
    if (withActions) {
      if (a.kind === 'salon' && b.status === 'booked') doneBtn = '<button type="button" class="btn btn-outline btn-sm" data-done="' + b.id + '">Done, paid</button>';
      if (a.kind === 'trial' && !isTrialOfBridal && b.status === 'booked') doneBtn = '<button type="button" class="btn btn-outline btn-sm" data-done="' + b.id + '">Trial done</button>';
      if (isTrialOfBridal && b.status === 'booked') doneBtn = '<button type="button" class="btn btn-outline btn-sm" data-trialdone="' + b.id + '">Trial done</button>';
    }
    return '<li class="ag ag-' + a.kind + (b.status === 'done' || (isTrialOfBridal && b.status !== 'booked') ? ' is-done' : '') + '"><span class="ag-time">' + esc(tl(a.time)) + '</span>' +
      '<div class="ag-main"><p class="ag-k">' + (a.kind === 'bridal' ? 'Bridal' : a.kind === 'trial' ? 'Trial' : 'Salon') + (b.source === 'site' ? ' · from your site' : '') + '</p>' +
      '<button type="button" class="ag-name" data-open="' + b.id + '">' + esc(b.name) + '</button><p class="ag-what">' + esc(title) + (b.type === 'bridal' && a.kind === 'bridal' ? ' · ' + esc(b.venue || zoneName(b.zone)) : '') + '</p>' +
      '<div class="ag-foot">' + staff + doneBtn + '</div></div></li>';
  }
  function viewToday() {
    var list = I.all(), tk = TK(), st = I.settings(), now = new Date();
    var ws = I.key(I.weekStart()), we = I.key(I.addDays(6, I.weekStart())), mr = monthRange();
    var dueSoon = list.filter(function (b) { return b.status !== 'cancelled' && b.date >= tk && b.date <= I.dayKey(7); }).reduce(function (s, b) { return s + I.balance(b); }, 0);
    var acts = actions(list), ag = I.agenda(tk, list), closed = I.studioClosed(tk, st);
    var next = list.filter(function (b) { return b.type === 'bridal' && b.status !== 'cancelled' && b.date > tk && b.date <= I.dayKey(14); }).sort(byDate);
    var greet = now.getHours() < 12 ? 'Good morning' : now.getHours() < 17 ? 'Good afternoon' : 'Good evening';
    var html = '<header class="o-head"><p class="o-sub">' + esc(fd(tk, { weekday: 'long', day: 'numeric', month: 'long' })) + '</p><h1>' + greet + '</h1>' +
      '<p class="o-sub">' + (I.isBlocked(tk) ? 'You blocked today. Customers cannot book it.' : closed ? 'Studio closed today. Bridal calls only.' : 'Studio open ' + tl(st.open) + ' to ' + tl(st.close) + '.') + '</p></header>' +
      '<section class="tiles" aria-label="Money">' +
        '<div class="tile tile-main"><p class="tile-l">Received this week</p><p class="tile-v">' + R(sumPaid(list, ws, we)) + '</p></div>' +
        '<div class="tile"><p class="tile-l">This month</p><p class="tile-v">' + R(sumPaid(list, mr[0], mr[1])) + '</p></div>' +
        '<div class="tile"><p class="tile-l">Balance due, next 7 days</p><p class="tile-v">' + R(dueSoon) + '</p></div>' +
      '</section>' +
      '<section class="o-sec" aria-labelledby="h-act"><h2 id="h-act">Needs you <span class="count">' + acts.length + '</span></h2>' +
        (acts.length ? '<ul class="acts">' + acts.map(actionItem).join('') + '</ul>' : '<p class="empty">All clear. Nothing waiting on you.</p>') + '</section>' +
      '<section class="o-sec" aria-labelledby="h-today"><h2 id="h-today">Today\'s schedule <span class="count">' + ag.length + '</span></h2>' +
        (ag.length ? '<ul class="agenda">' + ag.map(function (a) { return agendaItem(a, true); }).join('') + '</ul>' : '<p class="empty">Nothing booked today.</p>') + '</section>' +
      '<section class="o-sec" aria-labelledby="h-next"><h2 id="h-next">Brides in the next 14 days <span class="count">' + next.length + '</span></h2>' +
        (next.length ? '<ul class="rows">' + next.map(function (b) {
          return '<li class="row">' + dateBlock(b.date) + '<div class="row-main"><button type="button" class="row-name" data-open="' + b.id + '">' + esc(b.name) + '</button>' +
            '<p class="row-what">' + esc(what(b)) + ' · ' + esc(when(b)) + '</p><div class="row-foot">' + artistSelect(b) + (b.trialDate && b.trialDate >= tk ? '<span class="st st-mid">Trial ' + esc(fd(b.trialDate)) + '</span>' : '') + '</div></div></li>';
        }).join('') + '</ul>' : '<p class="empty">No bridal bookings in the next two weeks.</p>') + '</section>' +
      '<p class="demo-note"><strong>Demo:</strong> sample bookings plus anything you book on the customer site in this browser.</p>';
    return { title: 'Today', html: html };
  }

  /* ---------- Bookings ---------- */
  var bq = '', bType = 'all', bStatus = 'upcoming', bSort = 'new';
  function filterBookings() {
    var tk = TK(), q = bq.trim().toLowerCase(), qd = I.digits(bq);
    var list = I.all().filter(function (b) {
      if (bType !== 'all' && b.type !== bType) return false;
      if (q && !(b.name.toLowerCase().indexOf(q) >= 0 || b.id.toLowerCase().indexOf(q) >= 0 || (qd.length >= 3 && I.digits(b.phone).indexOf(qd) >= 0))) return false;
      if (bStatus === 'upcoming') return b.date >= tk && b.status !== 'cancelled' && b.status !== 'done';
      if (bStatus === 'action') return b.isNew || (b.reschedule && b.reschedule.state === 'pending') || (b.date < tk && OPEN.indexOf(b.status) >= 0) || (b.status !== 'cancelled' && I.balance(b) > 0 && b.date < tk);
      if (bStatus === 'past') return b.date < tk && b.status !== 'cancelled';
      if (bStatus === 'cancelled') return b.status === 'cancelled' || b.status === 'noshow';
      return true;
    });
    list.sort(bSort === 'new' ? function (a, b) { return (b.createdAt || b.created) > (a.createdAt || a.created) ? 1 : (b.createdAt || b.created) < (a.createdAt || a.created) ? -1 : byDate(a, b); } :
      bStatus === 'past' ? function (a, b) { return byDate(b, a); } : byDate);
    return list;
  }
  function bookingRow(b) {
    var tags = (b.source === 'site' ? '<span class="tag-site">' + (b.isNew ? 'New from your site' : 'From your site') + '</span>' : '<span class="tag-src">' + esc(SOURCE[b.source] || b.source) + '</span>') +
      (b.reschedule && b.reschedule.state === 'pending' ? '<span class="st st-wait">Date change asked</span>' : '');
    return '<li class="row' + (b.isNew ? ' is-new' : '') + '">' + dateBlock(b.date) + '<div class="row-main">' +
      '<button type="button" class="row-name" data-open="' + b.id + '">' + esc(b.name) + '<span class="vh">, ' + esc(TYPE[b.type]) + ', ' + esc(fd(b.date)) + '</span></button>' +
      '<p class="row-what"><span class="type type-' + b.type + '">' + TYPE[b.type] + '</span> ' + esc(what(b)) + '</p>' +
      '<p class="row-meta">' + esc(b.id) + ' · ' + esc(when(b)) + '</p><div class="row-tags">' + tags + '</div></div>' +
      '<div class="row-side">' + pill(b) + '<p class="row-money">' + money(b) + '</p></div></li>';
  }
  function viewBookings() {
    var chips = [['all', 'All'], ['bridal', 'Bridal'], ['salon', 'Salon'], ['trial', 'Trials']];
    var html = '<header class="o-head"><h1>Bookings</h1><p class="o-sub">Everything from your site, Instagram, calls and walk-ins in one list.</p></header>' +
      '<div class="filters"><div class="field field-search"><label for="bq" class="vh">Search bookings</label><input id="bq" type="search" placeholder="Search name, phone or ID" value="' + esc(bq) + '" autocomplete="off"></div>' +
      '<div class="chips" role="group" aria-label="Booking type">' + chips.map(function (c) { return '<button type="button" class="chip" data-btype="' + c[0] + '" aria-pressed="' + (bType === c[0]) + '">' + c[1] + '</button>'; }).join('') + '</div>' +
      '<div class="filter-row"><label>Show <select id="bstatus">' + [['upcoming', 'Upcoming'], ['action', 'Needs action'], ['past', 'Past'], ['cancelled', 'Cancelled and no-show'], ['all', 'All']].map(function (o) {
        return '<option value="' + o[0] + '"' + (bStatus === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>' +
      '<label>Sort <select id="bsort"><option value="new"' + (bSort === 'new' ? ' selected' : '') + '>Newest first</option><option value="date"' + (bSort === 'date' ? ' selected' : '') + '>By date</option></select></label></div></div>' +
      '<p class="count" id="bcount" role="status"></p><ul class="rows" id="blist"></ul>';
    return { title: 'Bookings', html: html, mount: drawBookings };
  }
  function drawBookings() {
    var list = filterBookings(), el = $('#blist');
    if (!el) return;
    $('#bcount').textContent = list.length + (list.length === 1 ? ' booking' : ' bookings');
    el.innerHTML = list.length ? list.map(bookingRow).join('') : '<li class="empty">No bookings match.</li>';
  }

  /* ---------- Calendar ---------- */
  var calMonth = I.today(), calDay = TK();
  function viewCalendar() {
    var html = '<header class="o-head"><h1>Calendar</h1><p class="o-sub">Tap a day to see its bookings or block it.</p></header>' +
      '<div class="legend-keys o-legend" aria-hidden="true"><span class="lk"><i class="m-b"></i>Bride</span><span class="lk"><i class="m-t"></i>Trial</span><span class="lk"><em>3</em>Salon slots</span><span class="key key-blocked">Blocked</span><span class="key key-closed">Closed day</span></div>' +
      '<div class="cal cal-owner" id="o-cal"></div><section class="o-sec" id="day-panel" aria-live="polite"></section>';
    return { title: 'Calendar', html: html, mount: function () { drawCal(); drawDay(); } };
  }
  function drawCal() {
    var list = I.all(), st = I.settings(), tk = TK();
    I.calendar($('#o-cal'), {
      month: calMonth, selected: calDay, lang: 'en', label: 'Bookings calendar',
      status: function (k) {
        var ag = I.agenda(k, list);
        var nb = ag.filter(function (a) { return a.kind === 'bridal'; }).length, nt = ag.filter(function (a) { return a.kind === 'trial'; }).length, ns = ag.filter(function (a) { return a.kind === 'salon'; }).length;
        var blocked = I.isBlocked(k), closed = I.fromKey(k).getDay() === +st.closedDay;
        var marks = '<span class="cal-marks" aria-hidden="true">' + new Array(Math.min(nb, 3) + 1).join('<i class="m-b"></i>') + (nt ? '<i class="m-t"></i>' : '') + (ns ? '<em>' + ns + '</em>' : '') + '</span>';
        var parts = []; if (nb) parts.push(nb + ' bridal'); if (nt) parts.push(nt + ' trial'); if (ns) parts.push(ns + ' salon');
        if (blocked) parts.push('blocked'); else if (closed) parts.push('studio closed');
        var cls = []; if (blocked) cls.push('blocked'); else if (closed) cls.push('closed'); if (k < tk) cls.push('pastday'); if (nb + nt + ns) cls.push('busy');
        return { state: cls.join(' is-'), label: parts.join(', ') || 'nothing booked', extra: marks };
      },
      onPick: function (k) { calDay = k; drawCal(); drawDay(); var s = $('#o-cal .is-selected'); if (s) s.focus(); },
      onMonth: function (m) { calMonth = m; drawCal(); }
    });
  }
  function drawDay() {
    var k = calDay, ag = I.agenda(k), st = I.settings(), blocked = I.isBlocked(k), closed = I.fromKey(k).getDay() === +st.closedDay, past = k < TK();
    $('#day-panel').innerHTML = '<h2>' + esc(fd(k, { weekday: 'long', day: 'numeric', month: 'long' })) + '</h2>' +
      '<p class="o-sub">' + (blocked ? 'Blocked by you. Customers see it as full.' : closed ? 'Studio closed (weekly off). Bridal calls can still be booked.' : 'Studio open ' + tl(st.open) + ' to ' + tl(st.close) + '.') + '</p>' +
      (ag.length ? '<ul class="agenda">' + ag.map(function (a) { return agendaItem(a, false); }).join('') + '</ul>' : '<p class="empty">Nothing booked.</p>') +
      (past ? '' : '<button type="button" class="btn ' + (blocked ? 'btn-primary' : 'btn-outline') + ' btn-block" data-block="' + k + '">' + (blocked ? 'Open this date again' : 'Block this date') + '</button>' +
        '<p class="help">' + (blocked ? 'Customers can book it again straight away.' : 'Leave, a family function or a big order: customers cannot pick a blocked date. Existing bookings stay.') + '</p>');
  }

  /* ---------- Clients ---------- */
  var cq = '', cFilter = 'all';
  function clients() {
    var map = {}, tk = TK();
    I.all().forEach(function (b) { var k = I.digits(b.phone); (map[k] = map[k] || { key: k, phone: b.phone, bookings: [] }).bookings.push(b); });
    return Object.keys(map).map(function (k) {
      var c = map[k], live = c.bookings.filter(function (b) { return b.status !== 'cancelled'; });
      c.bookings.sort(function (a, b) { return byDate(b, a); });
      c.name = c.bookings[0].name;
      c.visits = live.length;
      c.spent = c.bookings.reduce(function (s, b) { return s + I.paid(b); }, 0);
      var past = live.filter(function (b) { return b.date <= tk; }), fut = live.filter(function (b) { return b.date > tk; }).sort(byDate);
      c.last = past.length ? past[0].date : ''; c.next = fut.length ? fut[0] : null;
      c.bride = c.bookings.some(function (b) { return b.type === 'bridal'; });
      c.recent = c.bookings.reduce(function (m, b) { return b.created > m ? b.created : m; }, '');
      return c;
    }).sort(function (a, b) { return a.recent < b.recent ? 1 : -1; });
  }
  function viewClients() {
    var html = '<header class="o-head"><h1>Clients</h1><p class="o-sub">Everyone who booked, grouped by phone number.</p></header>' +
      '<div class="filters"><div class="field field-search"><label for="cq" class="vh">Search clients</label><input id="cq" type="search" placeholder="Search name or phone" value="' + esc(cq) + '" autocomplete="off"></div>' +
      '<div class="chips" role="group" aria-label="Client filter">' + [['all', 'All'], ['repeat', 'Repeat clients'], ['bride', 'Brides']].map(function (c) {
        return '<button type="button" class="chip" data-cfilter="' + c[0] + '" aria-pressed="' + (cFilter === c[0]) + '">' + c[1] + '</button>'; }).join('') + '</div></div>' +
      '<p class="count" id="ccount" role="status"></p><ul class="rows" id="clist"></ul>';
    return { title: 'Clients', html: html, mount: drawClients };
  }
  function drawClients() {
    var q = cq.trim().toLowerCase(), qd = I.digits(cq);
    var list = clients().filter(function (c) {
      if (cFilter === 'repeat' && c.visits < 2) return false;
      if (cFilter === 'bride' && !c.bride) return false;
      return !q || c.name.toLowerCase().indexOf(q) >= 0 || (qd.length >= 3 && c.key.indexOf(qd) >= 0);
    });
    var el = $('#clist'); if (!el) return;
    $('#ccount').textContent = list.length + (list.length === 1 ? ' client' : ' clients');
    el.innerHTML = list.length ? list.map(function (c) {
      return '<li class="row"><span class="avatar" aria-hidden="true">' + esc(c.name.charAt(0)) + '</span><div class="row-main">' +
        '<button type="button" class="row-name" data-client="' + c.key + '">' + esc(c.name) + '</button>' +
        '<p class="row-meta">' + esc(c.phone) + ' · ' + c.visits + (c.visits === 1 ? ' booking' : ' bookings') + (c.last ? ' · last ' + esc(fd(c.last)) : '') + '</p>' +
        '<div class="row-tags">' + (c.visits >= 2 ? '<span class="st st-done">Repeat</span>' : '') + (c.bride ? '<span class="st st-mid">Bride</span>' : '') +
        (c.next ? '<span class="tag-src">Next: ' + esc(fd(c.next.date)) + '</span>' : '') + '</div></div>' +
        '<div class="row-side"><p class="row-money"><span class="paid">' + R(c.spent) + '</span><span class="muted">paid in total</span></p></div></li>';
    }).join('') : '<li class="empty">No clients match.</li>';
  }

  /* ---------- More, prices, settings ---------- */
  function viewMore() {
    var tiles = [['#/prices', 'Services and prices', 'Change a price, hide a service, mark a package fully booked, block dates.'],
      ['#/settings', 'Settings', 'Advance %, brides per day, trial fee, studio hours, travel charges.'],
      ['#/reports', 'Reports', 'Money and bookings by week, top packages, where bookings come from.']];
    return { title: 'More', html: '<header class="o-head"><h1>More</h1></header><ul class="more">' + tiles.map(function (x) {
      return '<li><a href="' + x[0] + '"><b>' + x[1] + '</b><span>' + x[2] + '</span></a></li>';
    }).join('') + '</ul>' +
      '<section class="o-sec"><h2>Demo data</h2><p class="o-sub">Clears bookings you made, price and settings changes, and blocked dates in this browser. Sample bookings come back.</p>' +
      '<button type="button" class="btn btn-ghost" id="reset">Clear demo data</button></section>' };
  }
  function back() { return '<a class="crumb" href="#/more"><span aria-hidden="true">&larr;</span> More</a>'; }
  function priceRows(list, kind) {
    return '<ul class="price-list">' + list.map(function (it) {
      var name = typeof it.name === 'string' ? it.name : it.name.en, id = 'p-' + it.id;
      var sub = kind === 'pkg' ? '' : kind === 'addon' ? (it.qty ? 'per person' : '') : it.mins + ' min · ' + I.cat(it.cat).name.en;
      return '<li class="price-row"><div class="price-name"><b id="' + id + '-n">' + esc(name) + '</b><small>' + esc(sub) + (it.price !== it.basePrice ? (sub ? ' · ' : '') + 'was ' + R(it.basePrice) : '') + '</small></div>' +
        '<label class="price-in"><span class="vh">Price for ' + esc(name) + '</span><span aria-hidden="true">₹</span><input type="number" inputmode="numeric" min="0" step="100" value="' + it.price + '" data-price="' + it.id + '"></label>' +
        '<label class="price-st"><span class="vh">Show ' + esc(name) + ' on site</span><select data-state="' + it.id + '">' +
        [['on', 'On site'], ['full', 'Fully booked'], ['hidden', 'Hidden']].map(function (o) { return '<option value="' + o[0] + '"' + (it.state === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') +
        '</select></label></li>';
    }).join('') + '</ul>';
  }
  function viewPrices() {
    var bl = I.blocked().filter(function (k) { return k >= TK(); });
    var html = back() + '<header class="o-head"><h1>Services and prices</h1><p class="o-sub">Changes show on your customer site straight away.</p></header>' +
      '<section class="o-sec"><h2>Bridal packages</h2>' + priceRows(I.packages(true), 'pkg') + '</section>' +
      '<section class="o-sec"><h2>Bridal add-ons</h2>' + priceRows(I.addons(true), 'addon') + '</section>' +
      '<section class="o-sec"><h2>Salon menu</h2>' + priceRows(I.services(true), 'svc') + '</section>' +
      '<section class="o-sec" aria-labelledby="h-bl"><h2 id="h-bl">Blocked dates</h2><p class="o-sub">No bridal, trial or salon bookings on these days.</p>' +
        (bl.length ? '<ul class="rows">' + bl.map(function (k) {
          return '<li class="row">' + dateBlock(k) + '<div class="row-main"><p class="row-name-s">' + esc(fd(k, { weekday: 'long', day: 'numeric', month: 'long' })) + '</p></div><div class="row-side"><button type="button" class="btn btn-ghost btn-sm" data-block="' + k + '">Open again</button></div></li>';
        }).join('') + '</ul>' : '<p class="empty">No dates blocked.</p>') +
        '<form class="block-form" id="block-form" novalidate><div class="field"><label for="bdate">Block a date</label><input id="bdate" type="date" min="' + I.dayKey(0) + '" max="' + I.dayKey(365) + '" required><p class="field-error" id="err-bdate" hidden>Pick a date from today on.</p></div>' +
        '<button type="submit" class="btn btn-primary">Block date</button></form></section>';
    return { title: 'Services and prices', html: html };
  }
  function viewSettings() {
    var s = I.settings(), hrs = [];
    for (var h = 6; h <= 23; h++) { hrs.push(I.pad(h) + ':00'); if (h < 23) hrs.push(I.pad(h) + ':30'); }
    var sel = function (id, label, opts, val, help) {
      return '<div class="field"><label for="' + id + '">' + label + '</label><select id="' + id + '" name="' + id + '">' + opts.map(function (o) {
        return '<option value="' + o[0] + '"' + (String(o[0]) === String(val) ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>' + (help ? '<p class="help">' + help + '</p>' : '') + '</div>';
    };
    var num = function (id, label, val, help) {
      return '<div class="field"><label for="' + id + '">' + label + '</label><div class="price-in price-wide"><span aria-hidden="true">₹</span><input id="' + id + '" name="' + id + '" type="number" inputmode="numeric" min="0" step="100" value="' + val + '"></div>' + (help ? '<p class="help">' + help + '</p>' : '') + '</div>';
    };
    var days = [0, 1, 2, 3, 4, 5, 6].map(function (i) { return [i, new Date(2023, 0, 1 + i).toLocaleDateString('en-IN', { weekday: 'long' })]; });
    var html = back() + '<header class="o-head"><h1>Settings</h1><p class="o-sub">Your customer site uses these the moment you save.</p></header>' +
      '<form id="settings-form" class="settings" novalidate>' +
      '<section class="o-sec"><h2>Bookings and payment</h2>' +
        sel('advancePct', 'Advance to block a bridal date', [20, 25, 30, 40, 50].map(function (p) { return [p, p + '% of the total']; }), s.advancePct, 'Shown on every package and taken online at booking.') +
        sel('perDay', 'Brides per day', [[1, '1 bride a day'], [2, '2 brides a day'], [3, '3 brides a day']], s.perDay, 'When a date has this many, customers see it as full.') +
        num('trialFee', 'Trial fee', s.trialFee, 'Adjusted in the final bill when they book.') +
        num('token', 'Salon booking token', s.token, 'Holds a salon slot; adjusted in the bill.') + '</section>' +
      '<section class="o-sec"><h2>Studio hours</h2><div class="two">' +
        sel('open', 'Opens', hrs.map(function (x) { return [x, tl(x)]; }), s.open) + sel('close', 'Closes', hrs.map(function (x) { return [x, tl(x)]; }), s.close) + '</div>' +
        sel('closedDay', 'Weekly off', days, s.closedDay, 'Salon and trial slots are off that day. Bridal calls can still be booked.') + '</section>' +
      '<section class="o-sec"><h2>Travel charge by area</h2><p class="o-sub">Added to a bridal booking for the area the bride picks.</p>' +
        I.ZONES.map(function (z) { return num('travel-' + z.id, z.name.en, s.travel[z.id] || 0); }).join('') + '</section>' +
      '<section class="o-sec"><h2>Alerts</h2><label class="opt"><input type="checkbox" name="alerts"' + (s.alerts ? ' checked' : '') + '><span><b>Alert me for every new booking</b><small>On your phone, the moment a customer pays.</small></span></label></section>' +
      '<div class="save-bar"><button type="submit" class="btn btn-primary btn-block">Save settings</button></div></form>';
    return { title: 'Settings', html: html };
  }

  /* ---------- Reports ---------- */
  function niceMax(v) { if (v <= 0) return 1; var p = Math.pow(10, Math.floor(Math.log10(v))), n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p; }
  function columns(data, fmt, title, sub) {
    var max = niceMax(Math.max.apply(null, data.map(function (d) { return d.v; }))), top = Math.max.apply(null, data.map(function (d) { return d.v; }));
    var labelled = {}; labelled[data.length - 1] = true; data.forEach(function (d, i) { if (d.v === top && top > 0 && !labelled.done) { labelled[i] = true; labelled.done = true; } });
    return '<figure class="chart"><figcaption><b>' + title + '</b><span>' + sub + '</span></figcaption>' +
      '<div class="cols" aria-hidden="true"><span class="col-max">' + fmt(max) + '</span>' + data.map(function (d, i) {
        var pct = d.v ? Math.max(2, d.v / max * 100) : 0;
        return '<div class="col"><span class="col-v" aria-hidden="true">' + (labelled[i] ? fmt(d.v) : '') + '</span>' +
          '<span class="col-hit" data-tip="' + esc(d.long + ': ' + fmt(d.v)) + '"><span class="col-bar" style="height:' + pct + '%"></span></span>' +
          '<span class="col-x" aria-hidden="true">' + esc(d.label) + '</span></div>';
      }).join('') + '</div>' +
      '<details class="chart-table"><summary>Show as table<span class="vh"> (' + esc(title) + ')</span></summary><table><thead><tr><th scope="col">Week</th><th scope="col">' + esc(sub) + '</th></tr></thead><tbody>' +
      data.map(function (d) { return '<tr><td>' + esc(d.long) + '</td><td>' + fmt(d.v) + '</td></tr>'; }).join('') + '</tbody></table></details></figure>';
  }
  function hbars(rows, fmt) {
    var max = Math.max.apply(null, rows.map(function (r) { return r.v; }).concat([1]));
    return '<ul class="hbars">' + rows.map(function (r) {
      return '<li><span class="hb-l">' + esc(r.label) + '</span><span class="hb-track" data-tip="' + esc(r.label + ': ' + fmt(r.v) + (r.extra ? ', ' + r.extra : '')) + '"><span class="hb-bar" style="width:' + (r.v ? Math.max(2, r.v / max * 100) : 0) + '%"></span></span><span class="hb-v">' + fmt(r.v) + '</span></li>';
    }).join('') + '</ul>';
  }
  function viewReports() {
    var list = I.all(), live = list.filter(function (b) { return b.status !== 'cancelled'; }), ws0 = I.weekStart(), weeks = [];
    for (var i = 7; i >= 0; i--) {
      var s = I.addDays(-7 * i, ws0), e = I.addDays(6, s), sk = I.key(s), ek = I.key(e);
      weeks.push({ label: s.getDate() + ' ' + s.toLocaleDateString('en-IN', { month: 'short' }), long: 'Week of ' + fd(sk, { day: 'numeric', month: 'long' }) + (i === 0 ? ' (this week)' : ''), sk: sk, ek: ek });
    }
    var money = weeks.map(function (w) { return { label: w.label, long: w.long, v: sumPaid(list, w.sk, w.ek) }; });
    var made = weeks.map(function (w) { return { label: w.label, long: w.long, v: live.filter(function (b) { return b.created >= w.sk && b.created <= w.ek; }).length }; });
    var from = weeks[0].sk, recent = live.filter(function (b) { return b.created >= from; });
    var mr = monthRange(), monthMoney = sumPaid(list, mr[0], mr[1]);
    var bridal = recent.filter(function (b) { return b.type === 'bridal'; });
    var avg = bridal.length ? Math.round(bridal.reduce(function (s, b) { return s + b.total; }, 0) / bridal.length) : 0;
    var site = recent.filter(function (b) { return b.source === 'site'; }).length;
    var pk = I.packages(true).map(function (p) {
      var bs = bridal.filter(function (b) { return b.pkg === p.id; });
      return { label: p.name, v: bs.reduce(function (s, b) { return s + b.total; }, 0), extra: bs.length + ' bookings' };
    }).sort(function (a, b) { return b.v - a.v; });
    var sv = I.services(true).map(function (s) {
      var n = recent.filter(function (b) { return b.type === 'salon' && b.services.indexOf(s.id) >= 0; }).length;
      return { label: s.name.en, v: n };
    }).filter(function (x) { return x.v; }).sort(function (a, b) { return b.v - a.v; }).slice(0, 5);
    var src = Object.keys(SOURCE).map(function (k) { return { label: SOURCE[k], v: recent.filter(function (b) { return b.source === k; }).length }; }).sort(function (a, b) { return b.v - a.v; });
    var paidBridal = sumPaid(list.filter(function (b) { return b.type !== 'salon'; }), from, I.key(I.addDays(6, ws0)));
    var paidSalon = sumPaid(list.filter(function (b) { return b.type === 'salon'; }), from, I.key(I.addDays(6, ws0)));
    var html = back() + '<header class="o-head"><h1>Reports</h1><p class="o-sub">Last 8 weeks. Money is what was actually received.</p></header>' +
      '<section class="tiles" aria-label="This month">' +
        '<div class="tile tile-main"><p class="tile-l">Received this month</p><p class="tile-v">' + R(monthMoney) + '</p></div>' +
        '<div class="tile"><p class="tile-l">Bookings, 8 weeks</p><p class="tile-v">' + recent.length + '</p></div>' +
        '<div class="tile"><p class="tile-l">Average bridal booking</p><p class="tile-v">' + R(avg) + '</p></div>' +
        '<div class="tile"><p class="tile-l">Booked on your site</p><p class="tile-v">' + (recent.length ? Math.round(site / recent.length * 100) : 0) + '%</p></div>' +
      '</section>' +
      '<section class="o-sec">' + columns(money, R, 'Money received per week', 'Received') + '</section>' +
      '<section class="o-sec">' + columns(made, function (v) { return String(v); }, 'Bookings made per week', 'Bookings') + '</section>' +
      '<section class="o-sec"><h2>Bridal and trials vs salon</h2><p class="o-sub">Money received in the last 8 weeks.</p>' +
        hbars([{ label: 'Bridal and trials', v: paidBridal }, { label: 'Salon', v: paidSalon }], R) + '</section>' +
      '<section class="o-sec"><h2>Top bridal packages</h2><p class="o-sub">Booking value, last 8 weeks.</p>' + hbars(pk, R) + '</section>' +
      '<section class="o-sec"><h2>Top salon services</h2><p class="o-sub">Times booked, last 8 weeks.</p>' + (sv.length ? hbars(sv, String) : '<p class="empty">No salon bookings yet.</p>') + '</section>' +
      '<section class="o-sec"><h2>Where bookings come from</h2><p class="o-sub">Bookings made, last 8 weeks.</p>' + hbars(src, String) + '</section>';
    return { title: 'Reports', html: html };
  }

  /* ---------- Booking sheet ---------- */
  var sheetCtx = null, opener = null, cancelArmed = false;
  function openSheet(ctx) {
    if (!sheet.open) opener = document.activeElement;
    sheetCtx = ctx; cancelArmed = false; drawSheet();
    if (!sheet.open) sheet.showModal();
    var h = $('#sheet-title'); if (h) h.focus();
  }
  function drawSheet() {
    if (!sheetCtx) return;
    sheetIn.innerHTML = sheetCtx.kind === 'booking' ? bookingSheet(I.get(sheetCtx.id)) : clientSheet(sheetCtx.key);
  }
  function detailRows(b) {
    var rows = [];
    if (b.type === 'bridal') {
      rows.push(['Package', esc(what(b))]);
      (b.addons || []).forEach(function (a) { var x = I.addon(a[0]); if (x) rows.push(['Add-on', esc(x.name.en) + (x.qty ? ' × ' + a[1] : '')]); });
      rows.push(['Date', esc(fd(b.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))]);
      rows.push(['Getting ready', esc(I.WINDOWS[b.window].en)]);
      rows.push(['Trial', b.trialDate ? esc(fd(b.trialDate)) + ', ' + esc(tl(b.trialSlot)) : 'No trial']);
      rows.push(['Area', esc(zoneName(b.zone))]);
      if (b.venue) rows.push(['Venue', esc(b.venue)]);
    } else if (b.type === 'salon') {
      rows.push(['Services', b.services.map(function (id) { var s = I.service(id); return s ? esc(s.name.en) + ' (' + s.mins + ' min)' : id; }).join('<br>')]);
      rows.push(['Date', esc(fd(b.date, { weekday: 'long', day: 'numeric', month: 'long' }))]);
      rows.push(['Time', esc(tl(b.slot))]);
    } else {
      rows.push(['Package in mind', b.pkg && I.pkg(b.pkg) ? esc(I.pkg(b.pkg).name) : 'Not sure yet']);
      rows.push(['Date', esc(fd(b.date, { weekday: 'long', day: 'numeric', month: 'long' }))]);
      rows.push(['Time', esc(tl(b.slot)) + ', about 2 hours']);
    }
    if (b.notes) rows.push(['Notes', esc(b.notes)]);
    rows.push(['Booked', esc(fd(b.created)) + ' via ' + esc(SOURCE[b.source] || b.source)]);
    return rows;
  }
  function dl(rows) { return '<dl class="sum-list">' + rows.map(function (r) { return '<div' + (r[2] ? ' class="' + r[2] + '"' : '') + '><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('') + '</dl>'; }
  function bookingSheet(b) {
    if (!b) return '<p>Booking not found.</p>';
    var bal = I.balance(b), rs = b.reschedule;
    var staff = b.type === 'bridal' ? '<div class="field"><label for="sh-artist">Artist</label>' + artistSelect(b, 'sh-artist') + '</div>' :
      b.type === 'salon' ? '<div class="field"><label for="sh-stylist">Stylist</label><select id="sh-stylist" data-stylist="' + b.id + '">' +
        I.STAFF.filter(function (s) { return I.stylistsFor(b.services).indexOf(s) >= 0 || s.id === b.stylist || s.skills.some(function (k) { return b.services.some(function (id) { var x = I.service(id); return x && x.cat === k; }); }); }).map(function (s) {
          return '<option value="' + s.id + '"' + (b.stylist === s.id ? ' selected' : '') + '>' + esc(s.name) + ', ' + esc(s.role.en) + '</option>'; }).join('') + '</select></div>' : '';
    return '<header class="sh-head"><div><p class="sh-k">' + TYPE[b.type] + ' · ' + esc(b.id) + '</p><h2 id="sheet-title" tabindex="-1">' + esc(b.name) + '</h2></div>' +
      '<button type="button" class="icon-btn" data-close aria-label="Close">&times;</button></header>' +
      '<div class="sh-tags">' + pill(b) + (b.source === 'site' ? '<span class="tag-site">From your site</span>' : '<span class="tag-src">' + esc(SOURCE[b.source]) + '</span>') + '</div>' +
      '<div class="sh-contact"><span>' + esc(b.phone) + '</span><button type="button" class="btn btn-ghost btn-sm" data-note="call">Call</button><button type="button" class="btn btn-ghost btn-sm" data-note="wa">WhatsApp</button></div>' +
      (rs && rs.state === 'pending' ? '<section class="sh-sec sh-alert"><h3>Asks to change the date</h3><p>From ' + esc(fd(b.date)) + ' to <b>' + esc(fd(rs.date)) + '</b>' + (rs.note ? '. "' + esc(rs.note) + '"' : '') + '</p><p>' + moveCheck(b) + '</p>' +
        '<div class="act-btns"><button type="button" class="btn btn-primary btn-sm" data-approve="' + b.id + '">Approve</button><button type="button" class="btn btn-ghost btn-sm" data-decline="' + b.id + '">Decline</button></div></section>' :
        rs ? '<p class="sh-note">Date change to ' + esc(fd(rs.date)) + ' was ' + (rs.state === 'approved' ? 'approved' : 'declined') + '.</p>' : '') +
      (b.status === 'cancelled' ? '' : '<section class="sh-sec"><h3 id="st-h">Status</h3><div class="seg-list" role="group" aria-labelledby="st-h">' + STATUS[b.type].map(function (s) {
        return '<button type="button" data-status="' + s[0] + '" aria-pressed="' + (b.status === s[0]) + '">' + esc(s[1]) + '</button>';
      }).join('') + '</div><p class="help">The customer sees this on their booking page.</p></section>') +
      (staff && b.status !== 'cancelled' ? '<section class="sh-sec">' + staff + '</section>' : '') +
      '<section class="sh-sec"><h3>Details</h3>' + dl(detailRows(b)) + '</section>' +
      '<section class="sh-sec"><h3>Payments</h3>' + ((b.payments || []).length ? dl(b.payments.map(function (p) { return [esc(fd(p.date)) + ' · ' + esc(p.kind) + ' · ' + esc(p.method), R(p.amt)]; })) : '<p class="empty">No payments yet.</p>') +
        dl([['Total', R(b.total), 'is-total'], ['Paid', R(I.paid(b))], ['Balance', bal ? R(bal) : (b.status === 'cancelled' ? 'Cancelled' : 'Fully paid'), bal ? 'is-strong' : '']]) +
        (bal && b.status !== 'cancelled' ? '<div class="pay-rec"><div class="field"><label for="rec-method">Received by</label><select id="rec-method"><option>Cash</option><option>UPI</option><option>Card</option></select></div>' +
          '<button type="button" class="btn btn-primary" data-record="' + b.id + '">Record ' + R(bal) + ' received</button></div>' : '') + '</section>' +
      (b.status !== 'cancelled' && b.status !== 'done' ? '<section class="sh-sec"><button type="button" class="btn btn-ghost btn-block danger" data-cancel="' + b.id + '">' + (cancelArmed ? 'Tap again to cancel this booking' : 'Cancel booking') + '</button></section>' : '');
  }
  function clientSheet(key) {
    var c = clients().filter(function (x) { return x.key === key; })[0];
    if (!c) return '<p>Client not found.</p>';
    var note = I.notes()[key] || '';
    var first = c.bookings.slice().sort(byDate)[0];
    return '<header class="sh-head"><div><p class="sh-k">Client' + (c.visits >= 2 ? ' · repeat' : '') + '</p><h2 id="sheet-title" tabindex="-1">' + esc(c.name) + '</h2></div>' +
      '<button type="button" class="icon-btn" data-close aria-label="Close">&times;</button></header>' +
      '<div class="sh-contact"><span>' + esc(c.phone) + '</span><button type="button" class="btn btn-ghost btn-sm" data-note="call">Call</button><button type="button" class="btn btn-ghost btn-sm" data-note="wa">WhatsApp</button></div>' +
      '<section class="tiles tiles-3"><div class="tile"><p class="tile-l">Bookings</p><p class="tile-v">' + c.visits + '</p></div><div class="tile"><p class="tile-l">Paid in total</p><p class="tile-v">' + R(c.spent) + '</p></div>' +
      '<div class="tile"><p class="tile-l">First visit</p><p class="tile-v tile-s">' + esc(fd(first.date, { day: 'numeric', month: 'short' })) + '</p></div></section>' +
      '<section class="sh-sec"><div class="field"><label for="cnote">Notes</label><textarea id="cnote" rows="3" data-cnote="' + key + '" placeholder="Skin type, allergies, favourite stylist, family functions coming up">' + esc(note) + '</textarea><p class="help" id="cnote-s" aria-live="polite">Saved on this phone.</p></div></section>' +
      '<section class="sh-sec"><h3>History</h3><ul class="rows">' + c.bookings.map(function (b) {
        return '<li class="row">' + dateBlock(b.date) + '<div class="row-main"><button type="button" class="row-name" data-open="' + b.id + '">' + esc(what(b)) + '</button><p class="row-meta">' + esc(b.id) + ' · ' + esc(when(b)) + '</p></div><div class="row-side">' + pill(b) + '<p class="row-money">' + money(b) + '</p></div></li>';
      }).join('') + '</ul></section>';
  }

  /* ---------- Actions ---------- */
  function approve(id) {
    var b = I.get(id), rs = b.reschedule;
    var ch = { date: rs.date, reschedule: Object.assign({}, rs, { state: 'approved', from: b.date }) };
    if (b.type === 'bridal' && b.trialDate && b.trialDate >= rs.date) { ch.trialDate = ''; ch.trialSlot = ''; }
    I.update(id, ch);
    toast('Moved to ' + fd(rs.date) + '. ' + b.name.split(' ')[0] + ' sees it on her booking page.');
  }
  function decline(id) { var b = I.get(id); I.update(id, { reschedule: Object.assign({}, b.reschedule, { state: 'declined' }) }); toast('Declined. Call ' + b.name.split(' ')[0] + ' with other dates.'); }
  function recordBalance(id, method) {
    var b = I.get(id), bal = I.balance(b); if (!bal) return;
    var pays = (b.payments || []).concat([{ amt: bal, date: TK(), method: method || 'UPI', kind: 'balance' }]);
    I.update(id, { payments: pays });
    return bal;
  }
  function refresh() { render(true); if (sheet.open) drawSheet(); badges(); }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('button, a'); if (!t) return;
    var d = t.dataset;
    if (d.open) { e.preventDefault(); var b0 = I.get(d.open); if (b0 && b0.isNew) I.update(d.open, { isNew: false }); openSheet({ kind: 'booking', id: d.open }); refreshBehind(); return; }
    if (d.client) { openSheet({ kind: 'client', key: d.client }); return; }
    if (d.close != null && t.closest('#sheet')) { sheet.close(); return; }
    if (d.approve) { approve(d.approve); refresh(); return; }
    if (d.decline) { decline(d.decline); refresh(); return; }
    if (d.done) {
      var b = I.get(d.done), got = b.type === 'salon' ? recordBalance(d.done, 'UPI') : 0;
      I.update(d.done, { status: 'done' }); toast(b.name.split(' ')[0] + ' marked done' + (got ? ', ' + R(got) + ' received.' : '.')); refresh(); return;
    }
    if (d.trialdone) { I.update(d.trialdone, { status: 'trial' }); toast('Trial marked done. The bride sees it on her booking page.'); refresh(); return; }
    if (d.status) {
      var bs = I.get(sheetCtx.id);
      I.update(bs.id, { status: d.status });
      toast('Status: ' + statusLabel(I.get(bs.id)) + '. The customer sees this now.'); refresh(); return;
    }
    if (d.record) { var amt = recordBalance(d.record, $('#rec-method').value); if (amt) toast(R(amt) + ' recorded.'); refresh(); return; }
    if (d.cancel) {
      if (!cancelArmed) { cancelArmed = true; drawSheet(); var c = $('[data-cancel]', sheetIn); if (c) c.focus(); return; }
      I.update(d.cancel, { status: 'cancelled' }); cancelArmed = false; toast('Booking cancelled. The date is open again.'); refresh(); return;
    }
    if (d.block) {
      var on = !I.isBlocked(d.block); I.setBlocked(d.block, on);
      toast(fd(d.block) + (on ? ' blocked. Customers cannot pick it.' : ' is open again for customers.')); refresh();
      var bb = $('[data-block="' + d.block + '"]'); if (bb) bb.focus();
      return;
    }
    if (d.note) { toast(d.note === 'call' ? 'On your own app this calls the customer.' : 'On your own app this opens WhatsApp with the customer.'); return; }
    if (d.btype) { bType = d.btype; $$('[data-btype]').forEach(function (x) { x.setAttribute('aria-pressed', x === t); }); drawBookings(); return; }
    if (d.cfilter) { cFilter = d.cfilter; $$('[data-cfilter]').forEach(function (x) { x.setAttribute('aria-pressed', x === t); }); drawClients(); return; }
    if (t.id === 'reset') {
      if (t.dataset.armed !== '1') { t.dataset.armed = '1'; t.textContent = 'Tap again to clear demo data'; return; }
      I.resetDemo(); try { localStorage.removeItem('ilavam-prep'); } catch (err) {}
      location.hash = '#/today'; location.reload(); return;
    }
  });
  function refreshBehind() { render(true); badges(); }

  document.addEventListener('change', function (e) {
    var t = e.target, d = t.dataset;
    if (d.artist) {
      I.update(d.artist, { artist: t.value });
      toast(t.value ? staffName(t.value) + ' assigned to ' + I.get(d.artist).name.split(' ')[0] + '.' : 'Artist removed.');
      var keep = t.id; refresh(); if (keep) { var k = document.getElementById(keep); if (k) k.focus(); }
      return;
    }
    if (d.stylist) { I.update(d.stylist, { stylist: t.value }); toast(staffName(t.value) + ' assigned.'); refresh(); return; }
    if (d.price) {
      var v = Math.round(+t.value);
      if (!(v >= 0) || t.value === '') { t.value = t.defaultValue; toast('Enter a price in rupees.'); return; }
      I.setItem(d.price, { price: v }); toast('Saved. Your site now shows ' + R(v) + '.'); return;
    }
    if (d.state) { I.setItem(d.state, { state: t.value }); toast(t.value === 'on' ? 'Back on your site.' : t.value === 'full' ? 'Shown as fully booked on your site.' : 'Hidden from your site.'); return; }
    if (t.id === 'bstatus') { bStatus = t.value; drawBookings(); return; }
    if (t.id === 'bsort') { bSort = t.value; drawBookings(); return; }
  });
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t.id === 'bq') { bq = t.value; drawBookings(); }
    if (t.id === 'cq') { cq = t.value; drawClients(); }
    if (t.dataset.cnote) { I.setNote(t.dataset.cnote, t.value); var s = $('#cnote-s'); if (s) s.textContent = 'Saved on this phone.'; }
  });
  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (f.id === 'block-form') {
      e.preventDefault();
      var k = $('#bdate').value, ok = /^\d{4}-\d{2}-\d{2}$/.test(k) && k >= TK();
      $('#err-bdate').hidden = ok; $('#bdate').setAttribute('aria-invalid', ok ? 'false' : 'true');
      if (!ok) { $('#bdate').focus(); return; }
      I.setBlocked(k, true); toast(fd(k) + ' blocked. Customers cannot pick it.'); render(true);
    }
    if (f.id === 'settings-form') {
      e.preventDefault();
      var s = I.settings(), g = function (n) { return f.elements[n].value; };
      var o = toMinSafe(g('open')), c = toMinSafe(g('close'));
      if (c <= o + 60) { toast('Closing time must be at least an hour after opening.'); f.elements.close.focus(); return; }
      s.advancePct = +g('advancePct'); s.perDay = +g('perDay'); s.trialFee = Math.max(0, Math.round(+g('trialFee') || 0)); s.token = Math.max(0, Math.round(+g('token') || 0));
      s.open = g('open'); s.close = g('close'); s.closedDay = +g('closedDay'); s.alerts = f.elements.alerts.checked;
      I.ZONES.forEach(function (z) { s.travel[z.id] = Math.max(0, Math.round(+g('travel-' + z.id) || 0)); });
      I.saveSettings(s); toast('Settings saved. Your site uses them now.');
    }
  });
  function toMinSafe(x) { return I.toMin(x || '00:00'); }

  sheet.addEventListener('click', function (e) { if (e.target === sheet) sheet.close(); });
  sheet.addEventListener('close', function () { if (toastEl.parentNode !== document.body) document.body.appendChild(toastEl); sheetCtx = null; cancelArmed = false; if (opener && document.contains(opener)) opener.focus(); });

  /* ---------- Router ---------- */
  var routes = { today: viewToday, bookings: viewBookings, calendar: viewCalendar, clients: viewClients, more: viewMore, prices: viewPrices, settings: viewSettings, reports: viewReports };
  var TAB = { prices: 'more', settings: 'more', reports: 'more' };
  function badges() {
    var list = I.all(), n = actions(list).length, nw = list.filter(function (b) { return b.isNew && b.status !== 'cancelled'; }).length;
    var a = $('#badge-today'), b = $('#badge-bookings');
    a.hidden = !n; a.textContent = n; a.setAttribute('aria-label', n + ' need you');
    b.hidden = !nw; b.textContent = nw; b.setAttribute('aria-label', nw + ' new');
  }
  var first = true;
  function render(keep) {
    var name = (location.hash.replace(/^#\/?/, '').split('/')[0]) || 'today';
    if (!routes[name]) name = 'today';
    var y = window.scrollY, active = document.activeElement && document.activeElement.id;
    var out = routes[name]();
    view.innerHTML = out.html;
    document.title = out.title + ' · Ilavam studio app (demo)';
    if (out.mount) out.mount();
    $$('.tabbar a').forEach(function (a) { if (a.dataset.tab === (TAB[name] || name)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (keep) { window.scrollTo(0, y); if (active) { var el = document.getElementById(active); if (el && !sheet.contains(el)) el.focus({ preventScroll: true }); } }
    else { window.scrollTo(0, 0); if (!first) { var h = $('h1', view); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } } }
    first = false;
  }

  /* New bookings or requests from the customer site (another tab) */
  var known = I.all().map(function (b) { return b.id + ':' + (b.reschedule ? b.reschedule.state + b.reschedule.date : ''); });
  window.addEventListener('storage', function (e) {
    if (!e.key || e.key.indexOf('ilavam-') !== 0) return;
    var now = I.all();
    now.forEach(function (b) {
      var sig = b.id + ':' + (b.reschedule ? b.reschedule.state + b.reschedule.date : '');
      if (known.indexOf(sig) >= 0) return;
      if (!window.demoKit || !I.settings().alerts) return;
      if (known.every(function (k) { return k.split(':')[0] !== b.id; })) {
        window.demoKit.notifyOwner({ title: 'New ' + TYPE[b.type].toLowerCase() + ' booking', body: b.name + ', ' + fd(b.date, { day: 'numeric', month: 'short' }) + ', ' + R(I.paid(b)) + ' paid' });
      } else if (b.reschedule && b.reschedule.state === 'pending') {
        window.demoKit.notifyOwner({ title: 'Date change request', body: b.name + ' asks to move ' + b.id + ' to ' + fd(b.reschedule.date, { day: 'numeric', month: 'short' }) });
      }
    });
    known = now.map(function (b) { return b.id + ':' + (b.reschedule ? b.reschedule.state + b.reschedule.date : ''); });
    if (!sheet.open) render(true); else drawSheet();
    badges();
  });

  $('#app-date').textContent = fd(TK(), { weekday: 'short', day: 'numeric', month: 'short' });
  window.addEventListener('hashchange', function () { if (sheet.open) sheet.close(); render(false); badges(); });
  render(false); badges();
})();
