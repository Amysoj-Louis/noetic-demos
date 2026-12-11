/* Sopaan Classes owner app: today, attendance, admissions, enquiries and demo classes, fees, batches,
   students, announcements, reports and settings. Reads and writes the same store as the customer site. */
(function () {
  "use strict";
  var S = window.SOP, money = S.money, T = S.TODAY;
  var $ = function (q, r) { return (r || document).querySelector(q); }, $$ = function (q, r) { return Array.prototype.slice.call((r || document).querySelectorAll(q)); };
  var app = $("#app"), sheet = $("#sheet");
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function fmt(d, o) { return S.fmt(d, o); }
  function title(c) { return c.title.en; }
  function cls(c) { return c === "other" || c === "skill" ? "College / other" : "Class " + c; }
  function board(b) { return b === "UP" ? "UP Board" : b || ""; }
  function range(b) { return S.t12(b.t) + " to " + S.t12(S.tEnd(b.t, b.m)); }
  var DAYS = { MWF: "Mon, Wed, Fri", TTS: "Tue, Thu, Sat", SS: "Sat, Sun" };
  var ST = { new: "New", verified: "Fee verified", added: "Added to batch", started: "Classes started", cancelled: "Cancelled" };
  var STC = { new: "pill--gold", verified: "", added: "", started: "pill--ok", cancelled: "pill--bad" };
  var DST = { demo: ["Booked", "Attended", "Joined", "Not joined", "No-show"], call: ["To call", "Called", "Demo booked", "Not interested"] };
  function dueLabel(i) { var n = S.diff(i.due); if (n < 0) return '<span class="due due--bad">' + (-n) + (n === -1 ? " day" : " days") + " overdue</span>"; if (n === 0) return '<span class="due due--warn">Due today</span>'; return '<span class="due">Due ' + fmt(i.due, { wd: true }) + "</span>"; }
  function siteBadge(x) { return x.site ? '<span class="newsite">New from your site</span>' : ""; }
  function snack(msg, long) { var n = $("#snack"); var host = sheet.open ? sheet : document.body; if (n.parentNode !== host) host.appendChild(n); n.innerHTML = msg; n.classList.add("show"); clearTimeout(snack.tm); snack.tm = setTimeout(function () { n.classList.remove("show"); }, long ? 7000 : 3800); }
  var lastFocus = null;
  function openSheet(t, html, bind) {
    lastFocus = document.activeElement;
    $("#sheetTitle").textContent = t; $("#sheetBody").innerHTML = html;
    if (!sheet.open) sheet.showModal();
    $("#sheetBody").scrollTop = 0; sheet.scrollTop = 0;
    if (bind) bind($("#sheetBody"));
  }
  function closeSheet() { if (sheet.open) sheet.close(); }
  sheet.addEventListener("close", function () { if (lastFocus && lastFocus.isConnected) lastFocus.focus(); });
  $("#sheetX").onclick = closeSheet;
  sheet.addEventListener("click", function (e) { if (e.target === sheet) closeSheet(); });
  function demoNote(what) { snack("Demo: on your own app this " + what + "."); }
  function payments() { var out = []; S.data().enrol.forEach(function (e) { e.sched.forEach(function (i) { if (i.paid && i.on) out.push({ e: e, i: i }); }); }); return out; }
  function weekStart(o) { var d = S.at(o || 0), dow = (d.getDay() + 6) % 7; return S.off((o || 0) - dow); }
  function seg(items, cur) { return '<div class="seg seg--full" role="group">' + items.map(function (x) { return '<a href="' + x[0] + '"' + (x[1] === cur ? ' aria-current="page"' : "") + ">" + x[2] + "</a>"; }).join("") + "</div>"; }
  function chips(list, cur, attr) { return '<div class="chips chips--scroll" role="group" aria-label="Filter">' + list.map(function (x) { return '<button type="button" class="chip" data-' + attr + '="' + x[0] + '" aria-pressed="' + (cur === x[0]) + '">' + x[1] + (x[2] != null ? ' <span class="chip__n">' + x[2] + "</span>" : "") + "</button>"; }).join("") + "</div>"; }

  /* ---------- TODAY ---------- */
  var schedDay = T;
  var V = {};
  V.today = function () {
    var c = S.data(), now = new Date();
    var ws = weekStart(), ms = S.iso(new Date(now.getFullYear(), now.getMonth(), 1));
    var pays = payments(), wk = pays.filter(function (p) { return p.i.on >= ws && p.i.on <= T; }), mo = pays.filter(function (p) { return p.i.on >= ms && p.i.on <= T; });
    var sum = function (l) { return l.reduce(function (a, p) { return a + p.i.amt; }, 0); };
    var admMonth = c.enrol.filter(function (e) { return e.date >= ms && e.status !== "cancelled"; }).length;
    var newAdm = c.enrol.filter(function (e) { return e.status === "new"; });
    var demosToday = c.demos.filter(function (d) { return d.type === "demo" && d.date === T && d.status === "Booked"; });
    var follow = c.demos.filter(function (d) { return (d.type === "demo" && d.status === "Attended") || (d.type === "call" && d.status === "To call"); });
    var od = c.enrol.filter(function (e) { return e.next && S.diff(e.next.due) < 0; }), odSum = od.reduce(function (a, e) { return a + e.next.amt; }, 0);
    var site = c.enrol.filter(function (e) { return e.site; }).map(function (e) { return { k: "a", x: e }; }).concat(c.demos.filter(function (d) { return d.site; }).map(function (d) { return { k: "d", x: d }; })).sort(function (a, b) { return b.x.at - a.x.at; }).slice(0, 5);
    var todays = c.batches.filter(function (b) { return S.meetsOn(b, T); }).sort(function (a, b) { return a.t < b.t ? -1 : 1; });
    var hr = now.getHours(), greet = hr < 12 ? "Good morning" : hr < 17 ? "Good afternoon" : "Good evening";
    var act = [
      [newAdm.length, "new admission" + (newAdm.length === 1 ? "" : "s") + " to verify", "#admissions/f/new"],
      [demosToday.length, "demo class" + (demosToday.length === 1 ? "" : "es") + " today", "#enquiries/f/up"],
      [follow.length, "enquir" + (follow.length === 1 ? "y" : "ies") + " to follow up", "#enquiries"],
      [od.length, "fee" + (od.length === 1 ? "" : "s") + " overdue · " + money(odSum), "#fees"]
    ].filter(function (a) { return a[0] > 0; });
    app.innerHTML = '<h1 tabindex="-1" class="oh1">' + greet + '</h1><p class="osub">' + S.WDL.en[S.at(0).getDay()] + ", " + fmt(T) + "</p>" +
      '<div class="kpis">' +
        '<div class="kpi"><span>Fees this week</span><b>' + money(sum(wk)) + "</b><small>" + wk.length + " payments</small></div>" +
        '<div class="kpi"><span>Fees this month</span><b>' + money(sum(mo)) + "</b><small>" + mo.length + " payments</small></div>" +
        '<div class="kpi"><span>Admissions this month</span><b>' + admMonth + "</b><small>across all batches</small></div>" +
        '<div class="kpi"><span>Classes today</span><b>' + todays.length + "</b><small>" + demosToday.length + " demo " + (demosToday.length === 1 ? "class" : "classes") + "</small></div></div>" +
      (site.length ? '<section class="ocard ocard--new"><h2 class="oh2">New from your site</h2><ul class="rows">' + site.map(function (s) {
        var x = s.x;
        if (s.k === "a") return '<li><a class="row" href="#admissions/id/' + x.id + '"><span class="row__m"><b>' + esc(x.name) + '</b><span>Admission · ' + x.batch + " · " + money(x.sched[0].amt) + ' paid</span></span><span class="pill ' + STC[x.status] + '">' + ST[x.status] + "</span></a></li>";
        return '<li><a class="row" href="#enquiries/id/' + x.id + '"><span class="row__m"><b>' + esc(x.name) + "</b><span>Demo class · " + esc(title(S.CMAP[x.course])) + " · " + S.rel(x.date) + " " + S.t12(x.time) + '</span></span><span class="pill">' + x.status + "</span></a></li>";
      }).join("") + "</ul></section>" : "") +
      '<section class="ocard"><h2 class="oh2">Needs action</h2>' + (act.length ? '<ul class="rows">' + act.map(function (a) { return '<li><a class="row" href="' + a[2] + '"><span class="cnt">' + a[0] + '</span><span class="row__m"><b>' + a[1] + '</b></span><span class="chev" aria-hidden="true">&rsaquo;</span></a></li>'; }).join("") + "</ul>" : '<p class="muted">All clear for now.</p>') + "</section>" +
      '<section class="ocard"><h2 class="oh2">Today\'s batches</h2>' + (todays.length ? '<ul class="rows">' + todays.map(function (b) {
        var r = S.roster(b.id), m = S.attMarked(b.id, T);
        return '<li class="row row--batch"><span class="row__t">' + S.t12(b.t) + '</span><span class="row__m"><b><span class="code">' + b.id + "</span> " + esc(title(b.course)) + "</b><span>" + (b.mode === "on" ? "Online" : b.room) + " · " + r.length + ' students</span></span><button type="button" class="btn btn--sm ' + (m ? "btn--line" : "btn--gold") + '" data-att="' + b.id + '">' + (m ? (r.length - m.length) + "/" + r.length + " present" : "Mark attendance") + "</button></li>";
      }).join("") + "</ul>" : '<p class="muted">No classes today.</p>') + "</section>" +
      '<section class="ocard"><h2 class="oh2">This week</h2><div class="days" role="group" aria-label="Pick a day">' + [0, 1, 2, 3, 4, 5, 6].map(function (o) {
        var d = S.off(o), n = c.batches.filter(function (b) { return S.meetsOn(b, d); }).length + c.demos.filter(function (x) { return x.type === "demo" && x.date === d && x.status === "Booked"; }).length;
        return '<button type="button" class="day" data-day="' + d + '" aria-pressed="' + (schedDay === d) + '"><span>' + S.WD.en[S.at(o).getDay()] + "</span><b>" + S.at(o).getDate() + "</b><small>" + n + "</small></button>";
      }).join("") + '</div><div id="dayList"></div></section>';
    $$("[data-att]").forEach(function (b) { b.onclick = function () { attendanceSheet(b.dataset.att); }; });
    $$(".day").forEach(function (b) { b.onclick = function () { schedDay = b.dataset.day; $$(".day").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); dayList(); }; });
    dayList();
  };
  function dayList() {
    var c = S.data(), d = schedDay;
    var items = c.batches.filter(function (b) { return S.meetsOn(b, d); }).map(function (b) { return { t: b.t, h: '<span class="row__t">' + S.t12(b.t) + '</span><span class="row__m"><b><span class="code">' + b.id + "</span> " + esc(title(b.course)) + "</b><span>" + S.TEACHERS[b.course.t].name + " · " + (b.mode === "on" ? "Online" : b.room) + "</span></span>" }; })
      .concat(c.demos.filter(function (x) { return x.type === "demo" && x.date === d && x.status === "Booked"; }).map(function (x) { return { t: x.time, h: '<span class="row__t">' + S.t12(x.time) + '</span><span class="row__m"><b>Demo: ' + esc(x.name) + "</b><span>" + esc(title(S.CMAP[x.course])) + " · " + cls(x.cls) + '</span></span><span class="pill pill--gold">Demo</span>', id: x.id }; }))
      .sort(function (a, b) { return a.t < b.t ? -1 : 1; });
    $("#dayList").innerHTML = '<p class="small muted daycap">' + S.WDL.en[S.parse(d).getDay()] + ", " + fmt(d) + " · " + items.length + " items</p>" + (items.length ? '<ul class="rows">' + items.map(function (i) { return i.id ? '<li><a class="row" href="#enquiries/id/' + i.id + '">' + i.h + "</a></li>" : '<li class="row">' + i.h + "</li>"; }).join("") + "</ul>" : '<p class="muted">Nothing scheduled.</p>');
  }
  function attendanceSheet(bid) {
    var b = S.batch(bid), r = S.roster(bid), prev = S.attMarked(bid, T) || [], absent = {};
    prev.forEach(function (id) { absent[id] = 1; });
    function body() {
      var p = r.filter(function (e) { return !absent[e.id]; }).length;
      return '<p class="muted">' + esc(title(b.course)) + " · " + range(b) + " · " + (b.mode === "on" ? "Online" : b.room) + '</p><div class="attbar"><b id="attCount">' + p + " of " + r.length + ' present</b><button type="button" class="btn btn--line btn--sm" id="allP">All present</button></div>' +
        '<ul class="roster">' + r.map(function (e) { return '<li><span>' + esc(e.name) + (e.site ? ' <span class="newsite">New</span>' : "") + '</span><button type="button" class="pa" data-id="' + e.id + '" aria-pressed="' + !absent[e.id] + '" aria-label="Present: ' + esc(e.name) + '">' + (absent[e.id] ? "Absent" : "Present") + "</button></li>"; }).join("") + "</ul>" +
        '<button type="button" class="btn btn--gold btn--block" id="attSave">Save attendance</button><p class="small muted">Parents see this in the student portal right away.</p>';
    }
    openSheet("Attendance · " + bid + " · " + fmt(T, { wd: true }), body(), function bind(root) {
      $$(".pa", root).forEach(function (btn) { btn.onclick = function () { var id = btn.dataset.id; if (absent[id]) delete absent[id]; else absent[id] = 1; btn.setAttribute("aria-pressed", !absent[id]); btn.textContent = absent[id] ? "Absent" : "Present"; $("#attCount").textContent = r.filter(function (e) { return !absent[e.id]; }).length + " of " + r.length + " present"; }; });
      $("#allP", root).onclick = function () { absent = {}; $("#sheetBody").innerHTML = body(); bind($("#sheetBody")); };
      $("#attSave", root).onclick = function () { S.setAtt(bid, T, Object.keys(absent)); closeSheet(); route(); snack("Attendance saved for " + bid + ". " + Object.keys(absent).length + " absent."); };
    });
  }

  /* ---------- ADMISSIONS ---------- */
  var AF = { st: "all", q: "", n: 30 };
  V.admissions = function (p) {
    if (p[0] === "f" && p[1]) AF.st = p[1];
    var c = S.data(), cnt = {}; c.enrol.forEach(function (e) { cnt[e.status] = (cnt[e.status] || 0) + 1; });
    var siteN = c.enrol.filter(function (e) { return e.site; }).length;
    app.innerHTML = '<h1 tabindex="-1" class="oh1">Admissions</h1>' + seg([["#admissions", "a", "Admissions"], ["#enquiries", "e", "Enquiries and demos"]], "a") +
      '<div class="fld osearch"><label for="aq" class="sr">Search admissions</label><input id="aq" type="search" placeholder="Search name, phone or ID" value="' + esc(AF.q) + '"></div>' +
      chips([["all", "All"], ["site", "From your site", siteN], ["new", "New", cnt.new || 0], ["verified", "Fee verified", cnt.verified || 0], ["added", "Added", cnt.added || 0], ["started", "Started", cnt.started || 0], ["cancelled", "Cancelled", cnt.cancelled || 0]], AF.st, "st") +
      '<p class="count" id="acount" aria-live="polite"></p><ul class="rows rows--card" id="alist"></ul>';
    $("#aq").oninput = function () { AF.q = this.value; AF.n = 30; alist(); };
    $$(".chip[data-st]").forEach(function (b) { b.onclick = function () { AF.st = b.dataset.st; AF.n = 30; $$(".chip[data-st]").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); alist(); }; });
    alist();
    if (p[0] === "id" && p[1]) admSheet(p[1]);
  };
  function alist() {
    var q = AF.q.trim().toLowerCase(), qd = S.digits(q);
    var l = S.data().enrol.filter(function (e) {
      if (AF.st === "site" ? !e.site : AF.st !== "all" && e.status !== AF.st) return false;
      if (q && e.name.toLowerCase().indexOf(q) < 0 && e.id.toLowerCase().indexOf(q) < 0 && !(qd.length > 3 && S.digits(e.phone).indexOf(qd) >= 0)) return false;
      return true;
    });
    $("#acount").textContent = l.length + " admission" + (l.length === 1 ? "" : "s") + ", newest first";
    $("#alist").innerHTML = l.slice(0, AF.n).map(function (e) {
      return '<li><button type="button" class="row" data-id="' + e.id + '"><span class="row__m"><b>' + esc(e.name) + " " + siteBadge(e) + "</b><span>" + e.id + " · " + e.batch + " · " + S.rel(e.date) + '</span><span>Paid ' + money(e.paidAmt) + " of " + money(e.total) + (e.next && S.diff(e.next.due) < 0 ? ' · <span class="due due--bad">fee overdue</span>' : "") + '</span></span><span class="pill ' + STC[e.status] + '">' + ST[e.status] + "</span></button></li>";
    }).join("") + (l.length > AF.n ? '<li><button type="button" class="btn btn--line btn--block" id="amore">Show more (' + (l.length - AF.n) + ")</button></li>" : "");
    $$("#alist .row").forEach(function (b) { b.onclick = function () { admSheet(b.dataset.id); }; });
    var m = $("#amore"); if (m) m.onclick = function () { AF.n += 30; alist(); };
  }
  function feeTable(e) {
    return '<table class="tbl"><thead><tr><th scope="col">#</th><th scope="col">Due</th><th scope="col" class="num">Amount</th><th scope="col">Status</th></tr></thead><tbody>' + e.sched.map(function (i) {
      return "<tr><td>" + i.n + "</td><td>" + fmt(i.due) + '</td><td class="num">' + money(i.amt) + "</td><td>" + (i.paid ? '<span class="pill pill--ok">Paid</span><br><span class="small muted">' + fmt(i.on) + " · " + esc(i.mode) + "</span>" : S.diff(i.due) < 0 ? '<span class="pill pill--bad">Overdue</span>' : '<span class="pill">Due</span>') + "</td></tr>";
    }).join("") + "</tbody></table>";
  }
  function admSheet(id) {
    var e = S.enrolment(id); if (!e) return;
    var b = S.batch(e.batch), order = ["new", "verified", "added", "started"];
    openSheet(e.name, '<p class="sheet__sub">' + e.id + " · " + siteBadge(e) + " Source: " + e.src + " · " + fmt(e.date, { wd: true }) + "</p>" +
      '<h3 class="oh3">Admission status</h3><p class="small muted">The parent sees this in the student portal.</p><div class="stepper" role="group" aria-label="Admission status">' + order.map(function (s, i) { return '<button type="button" data-s="' + s + '" aria-pressed="' + (e.status === s) + '" class="' + (order.indexOf(e.status) > i ? "is-done" : "") + '"><span>' + (i + 1) + "</span>" + ST[s] + "</button>"; }).join("") + "</div>" +
      (e.status !== "cancelled" ? '<button type="button" class="btn btn--line btn--sm danger" data-s="cancelled">Cancel admission</button>' : '<p><span class="pill pill--bad">Cancelled</span> <button type="button" class="btn btn--line btn--sm" data-s="new">Restore</button></p>') +
      '<h3 class="oh3">Student</h3><table class="tbl tbl--kv"><tbody><tr><th scope="row">Class</th><td>' + cls(e.cls) + (e.board ? " · " + board(e.board) : "") + '</td></tr><tr><th scope="row">School</th><td>' + esc(e.school) + '</td></tr><tr><th scope="row">Parent</th><td>' + esc(e.parent) + "<br>" + esc(e.phone) + "</td></tr>" + (e.area ? '<tr><th scope="row">Area</th><td>' + esc(e.area) + "</td></tr>" : "") + "</tbody></table>" +
      '<div class="btns"><button type="button" class="btn btn--line btn--sm" data-demo="calls the parent">Call</button><button type="button" class="btn btn--wa btn--sm" data-demo="opens a WhatsApp chat with the parent">WhatsApp</button></div>' +
      '<h3 class="oh3">Batch</h3><p><span class="code">' + b.id + "</span> " + esc(title(b.course)) + "<br>" + DAYS[b.days] + " · " + range(b) + " · " + (b.mode === "on" ? "Online" : b.room) + "<br>" + (b.started ? "Running since " : "Starts ") + fmt(b.start) + "</p>" +
      '<h3 class="oh3">Fees · ' + (e.plan === "full" ? "Full fee" : e.sched.length + " instalments") + "</h3>" + feeTable(e),
      function (root) {
        $$("[data-s]", root).forEach(function (btn) { btn.onclick = function () { var s = btn.dataset.s; S.setStatus(e.id, s); refresh(); admSheet(e.id); snack("Status: " + ST[s] + ". The parent sees it in the portal."); }; });
        $$("[data-demo]", root).forEach(function (btn) { btn.onclick = function () { demoNote(btn.dataset.demo); }; });
      });
  }
  function refresh() { var h = location.hash; if (/admissions|enquiries|students|fees|today|batches/.test(h) || !h) { var y = window.scrollY; renderRoute(true); window.scrollTo(0, y); } badges(); }

  /* ---------- ENQUIRIES ---------- */
  var EF = { f: "follow" };
  V.enquiries = function (p) {
    if (p[0] === "f" && p[1]) EF.f = p[1];
    var c = S.data();
    var isF = function (d) { return (d.type === "call" && d.status === "To call") || (d.type === "demo" && (d.status === "Attended" || (d.status === "Booked" && S.diff(d.date) <= 1))); };
    var isUp = function (d) { return d.type === "demo" && d.status === "Booked" && S.diff(d.date) >= 0; };
    app.innerHTML = '<h1 tabindex="-1" class="oh1">Enquiries and demos</h1>' + seg([["#admissions", "a", "Admissions"], ["#enquiries", "e", "Enquiries and demos"]], "e") +
      chips([["follow", "To follow up", c.demos.filter(isF).length], ["up", "Upcoming demos", c.demos.filter(isUp).length], ["site", "From your site", c.demos.filter(function (d) { return d.site; }).length], ["all", "All", c.demos.length]], EF.f, "ef") +
      '<ul class="rows rows--card" id="elist"></ul>';
    function list() {
      var l = c.demos.filter(function (d) { return EF.f === "all" || (EF.f === "follow" ? isF(d) : EF.f === "up" ? isUp(d) : d.site); });
      if (EF.f === "up") l.sort(function (a, b) { return a.date + a.time < b.date + b.time ? -1 : 1; });
      $("#elist").innerHTML = l.length ? l.map(function (d) {
        return '<li><button type="button" class="row" data-id="' + d.id + '"><span class="row__m"><b>' + esc(d.name) + " " + siteBadge(d) + "</b><span>" + (d.type === "demo" ? "Demo class · " + S.rel(d.date) + " " + S.t12(d.time) : "Call back · asked " + S.rel(d.date)) + "</span><span>" + esc(title(S.CMAP[d.course])) + " · " + d.src + '</span></span><span class="pill' + (d.status === "Joined" ? " pill--ok" : d.status === "No-show" || d.status === "Not interested" || d.status === "Not joined" ? " pill--bad" : d.status === "To call" || d.status === "Attended" ? " pill--gold" : "") + '">' + d.status + "</span></button></li>";
      }).join("") : '<li class="muted">Nothing here.</li>';
      $$("#elist .row").forEach(function (b) { b.onclick = function () { enqSheet(b.dataset.id); }; });
    }
    $$(".chip[data-ef]").forEach(function (b) { b.onclick = function () { EF.f = b.dataset.ef; $$(".chip[data-ef]").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); list(); }; });
    list();
    if (p[0] === "id" && p[1]) enqSheet(p[1]);
  };
  function enqSheet(id) {
    var d = S.data().demos.filter(function (x) { return x.id === id; })[0]; if (!d) return;
    var co = S.CMAP[d.course];
    openSheet(d.name, '<p class="sheet__sub">' + d.id + " · " + siteBadge(d) + " Source: " + d.src + "</p>" +
      '<table class="tbl tbl--kv"><tbody><tr><th scope="row">' + (d.type === "demo" ? "Demo class" : "Call back") + "</th><td>" + (d.type === "demo" ? fmt(d.date, { wd: true }) + ", " + S.t12(d.time) : "Asked " + fmt(d.date, { wd: true })) + '</td></tr><tr><th scope="row">Course</th><td>' + esc(title(co)) + '</td></tr><tr><th scope="row">Class</th><td>' + cls(d.cls) + '</td></tr><tr><th scope="row">Phone</th><td>' + esc(d.phone) + "</td></tr>" + (d.note ? '<tr><th scope="row">Note</th><td>' + esc(d.note) + "</td></tr>" : "") + "</tbody></table>" +
      '<div class="btns"><button type="button" class="btn btn--line btn--sm" data-demo="calls this number">Call</button><button type="button" class="btn btn--wa btn--sm" data-demo="opens a WhatsApp chat with them">WhatsApp</button></div>' +
      '<h3 class="oh3">Update</h3><div class="opts">' + DST[d.type].map(function (s) { return '<button type="button" class="chip" data-st="' + s + '" aria-pressed="' + (d.status === s) + '">' + s + "</button>"; }).join("") + "</div>" +
      (d.type === "demo" ? '<p class="small muted">After the demo: mark Attended, then Joined once they take admission.</p>' : ""),
      function (root) {
        $$("[data-st]", root).forEach(function (b) { b.onclick = function () { S.setStatus(d.id, b.dataset.st); refresh(); enqSheet(d.id); snack(d.name + ": " + b.dataset.st); }; });
        $$("[data-demo]", root).forEach(function (b) { b.onclick = function () { demoNote(b.dataset.demo); }; });
      });
  }

  /* ---------- FEES ---------- */
  var FF = { f: "over" };
  V.fees = function () {
    var c = S.data(), now = new Date(), ws = weekStart(), ms = S.iso(new Date(now.getFullYear(), now.getMonth(), 1));
    var pays = payments(), sum = function (l, k) { return l.reduce(function (a, x) { return a + (k ? x.next.amt : x.i.amt); }, 0); };
    var open = c.enrol.filter(function (e) { return e.next; });
    var over = open.filter(function (e) { return S.diff(e.next.due) < 0; }).sort(function (a, b) { return a.next.due < b.next.due ? -1 : 1; });
    var week = open.filter(function (e) { var n = S.diff(e.next.due); return n >= 0 && n <= 7; }).sort(function (a, b) { return a.next.due < b.next.due ? -1 : 1; });
    var later = open.filter(function (e) { return S.diff(e.next.due) > 7; }).sort(function (a, b) { return a.next.due < b.next.due ? -1 : 1; });
    var recent = pays.filter(function (p) { return S.diff(p.i.on) >= -14; }).sort(function (a, b) { return a.i.on < b.i.on ? 1 : -1; });
    var wk = pays.filter(function (p) { return p.i.on >= ws; }), mo = pays.filter(function (p) { return p.i.on >= ms; });
    app.innerHTML = '<h1 tabindex="-1" class="oh1">Fees</h1><div class="kpis">' +
      '<div class="kpi"><span>Collected this week</span><b>' + money(sum(wk)) + "</b><small>" + wk.length + ' payments</small></div><div class="kpi"><span>Collected this month</span><b>' + money(sum(mo)) + "</b><small>" + mo.length + " payments</small></div>" +
      '<div class="kpi kpi--bad"><span>Overdue</span><b>' + money(sum(over, 1)) + "</b><small>" + over.length + ' students</small></div><div class="kpi"><span>Due in 7 days</span><b>' + money(sum(week, 1)) + "</b><small>" + week.length + " students</small></div></div>" +
      chips([["over", "Overdue", over.length], ["week", "Due this week", week.length], ["later", "Later", later.length], ["paid", "Paid recently", recent.length]], FF.f, "ff") +
      '<ul class="rows rows--card" id="flist"></ul>';
    function list() {
      var el = $("#flist");
      if (FF.f === "paid") { el.innerHTML = recent.map(function (p) { return '<li class="row"><span class="row__m"><b>' + esc(p.e.name) + " " + siteBadge(p.e) + "</b><span>" + p.e.batch + " · instalment " + p.i.n + " of " + p.e.sched.length + "</span><span>" + S.rel(p.i.on) + " · " + esc(p.i.mode) + '</span></span><b class="amt amt--ok">' + money(p.i.amt) + "</b></li>"; }).join("") || '<li class="muted">No payments in the last 2 weeks.</li>'; return; }
      var l = FF.f === "over" ? over : FF.f === "week" ? week : later;
      el.innerHTML = l.length ? l.map(function (e) {
        var i = e.next;
        return '<li class="row row--fee"><span class="row__m"><b>' + esc(e.name) + "</b><span>" + e.batch + " · " + esc(title(S.batch(e.batch).course)) + "</span><span>Instalment " + i.n + " of " + e.sched.length + " · " + dueLabel(i) + "</span>" + (i.rem ? '<span class="small ok">Reminder sent ' + S.rel(i.rem).toLowerCase() + "</span>" : "") + '</span><b class="amt">' + money(i.amt) + '</b><span class="row__a"><button type="button" class="btn btn--line btn--sm" data-rem="' + e.id + '">' + (i.rem ? "Remind again" : "Send reminder") + '</button><button type="button" class="btn btn--gold btn--sm" data-pay="' + e.id + '">Mark paid</button></span></li>';
      }).join("") : '<li class="muted">Nothing in this list.</li>';
      $$("[data-rem]", el).forEach(function (b) { b.onclick = function () { remind(b.dataset.rem); }; });
      $$("[data-pay]", el).forEach(function (b) { b.onclick = function () { paySheet(b.dataset.pay); }; });
    }
    $$(".chip[data-ff]").forEach(function (b) { b.onclick = function () { FF.f = b.dataset.ff; $$(".chip[data-ff]").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); list(); }; });
    list();
  };
  function remind(id) {
    var e = S.enrolment(id), i = e.next, b = S.batch(e.batch);
    S.remind(i.key);
    var msg = "Namaste " + e.parent.split(" ")[0] + " ji, " + e.name.split(" ")[0] + "'s fee instalment " + i.n + " of " + money(i.amt) + " for " + title(b.course) + " (" + b.id + ") " + (S.diff(i.due) < 0 ? "was due on " : "is due on ") + fmt(i.due, { wd: true }) + ". You can pay at the centre or online in the student portal. Sopaan Classes, Aliganj.";
    openSheet("Reminder sent", '<p class="sheet__sub">To ' + esc(e.parent) + " · " + esc(e.phone) + '</p><div class="bubble">' + esc(msg) + '</div><p class="demo-note" role="note">Demo: on your own app this goes out on WhatsApp from your number.</p><button type="button" class="btn btn--gold btn--block" id="okRem">Done</button>', function (root) { $("#okRem", root).onclick = closeSheet; });
    refresh();
  }
  function paySheet(id) {
    var e = S.enrolment(id), i = e.next;
    openSheet("Mark fee paid", '<p class="sheet__sub">' + esc(e.name) + " · " + e.batch + " · instalment " + i.n + " of " + e.sched.length + '</p><p class="bigamt">' + money(i.amt) + '</p><fieldset class="part"><legend class="oh3">How was it paid?</legend><div class="rlist">' + ["Cash", "UPI", "Cheque"].map(function (m, k) { return '<label class="ropt"><input type="radio" name="pm" value="' + m + '"' + (k === 0 ? " checked" : "") + "><span>" + m + "</span></label>"; }).join("") + '</div></fieldset><button type="button" class="btn btn--gold btn--block" id="okPay">Save payment</button><p class="small muted">A receipt goes to the parent on WhatsApp, and the portal shows it as paid.</p>',
      function (root) { $("#okPay", root).onclick = function () { var m = ($("input[name=pm]:checked", root) || {}).value || "Cash"; S.markPaid(i.key, m); closeSheet(); refresh(); snack(money(i.amt) + " from " + esc(e.name) + " saved as paid (" + m + ")."); }; });
  }

  /* ---------- BATCHES ---------- */
  var BF = { v: "edit" };
  V.batches = function (p) {
    if (p[0] === "tt") BF.v = "tt"; else if (p[0] === "edit") BF.v = "edit";
    var c = S.data(), groups = [["9", "Class 9"], ["10", "Class 10"], ["11", "Class 11"], ["12", "Class 12"], ["skill", "Skill courses"]];
    app.innerHTML = '<h1 tabindex="-1" class="oh1">Batches</h1>' + seg([["#batches/edit", "edit", "Seats and fees"], ["#batches/tt", "tt", "Timetable"]], BF.v) + '<div id="bwrap"></div>';
    var w = $("#bwrap");
    if (BF.v === "tt") { w.innerHTML = ttOwner(c.batches.filter(function (b) { return !b.ended; })); return; }
    w.innerHTML = '<p class="small muted">Changes show on your website straight away: seats left, fee and whether the batch is open.</p>' + groups.map(function (g) {
      var l = c.batches.filter(function (b) { return b.course.cls === g[0] && !b.ended; });
      return '<h2 class="oh2 ogroup">' + g[1] + "</h2>" + l.map(bEditor).join("");
    }).join("");
    $$(".bed", w).forEach(bindEditor);
  };
  function bEditor(b) {
    var pct = Math.min(100, Math.round(b.taken * 100 / b.seats));
    return '<div class="ocard bed" data-b="' + b.id + '"><div class="bed__top"><b><span class="code">' + b.id + "</span> " + esc(title(b.course)) + "</b>" + (b.state !== "open" ? '<span class="pill ' + (b.state === "hidden" ? "" : "pill--bad") + '">' + (b.state === "hidden" ? "Hidden" : "Full") + "</span>" : "") + "</div>" +
      '<p class="small muted">' + DAYS[b.days] + " · " + range(b) + " · " + (b.mode === "on" ? "Online" : b.room) + " · " + (b.started ? "running" : "starts " + fmt(b.start)) + "</p>" +
      '<div class="meter" aria-hidden="true"><i style="width:' + pct + '%"></i></div><p class="small"><b>' + b.taken + "</b> enrolled of " + b.seats + " seats</p>" +
      '<div class="bed__ctl"><div class="stp"><span class="stp__l" id="sl-' + b.id + '">Seats</span><div class="stp__c" role="group" aria-labelledby="sl-' + b.id + '"><button type="button" data-d="-1" aria-label="One seat less">&minus;</button><output>' + b.seats + '</output><button type="button" data-d="1" aria-label="One seat more">+</button></div></div>' +
      '<div class="fld fld--sm"><label for="fee-' + b.id + '">Fee (&#8377;)</label><input id="fee-' + b.id + '" type="number" inputmode="numeric" min="500" step="100" value="' + b.fee + '"></div>' +
      '<div class="fld fld--sm"><label for="st-' + b.id + '">On the website</label><select id="st-' + b.id + '"><option value="open"' + (b.state === "open" ? " selected" : "") + '>Open for admission</option><option value="full"' + (b.state === "full" ? " selected" : "") + '>Mark as full</option><option value="hidden"' + (b.state === "hidden" ? " selected" : "") + ">Hide from website</option></select></div></div>" +
      '<p class="shows">Website shows: <b>' + (b.state === "hidden" ? "not listed" : b.left > 0 ? b.left + " seats left" : "Batch full") + "</b>" + (b.state === "hidden" ? "" : " · " + money(b.fee)) + "</p></div>";
  }
  function bindEditor(card) {
    var id = card.dataset.b;
    function redraw(msg) { var fid = document.activeElement && document.activeElement.id, b = S.batch(id), n = document.createElement("div"); n.innerHTML = bEditor(b); var nc = n.firstChild; card.replaceWith(nc); bindEditor(nc); if (fid && document.getElementById(fid)) document.getElementById(fid).focus(); if (msg) snack(msg); return nc; }
    $$(".stp button", card).forEach(function (btn) { btn.onclick = function () { var b = S.batch(id), v = Math.max(Math.max(1, b.taken), Math.min(80, b.seats + +btn.dataset.d)); if (v === b.seats) { snack("Seats cannot go below the " + b.taken + " students enrolled."); return; } S.setBatch(id, { seats: v }); var nc = redraw(id + ": " + v + " seats."); var f = $('.stp button[data-d="' + btn.dataset.d + '"]', nc); if (f) f.focus(); }; });
    var fee = $("input[type=number]", card);
    fee.onchange = function () { var v = Math.round(+fee.value / 100) * 100; if (!v || v < 500) { snack("Enter a fee of at least ₹500."); fee.value = S.batch(id).fee; return; } S.setBatch(id, { fee: v }); redraw(id + " fee is now " + money(v) + " on the website."); };
    $("select", card).onchange = function () { var v = this.value; S.setBatch(id, { state: v }); redraw(id + ": " + (v === "open" ? "open for admission" : v === "full" ? "shown as full" : "hidden from the website") + "."); };
  }
  function ttOwner(bs) {
    var times = bs.map(function (b) { return b.t; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).sort(), cols = ["MWF", "TTS", "SS"];
    return '<div class="ttwrap"><table class="ttg"><caption class="sr">Weekly timetable</caption><thead><tr><th scope="col">Time</th>' + cols.map(function (c) { return '<th scope="col">' + DAYS[c] + "</th>"; }).join("") + "</tr></thead><tbody>" +
      times.map(function (tm) { return '<tr><th scope="row">' + S.t12(tm) + "</th>" + cols.map(function (c) { return "<td>" + bs.filter(function (b) { return b.t === tm && b.days === c; }).map(function (b) { return '<div class="slot slot--' + b.course.subj + (b.mode === "on" ? " slot--on" : "") + '"><b>' + b.id + "</b><span>" + (b.mode === "on" ? "Online" : b.room) + "</span><span>" + S.TEACHERS[b.course.t].name.split(" ")[0] + " · " + b.taken + "/" + b.seats + "</span></div>"; }).join("") + "</td>"; }).join("") + "</tr>"; }).join("") +
      "</tbody></table></div>";
  }

  /* ---------- MORE ---------- */
  V.more = function () {
    app.innerHTML = '<h1 tabindex="-1" class="oh1">More</h1><ul class="rows rows--card menu">' + [["#students", "Students", "Everyone enrolled, fees, attendance and marks"], ["#ann", "Announcements", "Notices for the student portal and website"], ["#reports", "Reports", "Admissions and fees by week, top courses"], ["#settings", "Settings", "Office hours, demo slots, instalments"], ["index.html", "Open your website", "See what parents and students see"]].map(function (x) { return '<li><a class="row" href="' + x[0] + '"><span class="row__m"><b>' + x[1] + "</b><span>" + x[2] + '</span></span><span class="chev" aria-hidden="true">&rsaquo;</span></a></li>'; }).join("") + "</ul>";
  };

  /* ---------- STUDENTS ---------- */
  var SF = { q: "", f: "all", n: 40 };
  function people() {
    var map = {}, out = [];
    S.data().enrol.forEach(function (e) { var k = S.digits(e.phone) + "|" + e.name; if (!map[k]) { map[k] = { key: k, name: e.name, phone: e.phone, cls: e.cls, board: e.board, school: e.school, parent: e.parent, list: [], site: false }; out.push(map[k]); } map[k].list.push(e); if (e.site) map[k].site = true; });
    out.forEach(function (p) { p.active = p.list.filter(function (e) { return e.status !== "cancelled"; }); p.due = p.list.some(function (e) { return e.next && S.diff(e.next.due) < 0; }); });
    return out.sort(function (a, b) { return a.name < b.name ? -1 : 1; });
  }
  V.students = function () {
    var ps = people(), multi = ps.filter(function (p) { return p.active.length > 1; }).length;
    app.innerHTML = '<p class="back"><a href="#more">&lsaquo; More</a></p><h1 tabindex="-1" class="oh1">Students</h1>' +
      '<div class="fld osearch"><label for="sq" class="sr">Search students</label><input id="sq" type="search" placeholder="Search name, phone or school" value="' + esc(SF.q) + '"></div>' +
      chips([["all", "All", ps.length], ["9", "Class 9"], ["10", "Class 10"], ["11", "Class 11"], ["12", "Class 12"], ["other", "Skills"], ["multi", "2+ courses", multi], ["due", "Fee overdue"]], SF.f, "sf") + '<p class="count" id="scount" aria-live="polite"></p><ul class="rows rows--card" id="slist"></ul>';
    function list() {
      var q = SF.q.trim().toLowerCase(), qd = S.digits(q);
      var l = ps.filter(function (p) { if (SF.f === "multi" ? p.active.length < 2 : SF.f === "due" ? !p.due : SF.f !== "all" && p.cls !== SF.f) return false; if (q && p.name.toLowerCase().indexOf(q) < 0 && p.school.toLowerCase().indexOf(q) < 0 && !(qd.length > 3 && S.digits(p.phone).indexOf(qd) >= 0)) return false; return true; });
      $("#scount").textContent = l.length + " students";
      $("#slist").innerHTML = l.slice(0, SF.n).map(function (p, i) { return '<li><button type="button" class="row" data-k="' + esc(p.key) + '"><span class="row__m"><b>' + esc(p.name) + (p.site ? ' <span class="newsite">New from your site</span>' : "") + "</b><span>" + cls(p.cls) + (p.board ? " · " + board(p.board) : "") + " · " + esc(p.school) + "</span><span>" + p.active.map(function (e) { return e.batch; }).join(", ") + "</span></span>" + (p.active.length > 1 ? '<span class="pill pill--gold">' + p.active.length + " courses</span>" : "") + (p.due ? '<span class="pill pill--bad">Fee due</span>' : "") + "</button></li>"; }).join("") + (l.length > SF.n ? '<li><button type="button" class="btn btn--line btn--block" id="smore">Show more (' + (l.length - SF.n) + ")</button></li>" : "");
      $$("#slist .row").forEach(function (b) { b.onclick = function () { stuSheet(b.dataset.k); }; });
      var m = $("#smore"); if (m) m.onclick = function () { SF.n += 40; list(); };
    }
    $("#sq").oninput = function () { SF.q = this.value; SF.n = 40; list(); };
    $$(".chip[data-sf]").forEach(function (b) { b.onclick = function () { SF.f = b.dataset.sf; SF.n = 40; $$(".chip[data-sf]").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); list(); }; });
    list();
  };
  function stuSheet(k) {
    var p = people().filter(function (x) { return x.key === k; })[0]; if (!p) return;
    openSheet(p.name, '<p class="sheet__sub">' + cls(p.cls) + (p.board ? " · " + board(p.board) : "") + " · " + esc(p.school) + "<br>Parent: " + esc(p.parent) + " · " + esc(p.phone) + "</p>" +
      p.list.map(function (e) {
        var b = S.batch(e.batch), a = S.attendance(e), m = S.marks(e)[0];
        return '<div class="ocard"><p><span class="code">' + b.id + "</span> <b>" + esc(title(b.course)) + '</b> <span class="pill ' + STC[e.status] + '">' + ST[e.status] + '</span></p><p class="small muted">' + e.id + " · joined " + fmt(e.date, { y: true }) + " · " + e.src + "</p>" +
          '<div class="mini"><div><span>Fees</span><b>' + money(e.paidAmt) + "</b><small>of " + money(e.total) + "</small></div><div><span>Attendance</span><b>" + (a.pct == null ? "-" : a.pct + "%") + "</b><small>" + a.present + "/" + a.held + " classes</small></div><div><span>Last test</span><b>" + (m ? m.got + "/" + m.max : "-") + "</b><small>" + (m ? esc(m.topic) : "no tests yet") + "</small></div></div>" +
          (e.next ? '<p class="small">Next: ' + money(e.next.amt) + " · " + dueLabel(e.next) + "</p>" : '<p class="small ok">Fully paid</p>') + '<button type="button" class="btn btn--line btn--sm" data-open="' + e.id + '">Open admission</button></div>';
      }).join(""),
      function (root) { $$("[data-open]", root).forEach(function (b) { b.onclick = function () { closeSheet(); location.hash = "#admissions/id/" + b.dataset.open; }; }); });
  }

  /* ---------- ANNOUNCEMENTS ---------- */
  var editing = null;
  V.ann = function () {
    var c = S.data(), list = c.ann, cur = editing && list.filter(function (a) { return a.id === editing; })[0];
    app.innerHTML = '<p class="back"><a href="#more">&lsaquo; More</a></p><h1 tabindex="-1" class="oh1">Announcements</h1>' +
      '<form class="ocard" id="aform" novalidate><h2 class="oh2">' + (cur ? "Edit notice" : "New notice") + "</h2>" +
      '<div class="fld"><label for="a-title">Title</label><input id="a-title" maxlength="80" value="' + esc(cur ? cur.title : "") + '"><p class="fld__err" id="e-a-title" hidden></p></div>' +
      '<div class="fld"><label for="a-body">Message</label><textarea id="a-body" maxlength="400">' + esc(cur ? cur.body : "") + '</textarea><p class="fld__err" id="e-a-body" hidden></p></div>' +
      '<div class="fld"><label for="a-to">Send to</label><select id="a-to"><option value="all">All students</option>' + c.batches.filter(function (b) { return !b.ended; }).map(function (b) { return '<option value="' + b.id + '"' + (cur && cur.to === b.id ? " selected" : "") + ">Batch " + b.id + " · " + esc(title(b.course)) + "</option>"; }).join("") + "</select></div>" +
      '<label class="check"><input type="checkbox" id="a-pub"' + (cur && cur.pub ? " checked" : "") + "><span>Also show on the website notice board</span></label>" +
      '<div class="btns"><button type="submit" class="btn btn--gold">' + (cur ? "Save changes" : "Post notice") + "</button>" + (cur ? '<button type="button" class="btn btn--line" id="aCancel">Cancel</button>' : "") + "</div></form>" +
      '<h2 class="oh2">Posted</h2><ul class="rows rows--card">' + list.map(function (a) { return '<li class="row row--ann"><span class="row__m"><b>' + esc(a.title) + "</b><span>" + fmt(a.date, { wd: true }) + " · " + (a.to === "all" ? "All students" : "Batch " + a.to) + (a.pub ? " · on website" : "") + '</span><span class="clip">' + esc(a.body) + '</span></span><span class="row__a"><button type="button" class="btn btn--line btn--sm" data-edit="' + a.id + '">Edit</button><button type="button" class="btn btn--line btn--sm" data-del="' + a.id + '">Remove</button></span></li>'; }).join("") + "</ul>";
    if (cur) $("#a-to").value = cur.to;
    $("#aform").onsubmit = function (ev) {
      ev.preventDefault();
      var tt = $("#a-title").value.trim(), bd = $("#a-body").value.trim();
      [["a-title", tt.length < 3 && "Add a short title."], ["a-body", bd.length < 5 && "Write the message."]].forEach(function (x) { var e = $("#e-" + x[0]); e.hidden = !x[1]; e.textContent = x[1] || ""; $("#" + x[0]).closest(".fld").classList.toggle("bad", !!x[1]); if (x[1]) $("#" + x[0]).setAttribute("aria-invalid", "true"); else $("#" + x[0]).removeAttribute("aria-invalid"); });
      if (tt.length < 3 || bd.length < 5) return;
      var item = { id: cur ? cur.id : "A" + Date.now(), date: cur ? cur.date : T, title: tt, body: bd, to: $("#a-to").value, pub: $("#a-pub").checked };
      var nl = cur ? list.map(function (a) { return a.id === cur.id ? item : a; }) : [item].concat(list);
      S.setAnn(nl); editing = null; V.ann(); snack(cur ? "Notice updated." : "Posted. Students see it in the portal" + (item.pub ? " and on the website." : "."));
    };
    var cc = $("#aCancel"); if (cc) cc.onclick = function () { editing = null; V.ann(); };
    $$("[data-edit]").forEach(function (b) { b.onclick = function () { editing = b.dataset.edit; V.ann(); $("#a-title").focus(); window.scrollTo(0, 0); }; });
    $$("[data-del]").forEach(function (b) { b.onclick = function () { if (b.dataset.armed) { S.setAnn(list.filter(function (a) { return a.id !== b.dataset.del; })); V.ann(); snack("Notice removed."); } else { b.dataset.armed = "1"; b.textContent = "Tap again to remove"; } }; });
  };

  /* ---------- REPORTS ---------- */
  V.reports = function () {
    var c = S.data(), weeks = [];
    for (var k = 7; k >= 0; k--) { var s = weekStart(-7 * k); weeks.push({ s: s, e: S.addDays(s, 6), a: 0, f: 0 }); }
    var first = weeks[0].s;
    c.enrol.forEach(function (e) { if (e.status === "cancelled") return; weeks.forEach(function (w) { if (e.date >= w.s && e.date <= w.e) w.a++; }); });
    payments().forEach(function (p) { weeks.forEach(function (w) { if (p.i.on >= w.s && p.i.on <= w.e) w.f += p.i.amt; }); });
    var top = {}, src = {};
    c.enrol.forEach(function (e) { if (e.date < first || e.status === "cancelled") return; var t2 = title(S.batch(e.batch).course); top[t2] = (top[t2] || 0) + 1; src[e.src] = (src[e.src] || 0) + 1; });
    var topL = Object.keys(top).map(function (k) { return [k, top[k]]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 6);
    var srcL = Object.keys(src).map(function (k) { return [k, src[k]]; }).sort(function (a, b) { return b[1] - a[1]; });
    var d30 = c.demos.filter(function (d) { return d.type === "demo" && S.diff(d.date) >= -30 && S.diff(d.date) <= 0; });
    var att = d30.filter(function (d) { return d.status !== "Booked" && d.status !== "No-show"; }).length, joined = d30.filter(function (d) { return d.status === "Joined"; }).length;
    function vbars(key, f, label) { var max = Math.max.apply(null, weeks.map(function (w) { return w[key]; })) || 1; return '<div class="vbars" role="img" aria-label="' + label + ": " + weeks.map(function (w) { return "week of " + fmt(w.s) + " " + f(w[key]); }).join(", ") + '">' + weeks.map(function (w, i) { return '<div class="vbar' + (i === weeks.length - 1 ? " vbar--now" : "") + '"><span class="vbar__v">' + f(w[key]) + '</span><span class="vbar__b" style="height:' + Math.max(2, Math.round(w[key] * 100 / max)) + '%"></span><span class="vbar__l">' + fmt(w.s) + "</span></div>"; }).join("") + "</div>"; }
    function hbars(l) { var max = Math.max.apply(null, l.map(function (x) { return x[1]; })) || 1; return '<ul class="hbars">' + l.map(function (x) { return '<li><span class="hbars__l">' + esc(x[0]) + '</span><span class="hbars__t"><i style="width:' + Math.round(x[1] * 100 / max) + '%"></i></span><b>' + x[1] + "</b></li>"; }).join("") + "</ul>"; }
    var kfmt = function (v) { return v >= 1000 ? "₹" + (v / 1000).toFixed(v >= 10000 ? 0 : 1) + "k" : money(v); };
    var totA = weeks.reduce(function (a, w) { return a + w.a; }, 0), totF = weeks.reduce(function (a, w) { return a + w.f; }, 0);
    app.innerHTML = '<p class="back"><a href="#more">&lsaquo; More</a></p><h1 tabindex="-1" class="oh1">Reports</h1><p class="osub">Last 8 weeks, this week on the right</p>' +
      '<section class="ocard"><h2 class="oh2">Admissions by week <span class="muted small">' + totA + " total</span></h2>" + vbars("a", String, "Admissions by week") + "</section>" +
      '<section class="ocard"><h2 class="oh2">Fees collected by week <span class="muted small">' + money(totF) + " total</span></h2>" + vbars("f", kfmt, "Fees collected by week") + "</section>" +
      '<section class="ocard"><h2 class="oh2">Top courses (admissions)</h2>' + hbars(topL) + "</section>" +
      '<section class="ocard"><h2 class="oh2">Where admissions came from</h2>' + hbars(srcL) + "</section>" +
      '<section class="ocard"><h2 class="oh2">Demo classes, last 30 days</h2><div class="mini"><div><span>Held</span><b>' + d30.length + "</b><small>booked</small></div><div><span>Attended</span><b>" + att + "</b><small>came for the class</small></div><div><span>Joined</span><b>" + joined + "</b><small>took admission</small></div></div></section>";
  };

  /* ---------- SETTINGS ---------- */
  var resetArmed = false;
  V.settings = function () {
    var s = S.settings();
    app.innerHTML = '<p class="back"><a href="#more">&lsaquo; More</a></p><h1 tabindex="-1" class="oh1">Settings</h1><form class="ocard" id="sform" novalidate>' +
      '<h2 class="oh2">Office hours</h2><div class="fld"><label for="h1">Weekdays</label><input id="h1" maxlength="80" value="' + esc(s.hours1) + '"></div><div class="fld"><label for="h2">Sunday</label><input id="h2" maxlength="80" value="' + esc(s.hours2) + '"></div>' +
      '<h2 class="oh2">Demo class slots</h2><p class="small muted">Times parents can pick when they book a free demo class.</p><div class="opts">' + S.SLOT_CHOICES.map(function (t) { return '<label class="check check--chip"><input type="checkbox" name="slot" value="' + t + '"' + (s.slots.indexOf(t) >= 0 ? " checked" : "") + "><span>" + S.t12(t) + "</span></label>"; }).join("") + '</div><p class="fld__err" id="e-slot" hidden></p>' +
      '<h2 class="oh2">Fees and instalments</h2><div class="two"><div class="fld"><label for="pct">Paid at admission</label><select id="pct">' + [30, 40, 50].map(function (v) { return '<option value="' + v + '"' + (s.pct === v ? " selected" : "") + ">" + v + "% of fee</option>"; }).join("") + '</select></div><div class="fld"><label for="inst">Instalments</label><select id="inst">' + [2, 3, 4].map(function (v) { return '<option value="' + v + '"' + (s.inst === v ? " selected" : "") + ">" + v + " instalments</option>"; }).join("") + "</select></div></div>" +
      '<div class="fld"><label for="disc">Discount for paying a full-session fee at once (&#8377;)</label><input id="disc" type="number" inputmode="numeric" min="0" step="100" value="' + s.disc + '"></div>' +
      '<button type="submit" class="btn btn--gold btn--block">Save settings</button></form>' +
      '<section class="ocard"><h2 class="oh2">Demo data</h2><p class="small muted">Clears bookings, admissions and changes made while trying this demo.</p><button type="button" class="btn btn--line" id="reset">' + (resetArmed ? "Tap again to reset" : "Reset demo data") + "</button></section>";
    $("#sform").onsubmit = function (ev) {
      ev.preventDefault();
      var slots = $$("input[name=slot]:checked").map(function (x) { return x.value; }), e = $("#e-slot");
      e.hidden = !!slots.length; e.textContent = slots.length ? "" : "Keep at least one slot.";
      if (!slots.length) return;
      S.setSettings({ hours1: $("#h1").value.trim() || s.hours1, hours2: $("#h2").value.trim() || s.hours2, slots: slots, pct: +$("#pct").value, inst: +$("#inst").value, disc: Math.max(0, Math.round(+$("#disc").value / 100) * 100) });
      snack("Saved. New admissions on your website use these.");
    };
    $("#reset").onclick = function () { if (!resetArmed) { resetArmed = true; this.textContent = "Tap again to reset"; return; } try { localStorage.removeItem("sopaan.v1"); } catch (x) {} resetArmed = false; V.settings(); badges(); snack("Demo data reset."); };
  };

  /* ---------- shell ---------- */
  function badges() {
    var c = S.data(), a = c.enrol.filter(function (e) { return e.status === "new"; }).length, f = c.enrol.filter(function (e) { return e.next && S.diff(e.next.due) < 0; }).length;
    var ba = $("#bAdm"), bf = $("#bFee");
    ba.hidden = !a; ba.textContent = a; ba.setAttribute("aria-label", a + " new");
    bf.hidden = !f; bf.textContent = f; bf.setAttribute("aria-label", f + " overdue");
  }
  var TAB = { today: "today", admissions: "admissions", enquiries: "admissions", fees: "fees", batches: "batches", more: "more", students: "more", ann: "more", reports: "more", settings: "more" };
  function renderRoute(keep) {
    var h = (location.hash || "#today").slice(1), parts = h.split("/"), r = V[parts[0]] ? parts[0] : "today";
    if (!keep) closeSheet();
    V[r](parts.slice(1));
    $$(".tabbar a").forEach(function (a) { if (a.dataset.tab === TAB[r]) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    document.title = ($("#app h1") ? $("#app h1").textContent + " | " : "") + "Owner app | Sopaan Classes";
  }
  function route() { renderRoute(false); badges(); }
  $("#obDate").textContent = "Owner app · " + fmt(T, { wd: true });
  window.addEventListener("hashchange", function () { route(); window.scrollTo(0, 0); var h = $("#app h1"); if (h && !sheet.open) h.focus({ preventScroll: true }); });
  window.addEventListener("storage", function (e) { if (e.key === "sopaan.v1") { refresh(); } });
  route();
})();
