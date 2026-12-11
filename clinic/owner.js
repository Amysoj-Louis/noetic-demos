/* Neythal Physio & Dental (sample business): owner's front-desk app. Today, appointments, week calendar, patients, manage. */
(function () {
  'use strict';
  var N = window.ND, esc = N.esc, ic = N.icon, rs = N.rs;
  var view = document.getElementById('o-view'), sheet = document.getElementById('sheet');
  var S = (function () { try { return JSON.parse(sessionStorage.getItem('nd-own')) || {}; } catch (e) { return {}; } })();
  S.doc = S.doc || 'all'; S.apf = S.apf || 'upcoming'; S.apdoc = S.apdoc || 'all'; S.q = S.q || ''; S.calDoc = S.calDoc || 'meera'; S.calWeek = S.calWeek || 0; S.pf = S.pf || 'all'; S.pq = S.pq || '';
  function saveS() { try { sessionStorage.setItem('nd-own', JSON.stringify(S)); } catch (e) {} }
  var LBL = { free: 'Free', booked: 'Booked', selected: 'Selected', blocked: 'Blocked', past: 'Past', short: 'Too short', yours: 'Current', morning: 'Morning', afternoon: 'Afternoon and evening', lunch: 'Lunch break', freeN: 'free' };
  var ST = { booked: 'Booked', confirmed: 'Confirmed', checkedin: 'Checked in', done: 'Done', noshow: 'No-show', cancelled: 'Cancelled' };

  /* ---------- helpers ---------- */
  function trName(id) { var t = N.tr(id); return t ? t.name : id; }
  function docShort(id) { return N.doctor(id).short; }
  function dur(a) { return a.mode === 'home' ? 60 : 30; }
  function endT(a) { return N.toT(N.toM(a.time) + dur(a)); }
  function isPast(a) { var t = N.today(); return a.date < t || (a.date === t && N.toM(a.time) + dur(a) <= N.nowM()); }
  function active(a) { return ['booked', 'confirmed', 'checkedin'].indexOf(a.status) > -1; }
  function needsMark(a) { return active(a) && isPast(a); }
  function received(a) { return a.status === 'cancelled' ? 0 : (a.paid || 0) + (a.status === 'done' ? a.collected || 0 : 0); }
  function weekStart(ds) { var d = N.parse(ds), w = d.getDay(); d.setDate(d.getDate() - (w === 0 ? 6 : w - 1)); return N.ymd(d); }
  function initials(name) { return name.split(/\s+/).map(function (p) { return p[0]; }).slice(0, 2).join('').toUpperCase(); }
  function stPill(a) { return '<span class="st st-' + a.status + '">' + esc(ST[a.status]) + '</span>'; }
  function badges(a) {
    var b = '';
    if (a.fresh) b += '<span class="badge new">' + ic('globe') + 'New from your site</span>';
    else if (a.src === 'site') b += '<span class="badge blue">Booked online</span>';
    if (a.mode === 'home') b += '<span class="badge green">' + ic('home') + 'Home · ' + esc(a.area) + '</span>';
    if (a.paid && a.status !== 'cancelled') b += '<span class="badge">' + ic('check') + 'Paid ' + rs(a.paid) + '</span>';
    if (a.changed && !a.changeSeen) b += '<span class="badge amber">' + ic('alert') + esc(a.changed.split(' from ')[0]) + '</span>';
    return b;
  }
  var noteTimer;
  function note(msg) {
    var el = document.getElementById('noteToast');
    clearTimeout(noteTimer);
    /* a manual popover sits in the top layer, so the note shows above an open sheet too */
    if (el.showPopover) { try { if (el.matches(':popover-open')) el.hidePopover(); el.showPopover(); } catch (e) {} }
    el.innerHTML = ic('info') + '<span>' + esc(msg) + '</span>';
    requestAnimationFrame(function () { el.classList.add('on'); });
    noteTimer = setTimeout(function () { el.classList.remove('on'); setTimeout(function () { if (el.hidePopover && !el.classList.contains('on')) try { el.hidePopover(); } catch (e) {} }, 250); }, 3800);
  }
  function actBtns(a) {
    var now = a.date <= N.today();
    if (!now) return a.status === 'booked' ? '<button type="button" class="btn small" data-act="st" data-id="' + a.id + '" data-st="confirmed">Confirm</button>' : '';
    if (a.status === 'booked') return '<button type="button" class="btn small" data-act="st" data-id="' + a.id + '" data-st="confirmed">Confirm</button><button type="button" class="btn small ghost" data-act="st" data-id="' + a.id + '" data-st="checkedin">Check in</button>';
    if (a.status === 'confirmed') return '<button type="button" class="btn small" data-act="st" data-id="' + a.id + '" data-st="checkedin">Check in</button><button type="button" class="btn small quiet" data-act="st" data-id="' + a.id + '" data-st="noshow">No-show</button>';
    if (a.status === 'checkedin') return '<button type="button" class="btn small" data-act="done" data-id="' + a.id + '">' + ic('check') + 'Done</button>';
    return '';
  }
  function row(a, opt) {
    opt = opt || {};
    var tm = N.fmtTime(a.time).split(' ');
    return '<article class="ap' + (a.fresh ? ' is-new' : '') + (a.status === 'cancelled' || a.status === 'noshow' ? ' is-off' : '') + '">' +
      '<button type="button" class="ap-main" data-act="open" data-id="' + a.id + '" aria-label="' + esc(a.name + ', ' + N.fmtDate(a.date) + ' ' + N.fmtTime(a.time) + ', ' + trName(a.tr) + ', ' + ST[a.status]) + '">' +
      '<span class="ap-time">' + (opt.date ? '<small>' + esc(N.fmtDate(a.date)) + '</small>' : '') + '<b>' + tm[0] + '</b><small>' + tm[1] + '</small></span>' +
      '<span class="ap-body"><b>' + esc(a.name) + '</b><span>' + esc(trName(a.tr)) + (opt.doc !== false ? ' · ' + esc(docShort(a.doc)) : '') + '</span><span class="ap-tags">' + badges(a) + '</span></span>' +
      stPill(a) + '</button>' + (opt.acts !== false && actBtns(a) ? '<div class="ap-acts">' + actBtns(a) + '</div>' : '') + '</article>';
  }
  function setStatus(id, st, extra) {
    var a = N.get(id); if (!a) return;
    var patch = Object.assign({ status: st }, extra || {});
    if (st !== 'booked') patch.fresh = false;
    if (st === 'checkedin') patch.checkedAt = new Date().toISOString().slice(11, 16);
    N.update(id, patch);
    note(a.name + ': ' + ST[st] + '. The patient sees this in My appointments.');
  }
  function chips(name, list, cur) {
    return '<div class="chips" role="group" aria-label="' + esc(name) + '">' + list.map(function (c) {
      return '<button type="button" class="chip" data-act="' + c[0] + '" data-v="' + c[1] + '" aria-pressed="' + (cur === c[1]) + '">' + esc(c[2]) + (c[3] != null ? ' <span class="count">' + c[3] + '</span>' : '') + '</button>';
    }).join('') + '</div>';
  }

  /* ---------- Today ---------- */
  function pToday() {
    var t = N.today(), all = N.all(), ws = weekStart(t), we = N.addDays(ws, 6), ms = t.slice(0, 8) + '01';
    var todays = all.filter(function (a) { return a.date === t && a.status !== 'cancelled'; }).sort(function (x, y) { return x.time.localeCompare(y.time); });
    var wk = all.filter(function (a) { return a.date >= ws && a.date <= we; }).reduce(function (s, a) { return s + received(a); }, 0);
    var mo = all.filter(function (a) { return a.date >= ms && a.date <= t.slice(0, 8) + '31'; }).reduce(function (s, a) { return s + received(a); }, 0);
    var waiting = todays.filter(function (a) { return a.status === 'checkedin'; }).length;
    var doneN = todays.filter(function (a) { return a.status === 'done'; }).length;
    var newOnes = all.filter(function (a) { return a.status === 'booked' && !isPast(a); }).sort(function (x, y) { return (y.created || '').localeCompare(x.created || ''); });
    var marks = all.filter(needsMark).sort(function (x, y) { return (x.date + x.time).localeCompare(y.date + y.time); });
    var changes = all.filter(function (a) { return a.changed && !a.changeSeen; });
    var act = '';
    if (newOnes.length) act += '<section class="todo"><h3>' + ic('globe') + 'New bookings to confirm <span class="count">' + newOnes.length + '</span></h3>' + newOnes.map(function (a) { return row(a, { date: true }); }).join('') + '</section>';
    if (changes.length) act += '<section class="todo"><h3>' + ic('alert') + 'Changed by patients <span class="count">' + changes.length + '</span></h3>' + changes.map(function (a) {
      return '<div class="chg-row"><p><b>' + esc(a.name) + '</b>: ' + esc(a.changed) + (a.status !== 'cancelled' ? '. Now ' + esc(N.fmtDate(a.date) + ', ' + N.fmtTime(a.time)) + '.' : ' (' + esc(N.fmtDate(a.date) + ', ' + N.fmtTime(a.time) + ', ' + trName(a.tr)) + ').' + (a.paid ? ' Refund ' + rs(a.paid) + ' due.' : '')) + '</p><button type="button" class="btn small quiet" data-act="seen" data-id="' + a.id + '">OK, seen</button></div>';
    }).join('') + '</section>';
    if (marks.length) act += '<section class="todo"><h3>' + ic('clock') + 'Slot over: mark done or no-show <span class="count">' + marks.length + '</span></h3>' + marks.map(function (a) {
      return '<article class="ap"><button type="button" class="ap-main" data-act="open" data-id="' + a.id + '"><span class="ap-time"><small>' + esc(N.fmtDate(a.date)) + '</small><b>' + N.fmtTime(a.time).split(' ')[0] + '</b><small>' + N.fmtTime(a.time).split(' ')[1] + '</small></span><span class="ap-body"><b>' + esc(a.name) + '</b><span>' + esc(trName(a.tr)) + ' · ' + esc(docShort(a.doc)) + '</span></span>' + stPill(a) + '</button>' +
        '<div class="ap-acts"><button type="button" class="btn small" data-act="done" data-id="' + a.id + '">' + ic('check') + 'Done</button><button type="button" class="btn small quiet" data-act="st" data-id="' + a.id + '" data-st="noshow">No-show</button></div></article>';
    }).join('') + '</section>';
    var docs = N.DOCTORS.filter(function (d) { return S.doc === 'all' || S.doc === d.id; });
    var lists = docs.map(function (d) {
      var info = N.dayInfo(d.id, t), mine = todays.filter(function (a) { return a.doc === d.id; });
      var free = N.slots(d.id, t, {}).list.filter(function (s) { return s.s === 'free'; }).length;
      var head = '<div class="day-head"><h2>' + esc(d.short) + ' <span>' + esc(d.dept === 'physio' ? 'Physiotherapy' : 'Dental') + '</span></h2><p>' + mine.length + ' booked' + (info.state === 'open' ? ' · ' + free + ' free left' : '') + '</p></div>';
      if (info.state !== 'open') return '<section class="docday">' + head + '<p class="empty">' + (info.state === 'sunday' ? 'Clinic closed today (Sunday).' : info.state === 'leave' ? d.short + ' is on leave today.' : d.short + ' does not work on this day.') + '</p></section>';
      return '<section class="docday">' + head + (mine.length ? mine.map(function (a) { return row(a, { doc: false }); }).join('') : '<p class="empty">No appointments yet today.</p>') + '</section>';
    }).join('');
    var nextDays = [], d2 = t;
    while (nextDays.length < 3) { d2 = N.addDays(d2, 1); if (N.parse(d2).getDay() !== 0) nextDays.push(d2); }
    var upcoming = nextDays.map(function (ds) {
      var l = all.filter(function (a) { return a.date === ds && active(a) && (S.doc === 'all' || a.doc === S.doc); }).sort(function (x, y) { return x.time.localeCompare(y.time); });
      return '<div class="up-day"><h3>' + esc(N.fmtDate(ds)) + ' <span>' + l.length + ' booked</span></h3>' + (l.length ? '<ul class="mini-list">' + l.map(function (a) {
        return '<li><button type="button" data-act="open" data-id="' + a.id + '"><b>' + N.fmtTime(a.time) + '</b><span>' + esc(a.name) + ' · ' + esc(trName(a.tr)) + '</span>' + (a.mode === 'home' ? ic('home') : '') + '</button></li>';
      }).join('') + '</ul>' : '<p class="muted small">Nothing booked yet.</p>') + '</div>';
    }).join('');
    return '<div class="o-page">' +
      '<h1 tabindex="-1">Today</h1><p class="sub">' + esc(N.fmtLong(t)) + '</p>' +
      '<div class="tiles"><div class="tile"><span>Today</span><b>' + todays.length + '</b><small>' + doneN + ' done</small></div>' +
      '<div class="tile"><span>Checked in</span><b>' + waiting + '</b><small>in the clinic now</small></div>' +
      '<div class="tile"><span>This week</span><b>' + rs(wk) + '</b><small>received</small></div>' +
      '<div class="tile"><span>This month</span><b>' + rs(mo) + '</b><small>received</small></div></div>' +
      (act ? '<section class="needs" aria-labelledby="h-needs"><h2 id="h-needs">Needs your action</h2>' + act + '</section>' : '<p class="allgood">' + ic('check') + 'Nothing waiting for you. New bookings from the website will show here.</p>') +
      chips('Doctor', [['tdoc', 'all', 'Both doctors'], ['tdoc', 'meera', 'Dr. Meera'], ['tdoc', 'karthik', 'Dr. Karthik']], S.doc) +
      lists + '<section class="upcoming" aria-labelledby="h-up"><h2 id="h-up">Next 3 days</h2>' + upcoming + '</section></div>';
  }

  /* ---------- Appointments ---------- */
  function pAppts() {
    var t = N.today(), all = N.all(), q = S.q.toLowerCase().trim();
    var base = all.filter(function (a) { return (S.apdoc === 'all' || a.doc === S.apdoc) && (!q || a.name.toLowerCase().indexOf(q) > -1 || N.digits(a.phone).indexOf(q.replace(/\D/g, '') || '~') > -1 || a.id.toLowerCase().indexOf(q) > -1); });
    var F = {
      upcoming: function (a) { return active(a) && !isPast(a); },
      today: function (a) { return a.date === t; },
      site: function (a) { return a.src === 'site'; },
      past: function (a) { return a.date < t || a.status === 'done'; },
      noshow: function (a) { return a.status === 'noshow'; },
      cancelled: function (a) { return a.status === 'cancelled'; }
    };
    var names = [['upcoming', 'Upcoming'], ['today', 'Today'], ['site', 'Booked online'], ['past', 'Past'], ['noshow', 'No-show'], ['cancelled', 'Cancelled']];
    var list = base.filter(F[S.apf]);
    var desc = S.apf === 'past' || S.apf === 'noshow' || S.apf === 'cancelled' || S.apf === 'site';
    list.sort(function (x, y) { var k = (x.date + x.time).localeCompare(y.date + y.time); return desc ? -k : k; });
    if (S.apf === 'site') list.sort(function (x, y) { return (y.created || '').localeCompare(x.created || ''); });
    var fresh = S.apf === 'upcoming' ? list.filter(function (a) { return a.fresh; }).sort(function (x, y) { return (y.created || '').localeCompare(x.created || ''); }) : [];
    var rest = list.filter(function (a) { return fresh.indexOf(a) < 0; });
    var groups = {}, order = [];
    rest.forEach(function (a) { var k = S.apf === 'site' ? 'Newest booked first' : a.date; if (!groups[k]) { groups[k] = []; order.push(k); } groups[k].push(a); });
    return '<div class="o-page"><h1 tabindex="-1">Bookings</h1>' +
      '<div class="search"><label for="apq" class="vh">Search by name, phone or booking ID</label>' + ic('search') + '<input class="input" id="apq" type="search" placeholder="Name, phone or booking ID" value="' + esc(S.q) + '" autocomplete="off"></div>' +
      chips('Show', names.map(function (n) { return ['apf', n[0], n[1], base.filter(F[n[0]]).length]; }), S.apf) +
      '<div class="frow"><label for="apdoc" class="lbl-inline">Doctor</label><select class="input" id="apdoc"><option value="all">Both doctors</option>' + N.DOCTORS.map(function (d) { return '<option value="' + d.id + '"' + (S.apdoc === d.id ? ' selected' : '') + '>' + esc(d.name) + '</option>'; }).join('') + '</select>' +
      '<button type="button" class="btn small ghost" data-act="addnew">' + ic('plus') + 'Phone booking</button></div>' +
      '<p class="count" role="status">' + list.length + (list.length === 1 ? ' appointment' : ' appointments') + '</p>' +
      (fresh.length ? '<section class="grp newgrp"><h2>' + ic('globe') + 'New from your site</h2>' + fresh.map(function (a) { return row(a, { date: true }); }).join('') + '</section>' : '') +
      order.map(function (k) {
        var lab = k.length === 10 ? (k === t ? 'Today, ' + N.fmtDate(k) : k === N.addDays(t, 1) ? 'Tomorrow, ' + N.fmtDate(k) : N.fmtDate(k)) : k;
        return '<section class="grp"><h2>' + esc(lab) + ' <span>' + groups[k].length + '</span></h2>' + groups[k].map(function (a) { return row(a, { date: k.length !== 10 }); }).join('') + '</section>';
      }).join('') + (list.length ? '' : '<p class="empty">No appointments match.</p>') + '</div>';
  }

  /* ---------- Calendar ---------- */
  function pCal() {
    var t = N.today(), base = N.parse(t).getDay() === 0 ? N.addDays(t, 1) : t;
    var ws = N.addDays(weekStart(base), 7 * S.calWeek), days = [0, 1, 2, 3, 4, 5].map(function (i) { return N.addDays(ws, i); });
    var doc = S.calDoc, h = N.cfg().hours[doc], times = [], lo = Math.min(N.toM(h.am[0]), N.toM(h.pm[0])), hi = Math.max(N.toM(h.am[1]), N.toM(h.pm[1]));
    for (var m = lo; m < hi; m += 30) times.push(N.toT(m));
    var res = days.map(function (ds) { return { ds: ds, info: N.dayInfo(doc, ds), list: N.slots(doc, ds, { owner: true }).list }; });
    var booked = 0, freeC = 0;
    var head = '<div class="cg-h cg-corner"></div>' + res.map(function (r) {
      var d = N.parse(r.ds), lab = r.info.state === 'leave' ? 'Leave' : r.info.state === 'off' ? 'Off' : '';
      return '<div class="cg-h' + (r.ds === t ? ' is-today' : '') + '"><span>' + N.DAY.en[d.getDay()] + '</span><b>' + d.getDate() + '</b>' + (lab ? '<small>' + lab + '</small>' : '') + '</div>';
    }).join('');
    var lastIn = true, body = [];
    body = times.map(function (tm) {
      var inAny = res.some(function (r) { return r.list.some(function (s) { return s.t === tm; }); });
      var cells = res.map(function (r) {
        var s = r.list.filter(function (x) { return x.t === tm; })[0], dl = N.fmtDate(r.ds) + ' ' + N.fmtTime(tm);
        if (r.info.state === 'leave') return '<div class="cg-c is-leave" aria-hidden="true"></div>';
        if (!s) return '<div class="cg-c is-off" aria-hidden="true"></div>';
        if (s.appt) {
          var a = s.appt, cont = N.toM(a.time) !== s.m; booked += cont ? 0 : 1;
          return '<button type="button" class="cg-c is-bk st-b-' + a.status + (a.mode === 'home' ? ' is-home' : '') + (cont ? ' is-cont' : '') + '" data-act="open" data-id="' + a.id + '" aria-label="' + esc(dl + ': ' + a.name + ', ' + trName(a.tr) + ', ' + ST[a.status] + (a.mode === 'home' ? ', home visit' : '') + (cont ? ' (continued)' : '')) + '">' +
            (cont ? ic('home') : '<b>' + esc(initials(a.name)) + '</b>' + (a.mode === 'home' ? ic('home') : a.status === 'done' ? ic('check') : '')) + '</button>';
        }
        if (s.block) return '<button type="button" class="cg-c is-blk" data-act="slot" data-date="' + r.ds + '" data-time="' + tm + '" aria-label="' + esc(dl + ': blocked' + (s.block.note ? ', ' + s.block.note : '') + '. Tap to unblock') + '">' + ic('lock') + '</button>';
        if (s.s === 'past' || (r.ds === t && s.m + 30 <= N.nowM())) return '<div class="cg-c is-past" aria-hidden="true"></div>';
        freeC++;
        return '<button type="button" class="cg-c is-free" data-act="slot" data-date="' + r.ds + '" data-time="' + tm + '" aria-label="' + esc(dl + ': free. Tap to block or add a booking') + '"></button>';
      }).join('');
      var lunchLab = !inAny && (lastIn || !body.length) ? 'Lunch' : ''; lastIn = inAny;
      return '<div class="cg-t' + (inAny ? '' : ' is-lunch') + '">' + (inAny ? N.fmtTime(tm).replace(':00', '').replace(' ', '') : lunchLab) + '</div>' + cells;
    }).join('');
    var leaves = N.cfg().leave.filter(function (l) { return l.doc === doc && l.date >= t; }).sort(function (x, y) { return x.date.localeCompare(y.date); });
    return '<div class="o-page"><h1 tabindex="-1">Week calendar</h1>' +
      chips('Doctor', [['cdoc', 'meera', 'Dr. Meera'], ['cdoc', 'karthik', 'Dr. Karthik']], doc) +
      '<div class="weeknav"><button type="button" class="iconbtn" data-act="wk" data-v="-1" aria-label="Previous week">' + ic('left') + '</button><p><b>' + esc(N.fmtDate(days[0]) + ' – ' + N.fmtDate(days[5])) + '</b><span>' + booked + ' booked · ' + freeC + ' free</span></p>' +
      '<button type="button" class="iconbtn" data-act="wk" data-v="1" aria-label="Next week">' + ic('right') + '</button></div>' +
      (S.calWeek ? '<p class="center"><button type="button" class="linkbtn" data-act="wk" data-v="0">Back to this week</button></p>' : '') +
      '<p class="cg-legend" aria-hidden="true"><span><i class="l-bk"></i>Booked</span><span><i class="l-home"></i>Home visit</span><span><i class="l-free"></i>Free</span><span><i class="l-blk"></i>Blocked</span><span><i class="l-off"></i>Closed</span></p>' +
      '<div class="cg" role="group" aria-label="Week of ' + esc(N.fmtDate(days[0])) + ' for ' + esc(N.doctor(doc).name) + '">' + head + body + '</div>' +
      '<p class="muted small">Tap a free slot to block it or add a phone booking. Blocked slots disappear from the website at once.</p>' +
      '<section class="o-sec"><h2>Leave days</h2>' + (leaves.length ? '<ul class="plain-list">' + leaves.map(function (l) { return '<li><b>' + esc(N.fmtLong(l.date)) + '</b><span>' + esc(l.note || 'Leave') + '</span></li>'; }).join('') + '</ul>' : '<p class="muted">No leave coming up.</p>') +
      '<a class="btn small ghost" href="#/manage/hours">' + ic('cal') + 'Hours and leave</a></section></div>';
  }

  /* ---------- Patients ---------- */
  function pPatients() {
    var q = S.pq.toLowerCase().trim(), ps = N.patients();
    var F = { all: function () { return true; }, repeat: function (p) { return p.visits >= 2; }, physio: function (p) { return p.depts.physio; }, dental: function (p) { return p.depts.dental; }, home: function (p) { return p.appts.some(function (a) { return a.mode === 'home'; }); } };
    var list = ps.filter(function (p) { return !q || p.name.toLowerCase().indexOf(q) > -1 || p.phone.indexOf(q.replace(/\D/g, '') || '~') > -1; });
    var shown = list.filter(F[S.pf]).sort(function (x, y) { return ((y.last || y.next || {}).date || '').localeCompare((x.last || x.next || {}).date || ''); });
    return '<div class="o-page"><h1 tabindex="-1">Patients</h1>' +
      '<div class="search"><label for="pq" class="vh">Search patients by name or phone</label>' + ic('search') + '<input class="input" id="pq" type="search" placeholder="Name or phone" value="' + esc(S.pq) + '" autocomplete="off"></div>' +
      chips('Show', [['pf', 'all', 'All', list.length], ['pf', 'repeat', 'Repeat', list.filter(F.repeat).length], ['pf', 'physio', 'Physio', list.filter(F.physio).length], ['pf', 'dental', 'Dental', list.filter(F.dental).length], ['pf', 'home', 'Home visits', list.filter(F.home).length]], S.pf) +
      '<ul class="pats">' + shown.map(function (p) {
        return '<li><button type="button" data-act="pat" data-v="' + p.phone + '"><span class="pav" aria-hidden="true">' + esc(initials(p.name)) + '</span><span class="pb"><b>' + esc(p.name) + '</b><span>' + esc(N.fmtPhone(p.phone)) + (p.area ? ' · ' + esc(p.area) : '') + '</span>' +
          '<span class="ap-tags">' + (p.visits >= 2 ? '<span class="badge green">Repeat · ' + p.visits + ' visits</span>' : '<span class="badge">' + p.visits + ' visit' + (p.visits === 1 ? '' : 's') + '</span>') + (p.depts.physio ? '<span class="badge">Physio</span>' : '') + (p.depts.dental ? '<span class="badge">Dental</span>' : '') + '</span></span>' +
          '<span class="pn">' + (p.next ? '<small>Next</small><b>' + esc(N.fmtDate(p.next.date)) + '</b>' : p.last ? '<small>Last</small><b>' + esc(N.fmtDate(p.last.date)) + '</b>' : '') + '</span></button></li>';
      }).join('') + '</ul>' + (shown.length ? '' : '<p class="empty">No patients match.</p>') + '</div>';
  }

  /* ---------- Manage ---------- */
  function pManage(sub) {
    if (sub === 'reports') return pReports();
    if (sub === 'fees') return pFees();
    if (sub === 'hours') return pHours();
    if (sub === 'areas') return pAreas();
    if (sub === 'settings') return pSettings();
    var items = [['reports', 'chart', 'Reports', 'Appointments and fees by week, no-show rate, top treatments'], ['fees', 'rupee', 'Fees and treatments', 'Change a fee, hide a treatment from the website'],
      ['hours', 'clock', 'Hours, leave and blocked slots', 'Working days, sessions, lunch break, leave'], ['areas', 'home', 'Home-visit areas', 'Areas covered and the charge for each'], ['settings', 'gear', 'Booking settings', 'Online fee, how far ahead, minimum notice']];
    return '<div class="o-page"><h1 tabindex="-1">Manage</h1><ul class="menu">' + items.map(function (i) {
      return '<li><a href="#/manage/' + i[0] + '">' + ic(i[1]) + '<span><b>' + esc(i[2]) + '</b><small>' + esc(i[3]) + '</small></span>' + ic('right') + '</a></li>';
    }).join('') + '</ul></div>';
  }
  function sub(title, inner) { return '<div class="o-page"><a class="crumb" href="#/manage">' + ic('left') + 'Manage</a><h1 tabindex="-1">' + esc(title) + '</h1>' + inner + '</div>'; }
  function k(n) { return n >= 100000 ? '₹' + (n / 100000).toFixed(1).replace('.0', '') + 'L' : n >= 1000 ? '₹' + (n / 1000).toFixed(1).replace('.0', '') + 'k' : rs(n); }
  function pReports() {
    var t = N.today(), all = N.all(), cw = weekStart(t), weeks = [-3, -2, -1, 0].map(function (i) { return N.addDays(cw, 7 * i); });
    var W = weeks.map(function (ws) {
      var we = N.addDays(ws, 6), l = all.filter(function (a) { return a.date >= ws && a.date <= we; });
      return { ws: ws, done: l.filter(function (a) { return a.status === 'done'; }).length, noshow: l.filter(function (a) { return a.status === 'noshow'; }).length,
        fees: l.reduce(function (s, a) { return s + received(a); }, 0), ahead: l.filter(function (a) { return active(a); }).length };
    });
    var tot = W.reduce(function (s, w) { return { done: s.done + w.done, noshow: s.noshow + w.noshow, fees: s.fees + w.fees }; }, { done: 0, noshow: 0, fees: 0 });
    var rate = tot.done + tot.noshow ? Math.round(100 * tot.noshow / (tot.done + tot.noshow)) : 0;
    var range = all.filter(function (a) { return a.date >= weeks[0] && a.date <= N.addDays(cw, 6); });
    var online = range.filter(function (a) { return a.src === 'site'; }).length, ahead = all.filter(function (a) { return active(a) && a.date > t && a.date <= N.addDays(t, 7); }).length;
    var maxA = Math.max.apply(null, W.map(function (w) { return w.done + w.noshow + w.ahead; }).concat([1])), maxF = Math.max.apply(null, W.map(function (w) { return w.fees; }).concat([1]));
    var maxV = Math.max.apply(null, W.map(function (w) { return w.done + w.noshow; }));
    function wl(ws) { return ws === cw ? 'This wk' : N.parse(ws).getDate() + ' ' + N.MON[N.parse(ws).getMonth()]; }
    var bars1 = W.map(function (w, i) {
      var tip = 'Week of ' + N.fmtDate(w.ws) + ': ' + w.done + ' done, ' + w.noshow + ' no-show' + (w.ahead ? ', ' + w.ahead + ' still booked' : '');
      return '<button type="button" class="bar-col" data-act="tip" data-tip="' + esc(tip) + '" aria-label="' + esc(tip) + '"><span class="bar-val">' + (i === W.length - 1 || w.done + w.noshow === maxV ? w.done + w.noshow : '') + '</span><span class="bar-stack" style="height:' + Math.round(100 * (w.done + w.noshow + w.ahead) / maxA) + '%">' +
        (w.ahead ? '<i class="seg ahead" style="flex:' + w.ahead + '"></i>' : '') + (w.noshow ? '<i class="seg ns" style="flex:' + w.noshow + '"></i>' : '') + (w.done ? '<i class="seg dn" style="flex:' + w.done + '"></i>' : '') + '</span><span class="bar-x">' + wl(w.ws) + '</span></button>';
    }).join('');
    var bars2 = W.map(function (w, i) {
      var tip = 'Week of ' + N.fmtDate(w.ws) + ': ' + rs(w.fees) + ' received';
      return '<button type="button" class="bar-col" data-act="tip" data-tip="' + esc(tip) + '" aria-label="' + esc(tip) + '"><span class="bar-val">' + (i === W.length - 1 || w.fees === maxF ? k(w.fees) : '') + '</span><span class="bar-stack" style="height:' + Math.max(2, Math.round(100 * w.fees / maxF)) + '%"><i class="seg dn" style="flex:1"></i></span><span class="bar-x">' + wl(w.ws) + '</span></button>';
    }).join('');
    var byDoc = N.DOCTORS.map(function (d) {
      var l = range.filter(function (a) { return a.doc === d.id; }), dn = l.filter(function (a) { return a.status === 'done'; }).length, ns = l.filter(function (a) { return a.status === 'noshow'; }).length;
      return '<tr><th scope="row">' + esc(d.short) + '</th><td>' + dn + '</td><td>' + (dn + ns ? Math.round(100 * ns / (dn + ns)) : 0) + '%</td><td>' + rs(l.reduce(function (s, a) { return s + received(a); }, 0)) + '</td></tr>';
    }).join('');
    var counts = {};
    range.filter(function (a) { return a.status === 'done'; }).forEach(function (a) { counts[a.tr] = (counts[a.tr] || 0) + 1; });
    var top = Object.keys(counts).sort(function (x, y) { return counts[y] - counts[x]; }).slice(0, 6), topMax = top.length ? counts[top[0]] : 1;
    return sub('Reports', '<p class="sub">Last 3 weeks and this week, both doctors</p>' +
      '<div class="tiles"><div class="tile"><span>Visits done</span><b>' + tot.done + '</b><small>4 weeks</small></div><div class="tile"><span>Fees received</span><b>' + rs(tot.fees) + '</b><small>4 weeks</small></div>' +
      '<div class="tile"><span>No-show rate</span><b>' + rate + '%</b><small>' + tot.noshow + ' of ' + (tot.done + tot.noshow) + '</small></div><div class="tile"><span>Booked online</span><b>' + (range.length ? Math.round(100 * online / range.length) : 0) + '%</b><small>' + ahead + ' booked next 7 days</small></div></div>' +
      '<section class="chart" aria-labelledby="c1"><h2 id="c1">Appointments by week</h2><p class="legend"><span><i class="lg dn"></i>Done</span><span><i class="lg ns"></i>No-show</span><span><i class="lg ahead"></i>Still booked</span></p>' +
      '<div class="bars">' + bars1 + '</div><p class="tipline" id="tip1" aria-live="polite">Tap a bar for the numbers.</p></section>' +
      '<section class="chart" aria-labelledby="c2"><h2 id="c2">Fees received by week</h2><div class="bars">' + bars2 + '</div><p class="tipline" id="tip2" aria-live="polite">Online payments plus fees collected at the clinic.</p></section>' +
      '<details class="tblview"><summary>Show as a table</summary><table class="otable"><thead><tr><th scope="col">Week of</th><th scope="col">Done</th><th scope="col">No-show</th><th scope="col">Fees</th></tr></thead><tbody>' +
      W.map(function (w) { return '<tr><th scope="row">' + esc(N.fmtDate(w.ws)) + '</th><td>' + w.done + '</td><td>' + w.noshow + '</td><td>' + rs(w.fees) + '</td></tr>'; }).join('') + '</tbody></table></details>' +
      '<section class="o-sec"><h2>By doctor</h2><table class="otable"><thead><tr><th scope="col">Doctor</th><th scope="col">Done</th><th scope="col">No-show</th><th scope="col">Fees</th></tr></thead><tbody>' + byDoc + '</tbody></table></section>' +
      '<section class="o-sec"><h2>Top treatments (visits done)</h2><ul class="hbars">' + top.map(function (id) {
        return '<li><span class="hb-l">' + esc(trName(id)) + '</span><span class="hb-t"><i style="width:' + Math.round(100 * counts[id] / topMax) + '%"></i></span><b>' + counts[id] + '</b></li>';
      }).join('') + '</ul></section>');
  }
  function pFees() {
    var c = N.cfg();
    return sub('Fees and treatments', '<p class="sub">Each change is saved when you leave the box and shows on the website straight away.</p>' + N.DOCTORS.map(function (d) {
      return '<section class="o-sec card"><h2>' + esc(d.name) + '</h2><div class="field inline"><label for="cf-' + d.id + '">Consultation fee</label><span class="rup"><span aria-hidden="true">₹</span><input class="input" id="cf-' + d.id + '" type="number" min="0" step="50" inputmode="numeric" data-fee="consult" data-doc="' + d.id + '" value="' + N.consultFee(d.id) + '"></span></div>' +
        N.TREATMENTS.filter(function (t) { return t.doc === d.id; }).map(function (t) {
          var hid = N.hidden(t.id);
          return '<div class="fee-row' + (hid ? ' is-hidden' : '') + '"><div class="fee-top"><b>' + esc(t.name) + '</b><label class="switch"><input type="checkbox" role="switch" data-hide="' + t.id + '"' + (hid ? '' : ' checked') + '><span aria-hidden="true"></span>Show on website<span class="vh">: ' + esc(t.name) + '</span></label></div>' +
            (t.opts ? t.opts.map(function (o) { return '<div class="field inline"><label for="of-' + t.id + o.id + '"><span class="vh">' + esc(t.name) + ': </span>' + esc(o.name) + '</label><span class="rup"><span aria-hidden="true">₹</span><input class="input" id="of-' + t.id + o.id + '" type="number" min="0" step="100" inputmode="numeric" data-opt="' + t.id + ':' + o.id + '" value="' + N.optFee(t.id, o) + '"></span></div>'; }).join('')
              : '<div class="field inline"><label for="tf-' + t.id + '"><span class="vh">' + esc(t.name) + ': </span>Fee ' + esc(t.unit) + '</label><span class="rup"><span aria-hidden="true">₹</span><input class="input" id="tf-' + t.id + '" type="number" min="0" step="50" inputmode="numeric" data-fee="' + t.id + '" value="' + N.fee(t.id) + '"></span></div>') + '</div>';
        }).join('') + '</section>';
    }).join('') + '<p class="saved" id="saved" role="status"></p>');
  }
  function timeOpts(sel) { var o = ''; for (var m = 6 * 60; m <= 22 * 60; m += 30) { var tt = N.toT(m); o += '<option value="' + tt + '"' + (tt === sel ? ' selected' : '') + '>' + N.fmtTime(tt) + '</option>'; } return o; }
  function pHours() {
    var c = N.cfg(), t = N.today();
    var docsHtml = N.DOCTORS.map(function (d) {
      var h = c.hours[d.id];
      return '<section class="o-sec card"><h2>' + esc(d.name) + '</h2><fieldset class="fs"><legend class="lab">Working days</legend><div class="days">' + [1, 2, 3, 4, 5, 6].map(function (n) {
        return '<label class="daychk"><input type="checkbox" data-hday="' + d.id + '" value="' + n + '"' + (h.days.indexOf(n) > -1 ? ' checked' : '') + '><span>' + N.DAY.en[n] + '</span></label>';
      }).join('') + '</div><p class="muted small">Sunday: clinic closed.</p></fieldset>' +
      '<div class="sess"><p class="lab">Morning session</p><div class="two-sel"><label><span class="vh">Morning from</span><select class="input" data-hs="' + d.id + ':am:0">' + timeOpts(h.am[0]) + '</select></label><span>to</span><label><span class="vh">Morning to</span><select class="input" data-hs="' + d.id + ':am:1">' + timeOpts(h.am[1]) + '</select></label></div></div>' +
      '<p class="lunch-note">' + ic('clock') + 'Lunch break ' + N.fmtTime(h.am[1]) + ' – ' + N.fmtTime(h.pm[0]) + '</p>' +
      '<div class="sess"><p class="lab">Afternoon session</p><div class="two-sel"><label><span class="vh">Afternoon from</span><select class="input" data-hs="' + d.id + ':pm:0">' + timeOpts(h.pm[0]) + '</select></label><span>to</span><label><span class="vh">Afternoon to</span><select class="input" data-hs="' + d.id + ':pm:1">' + timeOpts(h.pm[1]) + '</select></label></div></div>' +
      '<label class="check"><input type="checkbox" data-hsat="' + d.id + '"' + (h.satHalf ? ' checked' : '') + '><span>Saturday: morning session only</span></label><p class="err" id="herr-' + d.id + '">' + ic('alert') + 'The afternoon must start after the morning ends, and each session must end after it starts.</p></section>';
    }).join('');
    var leaves = c.leave.filter(function (l) { return l.date >= t; }).sort(function (x, y) { return x.date.localeCompare(y.date); });
    var blocks = c.blocks.filter(function (b) { return b.date >= t; }).sort(function (x, y) { return (x.date + x.time).localeCompare(y.date + y.time); });
    var all = N.all();
    return sub('Hours, leave and blocked slots', '<p class="sub">The website offers only slots inside these hours. Changes apply at once.</p>' + docsHtml +
      '<section class="o-sec card"><h2>Leave</h2>' + (leaves.length ? '<ul class="plain-list">' + leaves.map(function (l, i) {
        var clash = all.filter(function (a) { return a.doc === l.doc && a.date === l.date && active(a); });
        return '<li><div><b>' + esc(N.fmtLong(l.date)) + '</b><span>' + esc(docShort(l.doc)) + ' · ' + esc(l.note || 'Leave') + '</span>' + (clash.length ? '<span class="warn-t">' + ic('alert') + clash.length + ' appointment' + (clash.length > 1 ? 's' : '') + ' on this day need moving</span>' : '') + '</div><button type="button" class="btn small danger" data-act="rmleave" data-v="' + esc(l.doc + '|' + l.date) + '">Remove</button></li>';
      }).join('') + '</ul>' : '<p class="muted">No leave coming up.</p>') +
      '<form id="leaveForm" class="addform" novalidate><h3>Add leave</h3><div class="two-col"><div class="field"><label for="lv-doc">Doctor</label><select class="input" id="lv-doc">' + N.DOCTORS.map(function (d) { return '<option value="' + d.id + '">' + esc(d.short) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label for="lv-date">Date</label><input class="input" id="lv-date" type="date" min="' + t + '" data-error="lv-err" aria-invalid="false"></div></div>' +
      '<div class="field"><label for="lv-note">Note (optional)</label><input class="input" id="lv-note" placeholder="Conference, family function"></div><p class="err" id="lv-err">' + ic('alert') + 'Pick a date from today on.</p>' +
      '<button class="btn small" type="submit">' + ic('plus') + 'Add leave</button></form></section>' +
      '<section class="o-sec card"><h2>Blocked slots</h2>' + (blocks.length ? '<ul class="plain-list">' + blocks.map(function (b) {
        return '<li><div><b>' + esc(N.fmtDate(b.date) + ', ' + N.fmtTime(b.time)) + '</b><span>' + esc(docShort(b.doc)) + (b.note ? ' · ' + esc(b.note) : '') + '</span></div><button type="button" class="btn small quiet" data-act="unblock" data-v="' + esc(b.doc + '|' + b.date + '|' + b.time) + '">Unblock</button></li>';
      }).join('') + '</ul>' : '<p class="muted">No blocked slots.</p>') + '<p class="muted small">Block single slots from the Calendar tab.</p></section><p class="saved" id="saved" role="status"></p>');
  }
  function pAreas() {
    var a = N.cfg().areas;
    return sub('Home-visit areas', '<p class="sub">Physiotherapy home visits. Only areas switched on are offered on the website, with this charge on top of the session fee.</p><section class="o-sec card"><ul class="area-list">' + a.map(function (x, i) {
      return '<li><div class="ar-top"><b>' + esc(x.name) + '</b><button type="button" class="iconbtn" data-act="rmarea" data-v="' + i + '" aria-label="Remove ' + esc(x.name) + '">' + ic('x') + '</button></div>' +
        '<div class="ar-bot"><span class="rup"><span aria-hidden="true">\u20B9</span><label class="vh" for="ac-' + i + '">Charge for ' + esc(x.name) + '</label><input class="input" id="ac-' + i + '" type="number" min="0" step="50" inputmode="numeric" data-area="' + i + '" value="' + x.charge + '"></span>' +
        '<label class="switch"><input type="checkbox" role="switch" data-areaon="' + i + '"' + (x.on ? ' checked' : '') + '><span aria-hidden="true"></span>Offered<span class="vh"> for home visits in ' + esc(x.name) + '</span></label></div></li>';
    }).join('') + '</ul>' +
      '<form id="areaForm" class="addform" novalidate><h3>Add an area</h3><div class="two-col"><div class="field"><label for="na-name">Area name</label><input class="input" id="na-name" data-error="na-err" aria-invalid="false"></div><div class="field"><label for="na-charge">Charge (₹)</label><input class="input" id="na-charge" type="number" min="0" step="50" value="400" inputmode="numeric"></div></div>' +
      '<p class="err" id="na-err">' + ic('alert') + 'Enter the area name.</p><button class="btn small" type="submit">' + ic('plus') + 'Add area</button></form></section><p class="saved" id="saved" role="status"></p>');
  }
  function pSettings() {
    var s = N.cfg().settings;
    function radio(name, val, label, desc) { return '<label class="rcard"><input type="radio" name="' + name + '" value="' + val + '"' + (String(s[name]) === String(val) ? ' checked' : '') + '><span class="dot"></span><span><b>' + esc(label) + '</b>' + (desc ? '<small>' + esc(desc) + '</small>' : '') + '</span></label>'; }
    return sub('Booking settings', '<section class="o-sec card"><fieldset class="fs"><legend class="lab big">Consultation fee online</legend><div class="rlist">' +
      radio('payOnline', 'optional', 'Optional', 'Patients choose to pay now or at the clinic') + radio('payOnline', 'required', 'Required', 'Patients pay the consultation fee to confirm') + radio('payOnline', 'off', 'Off', 'Everyone pays at the clinic') + '</div></fieldset></section>' +
      '<section class="o-sec card"><div class="field"><label for="st-win">How far ahead patients can book</label><select class="input" id="st-win" data-set="windowDays">' + [7, 14, 21, 30].map(function (n) { return '<option value="' + n + '"' + (s.windowDays === n ? ' selected' : '') + '>' + n + ' days</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label for="st-not">Minimum notice for a same-day booking</label><select class="input" id="st-not" data-set="noticeMins">' + [[30, '30 minutes'], [60, '1 hour'], [120, '2 hours'], [240, '4 hours']].map(function (n) { return '<option value="' + n[0] + '"' + (s.noticeMins === n[0] ? ' selected' : '') + '>' + n[1] + '</option>'; }).join('') + '</select></div></section>' +
      '<section class="o-sec card"><h2>Demo data</h2><p class="muted">Clears the test bookings and changes made in this browser and brings back the sample data.</p><button type="button" class="btn small danger" data-act="reset">Reset demo data</button></section><p class="saved" id="saved" role="status"></p>');
  }
  var savedT;
  function saved(msg) { var el = document.getElementById('saved'); if (!el) return; el.textContent = msg || 'Saved. The website shows this now.'; el.classList.add('on'); clearTimeout(savedT); savedT = setTimeout(function () { el.classList.remove('on'); }, 2600); }

  /* ---------- sheets ---------- */
  var SH = null;
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    var outside = function (e) { var r = sheet.getBoundingClientRect(); return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom; }, pressedOut = false;
    sheet.addEventListener('pointerdown', function (e) { pressedOut = outside(e); });
    sheet.addEventListener('pointerup', function (e) { if (pressedOut && outside(e)) sheet.close(); });
  }
  sheet.addEventListener('close', function () { SH = null; route(true); });
  function openSheet(html, focusSel) {
    var y = sheet.open ? sheet.querySelector('.sheet-in').scrollTop : 0;
    sheet.innerHTML = '<div class="sheet-in">' + html + '</div>';
    if (!sheet.open) sheet.showModal();
    sheet.querySelector('.sheet-in').scrollTop = y;
    var f = focusSel && sheet.querySelector(focusSel); if (f) f.focus();
  }
  function head(title, extra) { return '<div class="sheet-head"><h1 id="sheetTitle">' + esc(title) + '</h1>' + (extra || '') + '<form method="dialog"><button class="iconbtn" aria-label="Close">' + ic('x') + '</button></form></div>'; }
  function apptSheet(id, focusSel) {
    var a = N.get(id); if (!a) return;
    SH = SH && SH.id === id ? SH : { type: 'appt', id: id, date: null, time: null, done: false, re: false };
    var d = N.doctor(a.doc), due = N.dueAt(a), sts = ['booked', 'confirmed', 'checkedin', 'done', 'noshow', 'cancelled'];
    var pay = (a.paid ? '<tr><th scope="row">Paid online (' + (a.method === 'card' ? 'card' : 'UPI') + ')' + (a.status === 'cancelled' ? '<small>Refund due</small>' : '') + '</th><td>' + rs(a.paid) + '</td></tr>' : '') +
      (a.status === 'done' ? '<tr><th scope="row">Collected at visit</th><td>' + rs(a.collected || 0) + '</td></tr>' : a.status !== 'cancelled' && a.status !== 'noshow' ? '<tr><th scope="row">To collect at visit<small>' + esc(trName(a.tr)) + (a.first && !a.paid ? ' + consultation' : '') + (a.mode === 'home' && !a.paid ? ' + home charge' : '') + '</small></th><td>' + rs(due) + '</td></tr>' : '');
    var re = '';
    if (SH.re) {
      if (!SH.date) SH.date = a.date >= N.today() ? a.date : N.today();
      var days = []; for (var i = 0; i < 21; i++) days.push(N.addDays(N.today(), i));
      var res = N.slots(a.doc, SH.date, { mode: a.mode, ignore: a.id, owner: false });
      if (SH.date === a.date) res.list.forEach(function (s) { if (s.t === a.time) { s.s = 'booked'; s.appt = a; } });
      var L = Object.assign({}, LBL, { mine: a.id });
      re = '<div class="re-box"><div class="dstrip" role="group" aria-label="Pick a date">' + days.map(function (ds) {
        var inf = N.dayInfo(a.doc, ds), dd = N.parse(ds), c = inf.state === 'open' ? N.slots(a.doc, ds, { mode: a.mode, ignore: a.id }).list.filter(function (s) { return s.s === 'free'; }).length : 0;
        var lab = inf.state === 'sunday' ? 'Closed' : inf.state === 'leave' ? 'Leave' : inf.state === 'off' ? 'Off' : c + ' free';
        return '<button type="button" class="dchip' + (inf.state !== 'open' || !c ? ' closed' : '') + '" data-act="redate" data-v="' + ds + '" aria-pressed="' + (SH.date === ds) + '"' + (inf.state !== 'open' ? ' disabled' : '') + ' aria-label="' + esc(N.fmtLong(ds) + ', ' + lab) + '"><span class="dw">' + N.DAY.en[dd.getDay()] + '</span><span class="dd">' + dd.getDate() + '</span><span class="dw">' + N.MON[dd.getMonth()] + '</span><span class="df">' + lab + '</span></button>';
      }).join('') + '</div>' + (res.info.state === 'open' ? N.slotGrid(res, SH.time, L, 'en') : '<p class="slot-closed">' + ic('info') + 'Not working on this day.</p>') +
        '<div class="row"><button type="button" class="btn" data-act="resave"' + (SH.time ? '' : ' disabled') + '>Move to ' + (SH.time ? esc(N.fmtDate(SH.date) + ', ' + N.fmtTime(SH.time)) : '…') + '</button><button type="button" class="btn quiet" data-act="recancel">Cancel</button></div></div>';
    }
    var html = head(a.name, stPill(a)) +
      '<p class="sh-tags"><span class="badge ink num">' + esc(a.id) + '</span>' + badges(a) + (a.src !== 'site' ? '<span class="badge">' + esc(N.SRC[a.src] || '') + '</span>' : '') + '</p>' +
      '<dl class="sh-dl"><div><dt>When</dt><dd><b>' + esc(N.fmtLong(a.date)) + '</b><br>' + N.fmtTime(a.time) + ' – ' + N.fmtTime(endT(a)) + '</dd></div>' +
      '<div><dt>Doctor</dt><dd>' + esc(d.name) + '</dd></div><div><dt>Treatment</dt><dd>' + esc(trName(a.tr)) + (a.first ? ' <span class="badge">First visit</span>' : '') + '</dd></div>' +
      '<div><dt>Visit</dt><dd>' + (a.mode === 'home' ? 'Home visit, ' + esc(a.area) + '<br>' + esc(a.addr) : 'At the clinic') + '</dd></div>' +
      '<div><dt>Phone</dt><dd><span class="num">' + esc(N.fmtPhone(a.phone)) + '</span> <button type="button" class="linkbtn" data-act="call">Call</button></dd></div>' +
      '<div><dt>Patient</dt><dd>' + (a.age ? esc(a.age) + ' yrs' : '') + (a.gender && a.gender !== 'X' ? ', ' + (a.gender === 'F' ? 'female' : 'male') : '') + (a.who === 'family' ? ' · booked by family' : '') + '</dd></div>' +
      (a.note ? '<div><dt>Patient says</dt><dd>“' + esc(a.note) + '”</dd></div>' : '') +
      (a.changed ? '<div><dt>Change</dt><dd>' + esc(a.changed) + '</dd></div>' : '') + '</dl>' +
      '<table class="bill"><tbody>' + pay + '</tbody></table>' +
      '<h2 class="sh-h">Status</h2><div class="seg" role="group" aria-label="Status">' + sts.map(function (s) {
        return '<button type="button" class="segbtn' + (a.status === s ? ' on' : '') + '" data-act="' + (s === 'done' ? 'done' : 'st') + '" data-id="' + a.id + '" data-st="' + s + '" aria-pressed="' + (a.status === s) + '">' + esc(ST[s]) + '</button>';
      }).join('') + '</div>' +
      (SH.done ? '<form class="done-form" id="doneForm" novalidate><div class="field"><label for="dn-amt">Amount collected at the visit (₹)</label><input class="input" id="dn-amt" type="number" min="0" step="50" inputmode="numeric" value="' + (a.status === 'done' ? a.collected || 0 : due) + '"></div><button class="btn" type="submit">' + ic('check') + 'Mark done</button></form>' : '') +
      '<h2 class="sh-h">Reschedule</h2>' + (SH.re ? re : '<button type="button" class="btn quiet block" data-act="reopen"' + (a.status === 'done' || a.status === 'cancelled' ? ' disabled' : '') + '>' + ic('cal') + 'Pick a new slot</button>') +
      '<h2 class="sh-h">Note for the clinic</h2><div class="field"><label class="vh" for="on-' + a.id + '">Note for the clinic</label><textarea class="input" id="on-' + a.id + '" data-onote="' + a.id + '" placeholder="Visible only to the clinic">' + esc(a.ownerNote || '') + '</textarea></div>' +
      '<div class="row"><button type="button" class="btn small ghost" data-act="remind">' + ic('wa') + 'Send WhatsApp reminder</button><button type="button" class="btn small quiet" data-act="pat" data-v="' + N.digits(a.phone) + '">' + ic('user') + 'Patient history</button></div>';
    openSheet(html, focusSel);
  }
  function patSheet(phone) {
    var p = N.patients().filter(function (x) { return x.phone === phone; })[0]; if (!p) return;
    SH = { type: 'pat', phone: phone };
    var ns = p.appts.filter(function (a) { return a.status === 'noshow'; }).length, docs = N.docsFor(phone), notes = N.notes();
    openSheet(head(p.name) +
      '<p class="sh-tags"><span class="badge num">' + esc(N.fmtPhone(p.phone)) + '</span>' + (p.area ? '<span class="badge">' + esc(p.area) + '</span>' : '') + (p.age ? '<span class="badge">' + p.age + ' yrs</span>' : '') + (p.visits >= 2 ? '<span class="badge green">Repeat patient</span>' : '') + '</p>' +
      '<div class="tiles three"><div class="tile"><span>Visits</span><b>' + p.visits + '</b></div><div class="tile"><span>No-shows</span><b>' + ns + '</b></div><div class="tile"><span>Paid</span><b>' + rs(p.spent) + '</b></div></div>' +
      '<h2 class="sh-h">Notes</h2><div class="field"><label class="vh" for="pnote">Notes about ' + esc(p.name) + '</label><textarea class="input" id="pnote" data-pnote="' + phone + '" placeholder="Preferences, history, who to call">' + esc(notes[phone] || '') + '</textarea><p class="hint">Saved as you type. Only the clinic sees this.</p></div>' +
      '<h2 class="sh-h">Visit history</h2><ul class="hist">' + p.appts.map(function (a) {
        return '<li><button type="button" data-act="open" data-id="' + a.id + '"><span><b>' + esc(N.fmtDate(a.date)) + '</b> · ' + N.fmtTime(a.time) + '<br><span class="muted">' + esc(trName(a.tr)) + ' · ' + esc(docShort(a.doc)) + (a.mode === 'home' ? ' · home' : '') + '</span></span>' + stPill(a) + '</button></li>';
      }).join('') + '</ul>' +
      (docs.length ? '<h2 class="sh-h">Documents</h2><ul class="hist">' + docs.map(function (x) { return '<li><a href="index.html#/doc/' + x.id + '?phone=' + phone + '" target="_blank" rel="noopener">' + ic('file') + '<span><b>' + esc(x.title) + '</b><br><span class="muted">' + esc(N.fmtDate(x.date)) + ' · ' + esc(docShort(x.doc)) + '</span></span></a></li>'; }).join('') + '</ul>' : '') +
      '<div class="row"><button type="button" class="btn small ghost" data-act="remind">' + ic('wa') + 'WhatsApp</button><button type="button" class="btn small quiet" data-act="call">' + ic('phone') + 'Call</button></div>');
  }
  function slotSheet(doc, ds, tm) {
    var blk = N.cfg().blocks.filter(function (b) { return b.doc === doc && b.date === ds && b.time === tm; })[0];
    SH = { type: 'slot', doc: doc, date: ds, time: tm };
    var when = N.fmtLong(ds) + ', ' + N.fmtTime(tm), d = N.doctor(doc);
    if (blk) { openSheet(head('Blocked slot') + '<p><b>' + esc(when) + '</b><br>' + esc(d.name) + (blk.note ? ' · ' + esc(blk.note) : '') + '</p><div class="row"><button type="button" class="btn" data-act="unblock" data-v="' + esc(doc + '|' + ds + '|' + tm) + '">Unblock: patients can book it again</button></div>'); return; }
    var trs = [N.CONSULT[doc]].concat(N.TREATMENTS.filter(function (t) { return t.doc === doc; }));
    openSheet(head('Free slot') + '<p><b>' + esc(when) + '</b><br>' + esc(d.name) + '</p>' +
      '<div class="row"><button type="button" class="btn quiet" data-act="block">' + ic('lock') + 'Block this slot</button></div>' +
      '<form id="addForm" class="addform" novalidate><h2 class="sh-h">Add a phone or walk-in booking</h2>' +
      '<div class="field"><label for="ab-name">Patient name</label><input class="input" id="ab-name" autocomplete="off" data-error="ab-e1" aria-invalid="false"><p class="err" id="ab-e1">' + ic('alert') + 'Enter the name.</p></div>' +
      '<div class="field"><label for="ab-phone">Mobile number</label><input class="input" id="ab-phone" type="tel" inputmode="numeric" data-error="ab-e2" aria-invalid="false"><p class="err" id="ab-e2">' + ic('alert') + 'Enter a 10-digit mobile number.</p></div>' +
      '<div class="field"><label for="ab-tr">Treatment</label><select class="input" id="ab-tr">' + trs.map(function (t) { return '<option value="' + t.id + '">' + esc(t.name) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label for="ab-src">Booked by</label><select class="input" id="ab-src"><option value="phone">Phone</option><option value="walkin">Walk-in</option></select></div>' +
      '<button class="btn" type="submit">' + ic('plus') + 'Add booking</button></form>', '#ab-name');
  }
  function addPicker() {
    SH = { type: 'pick' };
    var t = N.today(), opts = [];
    N.DOCTORS.forEach(function (d) { var nf = N.nextFree(d.id); if (nf) opts.push([d, nf]); });
    openSheet(head('Phone booking') + '<p class="muted">Pick the next free slot, or use the Calendar tab to choose any free slot.</p><ul class="hist">' + opts.map(function (o) {
      return '<li><button type="button" data-act="slot" data-doc="' + o[0].id + '" data-date="' + o[1].date + '" data-time="' + o[1].time + '"><span><b>' + esc(o[0].short) + '</b><br><span class="muted">Next free: ' + esc(N.fmtDate(o[1].date) + ', ' + N.fmtTime(o[1].time)) + '</span></span>' + ic('right') + '</button></li>';
    }).join('') + '</ul><a class="btn quiet block" href="#/cal">' + ic('cal') + 'Open the calendar</a>');
  }
  function confirmReset() {
    SH = { type: 'reset' };
    openSheet(head('Reset demo data?') + '<p>This removes the test bookings and settings changed in this browser and restores the sample clinic data. It cannot be undone.</p><form method="dialog" class="row" id="resetForm"><button class="btn quiet" value="" autofocus>Keep my changes</button><button class="btn danger" value="reset">Reset</button></form>');
  }

  /* ---------- events ---------- */
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act], [data-slot]'); if (!el) return;
    if (el.hasAttribute('data-slot') && !el.getAttribute('data-act') && SH && SH.type === 'appt') { SH.time = el.getAttribute('data-slot'); apptSheet(SH.id, '[data-slot="' + SH.time + '"]'); return; }
    var act = el.getAttribute('data-act'), id = el.getAttribute('data-id'), v = el.getAttribute('data-v');
    switch (act) {
      case 'open': SH = null; apptSheet(id); break;
      case 'st':
        if (el.getAttribute('data-st') === 'booked' || el.getAttribute('data-st') !== (N.get(id) || {}).status) setStatus(id, el.getAttribute('data-st'), el.getAttribute('data-st') !== 'done' ? {} : {});
        if (sheet.open && SH && SH.type === 'appt') { SH.done = false; apptSheet(id, '[data-st="' + el.getAttribute('data-st') + '"]'); } else route(true);
        break;
      case 'done':
        if (sheet.open && SH && SH.type === 'appt' && SH.id === id) { SH.done = true; apptSheet(id, '#dn-amt'); }
        else { SH = null; apptSheet(id); SH.done = true; apptSheet(id, '#dn-amt'); }
        break;
      case 'seen': N.update(id, { changeSeen: true }); route(true); break;
      case 'tdoc': S.doc = v; saveS(); route(true, '[data-act="tdoc"][data-v="' + v + '"]'); break;
      case 'apf': S.apf = v; saveS(); route(true, '[data-act="apf"][data-v="' + v + '"]'); break;
      case 'pf': S.pf = v; saveS(); route(true, '[data-act="pf"][data-v="' + v + '"]'); break;
      case 'cdoc': S.calDoc = v; saveS(); route(true, '[data-act="cdoc"][data-v="' + v + '"]'); break;
      case 'wk': S.calWeek = v === '0' ? 0 : S.calWeek + (+v); saveS(); route(true, '[data-act="wk"][data-v="' + v + '"]'); break;
      case 'slot': if (el.getAttribute('data-doc')) slotSheet(el.getAttribute('data-doc'), el.getAttribute('data-date'), el.getAttribute('data-time')); else slotSheet(S.calDoc, el.getAttribute('data-date'), el.getAttribute('data-time')); break;
      case 'block':
        var c = N.cfg(), bl = c.blocks.slice(); bl.push({ doc: SH.doc, date: SH.date, time: SH.time, note: 'Blocked by clinic' }); N.setCfg({ blocks: bl });
        note('Slot blocked. Patients can no longer book it.'); sheet.close(); break;
      case 'unblock':
        var p = v.split('|'); N.setCfg({ blocks: N.cfg().blocks.filter(function (b) { return !(b.doc === p[0] && b.date === p[1] && b.time === p[2]); }) });
        note('Slot unblocked.'); if (sheet.open) sheet.close(); else route(true); break;
      case 'rmleave':
        var q = v.split('|'); N.setCfg({ leave: N.cfg().leave.filter(function (l) { return !(l.doc === q[0] && l.date === q[1]); }) }); route(true); saved('Leave removed. Those slots are open on the website again.'); break;
      case 'rmarea':
        var ar = N.cfg().areas.slice(); ar.splice(+v, 1); N.setCfg({ areas: ar }); route(true); saved('Area removed.'); break;
      case 'pat': patSheet(v); break;
      case 'reopen': SH.re = true; SH.date = null; SH.time = null; apptSheet(SH.id, '.re-box .dchip[aria-pressed="true"]'); break;
      case 'recancel': SH.re = false; apptSheet(SH.id, '[data-act="reopen"]'); break;
      case 'redate': SH.date = v; SH.time = null; apptSheet(SH.id, '.dchip[data-v="' + v + '"]'); break;
      case 'resave':
        var a = N.get(SH.id); if (!a || !SH.time) break;
        N.update(a.id, { date: SH.date, time: SH.time, changed: 'Moved by clinic from ' + N.fmtDate(a.date) + ' ' + N.fmtTime(a.time), changeSeen: true });
        note('Moved to ' + N.fmtDate(SH.date) + ', ' + N.fmtTime(SH.time) + '. The patient sees the new time.'); SH.re = false; apptSheet(a.id); break;
      case 'remind': note('On your own site this sends a WhatsApp reminder from the clinic number.'); break;
      case 'call': note('On your own site this calls the patient from your phone.'); break;
      case 'addnew': addPicker(); break;
      case 'reset': confirmReset(); break;
      case 'tip': var tl = el.closest('.chart').querySelector('.tipline'); if (tl) tl.textContent = el.getAttribute('data-tip'); break;
    }
  });
  document.addEventListener('mouseover', function (e) { var b = e.target.closest && e.target.closest('.bar-col'); if (b) { var tl = b.closest('.chart').querySelector('.tipline'); if (tl) tl.textContent = b.getAttribute('data-tip'); } });
  document.addEventListener('focusin', function (e) { var b = e.target.closest && e.target.closest('.bar-col'); if (b) { var tl = b.closest('.chart').querySelector('.tipline'); if (tl) tl.textContent = b.getAttribute('data-tip'); } });
  sheet.addEventListener('close', function () {
    if (sheet.returnValue === 'reset') { N.reset(); sessionStorage.removeItem('nd-own'); S.doc = 'all'; S.apf = 'upcoming'; S.apdoc = 'all'; S.q = ''; S.pq = ''; S.pf = 'all'; S.calWeek = 0; route(true); note('Demo data reset.'); }
    sheet.returnValue = '';
  });
  var typeT;
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (el.id === 'apq') { S.q = el.value; saveS(); clearTimeout(typeT); typeT = setTimeout(function () { route(true, '#apq'); var f = document.getElementById('apq'); if (f) { f.setSelectionRange(f.value.length, f.value.length); } }, 250); }
    if (el.id === 'pq') { S.pq = el.value; saveS(); clearTimeout(typeT); typeT = setTimeout(function () { route(true, '#pq'); var f = document.getElementById('pq'); if (f) { f.setSelectionRange(f.value.length, f.value.length); } }, 250); }
    if (el.hasAttribute('data-onote')) { N.update(el.getAttribute('data-onote'), { ownerNote: el.value }); }
    if (el.hasAttribute('data-pnote')) { N.setNote(el.getAttribute('data-pnote'), el.value); }
    if (el.getAttribute('aria-invalid') === 'true') { el.setAttribute('aria-invalid', 'false'); var er = document.getElementById(el.getAttribute('data-error')); if (er) er.classList.remove('on'); }
  });
  document.addEventListener('change', function (e) {
    var el = e.target, c = N.cfg();
    if (el.id === 'apdoc') { S.apdoc = el.value; saveS(); route(true, '#apdoc'); return; }
    if (el.hasAttribute('data-fee')) {
      var val = Math.max(0, Math.round(+el.value || 0)), f = el.getAttribute('data-fee');
      if (f === 'consult') { var cs = Object.assign({}, c.consult); cs[el.getAttribute('data-doc')] = val; N.setCfg({ consult: cs }); }
      else { var fs = Object.assign({}, c.fees); fs[f] = val; N.setCfg({ fees: fs }); }
      saved(); return;
    }
    if (el.hasAttribute('data-opt')) { var os = Object.assign({}, c.opts); os[el.getAttribute('data-opt')] = Math.max(0, Math.round(+el.value || 0)); N.setCfg({ opts: os }); saved(); return; }
    if (el.hasAttribute('data-hide')) { var hs = Object.assign({}, c.hidden); hs[el.getAttribute('data-hide')] = !el.checked; N.setCfg({ hidden: hs }); el.closest('.fee-row').classList.toggle('is-hidden', !el.checked); saved(el.checked ? 'Shown on the website.' : 'Hidden from the website. Patients cannot book it online.'); return; }
    if (el.hasAttribute('data-hday') || el.hasAttribute('data-hs') || el.hasAttribute('data-hsat')) {
      var doc = (el.getAttribute('data-hday') || el.getAttribute('data-hs') || el.getAttribute('data-hsat')).split(':')[0];
      var hrs = JSON.parse(JSON.stringify(c.hours)), h = hrs[doc];
      if (el.hasAttribute('data-hday')) { var dn = +el.value; h.days = el.checked ? h.days.concat([dn]).filter(function (x, i, a) { return a.indexOf(x) === i; }).sort() : h.days.filter(function (x) { return x !== dn; }); }
      if (el.hasAttribute('data-hs')) { var p = el.getAttribute('data-hs').split(':'); h[p[1]][+p[2]] = el.value; }
      if (el.hasAttribute('data-hsat')) h.satHalf = el.checked;
      var ok = N.toM(h.am[0]) < N.toM(h.am[1]) && N.toM(h.am[1]) <= N.toM(h.pm[0]) && N.toM(h.pm[0]) < N.toM(h.pm[1]);
      var er = document.getElementById('herr-' + doc); if (er) er.classList.toggle('on', !ok);
      if (!ok) return;
      N.setCfg({ hours: hrs }); saved(); var ln = el.closest('.card').querySelector('.lunch-note'); if (ln) ln.innerHTML = ic('clock') + 'Lunch break ' + N.fmtTime(h.am[1]) + ' – ' + N.fmtTime(h.pm[0]);
      return;
    }
    if (el.hasAttribute('data-area')) { var ar = c.areas.map(function (x) { return Object.assign({}, x); }); ar[+el.getAttribute('data-area')].charge = Math.max(0, Math.round(+el.value || 0)); N.setCfg({ areas: ar }); saved(); return; }
    if (el.hasAttribute('data-areaon')) { var ar2 = c.areas.map(function (x) { return Object.assign({}, x); }); ar2[+el.getAttribute('data-areaon')].on = el.checked; N.setCfg({ areas: ar2 }); saved(el.checked ? 'Area offered on the website.' : 'Area no longer offered for home visits.'); return; }
    if (el.name === 'payOnline' || el.hasAttribute('data-set')) {
      var st = Object.assign({}, c.settings);
      if (el.name === 'payOnline') st.payOnline = el.value; else st[el.getAttribute('data-set')] = +el.value;
      N.setCfg({ settings: st }); saved(); return;
    }
  });
  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (f.id === 'doneForm') {
      e.preventDefault(); var amt = Math.max(0, Math.round(+document.getElementById('dn-amt').value || 0));
      setStatus(SH.id, 'done', { collected: amt }); SH.done = false; apptSheet(SH.id, '[data-st="done"]');
    }
    if (f.id === 'addForm') {
      e.preventDefault();
      var nm = document.getElementById('ab-name'), ph = document.getElementById('ab-phone'), bad = [];
      if (nm.value.trim().length < 2) bad.push([nm, 'ab-e1']);
      if (!N.validPhone(ph.value)) bad.push([ph, 'ab-e2']);
      ['ab-e1', 'ab-e2'].forEach(function (id) { document.getElementById(id).classList.remove('on'); });
      nm.setAttribute('aria-invalid', 'false'); ph.setAttribute('aria-invalid', 'false');
      if (bad.length) { bad.forEach(function (b) { b[0].setAttribute('aria-invalid', 'true'); document.getElementById(b[1]).classList.add('on'); b[0].setAttribute('aria-describedby', b[1]); }); bad[0][0].focus(); return; }
      var digits = N.digits(ph.value), first = !N.all().some(function (a) { return N.digits(a.phone) === digits && a.doc === SH.doc && a.status === 'done'; });
      var a = N.add({ doc: SH.doc, tr: document.getElementById('ab-tr').value, date: SH.date, time: SH.time, mode: 'clinic', area: '', addr: '', name: nm.value.trim(), phone: digits, age: '', gender: '', who: 'self', note: '',
        status: 'confirmed', paid: 0, method: '', collected: 0, src: document.getElementById('ab-src').value, first: first });
      note('Booking added for ' + a.name + '. The slot is now taken on the website.');
      SH = null; apptSheet(a.id);
    }
    if (f.id === 'leaveForm') {
      e.preventDefault(); var dt = document.getElementById('lv-date');
      if (!dt.value || dt.value < N.today()) { dt.setAttribute('aria-invalid', 'true'); dt.setAttribute('aria-describedby', 'lv-err'); document.getElementById('lv-err').classList.add('on'); dt.focus(); return; }
      var lv = N.cfg().leave.slice(), dd = document.getElementById('lv-doc').value;
      if (!lv.some(function (l) { return l.doc === dd && l.date === dt.value; })) lv.push({ doc: dd, date: dt.value, note: document.getElementById('lv-note').value.trim() || 'Leave' });
      N.setCfg({ leave: lv }); route(true); saved('Leave added. The website shows ' + N.doctor(dd).short + ' as on leave that day.');
    }
    if (f.id === 'areaForm') {
      e.preventDefault(); var an = document.getElementById('na-name');
      if (an.value.trim().length < 2) { an.setAttribute('aria-invalid', 'true'); an.setAttribute('aria-describedby', 'na-err'); document.getElementById('na-err').classList.add('on'); an.focus(); return; }
      var ars = N.cfg().areas.slice(); ars.push({ name: an.value.trim(), charge: Math.max(0, Math.round(+document.getElementById('na-charge').value || 0)), on: true });
      N.setCfg({ areas: ars }); route(true); saved('Area added and offered on the website.');
    }
  });

  /* ---------- router and chrome ---------- */
  var TABS = [['today', 'clock', 'Today'], ['appts', 'list', 'Bookings'], ['cal', 'cal', 'Calendar'], ['patients', 'users', 'Patients'], ['manage', 'gear', 'Manage']];
  function route(keep, focusSel) {
    var h = location.hash.replace(/^#\/?/, '').split('/'), pg = h[0] || 'today', html;
    if (pg === 'today') html = pToday(); else if (pg === 'appts') html = pAppts(); else if (pg === 'cal') html = pCal(); else if (pg === 'patients') html = pPatients(); else if (pg === 'manage') html = pManage(h[1]); else { pg = 'today'; html = pToday(); }
    var y = window.scrollY;
    view.innerHTML = html;
    var newCount = N.all().filter(function (a) { return a.status === 'booked' && !isPast(a); }).length;
    document.getElementById('o-tabs').innerHTML = TABS.map(function (t) {
      return '<a href="#/' + t[0] + '"' + (t[0] === pg ? ' aria-current="page"' : '') + '>' + ic(t[1]) + '<span>' + t[2] + '</span>' + (t[0] === 'appts' && newCount ? '<i class="dotc"><span class="vh">, </span>' + newCount + '<span class="vh"> to confirm</span></i>' : '') + '</a>';
    }).join('');
    document.getElementById('o-date').textContent = N.fmtLong(N.today());
    if (keep) { window.scrollTo(0, y); var f = focusSel && view.querySelector(focusSel); if (f) f.focus(); }
    else { window.scrollTo(0, 0); if (route.done) { var h1 = view.querySelector('h1'); if (h1) h1.focus({ preventScroll: true }); } }
    route.done = true;
    document.title = (view.querySelector('h1') || {}).textContent + ' · Neythal front desk (demo owner view)';
  }
  window.addEventListener('hashchange', function () { if (sheet.open) { SH = null; sheet.close(); } route(false); });
  window.addEventListener('storage', function (e) {
    if (!e.key || e.key.indexOf('nd-') !== 0 || document.querySelector('input:focus, textarea:focus, select:focus')) return;
    if (sheet.open && SH && SH.type === 'appt') apptSheet(SH.id); route(true);
  });
  route(false);
})();
