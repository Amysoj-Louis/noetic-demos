/* Maap Kitchens & Interiors demo: owner's app (leads, visits calendar, projects, rates, customers, reports, settings). */
(function () {
  "use strict";
  var M = window.MAAP, esc = M.esc, inr = M.inr;
  var view = document.getElementById("view");
  var db = M.load();
  var ui = { stage: "all", q: "", mode: "board", calY: 0, calM: 0, day: M.today(), who: "all", ptab: "active", cq: "", rep: false, resetArm: false, lostFor: "" };
  (function () { var d = M.parse(M.today()); ui.calY = d.getFullYear(); ui.calM = d.getMonth(); })();

  /* ---------- helpers ---------- */
  function T() { return M.today(); }
  function save(msg) { M.save(db); if (msg) toast(msg); }
  var toastT;
  function toast(msg) { var e = document.getElementById("otoast"); e.textContent = msg; e.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(function () { e.classList.remove("show"); }, 2600); }
  function cls(s) { return { "new": "badge--terra", visit: "", measured: "badge--warn", quoted: "badge--warn", won: "badge--ok", lost: "badge--bad" }[s] || ""; }
  function stageBadge(r) { return '<span class="badge ' + cls(r.stage) + '">' + M.stageText(r.stage) + "</span>"; }
  function siteBadge(r) { return r.mine ? '<span class="badge badge--ink">New from your site</span>' : ""; }
  function byNew(a, b) { return a.created < b.created ? 1 : a.created > b.created ? -1 : 0; }
  function slotOrder(s) { return ["10-12", "12-2", "3-5", "5-7"].indexOf(s); }
  function first(n) { return String(n || "").split(" ")[0]; }
  function nextWork(s) { var d = s; do { d = M.addDays(d, 1); } while (M.parse(d).getDay() === 0); return d; }
  function monthKey(s) { return s.slice(0, 7); }
  function sumPaidIn(test) { var s = 0; db.recs.forEach(function (r) { for (var i = 0; i < 3; i++) if (r.pays[i] && test(r.pays[i].d)) s += M.mileAmt(db, r, i); }); return s; }
  function weekStart(d) { var x = M.parse(d), k = (x.getDay() + 6) % 7; return M.addDays(d, -k); }
  function dueAmt(r) { var i = M.dueIdx(r); return i < 0 ? 0 : M.mileAmt(db, r, i); }
  function nextLabel(r) {
    if (r.stage === "lost") return r.why ? "Lost: " + r.why : "Lost";
    if (r.step === 0) return (r.visit === "showroom" ? "Showroom " : "Site visit ") + M.fmtDate(r.date, true) + ", " + M.slotText(r.slot);
    if (r.step === 1) return "Measured " + M.fmtDate(r.done[0]) + " · design due";
    if (r.step === 2) return "Quote " + M.lakh(r.value) + (r.design.s === "change" ? " · change asked" : " · waiting for approval");
    if (r.step < 6) return M.STEPS[r.step] + (r.install ? " · install " + M.fmtDate(r.install) : "");
    return "Handed over " + M.fmtDate(r.done[5]);
  }

  /* stage changes keep the customer's tracking page in step */
  function setStage(r, s) {
    var t = T();
    if (s === "lost") { r.stage = "lost"; return ""; }
    if (s === "new" || s === "visit") { r.stage = s; r.step = 0; r.done = []; return ""; }
    if (s === "measured") { r.stage = s; r.step = 1; r.done = [r.done[0] || t]; return ""; }
    if (s === "quoted" || s === "won") {
      if (!r.value) return "Enter the quote amount first, then share the design.";
      if (r.step < 2 || r.stage === "lost") { r.done = [r.done[0] || t, r.done[1] || t]; r.step = Math.max(r.step, 2); }
      if (s === "quoted") { r.stage = "quoted"; r.step = 2; r.done = r.done.slice(0, 2); if (r.design.s === "none" || r.design.s === "approved") r.design = { s: "shared", v: Math.max(1, r.design.v || 0), note: "", at: t }; }
      else { r.stage = "won"; if (r.step < 3) { r.done[2] = t; r.step = 3; } r.design.s = "approved"; r.design.v = r.design.v || 1; r.design.at = r.design.at || t; if (!r.install) r.install = nextWork(M.addDays(t, 20)); }
      return "";
    }
    return "";
  }
  var NEXT = { "new": "visit", visit: "measured", measured: "quoted", quoted: "won" };

  /* ---------- Today ---------- */
  function today() {
    var t = T(), mk = monthKey(t), ws = weekStart(t);
    var visits = db.recs.filter(function (r) { return r.stage !== "lost" && r.step === 0 && r.date === t; }).sort(function (a, b) { return slotOrder(a.slot) - slotOrder(b.slot); });
    var installs = db.recs.filter(function (r) { return r.stage === "won" && r.install === t && r.step <= 4; });
    var fresh = db.recs.filter(function (r) { return r.stage === "new"; }).sort(byNew);
    var monthIn = sumPaidIn(function (d) { return monthKey(d) === mk; }), weekIn = sumPaidIn(function (d) { return d >= ws && d <= t; });
    var dueList = db.recs.filter(function (r) { return M.dueIdx(r) >= 0; }), dueTot = dueList.reduce(function (s, r) { return s + dueAmt(r); }, 0);
    var acts = [];
    fresh.forEach(function (r) { acts.push(card(r, "Call to confirm the " + (r.visit === "showroom" ? "showroom visit" : "measurement") + ": " + M.fmtDate(r.date, true) + ", " + M.slotText(r.slot), '<button type="button" class="btn btn--sm btn--p" data-act="confirm" data-id="' + r.id + '">Confirm visit</button>')); });
    db.recs.filter(function (r) { return r.stage === "quoted" && r.design.s === "change"; }).forEach(function (r) { acts.push(card(r, "Change asked: “" + esc(r.design.note) + "”", '<a class="btn btn--sm btn--p" href="#/r/' + r.id + '">Revise and share</a>', true)); });
    dueList.forEach(function (r) { var i = M.dueIdx(r); acts.push(card(r, M.MILES[i] + " payment due: " + inr(dueAmt(r)) + " (" + db.settings.miles[i] + "%)", '<button type="button" class="btn btn--sm" data-act="paid" data-id="' + r.id + '" data-i="' + i + '">Mark received</button>')); });
    db.recs.filter(function (r) { return r.stage === "measured"; }).forEach(function (r) { acts.push(card(r, "Measured " + M.fmtDate(r.done[0]) + ". Share the design and quote.", '<a class="btn btn--sm" href="#/r/' + r.id + '#quote">Add quote</a>')); });
    db.recs.filter(function (r) { return r.stage === "quoted" && r.design.s === "shared" && r.design.at && M.addDays(r.design.at, 3) <= t; }).forEach(function (r) { acts.push(card(r, "Design waiting for approval since " + M.fmtDate(r.design.at) + ". Follow up.", '<a class="btn btn--sm" href="#/r/' + r.id + '">Open</a>')); });
    var upcoming = [];
    for (var i = 1; i <= 7; i++) { var d = M.D(i), ev = eventsOn(d); if (ev.length) upcoming.push([d, ev]); }
    return '<section class="o-sec"><div class="kpis">' +
      kpi("Visits today", String(visits.length), visits.filter(function (r) { return r.visit === "site"; }).length + " site, " + visits.filter(function (r) { return r.visit === "showroom"; }).length + " showroom") +
      kpi("New from the site", String(fresh.length), fresh.length ? "Need a call" : "All confirmed") +
      kpi("Collected in " + M.MONTHS[M.parse(t).getMonth()], M.lakh(monthIn), "This week " + M.lakh(weekIn)) +
      kpi("Due now", M.lakh(dueTot), dueList.length + " payment" + (dueList.length === 1 ? "" : "s")) +
      "</div></section>" +
      '<section class="o-sec"><h2 class="o-h">Needs action <span class="cnt">' + acts.length + "</span></h2>" + (acts.length ? '<div class="acts">' + acts.join("") + "</div>" : '<p class="empty">Nothing waiting. Good day for the factory.</p>') + "</section>" +
      '<section class="o-sec"><h2 class="o-h">Today, ' + M.fmtDate(t, true) + "</h2>" + (visits.length || installs.length ? '<ul class="sched">' + visits.map(schedRow).join("") + installs.map(instRow).join("") + "</ul>" : '<p class="empty">No visits or installations today.</p>') + "</section>" +
      '<section class="o-sec"><h2 class="o-h">Next 7 days</h2>' + (upcoming.length ? upcoming.map(function (u) { return '<h3 class="o-d">' + M.fmtDate(u[0], true) + '</h3><ul class="sched">' + u[1].map(function (e) { return e.k === "inst" ? instRow(e.r) : schedRow(e.r); }).join("") + "</ul>"; }).join("") : '<p class="empty">Nothing booked.</p>') + "</section>";
  }
  function kpi(l, v, s) { return '<div class="kpi"><p class="kpi-l">' + l + '</p><p class="kpi-v">' + v + '</p><p class="kpi-s">' + s + "</p></div>"; }
  function card(r, line, btn, warn) {
    return '<article class="act' + (warn ? " act--warn" : "") + '"><div class="act-b"><p class="act-t"><a href="#/r/' + r.id + '">' + esc(r.name) + '</a> <span class="mono">' + r.id + "</span></p><p>" + line + "</p>" +
      '<p class="act-m">' + esc(M.wantText(r)) + " · " + esc(r.area) + " " + siteBadge(r) + "</p></div>" + btn + "</article>";
  }
  function schedRow(r) {
    return '<li class="sr"><span class="sr-t">' + M.slotText(r.slot).replace(" – ", "–") + '</span><div><a href="#/r/' + r.id + '">' + esc(r.name) + "</a> " + (r.stage === "new" ? '<span class="badge badge--terra">Unconfirmed</span>' : "") +
      "<p>" + (r.visit === "showroom" ? "Showroom visit" : "Site measurement, " + esc(r.area)) + " · " + esc(M.wantText(r)) + (r.visit === "site" ? " · " + (r.who ? esc(r.who) : '<b class="warn-t">no measurer</b>') : "") + "</p></div></li>";
  }
  function instRow(r) { return '<li class="sr sr--inst"><span class="sr-t">Install</span><div><a href="#/r/' + r.id + '">' + esc(r.name) + "</a><p>" + esc(r.spec) + " · " + esc(r.area) + "</p></div></li>"; }
  function eventsOn(d) {
    var ev = [];
    db.recs.forEach(function (r) {
      if (r.stage !== "lost" && r.date === d && (r.step === 0 || r.done[0] === d) && (ui.who === "all" || r.who === ui.who || r.visit === "showroom")) ev.push({ k: r.visit === "showroom" ? "show" : "site", r: r });
      if (r.stage === "won" && r.install === d) ev.push({ k: "inst", r: r });
    });
    return ev.sort(function (a, b) { return slotOrder(a.r.slot) - slotOrder(b.r.slot); });
  }

  /* ---------- Leads ---------- */
  function leads() {
    var counts = {}; M.STAGES.forEach(function (s) { counts[s.id] = 0; }); db.recs.forEach(function (r) { counts[r.stage]++; });
    var q = ui.q.trim().toLowerCase();
    var list = db.recs.filter(function (r) { return !q || (r.name + " " + r.id + " " + r.phone + " " + r.area + " " + M.wantText(r)).toLowerCase().indexOf(q) >= 0 || M.digits(r.phone).indexOf(q.replace(/\D/g, "") || "x") >= 0; }).sort(byNew);
    var h = '<section class="o-sec"><div class="pipe" role="group" aria-label="Filter by stage">' +
      '<button type="button" class="pipe-c" data-act="stage" data-v="all" aria-pressed="' + (ui.stage === "all") + '"><b>' + db.recs.length + "</b><span>All</span></button>" +
      M.STAGES.map(function (s) { return '<button type="button" class="pipe-c" data-act="stage" data-v="' + s.id + '" aria-pressed="' + (ui.stage === s.id) + '"><b>' + counts[s.id] + "</b><span>" + s.t + "</span></button>"; }).join("") + "</div>" +
      '<div class="o-tools"><div class="fld o-search"><label for="lq" class="sr-only">Search leads</label><input class="inp" id="lq" type="search" placeholder="Search name, ID, phone, area" value="' + esc(ui.q) + '"></div>' +
      '<div class="seg2" role="group" aria-label="View"><button type="button" data-act="mode" data-v="board" aria-pressed="' + (ui.mode === "board") + '">Board</button><button type="button" data-act="mode" data-v="list" aria-pressed="' + (ui.mode === "list") + '">List</button></div></div></section>';
    if (ui.mode === "board" && ui.stage === "all") {
      h += '<section class="o-sec o-sec--flush"><p class="hint o-pad">Swipe across the columns. Newest first in each.</p><div class="board" tabindex="0" aria-label="Pipeline board">' + M.STAGES.map(function (s) {
        var col = list.filter(function (r) { return r.stage === s.id; });
        return '<section class="col" aria-labelledby="col-' + s.id + '"><h2 class="col-h" id="col-' + s.id + '">' + s.t + ' <span class="cnt">' + col.length + "</span></h2>" + (col.length ? col.map(leadCard).join("") : '<p class="empty">None</p>') + "</section>";
      }).join("") + "</div></section>";
    } else {
      var f = list.filter(function (r) { return ui.stage === "all" || r.stage === ui.stage; });
      h += '<section class="o-sec"><p class="hint">' + f.length + " lead" + (f.length === 1 ? "" : "s") + ", newest first</p>" + (f.length ? '<div class="llist">' + f.map(leadCard).join("") + "</div>" : '<p class="empty">No leads here.</p>') + "</section>";
    }
    return h;
  }
  function leadCard(r) {
    var nx = NEXT[r.stage];
    return '<article class="lc' + (r.mine ? " lc--mine" : "") + '"><a class="lc-a" href="#/r/' + r.id + '"><span class="lc-top"><b>' + esc(r.name) + '</b><span class="mono">' + r.id + "</span></span>" +
      '<span class="lc-sub">' + esc(M.wantText(r)) + " · " + esc(r.area) + '</span><span class="lc-meta">' + esc(nextLabel(r)) + "</span>" +
      '<span class="lc-tags">' + stageBadge(r) + siteBadge(r) + (r.est && r.step < 2 ? '<span class="badge">Est. ' + M.range(r.est[0], r.est[1]) + "</span>" : "") + (r.design.s === "change" ? '<span class="badge badge--bad">Change asked</span>' : "") + "</span></a>" +
      (nx ? '<button type="button" class="lc-move" data-act="move" data-id="' + r.id + '">Move to ' + M.stageText(nx) + ' <span aria-hidden="true">→</span></button>' : "") + "</article>";
  }

  /* ---------- lead / project detail ---------- */
  function detail(id) {
    var r = M.rec(db, id); if (!r) return '<section class="o-sec"><p class="empty">Not found.</p></section>';
    var t = T(), mi = db.settings.miles;
    var h = '<section class="o-sec o-sec--head"><a class="back" href="#/leads" data-act="back">← Back</a><div class="dh"><div><h2 class="dh-n">' + esc(r.name) + '</h2><p class="mono">' + r.id + " · created " + M.fmtDate(r.created.slice(0, 10)) + " " + esc(r.created.slice(11, 16)) + '</p></div></div><p class="tags">' + stageBadge(r) + siteBadge(r) + '<span class="badge">' + (M.SRC[r.src] || r.src) + "</span>" + (r.design.s === "change" ? '<span class="badge badge--bad">Change asked</span>' : "") + "</p>" +
      '<div class="fld"><label for="dStage">Stage</label><select class="inp" id="dStage" data-act-change="stage" data-id="' + r.id + '">' + M.STAGES.map(function (s) { return '<option value="' + s.id + '"' + (r.stage === s.id ? " selected" : "") + ">" + s.t + "</option>"; }).join("") + "</select></div>" +
      (r.stage === "lost" || ui.lostFor === r.id ? '<div class="fld"><label for="dWhy">Why lost</label><input class="inp" id="dWhy" data-act-change="why" data-id="' + r.id + '" value="' + esc(r.why) + '" placeholder="e.g. Budget, went with a carpenter"></div>' : "") + "</section>";
    h += '<section class="o-sec"><h3 class="o-h">Customer</h3><dl class="kv">' +
      kv("Mobile", '<a href="tel:+91' + M.digits(r.phone) + '">' + esc(r.phone) + "</a>") + kv("Area", esc(r.area) + ", Jaipur") + (r.addr ? kv("Address", esc(r.addr)) : "") +
      kv("Home", { "new": "New, possession soon", ready: "Ready, living there", reno: "Renovation" }[r.prop] || "—") + "</dl>" +
      '<div class="row2"><a class="btn btn--sm" href="tel:+91' + M.digits(r.phone) + '">Call</a><button type="button" class="btn btn--sm" data-act="wa">WhatsApp</button></div></section>';
    h += '<section class="o-sec"><h3 class="o-h">What they want</h3><dl class="kv">' + kv("Work", esc(M.wantText(r))) + kv("Details", esc(r.spec)) +
      (r.est ? kv("Site estimate", M.range(r.est[0], r.est[1])) : "") + (r.cnote ? kv("Their note", "“" + esc(r.cnote) + "”") : "") + "</dl>" +
      (r.files && r.files.length ? '<p class="lbl">Floor plan and photos</p><ul class="thumbs">' + r.files.map(function (f) { return "<li>" + (f.thumb ? '<img src="' + f.thumb + '" alt="' + esc(f.name) + '" width="88" height="88">' : '<span class="file-doc">' + esc(f.name.split(".").pop().toUpperCase()) + "</span>") + "<span>" + esc(f.name) + "</span></li>"; }).join("") + "</ul>" : "") + "</section>";
    /* visit */
    h += '<section class="o-sec"><h3 class="o-h">' + (r.visit === "showroom" ? "Showroom visit" : "Site measurement") + "</h3>" +
      '<div class="grid2"><div class="fld"><label for="dDate">Date</label><input class="inp" type="date" id="dDate" data-act-change="date" data-id="' + r.id + '" value="' + esc(r.date) + '"></div>' +
      '<div class="fld"><label for="dSlot">Slot</label><select class="inp" id="dSlot" data-act-change="slot" data-id="' + r.id + '">' + M.SLOTS.map(function (s) { return '<option value="' + s.id + '"' + (r.slot === s.id ? " selected" : "") + ">" + s.t + "</option>"; }).join("") + "</select></div></div>" +
      (r.visit === "site" ? '<div class="fld"><label for="dWho">Measurer</label><select class="inp" id="dWho" data-act-change="who" data-id="' + r.id + '"><option value="">Not assigned</option>' + db.settings.team.map(function (n) { return "<option" + (r.who === n ? " selected" : "") + ">" + esc(n) + "</option>"; }).join("") + "</select></div>" : "") +
      (r.stage === "new" ? '<button type="button" class="btn btn--p btn--block" data-act="confirm" data-id="' + r.id + '">Confirm visit (called the customer)</button>' : "") +
      (r.step === 0 && r.stage !== "lost" && r.stage !== "new" ? '<button type="button" class="btn btn--block" data-act="measured" data-id="' + r.id + '">Mark measured</button>' : "") +
      (r.step > 0 ? '<p class="hint">Measured on ' + M.fmtDate(r.done[0]) + (r.who ? " by " + esc(r.who) : "") + ".</p>" : "") + "</section>";
    /* design and quote */
    if (r.step >= 1 && r.stage !== "won" && r.stage !== "lost") {
      var rev = r.design.s === "change";
      h += '<section class="o-sec" id="quote"><h3 class="o-h">Design and quote</h3>' +
        (rev ? '<p class="box box--warn"><b>Change asked ' + M.fmtDate(r.design.cd || t) + ":</b> “" + esc(r.design.note) + "”</p>" : "") +
        (r.step >= 2 ? '<p class="hint">R' + r.design.v + " shared " + M.fmtDate(r.design.at) + (r.design.s === "shared" ? ", waiting for the customer." : ".") + "</p>" : '<p class="hint">Once shared, the customer sees the drawing and quote on their tracking page and can approve or ask for changes.</p>') +
        '<div class="fld"><label for="qVal">Quote total (₹)</label><input class="inp" id="qVal" type="number" inputmode="numeric" min="1000" step="500" value="' + (r.value || (r.est ? Math.round((r.est[0] + r.est[1]) / 2000) * 1000 : "")) + '" aria-describedby="qErr qHelp"><p class="hint" id="qHelp">' + mi[0] + "% booking, " + mi[1] + "% production, " + mi[2] + '% handover.</p><p class="err" id="qErr" hidden>Enter the quote total.</p></div>' +
        '<button type="button" class="btn btn--p btn--block" data-act="share" data-id="' + r.id + '">' + (r.step < 2 ? "Share design and quote (R1)" : rev ? "Share revised design (R" + (r.design.v + 1) + ")" : "Update quote") + "</button>" +
        (r.step >= 2 ? '<details class="prev"><summary>Preview the drawing the customer sees</summary>' + M.designSVG(r) + "</details>" : "") +
        (r.stage === "quoted" ? '<button type="button" class="btn btn--block" data-act="won" data-id="' + r.id + '">Customer approved by phone: mark won</button>' : "") + "</section>";
    }
    /* project progress */
    if (r.stage === "won") {
      h += '<section class="o-sec"><h3 class="o-h">Project progress</h3>' + steps(r) +
        '<div class="fld"><label for="dInst">Installation date</label><input class="inp" type="date" id="dInst" data-act-change="install" data-id="' + r.id + '" value="' + esc(r.install) + '"></div>' +
        (r.step < 6 ? '<button type="button" class="btn btn--p btn--block" data-act="advance" data-id="' + r.id + '">' + M.STEPS[r.step] + " done → " + (r.step < 5 ? M.STEPS[r.step + 1] : "Handed over") + "</button>" : '<p class="box box--ok">Handed over ' + M.fmtDate(r.done[5]) + ".</p>") +
        (r.step > 3 ? '<button type="button" class="btn btn--sm btn--ghost" data-act="back1" data-id="' + r.id + '">Undo last step</button>' : "") + "</section>";
    }
    /* payments */
    if (r.value && (r.stage === "won" || r.pays.some(Boolean))) {
      h += '<section class="o-sec"><h3 class="o-h">Payments <span class="cnt">' + inr(M.paid(db, r)) + " of " + inr(r.value) + "</span></h3>" + [0, 1, 2].map(function (i) {
        var p = r.pays[i], due = M.dueIdx(r) === i;
        return '<div class="pay"><div><p><b>' + M.MILES[i] + "</b> " + mi[i] + '%</p><p class="pay-a">' + inr(M.mileAmt(db, r, i)) + "</p></div>" +
          (p ? '<div class="pay-s"><span class="badge badge--ok">Received ' + M.fmtDate(p.d) + "</span><small>" + esc(p.m) + '</small><button type="button" class="linkbtn" data-act="unpay" data-id="' + r.id + '" data-i="' + i + '">Undo</button></div>'
            : !due ? '<div class="pay-s"><span class="badge">Later</span></div>' : '<div class="pay-s"><span class="badge badge--warn">Due now</span><label class="sr-only" for="pm-' + i + '">Paid by</label><select class="inp inp--sm" id="pm-' + i + '"><option>UPI</option><option>Bank transfer</option><option>Card</option><option>Cash</option></select><button type="button" class="btn btn--sm" data-act="paid" data-id="' + r.id + '" data-i="' + i + '">Mark received</button></div>') + "</div>";
      }).join("") + "</section>";
    }
    h += '<section class="o-sec"><div class="fld"><label for="dNotes">Your notes (only you see these)</label><textarea class="inp" id="dNotes" rows="3" data-act-change="notes" data-id="' + r.id + '">' + esc(r.notes) + "</textarea></div></section>";
    h += '<section class="o-sec"><h3 class="o-h">History</h3><ol class="hist">' + history(r).map(function (e) { return "<li><span>" + M.fmtDate(e[0]) + "</span>" + e[1] + "</li>"; }).join("") + "</ol>" +
      '<p class="hint">The customer sees these steps at <a href="index.html#/track">Track project</a> with ID ' + r.id + ".</p></section>";
    return h;
  }
  function kv(k, v) { return "<div><dt>" + k + "</dt><dd>" + v + "</dd></div>"; }
  function steps(r) {
    return '<ol class="steps" aria-label="Progress">' + M.STEPS.map(function (s, i) {
      var st = r.step > i ? "done" : r.step === i ? "now" : "";
      return '<li class="' + st + '"' + (st === "now" ? ' aria-current="step"' : "") + "><i></i><span>" + s + (r.done[i] ? "<small>" + M.fmtDate(r.done[i]) + "</small>" : "") + "</span></li>";
    }).join("") + "</ol>";
  }
  function history(r) {
    var e = [[r.created.slice(0, 10), "Enquiry via " + (M.SRC[r.src] || r.src) + (r.visit ? ", " + (r.visit === "site" ? "site visit" : "showroom visit") + " booked for " + M.fmtDate(r.date) : "")]];
    var names = ["Measured", "Design and quote shared", "Design approved", "Production done", "Installed", "Handed over"];
    r.done.forEach(function (d, i) { if (d) e.push([d, names[i] + (i === 1 && r.value ? " (" + inr(r.value) + ")" : "")]); });
    if (r.design.s === "change") e.push([r.design.cd || r.design.at, "Customer asked for a change"]);
    r.pays.forEach(function (p, i) { if (p) e.push([p.d, M.MILES[i] + " payment received, " + inr(M.mileAmt(db, r, i)) + " by " + esc(p.m)]); });
    if (r.stage === "lost") e.push([r.done[r.done.length - 1] || r.created.slice(0, 10), "Marked lost" + (r.why ? ": " + esc(r.why) : "")]);
    return e.sort(function (a, b) { return a[0] < b[0] ? 1 : -1; });
  }

  /* ---------- Visits calendar ---------- */
  function visits() {
    var y = ui.calY, m = ui.calM, firstD = new Date(y, m, 1), lead = (firstD.getDay() + 6) % 7, nDays = new Date(y, m + 1, 0).getDate(), t = T();
    var cells = [];
    for (var i = 0; i < lead; i++) cells.push('<span class="cd cd--pad" aria-hidden="true"></span>');
    for (var d = 1; d <= nDays; d++) {
      var ds = y + "-" + ("0" + (m + 1)).slice(-2) + "-" + ("0" + d).slice(-2), ev = eventsOn(ds), bl = M.isBlocked(db, ds);
      var marks = ev.slice(0, 4).map(function (e) { return '<i class="mk-' + e.k + '"></i>'; }).join("");
      var lab = M.fmtLong(ds) + ": " + (ev.length ? ev.length + " item" + (ev.length > 1 ? "s" : "") : "nothing booked") + (bl ? ", blocked" : "");
      cells.push('<button type="button" class="cd' + (ds === t ? " cd--today" : "") + (bl ? " cd--bl" : "") + (ds < t ? " cd--past" : "") + '" data-act="day" data-d="' + ds + '" aria-pressed="' + (ui.day === ds) + '" aria-label="' + lab + '"><b>' + d + '</b><span class="cd-m" aria-hidden="true">' + marks + "</span></button>");
    }
    var ev2 = eventsOn(ui.day), bl2 = M.isBlocked(db, ui.day), dow = M.parse(ui.day).getDay();
    return '<section class="o-sec"><div class="cal-h"><button type="button" class="btn btn--sm" data-act="cal" data-v="-1" aria-label="Previous month">←</button><h2 class="o-h">' + M.MONTHS[m] + " " + y + '</h2><button type="button" class="btn btn--sm" data-act="cal" data-v="1" aria-label="Next month">→</button></div>' +
      '<div class="chips" role="group" aria-label="Measurer"><button type="button" class="chip" data-act="who" data-v="all" aria-pressed="' + (ui.who === "all") + '">Everyone</button>' + db.settings.team.map(function (n) { return '<button type="button" class="chip" data-act="who" data-v="' + esc(n) + '" aria-pressed="' + (ui.who === n) + '">' + esc(n) + "</button>"; }).join("") + "</div>" +
      '<div class="cal"><div class="cal-w" aria-hidden="true"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div><div class="cal-g">' + cells.join("") + "</div></div>" +
      '<p class="legend"><span><i class="mk-site"></i>Site visit</span><span><i class="mk-show"></i>Showroom</span><span><i class="mk-inst"></i>Installation</span><span><i class="mk-bl"></i>Blocked</span></p></section>' +
      '<section class="o-sec"><div class="day-h"><h2 class="o-h">' + M.fmtLong(ui.day) + "</h2>" +
      '<button type="button" class="btn btn--sm' + (bl2 ? " btn--p" : "") + '" data-act="block" aria-pressed="' + bl2 + '">' + (bl2 ? "Unblock site visits" : "Block site visits") + "</button></div>" +
      (bl2 ? (function (w) { return '<p class="box box--warn"><b>No site visits' + (w ? ": " + esc(w) : "") + ".</b> Customers cannot book a measurement on this day.</p>"; })((db.settings.blocked.filter(function (b) { return b.d === ui.day; })[0] || {}).why) : dow === 0 && !db.settings.sunday ? '<p class="hint">Sunday: no site visits (Settings). Showroom open ' + esc(db.settings.hours.sun) + ".</p>" : "") +
      (ev2.length ? '<ul class="dlist">' + ev2.map(dayItem).join("") + "</ul>" : '<p class="empty">Nothing booked.</p>') + "</section>";
  }
  function dayItem(e) {
    var r = e.r, t = T();
    if (e.k === "inst") return '<li class="di di--inst"><p class="di-t">Installation</p><p><a href="#/r/' + r.id + '">' + esc(r.name) + "</a> " + r.id + "</p><p>" + esc(r.spec) + " · " + esc(r.area) + "</p></li>";
    return '<li class="di"><p class="di-t">' + M.slotText(r.slot) + " · " + (e.k === "show" ? "Showroom" : "Site measurement") + "</p>" +
      '<p><a href="#/r/' + r.id + '">' + esc(r.name) + "</a> " + r.id + " " + (r.stage === "new" ? '<span class="badge badge--terra">Unconfirmed</span>' : "") + siteBadge(r) + "</p><p>" + esc(M.wantText(r)) + " · " + esc(r.area) + "</p>" +
      (e.k === "site" && r.step === 0 ? '<div class="grid2"><div class="fld"><label for="who-' + r.id + '">Measurer</label><select class="inp" id="who-' + r.id + '" data-act-change="who" data-id="' + r.id + '"><option value="">Not assigned</option>' + db.settings.team.map(function (n) { return "<option" + (r.who === n ? " selected" : "") + ">" + esc(n) + "</option>"; }).join("") + "</select></div>" +
        (r.stage === "new" ? '<button type="button" class="btn btn--sm btn--p" data-act="confirm" data-id="' + r.id + '">Confirm</button>' : r.date <= t ? '<button type="button" class="btn btn--sm" data-act="measured" data-id="' + r.id + '">Mark measured</button>' : "") + "</div>" : e.k === "site" ? '<p class="hint">Measured' + (r.who ? " by " + esc(r.who) : "") + ".</p>" : "") + "</li>";
  }

  /* ---------- Projects ---------- */
  function projects() {
    var all = db.recs.filter(function (r) { return r.stage === "won"; });
    var act = all.filter(function (r) { return r.step < 6; }).sort(function (a, b) { return (a.install || "9") < (b.install || "9") ? -1 : 1; });
    var doneL = all.filter(function (r) { return r.step >= 6; }).sort(function (a, b) { return a.done[5] < b.done[5] ? 1 : -1; });
    var list = ui.ptab === "active" ? act : doneL;
    var val = act.reduce(function (s, r) { return s + r.value; }, 0), got = act.reduce(function (s, r) { return s + M.paid(db, r); }, 0);
    return '<section class="o-sec"><div class="kpis kpis--3">' + kpi("Active", String(act.length), "projects") + kpi("Order value", M.lakh(val), "active projects") + kpi("Balance", M.lakh(val - got), inr(got) + " received") + "</div>" +
      '<div class="seg2 seg2--wide" role="group" aria-label="Show"><button type="button" data-act="ptab" data-v="active" aria-pressed="' + (ui.ptab === "active") + '">In progress (' + act.length + ')</button><button type="button" data-act="ptab" data-v="done" aria-pressed="' + (ui.ptab === "done") + '">Handed over (' + doneL.length + ")</button></div></section>" +
      '<section class="o-sec">' + (list.length ? list.map(function (r) {
        var di = M.dueIdx(r);
        return '<a class="pj" href="#/r/' + r.id + '"><span class="lc-top"><b>' + esc(r.name) + '</b><span class="mono">' + r.id + '</span></span><span class="lc-sub">' + esc(r.spec) + " · " + esc(r.area) + "</span>" +
          '<span class="bar6" aria-label="' + (r.step < 6 ? "Now: " + M.STEPS[r.step] : "Handed over") + '">' + M.STEPS.map(function (s, i) { return '<i class="' + (r.step > i ? "d" : r.step === i ? "n" : "") + '"></i>'; }).join("") + "</span>" +
          '<span class="pj-row"><span>' + (r.step < 6 ? "<b>" + M.STEPS[r.step] + "</b>" + (r.install ? " · install " + M.fmtDate(r.install, true) : "") : "Handed over " + M.fmtDate(r.done[5])) + "</span><span>" + inr(M.paid(db, r)) + " / " + M.lakh(r.value) + "</span></span>" +
          (di >= 0 ? '<span class="badge badge--warn">' + M.MILES[di] + " " + inr(M.mileAmt(db, r, di)) + " due</span>" : "") + "</a>";
      }).join("") : '<p class="empty">None.</p>') + "</section>";
  }

  /* ---------- More ---------- */
  function more() {
    var L = [["#/rates", "Estimator rates", "Prices per running foot and per sq ft. Your website's estimator uses them."], ["#/customers", "Customers", "Everyone who enquired, with repeat customers and history."], ["#/reports", "Reports", "Leads, conversion and collections by month."], ["#/settings", "Settings", "Hours, visit slots, areas, payment milestones, team."]];
    return '<section class="o-sec"><ul class="mlinks">' + L.map(function (l) { return '<li><a href="' + l[0] + '"><b>' + l[1] + "</b><span>" + l[2] + "</span></a></li>"; }).join("") + '<li><a href="index.html"><b>Open your website</b><span>See what customers see.</span></a></li></ul></section>';
  }

  /* ---------- Rates ---------- */
  function rates() {
    var r = db.rates;
    function num(id, v, lab, unit) { return '<div class="fld"><label for="' + id + '">' + lab + '</label><div class="unit2"><span aria-hidden="true">₹</span><input class="inp" type="number" inputmode="numeric" min="0" step="50" id="' + id + '" value="' + v + '"><small>' + unit + "</small></div></div>"; }
    return '<form id="rateForm" novalidate><section class="o-sec"><p class="hint">Change a rate and save: the estimator on your website updates at once. Ranges shown to customers are 8% below to 12% above the mid estimate.</p>' +
      '<h2 class="o-h">Rates by finish</h2><p class="hint">Kitchen per running foot (base and wall units, BWP ply carcass, installed). Wardrobe per sq ft of front.</p>' +
      M.FINISHES.filter(function (f) { return !f.carcass; }).map(function (f) {
        return '<div class="rrow"><div class="rrow-h"><b>' + f.name + '</b><label class="tog"><input type="checkbox" id="off-' + f.id + '"' + (r.off[f.id] ? "" : " checked") + "><span>Offered</span></label></div>" +
          '<div class="grid2">' + num("k-" + f.id, r.k[f.id], "Kitchen", "per rft") + num("w-" + f.id, r.w[f.id], "Wardrobe", "per sq ft") + "</div></div>";
      }).join("") + "</section>" +
      '<section class="o-sec"><h2 class="o-h">Hardware, extra</h2><div class="grid2">' + num("hk-soft", r.hwK.soft, "Soft-close, kitchen", "per rft") + num("hw-soft", r.hwW.soft, "Soft-close, wardrobe", "per sq ft") + num("hk-prem", r.hwK.prem, "Premium, kitchen", "per rft") + num("hw-prem", r.hwW.prem, "Premium, wardrobe", "per sq ft") + "</div></section>" +
      '<section class="o-sec"><h2 class="o-h">Add-ons</h2><div class="grid2">' + num("a-tall", r.add.tall, "Tall unit", "each") + num("a-loft", r.add.loft, "Kitchen loft", "per rft") + num("a-chimney", r.add.chimney, "Chimney", "each") + num("a-wloft", r.add.wloft, "Wardrobe loft", "per ft width") + num("a-mirror", r.add.mirror, "Mirror shutter", "each") + num("a-drawers", r.add.drawers, "Inner drawers", "set") + num("a-lights", r.add.lights, "Profile lights", "set") +
      '<div class="fld"><label for="slide">Sliding doors extra</label><div class="unit2"><span aria-hidden="true">%</span><input class="inp" type="number" min="0" max="60" id="slide" value="' + r.slide + '"><small>on wardrobe</small></div></div></div></section>' +
      '<section class="o-sec o-sec--sticky"><p class="prev-l" id="ratePrev" aria-live="polite"></p><p class="err" id="rateErr" hidden>Rates must be numbers of zero or more, and at least one finish must be offered.</p><button class="btn btn--p btn--block" type="submit">Save rates</button></section></form>';
  }
  function readRates() {
    var f = document.getElementById("rateForm"), g = function (id) { var v = parseFloat(f.querySelector("#" + id).value); return isFinite(v) && v >= 0 ? Math.round(v) : NaN; };
    var n = { k: {}, w: {}, off: {}, hwK: { std: 0, soft: g("hk-soft"), prem: g("hk-prem") }, hwW: { std: 0, soft: g("hw-soft"), prem: g("hw-prem") }, add: {}, slide: g("slide") };
    ["lam", "acr", "pu"].forEach(function (k) { n.k[k] = g("k-" + k); n.w[k] = g("w-" + k); n.off[k] = !f.querySelector("#off-" + k).checked; });
    ["tall", "loft", "chimney", "wloft", "mirror", "drawers", "lights"].forEach(function (k) { n.add[k] = g("a-" + k); });
    var ok = JSON.stringify(n).indexOf("null") < 0 && ["lam", "acr", "pu"].some(function (k) { return !n.off[k]; });
    return ok ? n : null;
  }
  function ratePreview() {
    var n = readRates(), p = document.getElementById("ratePrev"); if (!p) return;
    if (!n) { p.textContent = "Fix the highlighted values to see a preview."; return; }
    var fin = ["lam", "acr", "pu"].filter(function (k) { return !n.off[k]; })[0];
    var k = M.kitchenEst(n, { layout: "l", walls: [10, 8], fin: fin, hw: "soft", add: { tall: false, loft: true, chimney: true } });
    var w = M.wardEst(n, { type: "sliding", w: 7, h: 8, fin: fin, hw: "soft", add: { loft: true, mirror: false, drawers: true, lights: false } });
    p.innerHTML = "Customers will see: <b>L-kitchen 10′ + 8′</b>, " + M.finish(fin).name.toLowerCase() + ", soft-close, loft, chimney: <b>" + M.range(k.lo, k.hi) + "</b>. Sliding wardrobe 7′ × 8′: <b>" + M.range(w.lo, w.hi) + "</b>.";
  }

  /* ---------- Customers ---------- */
  function groups() {
    var g = {};
    db.recs.forEach(function (r) { var k = M.digits(r.phone); (g[k] = g[k] || { phone: r.phone, name: r.name, area: r.area, recs: [] }).recs.push(r); });
    return Object.keys(g).map(function (k) {
      var c = g[k]; c.key = k; c.recs.sort(byNew); c.name = c.recs[0].name; c.area = c.recs[0].area;
      c.won = c.recs.filter(function (r) { return r.stage === "won"; }); c.value = c.won.reduce(function (s, r) { return s + r.value; }, 0);
      c.paid = c.recs.reduce(function (s, r) { return s + M.paid(db, r); }, 0); c.repeat = c.recs.filter(function (r) { return r.stage !== "lost"; }).length > 1; c.last = c.recs[0].created;
      return c;
    }).sort(function (a, b) { return a.last < b.last ? 1 : -1; });
  }
  function customers() {
    var q = ui.cq.trim().toLowerCase(), all = groups(), list = all.filter(function (c) { return (!ui.rep || c.repeat) && (!q || (c.name + " " + c.area + " " + c.phone).toLowerCase().indexOf(q) >= 0); });
    var rep = all.filter(function (c) { return c.repeat; }).length;
    return '<section class="o-sec"><div class="chips" role="group" aria-label="Show"><button type="button" class="chip" data-act="rep" data-v="0" aria-pressed="' + !ui.rep + '">All (' + all.length + ')</button><button type="button" class="chip" data-act="rep" data-v="1" aria-pressed="' + ui.rep + '">Repeat customers (' + rep + ')</button></div><div class="fld"><label for="cq" class="sr-only">Search customers</label><input class="inp" id="cq" type="search" placeholder="Search name, area or phone" value="' + esc(ui.cq) + '"></div>' +
      '<div class="llist">' + list.map(function (c) {
        return '<a class="lc lc-a" href="#/c/' + c.key + '"><span class="lc-top"><b>' + esc(c.name) + "</b>" + (c.repeat ? '<span class="badge badge--ok">Repeat</span>' : "") + '</span><span class="lc-sub">' + esc(c.area) + " · " + esc(c.phone) + '</span><span class="lc-meta">' + c.recs.length + " enquir" + (c.recs.length > 1 ? "ies" : "y") + " · " + c.won.length + " won" + (c.value ? " · " + M.lakh(c.value) + " ordered, " + M.lakh(c.paid) + " paid" : "") + "</span></a>";
      }).join("") + "</div></section>";
  }
  function customer(key) {
    var c = groups().filter(function (x) { return x.key === key; })[0]; if (!c) return '<section class="o-sec"><p class="empty">Not found.</p></section>';
    return '<section class="o-sec o-sec--head"><a class="back" href="#/customers" data-act="back">← Back</a><h2 class="dh-n">' + esc(c.name) + '</h2><p class="mono">' + esc(c.phone) + " · " + esc(c.area) + "</p>" + (c.repeat ? '<span class="badge badge--ok">Repeat customer</span>' : "") + "</section>" +
      '<section class="o-sec"><div class="kpis kpis--3">' + kpi("Enquiries", String(c.recs.length), c.won.length + " won") + kpi("Ordered", M.lakh(c.value), "all time") + kpi("Paid", M.lakh(c.paid), "all time") + "</div></section>" +
      '<section class="o-sec"><h3 class="o-h">History</h3><div class="llist">' + c.recs.map(leadCard).join("") + "</div></section>";
  }

  /* ---------- Reports ---------- */
  function reports() {
    var t = T(), cur = M.parse(t), months = [];
    for (var i = 5; i >= 0; i--) { var d = new Date(cur.getFullYear(), cur.getMonth() - i, 1); months.push({ k: d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2), l: M.MON[d.getMonth()] }); }
    var leadsBy = months.map(function (m) { return db.recs.filter(function (r) { return monthKey(r.created) === m.k; }).length; });
    var colBy = months.map(function (m) { return sumPaidIn(function (d) { return monthKey(d) === m.k; }); });
    var weeks = [], ws = weekStart(t);
    for (var w = 7; w >= 0; w--) { var s = M.addDays(ws, -7 * w), e = M.addDays(s, 6); weeks.push({ l: M.fmtDate(s), v: sumPaidIn(function (d) { return d >= s && d <= e; }) }); }
    var since = months[0].k + "-01", pool = db.recs.filter(function (r) { return r.created.slice(0, 10) >= since; });
    var fun = [["Enquiries", pool.length], ["Measured", pool.filter(function (r) { return r.step >= 1; }).length], ["Quoted", pool.filter(function (r) { return r.step >= 2 || r.value; }).length], ["Won", pool.filter(function (r) { return r.stage === "won"; }).length]];
    var won = db.recs.filter(function (r) { return r.stage === "won"; }), types = {};
    won.forEach(function (r) { var k = M.wantText(r); types[k] = types[k] || { n: 0, v: 0 }; types[k].n++; types[k].v += r.value; });
    var top = Object.keys(types).map(function (k) { return [k, types[k].v, types[k].n]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 5);
    var src = Object.keys(M.SRC).map(function (k) { var a = pool.filter(function (r) { return r.src === k; }); return [M.SRC[k], a.length, a.filter(function (r) { return r.stage === "won"; }).length]; });
    var conv = fun[0][1] ? Math.round(fun[3][1] / fun[0][1] * 100) : 0;
    return '<section class="o-sec"><div class="kpis kpis--3">' + kpi("Enquiries", String(pool.length), "last 6 months") + kpi("Won", conv + "%", fun[3][1] + " of " + fun[0][1]) + kpi("Collected", M.lakh(colBy.reduce(function (a, b) { return a + b; }, 0)), "last 6 months") + "</div></section>" +
      chartCol("Enquiries by month", "Count of new enquiries, last 6 months", months.map(function (m, i) { return [m.l, leadsBy[i]]; }), String) +
      chartH("Conversion, last 6 months", "Enquiries that reached each step", fun.map(function (f) { return [f[0], f[1], fun[0][1] ? Math.round(f[1] / fun[0][1] * 100) + "%" : "0%"]; })) +
      chartCol("Collections by month", "Payments received, ₹, last 6 months", months.map(function (m, i) { return [m.l, colBy[i]]; }), M.lakh) +
      chartCol("Collections by week", "Payments received, ₹, last 8 weeks (week starting)", weeks.map(function (x) { return [x.l, x.v]; }), M.lakh) +
      chartH("Top work by order value", "Won projects, all time", top.map(function (x) { return [x[0], x[1], M.lakh(x[1]) + " · " + x[2]]; })) +
      chartH("Where enquiries come from", "Last 6 months, enquiries", src.map(function (x) { return [x[0], x[1], x[1] + " (" + x[2] + " won)"]; }));
  }
  /* single-series column chart: one hue, no legend, max and latest labelled, hover/focus tooltip, table view */
  function chartCol(title, sub, data, fmt) {
    var max = Math.max.apply(null, data.map(function (d) { return d[1]; })) || 1, mi = data.map(function (d) { return d[1]; }).indexOf(max), last = data.length - 1;
    return '<section class="o-sec"><figure class="chart"><figcaption><h2 class="o-h">' + title + '</h2><p class="hint">' + sub + '</p></figcaption><div class="cols">' + data.map(function (d, i) {
      var lab = i === mi || i === last ? '<span class="cv">' + fmt(d[1]) + "</span>" : "";
      return '<div class="colc" tabindex="0" aria-label="' + esc(d[0]) + ": " + esc(fmt(d[1])) + '"><span class="tip" aria-hidden="true">' + esc(d[0]) + ": " + esc(fmt(d[1])) + "</span>" + lab + '<i style="height:' + Math.max(d[1] ? 2 : 0, Math.round(d[1] / max * 100)) + '%"></i></div>';
    }).join("") + '</div><div class="cols-x" aria-hidden="true">' + data.map(function (d) { return "<span>" + esc(d[0]) + "</span>"; }).join("") + "</div>" +
      tableView(["", ""], data.map(function (d) { return [d[0], fmt(d[1])]; })) + "</figure></section>";
  }
  function chartH(title, sub, data) {
    var max = Math.max.apply(null, data.map(function (d) { return d[1]; })) || 1;
    return '<section class="o-sec"><figure class="chart"><figcaption><h2 class="o-h">' + title + '</h2><p class="hint">' + sub + '</p></figcaption><div class="hbars">' + data.map(function (d) {
      return '<div class="hb" tabindex="0" aria-label="' + esc(d[0]) + ": " + esc(d[2]) + '"><span class="hb-l">' + esc(d[0]) + '</span><span class="hb-t"><i style="width:' + Math.max(d[1] ? 1 : 0, Math.round(d[1] / max * 100)) + '%"></i></span><span class="hb-v">' + esc(d[2]) + "</span></div>";
    }).join("") + "</div>" + tableView(["", ""], data.map(function (d) { return [d[0], d[2]]; })) + "</figure></section>";
  }
  function tableView(h, rows) { return '<details class="tv"><summary>Show as table</summary><table class="tbl"><tbody>' + rows.map(function (r) { return "<tr><td>" + esc(r[0]) + "</td><td>" + esc(r[1]) + "</td></tr>"; }).join("") + "</tbody></table></details>"; }

  /* ---------- Settings ---------- */
  function settings() {
    var s = db.settings;
    return '<form id="setForm" novalidate>' +
      '<section class="o-sec"><h2 class="o-h">Hours</h2><div><div class="fld"><label for="hWk">Mon – Sat</label><input class="inp" id="hWk" value="' + esc(s.hours.wk) + '"></div><div class="fld"><label for="hSun">Sunday (showroom)</label><input class="inp" id="hSun" value="' + esc(s.hours.sun) + '"></div></div></section>' +
      '<section class="o-sec"><h2 class="o-h">Visit slots</h2><div class="checks">' + M.SLOTS.map(function (sl) { return '<label class="check"><input type="checkbox" id="sl-' + sl.id + '"' + (s.slots[sl.id] ? " checked" : "") + "><span><b>" + sl.t + "</b></span></label>"; }).join("") + "</div>" +
      '<div class="grid2"><div class="fld"><label for="cap">Site visits per slot</label><input class="inp" type="number" min="1" max="6" id="cap" value="' + s.cap + '"></div><label class="check check--mt"><input type="checkbox" id="sun"' + (s.sunday ? " checked" : "") + "><span><b>Site visits on Sunday</b></span></label></div></section>" +
      '<section class="o-sec"><h2 class="o-h">Areas you serve</h2><p class="hint">Customers can book visits only in these areas.</p><div class="areas-t">' + M.AREAS.map(function (a, i) { return '<label class="tagck"><input type="checkbox" id="ar-' + i + '"' + (s.areas.indexOf(a) >= 0 ? " checked" : "") + "><span>" + esc(a) + "</span></label>"; }).join("") + "</div></section>" +
      '<section class="o-sec"><h2 class="o-h">Payment milestones (%)</h2><div class="grid3">' + ["Booking", "Production", "Handover"].map(function (l, i) { return '<div class="fld"><label for="mi' + i + '">' + l + '</label><input class="inp" type="number" min="0" max="100" id="mi' + i + '" value="' + s.miles[i] + '"></div>'; }).join("") + '</div><p class="err" id="miErr" hidden>The three must add up to 100.</p></section>' +
      '<section class="o-sec"><h2 class="o-h">Measurement team</h2><div class="fld"><label for="team">Names, separated by commas</label><input class="inp" id="team" value="' + esc(s.team.join(", ")) + '"></div></section>' +
      '<section class="o-sec o-sec--sticky"><button class="btn btn--p btn--block" type="submit">Save settings</button></section></form>' +
      '<section class="o-sec"><h2 class="o-h">Demo data</h2><p class="hint">Puts back the sample leads, rates and settings and removes test bookings.</p><button type="button" class="btn btn--block" data-act="reset">' + (ui.resetArm ? "Tap again to reset everything" : "Reset demo data") + "</button></section>";
  }

  /* ---------- router ---------- */
  var TITLES = { today: "Today", leads: "Leads", visits: "Visits", projects: "Projects", more: "More", rates: "Estimator rates", customers: "Customers", reports: "Reports", settings: "Settings" };
  var TAB = { rates: "more", customers: "more", reports: "more", settings: "more", r: "leads", c: "more" };
  function route(keep) {
    db = M.load();
    var parts = location.hash.replace(/^#\/?/, "").split("#")[0].split("/").filter(Boolean), p0 = parts[0] || "today", html, title = TITLES[p0];
    switch (p0) {
      case "today": html = today(); break;
      case "leads": html = leads(); break;
      case "visits": html = visits(); break;
      case "projects": html = projects(); break;
      case "more": html = more(); break;
      case "rates": html = rates(); break;
      case "customers": html = customers(); break;
      case "c": html = customer(parts[1]); title = "Customer"; break;
      case "reports": html = reports(); break;
      case "settings": html = settings(); break;
      case "r": html = detail(parts[1]); var rr = M.rec(db, parts[1]); title = rr && rr.stage === "won" ? "Project" : "Lead"; break;
      default: html = today(); p0 = "today"; title = "Today";
    }
    var y = window.scrollY;
    view.innerHTML = html;
    document.getElementById("ohTitle").textContent = title;
    document.title = title + " · Maap studio (owner)";
    var tab = TAB[p0] || p0;
    document.querySelectorAll(".tabs a").forEach(function (a) { if (a.dataset.tab === tab) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    if (p0 === "rates") ratePreview();
    if (keep) window.scrollTo(0, y);
    else {
      window.scrollTo(0, 0);
      if (/#quote$/.test(location.hash)) { var qv = document.getElementById("qVal"); if (qv) { qv.scrollIntoView({ block: "center" }); qv.focus({ preventScroll: true }); } }
      else if (!firstRun) document.getElementById("ohTitle").focus({ preventScroll: true });
    }
    firstRun = false;
  }
  var firstRun = true;

  /* ---------- events ---------- */
  function rec(id) { return M.rec(db, id); }
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-act]"); if (!a) return;
    var act = a.dataset.act, r = a.dataset.id ? rec(a.dataset.id) : null;
    if (act === "back") { if (history.length > 1) { e.preventDefault(); history.back(); } return; }
    if (act === "wa") { toast("On your phone this opens the customer's WhatsApp chat."); return; }
    if (act === "stage") { ui.stage = a.dataset.v; if (ui.stage !== "all") ui.mode = "list"; route(true); return; }
    if (act === "mode") { ui.mode = a.dataset.v; if (ui.mode === "board") ui.stage = "all"; route(true); return; }
    if (act === "move" && r) {
      var nx = NEXT[r.stage];
      if (nx === "quoted" && !r.value) { location.hash = "#/r/" + r.id + "#quote"; return; }
      if (nx === "visit" && r.visit === "site" && !r.who) r.who = freeMeasurer(r);
      var err = setStage(r, nx); if (err) { toast(err); return; }
      save(r.name + " moved to " + M.stageText(nx) + "."); route(true); return;
    }
    if (act === "confirm" && r) { r.stage = "visit"; if (r.visit === "site" && !r.who) r.who = freeMeasurer(r); save("Visit confirmed" + (r.who ? ", " + r.who + " assigned" : "") + "."); route(true); return; }
    if (act === "measured" && r) { setStage(r, "measured"); r.done[0] = r.date && r.date <= T() ? r.date : T(); save("Marked measured. Next: share the design and quote."); route(true); return; }
    if (act === "share" && r) {
      var inp = document.getElementById("qVal"), v = Math.round(parseFloat(inp.value));
      if (!(v >= 1000)) { document.getElementById("qErr").hidden = false; inp.setAttribute("aria-invalid", "true"); inp.focus(); return; }
      var wasChange = r.design.s === "change", msg = r.step < 2 ? "Design and quote shared. The customer can approve it on their tracking page." : wasChange ? "Revised design R" + ((r.design.v || 1) + 1) + " shared." : "Quote updated.";
      r.value = v;
      if (r.step < 2) { setStage(r, "quoted"); r.design = { s: "shared", v: 1, note: "", at: T() }; }
      else if (wasChange) { r.design = { s: "shared", v: (r.design.v || 1) + 1, note: "", at: T(), last: r.design.note }; r.done[1] = T(); }
      save(msg);
      route(true); return;
    }
    if (act === "won" && r) { var er = setStage(r, "won"); if (er) { toast(er); return; } save("Marked won. Booking amount now due."); route(true); return; }
    if (act === "advance" && r) { r.done[r.step] = T(); r.step = Math.min(6, r.step + 1); save(r.step < 6 ? "Now: " + M.STEPS[r.step] + ". The customer's tracking page shows it." : "Handed over."); route(true); return; }
    if (act === "back1" && r) { r.step = Math.max(3, r.step - 1); r.done = r.done.slice(0, r.step); save("Step undone."); route(true); return; }
    if (act === "paid" && r) {
      var i = +a.dataset.i;
      var sel = a.closest(".acts") ? null : document.getElementById("pm-" + i);
      r.pays[i] = { d: T(), m: sel ? sel.value : "UPI" };
      save(M.MILES[i] + " payment of " + inr(M.mileAmt(db, r, i)) + " marked received."); route(true); return;
    }
    if (act === "unpay" && r) { r.pays[+a.dataset.i] = null; save("Payment unmarked."); route(true); return; }
    if (act === "cal") { ui.calM += +a.dataset.v; if (ui.calM < 0) { ui.calM = 11; ui.calY--; } if (ui.calM > 11) { ui.calM = 0; ui.calY++; } route(true); return; }
    if (act === "day") { ui.day = a.dataset.d; route(true); var b = document.querySelector('.cd[data-d="' + ui.day + '"]'); if (b) b.focus(); return; }
    if (act === "who") { ui.who = a.dataset.v; route(true); return; }
    if (act === "block") {
      var bl = db.settings.blocked, idx = -1; bl.forEach(function (x, k) { if (x.d === ui.day) idx = k; });
      if (idx >= 0) { bl.splice(idx, 1); save("Unblocked. Customers can book " + M.fmtDate(ui.day) + " again."); }
      else { bl.push({ d: ui.day, why: "" }); save("Blocked " + M.fmtDate(ui.day) + " for site visits. Your website stops offering it."); }
      route(true); return;
    }
    if (act === "rep") { ui.rep = a.dataset.v === "1"; route(true); return; }
    if (act === "ptab") { ui.ptab = a.dataset.v; route(true); return; }
    if (act === "reset") { if (!ui.resetArm) { ui.resetArm = true; route(true); return; } ui.resetArm = false; db = M.reset(); toast("Demo data reset."); route(true); return; }
  });
  function freeMeasurer(r) {
    var busy = db.recs.filter(function (x) { return x !== r && x.date === r.date && x.slot === r.slot && x.step === 0 && x.stage !== "lost"; }).map(function (x) { return x.who; });
    return db.settings.team.filter(function (n) { return busy.indexOf(n) < 0; })[0] || "";
  }
  document.addEventListener("change", function (e) {
    var el = e.target, act = el.dataset && el.dataset.actChange; if (!act) return;
    var r = rec(el.dataset.id); if (!r) return;
    if (act === "stage") {
      if (el.value === "lost") { setStage(r, "lost"); ui.lostFor = r.id; save("Marked lost. Add a reason below."); route(true); var w = document.getElementById("dWhy"); if (w) w.focus(); return; }
      var err = setStage(r, el.value);
      if (err) { el.value = r.stage; toast(err); var q = document.getElementById("qVal"); if (q) q.focus(); return; }
      save("Stage: " + M.stageText(r.stage) + "."); route(true); return;
    }
    if (act === "why") { r.why = el.value.trim(); save("Saved."); return; }
    if (act === "date") { if (el.value) { r.date = el.value; save("Visit date saved."); } return; }
    if (act === "slot") { r.slot = el.value; save("Slot saved."); return; }
    if (act === "who") { r.who = el.value; save(el.value ? el.value + " assigned." : "Measurer removed."); return; }
    if (act === "install") { r.install = el.value; save("Installation date saved. The customer sees it."); return; }
    if (act === "notes") { r.notes = el.value; save("Notes saved."); return; }
  });
  document.addEventListener("input", function (e) {
    if (e.target.id === "lq") { ui.q = e.target.value; var pos = e.target.selectionStart; route(true); var n = document.getElementById("lq"); n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) {} }
    if (e.target.id === "cq") { ui.cq = e.target.value; var p2 = e.target.selectionStart; route(true); var c = document.getElementById("cq"); c.focus(); try { c.setSelectionRange(p2, p2); } catch (x) {} }
    if (e.target.form && e.target.form.id === "rateForm") { var inv = isNaN(parseFloat(e.target.value)) || parseFloat(e.target.value) < 0; if (e.target.type === "number") e.target.setAttribute("aria-invalid", String(inv)); ratePreview(); }
  });
  document.addEventListener("submit", function (e) {
    var f = e.target; e.preventDefault();
    if (f.id === "rateForm") {
      var n = readRates(); if (!n) { document.getElementById("rateErr").hidden = false; return; }
      db.rates = n; save("Rates saved. Your website's estimator now uses them."); route(true); return;
    }
    if (f.id === "setForm") {
      var s = db.settings, mi = [0, 1, 2].map(function (i) { return Math.round(+f.querySelector("#mi" + i).value || 0); });
      if (mi[0] + mi[1] + mi[2] !== 100) { var me = document.getElementById("miErr"); me.hidden = false; f.querySelector("#mi0").focus(); return; }
      s.hours = { wk: f.querySelector("#hWk").value.trim() || s.hours.wk, sun: f.querySelector("#hSun").value.trim() || s.hours.sun };
      M.SLOTS.forEach(function (sl) { s.slots[sl.id] = f.querySelector("#sl-" + sl.id).checked; });
      s.cap = Math.min(6, Math.max(1, Math.round(+f.querySelector("#cap").value || 2))); s.sunday = f.querySelector("#sun").checked;
      s.areas = M.AREAS.filter(function (a, i) { return f.querySelector("#ar-" + i).checked; });
      s.miles = mi; s.team = f.querySelector("#team").value.split(",").map(function (x) { return x.trim(); }).filter(Boolean);
      save("Settings saved. Your website uses them now."); route(true); return;
    }
  });
  window.addEventListener("hashchange", function () { ui.resetArm = false; route(false); });
  window.addEventListener("storage", function (e) { if (e.key === "maap-db-v1") { var a = document.activeElement; if (!a || !/INPUT|SELECT|TEXTAREA/.test(a.tagName)) route(true); } });

  document.getElementById("ohDate").textContent = M.fmtDate(T(), true);
  route(false);
})();
