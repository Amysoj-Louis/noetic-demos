/* Ponoli Studio demo: the owner's app. Reads the same localStorage as the customer site; status, payments, prices,
   blocked dates and settings changed here show up on the customer site and its tracking page. */
(function () {
  "use strict";
  var P = window.PN, esc = P.esc, money = P.money, T = P.TODAY;
  var om = document.getElementById("om"), oh = document.getElementById("oh"), tabs = document.getElementById("tabs");
  var sheet = document.getElementById("sheet"), note = document.getElementById("note");
  var st = { bf: "upcoming", bev: "all", q: "", calM: null, calD: T, cq: "", openId: null, custKey: null, resetArm: false };

  var STAGE = ["Booked", "Shoot done", "Editing", "Gallery ready", "Album printed", "Delivered"];
  var ICON = {
    today: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
    bookings: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3.5 6h1M3.5 12h1M3.5 18h1"/>',
    calendar: '<rect x="3" y="5" width="18" height="16"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    editing: '<rect x="3" y="4" width="18" height="16"/><path d="M7 4v16M17 4v16M3 8h4M3 12h4M3 16h4M17 8h4M17 12h4M17 16h4"/>',
    more: '<path d="M4 7h16M4 12h16M4 17h16"/>'
  };
  var TABS = [["today", "Today"], ["bookings", "Bookings"], ["calendar", "Calendar"], ["editing", "Editing"], ["more", "More"]];
  var MORE = [["selections", "Album selections"], ["customers", "Customers"], ["prices", "Packages and prices"], ["blocked", "Blocked dates"], ["reports", "Reports"], ["settings", "Settings"]];

  /* ---------- helpers ---------- */
  function two(n) { return (n < 10 ? "0" : "") + n; }
  function fd(s, o) { return P.fmtDate(s, "en", o || { weekday: "short", day: "numeric", month: "short" }); }
  function evn(id) { return P.ev(id).en; }
  function first(n) { return String(n || "").split(" ")[0]; }
  function who(b) {
    if ((b.ev === "wedding" || b.ev === "prewedding") && b.other) return first(b.name) + " & " + first(b.other);
    if ((b.ev === "birthday" || b.ev === "newborn") && b.other) return first(b.name) + " · " + b.other;
    return b.name;
  }
  function digits(s) { return String(s || "").replace(/\D/g, "").slice(-10); }
  function fnName(fn) { if (fn === "muhurtham") return "Muhurtham"; if (fn === "main") return "Shoot"; var f = P.FNS.filter(function (x) { return x.id === fn; })[0]; return f ? f.en : fn; }
  function galDays(b) { return P.settings()[P.RULES[b.ev].gal]; }
  function pill(b) { return '<span class="pill pill--' + b.status + '">' + STAGE[b.status] + '</span>'; }
  function newTag(b) { return b.src === "site" ? '<span class="tag">New from your site</span>' : ""; }
  function sum(l, f) { return l.reduce(function (s, x) { return s + f(x); }, 0); }
  function showNote(m) { note.textContent = m; note.classList.add("on"); clearTimeout(showNote.t); showNote.t = setTimeout(function () { note.classList.remove("on"); }, 3600); }
  function shootDue(b) { return P.round100((b.total - b.advance) / 2); }
  function cfgText(b) {
    var c = b.cfg, out = [c.video ? "Photo + video" : "Photo only", c.ph + " photographer" + (c.ph > 1 ? "s" : ""), c.hrs + " hrs"];
    if (c.drone) out.push("Drone");
    if (c.lay) out.push(c.lay + " layflat album" + (c.lay > 1 ? "s" : ""));
    if (c.mini) out.push(c.mini + " mini album" + (c.mini > 1 ? "s" : ""));
    (c.ex || []).forEach(function (x) { out.push(x === "led" ? "LED screen" : "Live stream"); });
    return out.join(" · ");
  }
  function agenda(list, from, to) {
    var items = [];
    list.forEach(function (b) {
      (b.plan || []).forEach(function (it) {
        var d = P.addDays(b.date, it.day);
        if (d >= from && d <= to) items.push({ d: d, t: it.t, fn: it.fn, b: b });
      });
    });
    return items.sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : a.t < b.t ? -1 : 1; });
  }
  function agendaRow(it) {
    return '<li><button type="button" class="ag" data-act="open" data-id="' + it.b.id + '"><span class="ag__t mono">' + esc(P.fmtTime(it.t)) + '</span>' +
      '<span class="ag__b"><b>' + esc(fnName(it.fn)) + ' · ' + esc(who(it.b)) + '</b><small>' + esc(it.b.venue) + ', ' + esc(it.b.area) + ' · ' + esc(it.b.pkgName) + '</small></span>' +
      '<span class="ag__s">' + newTag(it.b) + '</span></button></li>';
  }
  function row(b) {
    var p = P.parse(b.date);
    return '<li><button type="button" class="row" data-act="open" data-id="' + b.id + '">' +
      '<span class="row__d"><b>' + p.getDate() + '</b><small>' + p.toLocaleDateString("en-IN", { month: "short" }) + '</small></span>' +
      '<span class="row__m"><b>' + esc(who(b)) + '</b><small>' + esc(evn(b.ev)) + ' · ' + esc(b.pkgName) + '</small><small class="mono">' + esc(b.id) + ' · ' + esc(b.area) + '</small>' +
      '<span class="row__tags">' + newTag(b) + pill(b) + '</span></span>' +
      '<span class="row__r mono">' + money(b.total) + (b.balance ? '<small>Due ' + money(b.balance) + '</small>' : '<small class="ok">Paid</small>') + '</span></button></li>';
  }
  function h1(title, sub) { return '<div class="ph"><h1 tabindex="-1">' + esc(title) + '</h1>' + (sub ? '<p class="mono">' + sub + '</p>' : "") + '</div>'; }
  function back() { return '<a class="back" href="#more">More</a>'; }

  /* ---------- pages ---------- */
  function today(all) {
    var ws = P.weekStart(T), mon = T.slice(0, 7), pays = [];
    all.forEach(function (b) { b.payments.forEach(function (p) { pays.push(p); }); });
    var wk = sum(pays.filter(function (p) { return p.date >= ws && p.date <= T; }), function (p) { return p.amt; });
    var mo = sum(pays.filter(function (p) { return p.date.slice(0, 7) === mon && p.date <= T; }), function (p) { return p.amt; });
    var soon = all.filter(function (b) { return b.date >= T && b.date <= P.addDays(T, 14) && b.status === 0; });
    var collect = sum(soon, function (b) { return Math.min(b.balance, shootDue(b)); });
    var siteNew = all.filter(function (b) { return b.src === "site" && b.status === 0; });
    var sels = all.filter(function (b) { return b.sel && b.sel.sent && b.status === 3; });
    var due = all.filter(function (b) { return (b.status === 1 || b.status === 2) && P.addDays(b.date, galDays(b)) <= P.addDays(T, 3); });
    var todays = agenda(all, T, T), next = agenda(all, P.addDays(T, 1), P.addDays(T, 7));
    var acts = [];
    if (siteNew.length) acts.push(['bookings?f=site', siteNew.length + " new booking" + (siteNew.length > 1 ? "s" : "") + " from your site", "Advance paid. Call to confirm timings."]);
    if (sels.length) acts.push(["selections", sels.length + " album selection" + (sels.length > 1 ? "s" : "") + " received", "Send to the album designer."]);
    if (due.length) acts.push(["editing", due.length + " galler" + (due.length > 1 ? "ies" : "y") + " due in 3 days or overdue", "Finish the edit and mark the gallery ready."]);
    if (soon.length) acts.push(["bookings?f=upcoming", money(collect) + " to collect on shoot days", soon.length + " shoots in the next 14 days."]);
    var days = {};
    next.forEach(function (it) { (days[it.d] = days[it.d] || []).push(it); });
    return { title: "Today", html:
      h1("Today", esc(P.fmtDate(T, "en", { weekday: "long", day: "numeric", month: "long" }))) +
      '<section class="kpis" aria-label="Money"><div class="kpi"><span class="lbl">Received this week</span><b>' + money(wk) + '</b></div>' +
      '<div class="kpi"><span class="lbl">This month</span><b>' + money(mo) + '</b></div>' +
      '<div class="kpi kpi--wide"><span class="lbl">To collect, next 14 days</span><b>' + money(collect) + '</b></div></section>' +
      '<section class="blk"><h2 class="oh2">Needs you</h2>' + (acts.length ? '<ul class="acts">' + acts.map(function (a) {
        return '<li><a href="#' + a[0] + '"><b>' + esc(a[1]) + '</b><small>' + esc(a[2]) + '</small></a></li>'; }).join("") + '</ul>' : '<p class="muted">Nothing waiting.</p>') + '</section>' +
      '<section class="blk"><h2 class="oh2">Shooting today</h2>' + (todays.length ? '<ul class="agl">' + todays.map(agendaRow).join("") + '</ul>' : '<p class="muted">No shoots today.</p>') + '</section>' +
      '<section class="blk"><h2 class="oh2">Next 7 days</h2>' + (next.length ? Object.keys(days).map(function (d) {
        return '<h3 class="dayh mono">' + esc(fd(d)) + '</h3><ul class="agl">' + days[d].map(agendaRow).join("") + '</ul>'; }).join("") : '<p class="muted">Nothing booked.</p>') + '</section>'
    };
  }

  function bookings(all) {
    var q = st.q.trim().toLowerCase(), f = st.bf;
    var list = all.filter(function (b) {
      if (st.bev !== "all" && b.ev !== st.bev) return false;
      if (f === "upcoming" && b.date < T) return false;
      if (f === "site" && b.src !== "site") return false;
      if (f === "editing" && !(b.status >= 1 && b.status <= 4)) return false;
      if (f === "past" && b.date >= T) return false;
      if (q) { var hay = (b.name + " " + b.other + " " + b.id + " " + b.phone + " " + digits(b.phone) + " " + b.venue + " " + b.area).toLowerCase(); if (hay.indexOf(q) < 0) return false; }
      return true;
    }).sort(function (a, b) { var asc = f === "upcoming" || f === "site"; return (a.date < b.date ? -1 : a.date > b.date ? 1 : 0) * (asc ? 1 : -1); });
    var F = [["upcoming", "Upcoming"], ["site", "New from site"], ["editing", "In editing"], ["past", "Past"], ["all", "All"]];
    return { title: "Bookings", html:
      h1("Bookings", all.length + " in the book") +
      '<div class="tools"><label class="fld"><span class="sr">Search bookings</span><input type="search" id="bq" data-act="bq" placeholder="Search name, phone or ID" value="' + esc(st.q) + '"></label>' +
      '<div class="chips" role="group" aria-label="Show">' + F.map(function (x) { return '<button type="button" class="chip" data-act="bf" data-f="' + x[0] + '" aria-pressed="' + (f === x[0]) + '">' + x[1] + '</button>'; }).join("") + '</div>' +
      '<label class="fld fld--inline evsel"><span>Event</span><select id="bev" data-act="bev"><option value="all">All events</option>' + P.EVENTS.map(function (e) { return '<option value="' + e.id + '"' + (st.bev === e.id ? " selected" : "") + '>' + e.en + '</option>'; }).join("") + '</select></label></div>' +
      '<p class="count mono" aria-live="polite">' + list.length + ' booking' + (list.length === 1 ? "" : "s") + '</p>' +
      (list.length ? '<ul class="rows">' + list.map(row).join("") + '</ul>' : '<p class="muted">No bookings match.</p>')
    };
  }

  function calendar(all) {
    if (!st.calM) { st.calM = P.parse(T); st.calM.setDate(1); }
    var m = st.calM, y = m.getFullYear(), mo = m.getMonth(), days = new Date(y, mo + 1, 0).getDate(), lead = (m.getDay() + 6) % 7;
    var cells = "", wN = 0, sN = 0, bN = 0;
    for (var i = 0; i < lead; i++) cells += '<span aria-hidden="true"></span>';
    for (var d = 1; d <= days; d++) {
      var iso = y + "-" + two(mo + 1) + "-" + two(d), L = P.dayLoad(iso, all), blk = P.blockedOn(iso), fnOnly = agenda(all, iso, iso).filter(function (it) { return it.fn !== "muhurtham" && it.fn !== "main"; }).length;
      if (L.wedding) wN++; sN += L.small; if (blk) bN++;
      var lab = [L.wedding ? "wedding: " + who(L.wedding) : "", L.small ? L.small + " other shoot" + (L.small > 1 ? "s" : "") : "", fnOnly ? fnOnly + " function" + (fnOnly > 1 ? "s" : "") : "", blk ? "closed" : ""].filter(Boolean).join(", ");
      cells += '<button type="button" class="oc' + (iso === T ? " oc--today" : "") + (iso === st.calD ? " is-sel" : "") + (blk ? " oc--blk" : "") + (iso < T ? " oc--past" : "") + '" data-act="calD" data-d="' + iso + '" id="c-' + iso + '" aria-pressed="' + (iso === st.calD) + '" aria-label="' + esc(fd(iso, { weekday: "long", day: "numeric", month: "long" })) + (lab ? ": " + esc(lab) : "") + '">' +
        '<b>' + d + '</b><span class="oc__m">' + (L.wedding ? '<i class="mw">W</i>' : "") + (fnOnly ? '<i class="mf"></i>' : "") + new Array(L.small + 1).join('<i class="ms"></i>') + (blk ? '<i class="mx">Closed</i>' : "") + '</span></button>';
    }
    var sel = st.calD, items = agenda(all, sel, sel), blk2 = P.blockedOn(sel), L2 = P.dayLoad(sel, all);
    return { title: "Calendar", html:
      h1("Calendar", wN + " weddings · " + sN + " other shoots · " + bN + " closed") +
      '<div class="ocal"><div class="cal__h"><button type="button" class="ibtn" data-act="calM" data-d="-1" id="ocPrev" aria-label="Previous month">&lsaquo;</button><h2 class="cal__m" aria-live="polite">' +
        m.toLocaleDateString("en-IN", { month: "long", year: "numeric" }) + '</h2><button type="button" class="ibtn" data-act="calM" data-d="1" id="ocNext" aria-label="Next month">&rsaquo;</button></div>' +
      '<div class="ocal__g">' + ["M", "T", "W", "T", "F", "S", "S"].map(function (w) { return '<span class="cal__w" aria-hidden="true">' + w + '</span>'; }).join("") + cells + '</div>' +
      '<ul class="legend"><li><i class="mw">W</i> Wedding</li><li><i class="ms"></i> Other shoot</li><li><i class="mf"></i> Function</li><li><i class="mx">Closed</i></li></ul></div>' +
      '<section class="blk"><h2 class="oh2">' + esc(fd(sel, { weekday: "long", day: "numeric", month: "long" })) + '</h2>' +
        (items.length ? '<ul class="agl">' + items.map(agendaRow).join("") + '</ul>' : '<p class="muted">Nothing on this day.</p>') +
        (sel > T ? (blk2 ? '<div class="blkbox"><p>Closed: ' + esc(blk2.reason) + '. Customers cannot book this date.</p><button type="button" class="btn btn--sm" data-act="unblock" data-d="' + sel + '">Open this date again</button></div>'
          : '<form class="blkbox" id="blkForm"><label class="fld"><span>Close this date for new bookings</span><input id="blkReason" placeholder="Reason, for example family function" maxlength="60"></label>' +
            (L2.wedding || L2.small ? '<p class="hint">Bookings already on this day stay as they are.</p>' : "") + '<button class="btn btn--sm" type="submit">Close this date</button></form>') : "") +
      '</section>'
    };
  }

  function editing(all) {
    var cols = [1, 2, 3, 4, 5].map(function (s) {
      var l = all.filter(function (b) { return b.status === s && (s < 5 || P.diffDays(T, b.log[5] || b.date) <= 45); }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
      return { s: s, l: l };
    });
    return { title: "Editing", html:
      h1("Editing", "From the shoot to the album") +
      '<div class="board">' + cols.map(function (c) {
        return '<section class="col" aria-labelledby="col' + c.s + '"><h2 class="col__h" id="col' + c.s + '"><span>' + STAGE[c.s] + '</span><b class="mono">' + c.l.length + '</b></h2>' +
          (c.l.length ? '<ul class="cards2">' + c.l.map(function (b) { return edCard(b); }).join("") + '</ul>' : '<p class="muted">None</p>') + '</section>';
      }).join("") + '</div>'
    };
  }
  function edCard(b) {
    var since = P.diffDays(T, b.date), dueD = P.addDays(b.date, galDays(b)), late = b.status <= 2 && dueD < T, soon = b.status <= 2 && !late && dueD <= P.addDays(T, 3);
    var nx = P.nextStatus(b), info = "";
    if (b.status <= 2) info = '<small class="' + (late ? "bad" : soon ? "warn" : "") + '">Gallery due ' + esc(fd(dueD)) + (late ? " · late" : "") + '</small>';
    if (b.status === 3) info = b.sel && b.sel.sent ? '<small class="warn">Selection received: ' + b.sel.ids.length + ' photos</small>' : '<small>Waiting for the client to pick' + (b.album ? " album photos" : " favourites") + '</small>';
    if (b.status === 4) info = '<small>Album ready: call to hand over</small>';
    return '<li class="ec"><button type="button" class="ec__a" data-act="open" data-id="' + b.id + '"><b>' + esc(who(b)) + '</b><small>' + esc(evn(b.ev)) + ' · shot ' + esc(fd(b.date)) + ' · day ' + since + '</small>' + info + '</button>' +
      (nx != null ? '<button type="button" class="btn btn--sm btn--block" data-act="adv" data-id="' + b.id + '" id="adv-' + b.id + '">Move to ' + STAGE[nx] + '</button>' : "") + '</li>';
  }

  function more(all) {
    var sels = all.filter(function (b) { return b.sel && b.sel.sent && b.status === 3; }).length;
    var reps = custs(all).filter(function (c) { return c.list.length > 1; }).length;
    var sub = { selections: sels + " waiting", customers: reps + " repeat customers", prices: P.pkgs().filter(function (p) { return p.hidden; }).length + " hidden", blocked: P.blocked().filter(function (b) { return b.date > T; }).length + " upcoming", reports: "Weekly money and shoots", settings: "Hours, areas, advance %" };
    return { title: "More", html: h1("More") + '<ul class="menu2">' + MORE.map(function (m) {
      return '<li><a href="#' + m[0] + '"><b>' + m[1] + '</b><small>' + sub[m[0]] + '</small></a></li>'; }).join("") + '</ul>' };
  }

  function selections(all) {
    var got = all.filter(function (b) { return b.sel && b.sel.sent; }).sort(function (a, b) { return a.sel.at < b.sel.at ? 1 : -1; });
    var waiting = all.filter(function (b) { return b.status === 3 && !(b.sel && b.sel.sent); });
    return { title: "Album selections", html: back() + h1("Album selections", got.length + " received · " + waiting.length + " waiting") +
      (got.length ? '<ul class="sels">' + got.map(function (b) {
        var keys = P.galleryKeys(b.ev);
        return '<li class="selc"><div class="selc__h"><div><b>' + esc(who(b)) + '</b><small class="mono">' + esc(b.id) + ' · ' + esc(evn(b.ev)) + ' · sent ' + esc(fd(b.sel.at)) + '</small></div>' + pill(b) + '</div>' +
          '<p class="mono selc__n">' + b.sel.ids.length + ' of ' + P.pickLimit(b) + ' picked</p><ul class="thumbs">' + b.sel.ids.map(function (i) {
            return '<li><img src="' + P.img(keys[i], 400) + '" width="400" height="400" alt="Frame ' + two(i + 1) + '" loading="lazy"><span class="mono">' + two(i + 1) + '</span></li>'; }).join("") + '</ul>' +
          (b.status === 3 ? '<button type="button" class="btn btn--acc btn--sm" data-act="setSt" data-id="' + b.id + '" data-s="' + P.nextStatus(b) + '" id="mk-' + b.id + '">Mark ' + (b.album ? "album printed" : "delivered") + '</button>' : "") + '</li>';
      }).join("") + '</ul>' : '<p class="muted">No selections yet.</p>') +
      (waiting.length ? '<section class="blk"><h2 class="oh2">Gallery open, waiting for the client</h2><ul class="rows">' + waiting.map(row).join("") + '</ul></section>' : "")
    };
  }

  function custs(all) {
    var m = {};
    all.forEach(function (b) { var k = digits(b.phone); (m[k] = m[k] || { k: k, list: [] }).list.push(b); });
    return Object.keys(m).map(function (k) {
      var c = m[k]; c.list.sort(function (a, b) { return a.date < b.date ? 1 : -1; });
      c.name = c.list[0].name; c.phone = c.list[0].phone; c.area = c.list[0].area; c.value = sum(c.list, function (b) { return b.total; });
      c.paid = sum(c.list, function (b) { return b.paid; }); c.last = c.list[0].date; return c;
    });
  }
  function customers(all) {
    var q = st.cq.trim().toLowerCase();
    var list = custs(all).filter(function (c) { return !q || (c.name + " " + c.phone + " " + c.k + " " + c.area).toLowerCase().indexOf(q) >= 0; })
      .sort(function (a, b) { return (b.list.length > 1) - (a.list.length > 1) || (a.last < b.last ? 1 : -1); });
    return { title: "Customers", html: back() + h1("Customers", list.length + " customers") +
      '<div class="tools"><label class="fld"><span class="sr">Search customers</span><input type="search" id="cq" data-act="cq" placeholder="Search name, phone or area" value="' + esc(st.cq) + '"></label></div>' +
      '<ul class="rows">' + list.map(function (c) {
        return '<li><button type="button" class="row row--c" data-act="cust" data-k="' + c.k + '"><span class="row__m"><b>' + esc(c.name) + '</b><small class="mono">' + esc(c.phone) + ' · ' + esc(c.area) + '</small>' +
          '<span class="row__tags">' + (c.list.length > 1 ? '<span class="tag">Repeat · ' + c.list.length + ' bookings</span>' : "") + '<span class="pill">' + c.list.map(function (b) { return evn(b.ev); }).join(", ") + '</span></span></span>' +
          '<span class="row__r mono">' + money(c.value) + '<small>' + (c.last >= T ? "Next " : "Last ") + esc(fd(c.last, { month: "short", year: "numeric" })) + '</small></span></button></li>';
      }).join("") + '</ul>'
    };
  }

  function prices() {
    var A = P.addons(), list = P.pkgs();
    var keys = ["phWed", "phOther", "hrWed", "hrOther", "vidWed", "vidOther", "drone", "lay", "mini", "nalangu", "nichayam", "mappillai", "reception", "led", "live", "travel"];
    return { title: "Packages and prices", html: back() + h1("Packages and prices", "Changes show on your site at once") +
      '<section class="blk"><h2 class="oh2">Packages</h2><ul class="prl">' + list.map(function (p) {
        return '<li class="pr' + (p.hidden ? " is-hidden" : "") + '"><div class="pr__h"><b>' + esc(p.name) + '</b><small>' + evn(p.ev) + ' · ' + (p.video ? "Photo + video" : "Photo only") + (p.price !== p.basePrice ? ' · was ' + money(p.basePrice) : "") + '</small></div>' +
          '<label class="fld fld--inline pr__in"><span>Price, ₹</span><input type="number" inputmode="numeric" min="1000" step="500" id="pp-' + p.id + '" data-act="pp" data-id="' + p.id + '" value="' + p.price + '"></label>' +
          '<label class="opt opt--tog pr__t" for="ph-' + p.id + '"><span class="opt__l"><span>Show on site</span></span><input type="checkbox" class="sw" id="ph-' + p.id + '" data-act="phide" data-id="' + p.id + '"' + (p.hidden ? "" : " checked") + '></label></li>';
      }).join("") + '</ul></section>' +
      '<section class="blk"><h2 class="oh2">Add-ons and extras</h2><div class="adg">' + keys.map(function (k) {
        return '<label class="fld"><span>' + esc(P.ADDON_LABELS[k]) + ', ₹</span><input type="number" inputmode="numeric" min="0" step="500" id="ad-' + k + '" data-act="ad" data-k="' + k + '" value="' + A[k] + '"></label>';
      }).join("") + '</div></section>'
    };
  }

  function blockedPage(all) {
    var l = P.blocked().filter(function (b) { return b.date > T; });
    return { title: "Blocked dates", html: back() + h1("Blocked dates", "Customers see these as closed") +
      '<form class="blkbox" id="blkForm2"><div class="frow"><label class="fld"><span>Date</span><input type="date" id="bd" min="' + P.addDays(T, 1) + '" required></label>' +
      '<label class="fld"><span>Reason</span><input id="br" placeholder="For example Pongal" maxlength="60"></label></div><button class="btn btn--acc btn--sm" type="submit">Close this date</button></form>' +
      (l.length ? '<ul class="rows">' + l.map(function (b) {
        var L = P.dayLoad(b.date, all);
        return '<li class="row row--s"><span class="row__m"><b>' + esc(fd(b.date, { weekday: "long", day: "numeric", month: "long" })) + '</b><small>' + esc(b.reason || "Closed") + '</small>' +
          (L.wedding || L.small ? '<small class="warn">' + ((L.wedding ? 1 : 0) + L.small) + ' booking(s) already on this day</small>' : "") + '</span>' +
          '<button type="button" class="btn btn--sm" data-act="unblock" data-d="' + b.date + '" id="ub-' + b.date + '">Open again</button></li>';
      }).join("") + '</ul>' : '<p class="muted">No dates blocked.</p>')
    };
  }

  function reports(all) {
    var ws = P.weekStart(T), weeks = [];
    for (var i = 7; i >= 0; i--) { var a = P.addDays(ws, -7 * i); weeks.push({ a: a, z: P.addDays(a, 6), got: 0, n: 0, val: 0 }); }
    all.forEach(function (b) {
      b.payments.forEach(function (p) { weeks.forEach(function (w) { if (p.date >= w.a && p.date <= w.z && p.date <= T) w.got += p.amt; }); });
      weeks.forEach(function (w) { if (b.date >= w.a && b.date <= w.z) { w.n++; w.val += b.total; } });
    });
    var maxG = Math.max.apply(null, weeks.map(function (w) { return w.got; }).concat([1])), maxN = Math.max.apply(null, weeks.map(function (w) { return w.n; }).concat([1]));
    function bars(key, max, fmt) {
      return '<div class="bars" role="img" aria-label="' + esc(weeks.map(function (w) { return fd(w.a, { day: "numeric", month: "short" }) + ": " + fmt(w[key]); }).join(", ")) + '">' + weeks.map(function (w, i) {
        return '<div class="bar2' + (i === weeks.length - 1 ? " bar2--now" : "") + '"><span class="bar2__v mono">' + fmt(w[key], true) + '</span><span class="bar2__c"><i style="height:' + Math.round(100 * w[key] / max) + '%"></i></span><span class="bar2__l mono">' + fd(w.a, { day: "numeric", month: "short" }) + '</span></div>';
      }).join("") + '</div>';
    }
    var byPkg = {}, byEv = {};
    all.forEach(function (b) { (byPkg[b.pkgName] = byPkg[b.pkgName] || { n: 0, v: 0 }); byPkg[b.pkgName].n++; byPkg[b.pkgName].v += b.total; byEv[b.ev] = (byEv[b.ev] || 0) + 1; });
    var top = Object.keys(byPkg).map(function (k) { return { k: k, n: byPkg[k].n, v: byPkg[k].v }; }).sort(function (a, b) { return b.v - a.v; }).slice(0, 6), maxV = top.length ? top[0].v : 1;
    var upcoming = all.filter(function (b) { return b.date >= T; }), weds = all.filter(function (b) { return b.ev === "wedding"; });
    function k(n) { return n >= 100000 ? (n / 100000).toFixed(1).replace(/\.0$/, "") + "L" : n >= 1000 ? Math.round(n / 1000) + "k" : String(n); }
    return { title: "Reports", html: back() + h1("Reports", "Last 8 weeks, this week on the right") +
      '<section class="kpis"><div class="kpi"><span class="lbl">Booked ahead</span><b>' + money(sum(upcoming, function (b) { return b.total; })) + '</b><small>' + upcoming.length + ' shoots</small></div>' +
      '<div class="kpi"><span class="lbl">Balance still to come</span><b>' + money(sum(upcoming, function (b) { return b.balance; })) + '</b></div>' +
      '<div class="kpi kpi--wide"><span class="lbl">Average wedding</span><b>' + money(weds.length ? sum(weds, function (b) { return b.total; }) / weds.length : 0) + '</b></div></section>' +
      '<section class="blk"><h2 class="oh2">Money received per week</h2>' + bars("got", maxG, function (v, s) { return s ? (v ? "₹" + k(v) : "") : money(v); }) + '</section>' +
      '<section class="blk"><h2 class="oh2">Shoots per week</h2>' + bars("n", maxN, function (v, s) { return s ? (v || "") : v + " shoots"; }) + '</section>' +
      '<section class="blk"><h2 class="oh2">Top packages by value</h2><ul class="hbars">' + top.map(function (t) {
        return '<li><span class="hb__l">' + esc(t.k) + ' <small class="mono">×' + t.n + '</small></span><span class="hb__c"><i style="width:' + Math.round(100 * t.v / maxV) + '%"></i></span><span class="hb__v mono">' + money(t.v) + '</span></li>';
      }).join("") + '</ul></section>' +
      '<section class="blk"><h2 class="oh2">Bookings by event</h2><ul class="hbars">' + P.EVENTS.map(function (e) {
        var n = byEv[e.id] || 0; return '<li><span class="hb__l">' + e.en + '</span><span class="hb__c"><i style="width:' + Math.round(100 * n / all.length) + '%"></i></span><span class="hb__v mono">' + n + '</span></li>';
      }).join("") + '</ul></section>'
    };
  }

  function settings() {
    var S = P.settings();
    return { title: "Settings", html: back() + h1("Settings", "Your site uses these at once") +
      '<form class="form setf" id="setForm">' +
      '<fieldset class="blk"><legend class="oh2">Studio hours</legend><div class="frow"><label class="fld"><span>Monday to Saturday</span><input id="sHw" value="' + esc(S.hoursWeek) + '" maxlength="40"></label>' +
      '<label class="fld"><span>Sunday</span><input id="sHs" value="' + esc(S.hoursSun) + '" maxlength="40"></label></div></fieldset>' +
      '<fieldset class="blk"><legend class="oh2">Booking rules</legend><div class="frow">' +
        '<label class="fld"><span>Advance to block a date, %</span><input type="number" id="sAdv" min="10" max="50" step="5" inputmode="numeric" value="' + S.adv + '"></label>' +
        '<label class="fld"><span>Other shoots per day</span><select id="sSmall">' + [1, 2, 3].map(function (n) { return '<option' + (S.smallPerDay === n ? " selected" : "") + '>' + n + '</option>'; }).join("") + '</select></label>' +
        '<label class="fld"><span>Album photos a client can pick</span><input type="number" id="sPick" min="4" max="15" inputmode="numeric" value="' + S.pickLimit + '"></label>' +
        '<label class="fld"><span>Gallery ready in, days (wedding)</span><input type="number" id="sGw" min="5" max="60" inputmode="numeric" value="' + S.galleryWed + '"></label>' +
        '<label class="fld"><span>Gallery ready in, days (other)</span><input type="number" id="sGs" min="2" max="30" inputmode="numeric" value="' + S.gallerySmall + '"></label>' +
      '</div><p class="hint">One wedding a day is fixed: on a wedding day the whole team is at the wedding.</p></fieldset>' +
      '<fieldset class="blk"><legend class="oh2">Areas you cover</legend><div class="areas">' + P.AREAS.map(function (a, i) {
        return '<label class="ck"><input type="checkbox" id="ar' + i + '" data-area="' + esc(a) + '"' + (S.areasOff.indexOf(a) < 0 ? " checked" : "") + '><span>' + esc(a) + '</span></label>'; }).join("") +
        '<label class="ck"><input type="checkbox" id="arOut"' + (S.outside ? " checked" : "") + '><span>Outside Trichy (travel fee from Prices)</span></label></div></fieldset>' +
      '<button class="btn btn--acc btn--block" type="submit">Save settings</button></form>' +
      '<section class="blk"><h2 class="oh2">Demo data</h2><p class="hint">Clears test bookings and every change made in this demo on this phone.</p>' +
      '<button type="button" class="btn btn--sm" data-act="reset" id="resetBtn">' + (st.resetArm ? "Tap again to clear everything" : "Reset demo data") + '</button></section>'
    };
  }

  /* ---------- booking sheet ---------- */
  function openSheet(id) {
    st.openId = id; st.custKey = null; paintSheet();
    if (!sheet.open) sheet.showModal();
  }
  function paintSheet() {
    var b = P.booking(st.openId); if (!b) return;
    var nx = P.nextStatus(b), steps = P.steps(b), plan = (b.plan || []).slice().sort(function (x, y) { return x.day - y.day || (x.t < y.t ? -1 : 1); });
    var dueAmt = b.status === 0 ? Math.min(b.balance, shootDue(b)) : b.balance;
    var keys = P.galleryKeys(b.ev);
    sheet.innerHTML = '<div class="sh"><div class="sh__top"><div><p class="mono sh__id">' + esc(b.id) + ' · ' + esc(evn(b.ev)) + '</p><h2 id="sheetTitle">' + esc(who(b)) + '</h2>' + newTag(b) + '</div>' +
      '<button type="button" class="ibtn" data-act="close" aria-label="Close">&times;</button></div>' +
      '<section class="sh__sec"><h3 class="oh3">Stage</h3><ol class="stg">' + steps.map(function (i) {
        return '<li class="' + (i < b.status ? "done" : i === b.status ? "now" : "") + '"' + (i === b.status ? ' aria-current="step"' : "") + '><span>' + STAGE[i] + '</span>' + (b.log[i] && i <= b.status ? '<small class="mono">' + esc(fd(b.log[i], { day: "numeric", month: "short" })) + '</small>' : "") + '</li>';
      }).join("") + '</ol>' +
      '<div class="sh__row">' + (nx != null ? '<button type="button" class="btn btn--acc btn--sm" data-act="adv" data-id="' + b.id + '" id="sAdvBtn">Move to ' + STAGE[nx] + '</button>' : '<span class="muted">All done.</span>') +
      '<label class="fld fld--inline"><span class="sr">Set stage</span><select id="sSt" data-act="setSel" data-id="' + b.id + '">' + steps.map(function (i) { return '<option value="' + i + '"' + (i === b.status ? " selected" : "") + '>' + STAGE[i] + '</option>'; }).join("") + '</select></label></div>' +
      '<p class="hint">The client sees this stage on the tracking page.</p></section>' +
      '<section class="sh__sec"><h3 class="oh3">When</h3><ul class="plist">' + plan.map(function (it) {
        return '<li><span>' + esc(fnName(it.fn)) + '</span><span class="mono">' + esc(fd(P.addDays(b.date, it.day))) + ' · ' + esc(P.fmtTime(it.t)) + '</span></li>'; }).join("") + '</ul>' +
      '<p class="sh__p">' + esc(b.venue) + ', ' + esc(b.area) + '</p></section>' +
      '<section class="sh__sec"><h3 class="oh3">Client</h3><p class="sh__p">' + esc(b.name) + (b.other ? '<br><span class="muted">' + (b.ev === "wedding" || b.ev === "prewedding" ? "Partner" : "Child") + ': ' + esc(b.other) + '</span>' : "") +
        '<br><span class="mono">' + esc(b.phone) + '</span>' + (b.email ? '<br>' + esc(b.email) : "") + '</p>' +
        '<div class="sh__row"><button type="button" class="btn btn--sm" data-act="demoCall">Call</button><button type="button" class="btn btn--sm" data-act="demoWa">WhatsApp</button></div></section>' +
      '<section class="sh__sec"><h3 class="oh3">Package</h3><p class="sh__p"><b>' + esc(b.pkgName) + '</b><br><span class="muted">' + esc(cfgText(b)) + '</span>' +
        (b.cfg.fns && b.cfg.fns.length ? '<br><span class="muted">Functions: ' + b.cfg.fns.map(fnName).join(", ") + '</span>' : "") + '</p></section>' +
      '<section class="sh__sec"><h3 class="oh3">Money</h3><dl class="lines">' + b.payments.map(function (p) {
        return '<div><dt>' + esc(p.kind) + ' <small class="mono">' + esc(fd(p.date, { day: "numeric", month: "short" })) + '</small></dt><dd>' + money(p.amt) + '</dd></div>'; }).join("") +
        '<div class="lines__t"><dt>Total</dt><dd>' + money(b.total) + '</dd></div><div class="lines__t"><dt>Balance</dt><dd>' + money(b.balance) + '</dd></div></dl>' +
        (b.balance ? '<form class="payf" id="payF"><div class="frow"><label class="fld"><span>Amount received, ₹</span><input type="number" id="payAmt" inputmode="numeric" min="100" max="' + b.balance + '" value="' + dueAmt + '"></label>' +
          '<label class="fld"><span>For</span><select id="payKind"><option' + (b.status === 0 ? " selected" : "") + '>Shoot day</option><option' + (b.status > 0 ? " selected" : "") + '>Balance</option><option>Other</option></select></label></div>' +
          '<button class="btn btn--sm btn--block" type="submit">Record payment</button></form>' : '<p class="ok">Fully paid.</p>') + '</section>' +
      (b.sel && b.sel.sent ? '<section class="sh__sec"><h3 class="oh3">Album selection · ' + b.sel.ids.length + ' photos · ' + esc(fd(b.sel.at)) + '</h3><ul class="thumbs">' + b.sel.ids.map(function (i) {
        return '<li><img src="' + P.img(keys[i], 400) + '" width="400" height="400" alt="Frame ' + two(i + 1) + '" loading="lazy"><span class="mono">' + two(i + 1) + '</span></li>'; }).join("") + '</ul></section>'
        : b.status === 3 ? '<section class="sh__sec"><h3 class="oh3">Album selection</h3><p class="muted">Gallery is open. Waiting for the client to pick.</p></section>' : "") +
      '<section class="sh__sec"><h3 class="oh3"><label for="notes">Notes</label></h3><textarea class="ta" id="notes" data-act="notes" data-id="' + b.id + '" rows="3" placeholder="Only you see this">' + esc(b.notes || "") + '</textarea></section></div>';
  }
  function paintCust() {
    var c = custs(P.bookings()).filter(function (x) { return x.k === st.custKey; })[0]; if (!c) return;
    sheet.innerHTML = '<div class="sh"><div class="sh__top"><div><p class="mono sh__id">' + esc(c.phone) + ' · ' + esc(c.area) + '</p><h2 id="sheetTitle">' + esc(c.name) + '</h2>' +
      (c.list.length > 1 ? '<span class="tag">Repeat customer</span>' : "") + '</div><button type="button" class="ibtn" data-act="close" aria-label="Close">&times;</button></div>' +
      '<section class="kpis kpis--2"><div class="kpi"><span class="lbl">Booked with you</span><b>' + money(c.value) + '</b></div><div class="kpi"><span class="lbl">Paid</span><b>' + money(c.paid) + '</b></div></section>' +
      '<section class="sh__sec"><h3 class="oh3">History</h3><ul class="rows">' + c.list.map(row).join("") + '</ul></section></div>';
  }

  /* ---------- router ---------- */
  var soft = false;
  function route() {
    var h = location.hash.replace(/^#/, ""), path = h.split("?")[0] || "today", q = {};
    if (h.indexOf("?") > 0) h.split("?")[1].split("&").forEach(function (kv) { var p = kv.split("="); q[p[0]] = p[1]; });
    if (q.f) { st.bf = q.f; history.replaceState(null, "", "#" + path); }
    var all = P.bookings(), view;
    switch (path) {
      case "today": view = today(all); break;
      case "bookings": view = bookings(all); break;
      case "calendar": view = calendar(all); break;
      case "editing": view = editing(all); break;
      case "more": view = more(all); break;
      case "selections": view = selections(all); break;
      case "customers": view = customers(all); break;
      case "prices": view = prices(); break;
      case "blocked": view = blockedPage(all); break;
      case "reports": view = reports(all); break;
      case "settings": view = settings(); break;
      default: view = today(all); path = "today";
    }
    var tab = MORE.some(function (m) { return m[0] === path; }) ? "more" : path;
    var focusId = soft && document.activeElement && document.activeElement.id, y = window.scrollY;
    var siteNew = all.filter(function (b) { return b.src === "site" && b.status === 0; }).length;
    oh.innerHTML = '<a class="oh__logo" href="index.html" aria-label="Open the customer site"><b>PONOLI</b><span>Owner</span></a>' +
      '<a class="oh__new" href="#bookings?f=site"' + (siteNew ? "" : " hidden") + '><b class="mono">' + siteNew + '</b> new from your site</a>';
    tabs.innerHTML = TABS.map(function (t) {
      return '<a href="#' + t[0] + '"' + (t[0] === tab ? ' aria-current="page"' : "") + '><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4">' + ICON[t[0]] + '</svg>' + t[1] + '</a>';
    }).join("");
    om.innerHTML = view.html;
    document.title = view.title + " · Ponoli Studio owner";
    if (sheet.open) { if (st.custKey && !st.openId) paintCust(); else paintSheet(); }
    if (soft) { window.scrollTo(0, y); var f = focusId && document.getElementById(focusId); if (f) f.focus({ preventScroll: true }); }
    else { window.scrollTo(0, 0); var hh = om.querySelector("h1"); if (hh) hh.focus({ preventScroll: true }); }
    soft = false;
  }
  function rerender() { soft = true; route(); }

  /* ---------- events ---------- */
  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-act]"); if (!el) return;
    var a = el.dataset.act, id = el.dataset.id;
    if (a === "open") { openSheet(id); return; }
    if (a === "close") { sheet.close(); return; }
    if (a === "cust") { st.custKey = el.dataset.k; st.openId = null; paintCust(); if (!sheet.open) sheet.showModal(); return; }
    if (a === "adv") {
      var b = P.booking(id), nx = P.nextStatus(b); if (nx == null) return;
      P.setStatus(id, nx); rerender(); showNote(who(b) + ": moved to " + STAGE[nx] + ". The client's tracking page shows it now.");
      var nb = document.getElementById(el.id); if (nb) nb.focus(); return;
    }
    if (a === "setSt") { var b2 = P.booking(id); P.setStatus(id, +el.dataset.s); rerender(); showNote(who(b2) + ": " + STAGE[+el.dataset.s] + "."); return; }
    if (a === "bf") { st.bf = el.dataset.f; rerender(); return; }
    if (a === "calM") { st.calM.setMonth(st.calM.getMonth() + +el.dataset.d); rerender(); return; }
    if (a === "calD") { st.calD = el.dataset.d; rerender(); return; }
    if (a === "unblock") { P.setBlocked(P.blocked().filter(function (x) { return x.date !== el.dataset.d; })); rerender(); showNote(fd(el.dataset.d) + " is open for bookings again."); return; }
    if (a === "demoCall" || a === "demoWa") { showNote("On your own app this " + (a === "demoCall" ? "calls" : "opens WhatsApp with") + " the client."); return; }
    if (a === "reset") {
      if (!st.resetArm) { st.resetArm = true; rerender(); return; }
      P.reset(); st.resetArm = false; rerender(); showNote("Demo data cleared."); return;
    }
  });
  document.addEventListener("change", function (e) {
    var el = e.target, a = el.dataset && el.dataset.act; if (!a) return;
    if (a === "bev") { st.bev = el.value; rerender(); return; }
    if (a === "setSel") { P.setStatus(el.dataset.id, +el.value); rerender(); showNote("Stage set to " + STAGE[+el.value] + ". The client's tracking page shows it now."); return; }
    if (a === "pp") { var v = Math.max(1000, Math.round(+el.value || 0)), p = P.pkg(el.dataset.id); P.setPkg(p.id, { price: v }); rerender(); showNote(p.name + " now shows " + money(v) + " on your site."); return; }
    if (a === "phide") { var p2 = P.pkg(el.dataset.id); P.setPkg(p2.id, { hidden: !el.checked }); rerender(); showNote(p2.name + (el.checked ? " is back on your site." : " is hidden from your site.")); return; }
    if (a === "ad") { var v2 = Math.max(0, Math.round(+el.value || 0)); P.setAddon(el.dataset.k, v2); showNote(P.ADDON_LABELS[el.dataset.k] + ": " + money(v2) + " on your site."); return; }
    if (a === "notes") { P.setNotes(el.dataset.id, el.value); showNote("Note saved."); return; }
  });
  var qt;
  document.addEventListener("input", function (e) {
    var el = e.target;
    if (el.id === "bq" || el.id === "cq") { st[el.id === "bq" ? "q" : "cq"] = el.value; clearTimeout(qt); qt = setTimeout(rerender, 180); }
  });
  document.addEventListener("submit", function (e) {
    var f = e.target; e.preventDefault();
    if (f.id === "payF") {
      var b = P.booking(st.openId), amt = Math.round(+document.getElementById("payAmt").value || 0), kind = document.getElementById("payKind").value;
      if (amt <= 0) { document.getElementById("payAmt").focus(); return; }
      amt = Math.min(amt, b.balance); P.addPayment(b.id, amt, kind); rerender(); showNote(money(amt) + " recorded for " + who(b) + "."); return;
    }
    if (f.id === "blkForm" || f.id === "blkForm2") {
      var d = f.id === "blkForm" ? st.calD : document.getElementById("bd").value, r = (document.getElementById(f.id === "blkForm" ? "blkReason" : "br").value || "").trim() || "Closed";
      if (!d || d <= T) { var bd = document.getElementById("bd"); if (bd) bd.focus(); return; }
      var l = P.blocked().filter(function (x) { return x.date !== d; }); l.push({ date: d, reason: r }); P.setBlocked(l); rerender(); showNote(fd(d) + " is closed. Customers can no longer book it."); return;
    }
    if (f.id === "setForm") {
      var off = []; f.querySelectorAll("[data-area]").forEach(function (c) { if (!c.checked) off.push(c.dataset.area); });
      function num(id, lo, hi, def) { var v = Math.round(+document.getElementById(id).value); return isNaN(v) ? def : Math.min(hi, Math.max(lo, v)); }
      var S = P.settings();
      P.setSettings({ hoursWeek: document.getElementById("sHw").value.trim() || S.hoursWeek, hoursSun: document.getElementById("sHs").value.trim() || S.hoursSun,
        adv: num("sAdv", 10, 50, S.adv), smallPerDay: +document.getElementById("sSmall").value, pickLimit: num("sPick", 4, 15, S.pickLimit),
        galleryWed: num("sGw", 5, 60, S.galleryWed), gallerySmall: num("sGs", 2, 30, S.gallerySmall), areasOff: off, outside: document.getElementById("arOut").checked });
      rerender(); showNote("Settings saved. Your site uses them now."); return;
    }
  });
  sheet.addEventListener("click", function (e) { if (e.target === sheet) sheet.close(); });
  sheet.addEventListener("close", function () { var id = st.openId; st.openId = null; st.custKey = null; var b = id && om.querySelector('[data-act="open"][data-id="' + id + '"]'); if (b) b.focus(); });
  window.addEventListener("hashchange", function () { if (sheet.open) sheet.close(); route(); });
  window.addEventListener("storage", function (e) { if (e.key && e.key.indexOf(P.KEY) === 0) rerender(); });
  route();
})();
