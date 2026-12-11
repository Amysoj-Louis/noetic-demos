/* Thenmozhi's Oven owner app (sample). Reads and writes the shared demo data in data.js (window.TO). */
(function () {
  "use strict";
  var T = window.TO;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  var ui = {
    view: "today", bakeOff: 0, filter: "upcoming", q: "", limit: 40,
    calMonth: T.today().slice(0, 7), calSel: T.today(), custQ: "", custFilter: "all", custLimit: 30, openProd: null
  };
  var D = null;

  /* ---------- Data snapshot for one render ---------- */
  function snap() {
    var list = T.orders(), booked = {}, pm = {};
    list.forEach(function (o) { if (o.status !== "cancelled") booked[o.date] = (booked[o.date] || 0) + T.cakeCount(o); });
    var m = T.menu();
    m.forEach(function (p) { pm[p.id] = p; });
    D = { t0: T.today(), list: list, booked: booked, menu: m, pm: pm, s: T.settings(), enq: T.enquiries(), seen: T.load(T.KEYS.seen, []) };
    return D;
  }
  function findO(id) { return D.list.find(function (o) { return o.id === id; }) || null; }
  function isSite(o) { return o.src === "site"; }
  function localDay(s) { var d = new Date(s); return isNaN(d) ? String(s).slice(0, 10) : T.iso(d); }
  function timeOf(s) {
    var d = new Date(s); if (isNaN(d)) return "";
    var h = d.getHours(), m = d.getMinutes();
    return (h % 12 || 12) + (m ? ":" + pad(m) : "") + (h < 12 ? " am" : " pm");
  }
  function whenAt(s) { var d = new Date(s); return isNaN(d) ? "" : T.fmtDate(T.iso(d), "en") + ", " + timeOf(s); }
  function first(name) { return String(name || "").split(" ")[0]; }
  function dayLabel(d) {
    var off = T.dayDiff(D.t0, d);
    var pre = off === 0 ? "Today, " : off === 1 ? "Tomorrow, " : off === -1 ? "Yesterday, " : "";
    return pre + T.fmtDate(d, "en");
  }
  function longDate(d) { var x = T.fromIso(d); return WEEKDAYS[x.getDay()] + " " + x.getDate() + " " + MONTHS[x.getMonth()] + (Math.abs(T.dayDiff(d, T.today())) > 150 ? " " + x.getFullYear() : ""); }
  function plural(n, one, many) { return n + " " + (n === 1 ? one : (many || one + "s")); }
  function kshort(n) { return n >= 1000 ? "₹" + (Math.round(n / 100) / 10).toString().replace(/\.0$/, "") + "k" : T.rupees(n); }

  /* ---------- Items, status, payment ---------- */
  function pname(id) { var p = D.pm[id] || T.PRODUCTS.find(function (x) { return x.id === id; }); return p ? p.name : id; }
  function itemTitle(it) {
    var p = D.pm[it.pid];
    return ((it.qty || 1) > 1 ? it.qty + " x " : "") + (p ? p.name : it.pid) + (it.base ? ", " + pname(it.base) : "");
  }
  function itemBits(it) {
    var p = D.pm[it.pid], b = [];
    if (!p) return b;
    var ol = T.optLabel(p, it.opt || 0, "en");
    if (p.opts.length > 1 || p.kind === "cake") b.push(ol);
    if (p.kind === "cake") b.push(it.eggless ? "Eggless" : "With egg");
    else if (it.eggless) b.push("Eggless");
    if (p.design === "theme") b.push("Theme design");
    else if (p.design === true && it.design && it.design !== "simple") {
      var d = T.DESIGNS.find(function (x) { return x.id === it.design; });
      if (d) b.push(d.en);
    }
    return b;
  }
  function itemLine(it) {
    var b = itemBits(it).map(function (x) { return x.charAt(0).toLowerCase() + x.slice(1); });
    return itemTitle(it) + (b.length ? ", " + b.join(", ") : "");
  }
  function itemAmount(it, o) {
    var q = it.qty || 1;
    if (it.price != null) return it.price * q;
    if (it.total != null) return it.total;
    var p = isSite(o) ? D.pm[it.pid] : T.PRODUCTS.find(function (x) { return x.id === it.pid; });
    return p ? T.unitPrice(p, it) * q : 0;
  }
  function due(o) { return o.status !== "cancelled" && !o.balancePaid && o.total > o.paid ? o.total - o.paid : 0; }
  function statusPill(o) { return '<span class="pill st-' + esc(o.status) + '">' + esc(T.statusLabel(o, "en")) + "</span>"; }
  function payPill(o) {
    if (o.status === "cancelled") return '<span class="pill st-cancelled">Cancelled</span>';
    var d = due(o);
    return d ? '<span class="pill pay-due">' + T.rupees(d) + " to collect</span>" : '<span class="pill pay-ok">Paid ' + T.rupees(o.total) + "</span>";
  }
  function modeText(o) { return o.mode === "delivery" ? "Delivery, " + esc(T.areaName(o.area, "en") || o.area || "") : "Pickup"; }
  var VERB = { baking: "Start baking", decorating: "Start decorating", out: "Send out for delivery", ready: "Mark ready for pickup", delivered: "Mark delivered" };
  function nextVerb(o, nx) { return nx === "delivered" && o.mode === "pickup" ? "Mark picked up" : VERB[nx] || nx; }

  function orderCard(o, opt) {
    opt = opt || {};
    var site = isSite(o), unseen = site && D.seen.indexOf(o.id) < 0;
    var nx = o.status !== "cancelled" ? T.nextStatus(o) : null;
    var items = (o.items || []).map(function (it) {
      return "<li>" + esc(itemLine(it)) + (it.message ? ' <span class="piped">&ldquo;' + esc(it.message) + "&rdquo;</span>" : "") + "</li>";
    }).join("");
    return '<article class="ocard' + (site ? " is-site" : "") + (o.status === "cancelled" ? " is-cancelled" : "") + '">' +
      '<div class="ocard__top"><button type="button" class="ocard__open" data-open="' + o.id + '">' + esc(o.name) +
      "<small>" + o.id + " &middot; " + (opt.showDate ? esc(T.fmtDate(o.date, "en")) + ", " : "") + esc(T.slotLabel(o.slot, "en")) + "</small></button>" + statusPill(o) + "</div>" +
      (site ? '<div class="ocard__meta"><span class="pill tag-site">New from your site</span>' + (unseen ? "<span>Not opened yet</span>" : "<span>Placed " + esc(whenAt(o.placedAt)) + "</span>") + "</div>" : "") +
      '<ul class="ocard__items">' + items + "</ul>" +
      '<div class="ocard__meta"><span>' + modeText(o) + "</span>" + payPill(o) + "</div>" +
      (nx && opt.quick ? '<div class="ocard__foot"><span class="small muted">Next step</span><button type="button" class="btn sm" data-next="' + o.id + '">' + esc(nextVerb(o, nx)) + "</button></div>" : "") +
      "</article>";
  }

  /* ---------- Toast and tooltip ---------- */
  var toastTimer;
  function toast(text) {
    var t = $("#toast");
    t.textContent = text;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); }, 4200);
  }
  var tip = $("#tip");
  function showTip(el) {
    var txt = el.getAttribute("data-tip"); if (!txt) return;
    tip.textContent = txt; tip.hidden = false;
    var r = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
    var x = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), window.innerWidth - w - 8);
    var y = r.top - h - 8; if (y < 60) y = r.bottom + 8;
    tip.style.left = x + "px"; tip.style.top = y + "px";
  }
  function hideTip() { tip.hidden = true; }
  document.addEventListener("pointerover", function (e) { var c = e.target.closest("[data-tip]"); if (c) showTip(c); });
  document.addEventListener("pointerout", function (e) { if (e.target.closest("[data-tip]")) hideTip(); });
  document.addEventListener("focusin", function (e) { var c = e.target.closest("[data-tip]"); if (c) showTip(c); else hideTip(); });
  window.addEventListener("scroll", hideTip, { passive: true });

  /* ---------- Routing ---------- */
  var TITLES = { today: "Today", orders: "Orders", calendar: "Calendar", menu: "Menu and prices", more: "More", customers: "Customers", reports: "Reports", settings: "Settings" };
  var SUB = { customers: 1, reports: 1, settings: 1 };
  function route(focus) {
    var h = (location.hash || "").replace(/^#\/?/, "").split("/")[0];
    var v = TITLES[h] ? h : "today";
    ui.view = v;
    $$(".view").forEach(function (s) { s.hidden = s.id !== "v-" + v; });
    $("#view-title").textContent = TITLES[v];
    $("#back").hidden = !SUB[v];
    $$(".tabbar a").forEach(function (a) { if (a.dataset.tab === (SUB[v] ? "more" : v)) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    $$(".rail a").forEach(function (a) { if (a.dataset.tab === v) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    document.title = TITLES[v] + " | Thenmozhi's Oven owner app (sample)";
    render();
    if (focus) { window.scrollTo(0, 0); $("#view-title").focus({ preventScroll: true }); }
  }
  window.addEventListener("hashchange", function () { if (sheet.open) sheet.close(); route(true); });

  function render() {
    snap();
    var unseen = D.list.filter(function (o) { return isSite(o) && D.seen.indexOf(o.id) < 0; }).length;
    var newEnq = D.enq.filter(function (e) { return e.status === "new"; }).length;
    var n = unseen + newEnq;
    $$("[data-badge]").forEach(function (b) { b.hidden = !n; b.textContent = n; b.setAttribute("aria-label", n + " need attention"); });
    $("#appbar-date").textContent = T.fmtDate(D.t0, "en");
    ({ today: renderToday, orders: renderOrders, calendar: renderCalendar, menu: renderMenu, more: renderMore,
      customers: renderCustomers, reports: renderReports, settings: renderSettings })[ui.view]();
  }

  /* ---------- Today ---------- */
  function money() {
    var t0 = D.t0, ws = T.weekStart(t0), ms = t0.slice(0, 7) + "-01", r = { wk: 0, mo: 0, due: 0, dueN: 0, todayDue: 0 };
    D.list.forEach(function (o) {
      if (o.status === "cancelled") return;
      var pd = localDay(o.placedAt);
      if (pd <= t0) { if (pd >= ws) r.wk += o.paid; if (pd >= ms) r.mo += o.paid; }
      var bal = o.total - o.paid;
      if (bal > 0 && o.balancePaid && o.date <= t0) { if (o.date >= ws) r.wk += bal; if (o.date >= ms) r.mo += bal; }
      var d = due(o);
      if (d) { r.due += d; r.dueN++; if (o.date === t0) r.todayDue += d; }
    });
    return r;
  }
  function birthdays() {
    var rem = T.load(T.KEYS.reminders, {}), out = [];
    T.customers().forEach(function (c) {
      c.upcoming.forEach(function (u) {
        var o = c.orders.find(function (x) { return x.id === u.lastOrder; });
        out.push({ c: c, u: u, key: c.key + "|" + u.who, sent: rem[c.key + "|" + u.who], order: o });
      });
    });
    return out.sort(function (a, b) { return a.u.inDays - b.u.inDays; });
  }

  function renderToday() {
    var t0 = D.t0, m = money(), info = T.dayInfo(t0, D.booked);
    var hr = new Date().getHours();
    var greet = (hr < 12 ? "Good morning" : hr < 17 ? "Good afternoon" : "Good evening") + ", Thenmozhi";
    var todays = D.list.filter(function (o) { return o.date === t0 && o.status !== "cancelled"; });
    var left = todays.filter(function (o) { return o.status === "confirmed" || o.status === "baking" || o.status === "decorating"; }).length;

    var html = '<div class="sec"><p class="greet">' + esc(greet) + "</p>" +
      '<p class="muted" style="margin:0 0 .9rem">' + esc(longDate(t0)) + ". " +
      (info.closed ? "Kitchen closed today." : plural(todays.length, "order") + " today, " + left + " still in the kitchen.") + "</p>" +
      '<div class="tiles four">' +
      '<div class="tile dark"><span>Received this week</span><b>' + T.rupees(m.wk) + "</b><small>Advances and balances</small></div>" +
      '<div class="tile"><span>Received in ' + MONTHS[T.fromIso(t0).getMonth()] + "</span><b>" + T.rupees(m.mo) + "</b><small>So far this month</small></div>" +
      '<div class="tile"><span>Balance to collect</span><b>' + T.rupees(m.due) + "</b><small>" + plural(m.dueN, "order") + (m.todayDue ? ", " + T.rupees(m.todayDue) + " today" : "") + "</small></div>" +
      '<div class="tile"><span>Cakes today</span><b>' + info.booked + " of " + info.cap + "</b><small>" + (info.closed ? "Closed" : info.left ? info.left + " more can be booked" : "Full") + "</small></div>" +
      "</div></div>";

    /* Needs action */
    var acts = [];
    D.list.filter(function (o) { return isSite(o) && D.seen.indexOf(o.id) < 0; })
      .sort(function (a, b) { return a.placedAt < b.placedAt ? 1 : -1; })
      .forEach(function (o) {
        acts.push('<li class="act hot"><p><b>New order from your site</b>' + esc(o.name) + ", " + esc(T.fmtDate(o.date, "en")) + ", " + esc(T.slotLabel(o.slot, "en")) + ". " +
          T.rupees(o.paid) + (o.paid >= o.total ? " paid in full" : " advance paid") + '</p><button type="button" class="btn sm" data-open="' + o.id + '">Open</button></li>');
      });
    D.enq.filter(function (e) { return e.status === "new"; }).forEach(function (e) {
      acts.push('<li class="act hot"><p><b>Bulk enquiry: ' + esc(e.kind) + "</b>" + esc(e.name) + ", " + esc(e.qty) + (e.date ? ", for " + esc(T.fmtDate(e.date, "en")) : "") +
        '</p><button type="button" class="btn sm" data-enq="' + e.id + '">Open</button></li>');
    });
    todays.filter(function (o) { return due(o) && o.status !== "delivered"; }).forEach(function (o) {
      acts.push('<li class="act money"><p><b>Collect ' + T.rupees(due(o)) + "</b>from " + esc(o.name) + ", " + esc(T.slotLabel(o.slot, "en")) + (o.mode === "pickup" ? " pickup" : " delivery") +
        '</p><button type="button" class="btn sm quiet" data-open="' + o.id + '">Open</button></li>');
    });
    birthdays().filter(function (b) { return !b.sent && b.u.inDays <= 10; }).forEach(function (b) {
      acts.push('<li class="act"><p><b>' + esc(b.u.who) + "&rsquo;s birthday " + (b.u.inDays === 0 ? "today" : "in " + plural(b.u.inDays, "day")) + "</b>" +
        esc(b.c.name) + " ordered a cake for it last year.</p>" +
        '<button type="button" class="btn sm quiet" data-remind="' + esc(b.key) + '" data-name="' + esc(first(b.c.name)) + '" data-who="' + esc(b.u.who) + '">Remind</button></li>');
    });
    var fulls = [];
    for (var i = 1; i <= 7; i++) { var d = T.addDays(t0, i), di = T.dayInfo(d, D.booked); if (!di.closed && di.full) fulls.push(T.fmtDate(d, "en")); }
    if (fulls.length) acts.push('<li class="act"><p><b>Full: ' + esc(fulls.join(", ")) + "</b>Your website already shows " + (fulls.length > 1 ? "these days" : "this day") +
      ' as booked.</p><a class="btn sm quiet" href="#/calendar">Calendar</a></li>');

    html += '<div class="sec"><div class="sec-h"><h2>Needs you</h2></div>' +
      (acts.length ? '<ul class="actions">' + acts.join("") + "</ul>" : '<p class="empty">Nothing waiting. All caught up.</p>') + "</div>";

    /* Bake list */
    var day = T.addDays(t0, ui.bakeOff), dinfo = T.dayInfo(day, D.booked);
    var dayOrders = D.list.filter(function (o) { return o.date === day && o.status !== "cancelled"; });
    html += '<div class="sec"><div class="sec-h"><h2>Bake list</h2>' +
      '<div class="seg" role="group" aria-label="Bake list day"><button type="button" data-bake="0" aria-pressed="' + (ui.bakeOff === 0) + '">Today</button>' +
      '<button type="button" data-bake="1" aria-pressed="' + (ui.bakeOff === 1) + '">Tomorrow</button></div></div>' +
      '<p class="lede">' + esc(longDate(day)) + ": " + (dinfo.closed && !dayOrders.length ? "closed." : plural(dayOrders.length, "order") + ", " + dinfo.booked + " of " + dinfo.cap + " cakes.") + "</p>";
    if (!dayOrders.length) html += '<p class="empty">' + (dinfo.closed ? "Closed. No orders." : "No orders for this day yet.") + "</p>";
    else {
      D.s.slots.forEach(function (sl) {
        var os = dayOrders.filter(function (o) { return o.slot === sl.id; });
        if (!os.length) return;
        html += '<h3 class="slot-h">' + esc(sl.label) + "<span>" + plural(os.length, "order") + "</span></h3>" +
          '<div class="olist two">' + os.map(function (o) { return orderCard(o, { quick: true }); }).join("") + "</div>";
      });
    }
    html += "</div>";

    /* Prep checklist */
    var tasks = prepFor(day), ticks = (T.load(T.KEYS.prep, {})[day]) || [];
    var done = tasks.filter(function (t) { return ticks.indexOf(t.k) >= 0; }).length;
    html += '<div class="sec"><div class="sec-h"><h2>Prep checklist</h2><span class="small muted">' + done + " of " + tasks.length + " done</span></div>";
    if (!tasks.length) html += '<p class="empty">Nothing to prep for this day.</p>';
    else {
      html += '<div class="card"><div class="progress" aria-hidden="true"><i style="width:' + Math.round(done / tasks.length * 100) + '%"></i></div><ul class="prep">' +
        tasks.map(function (t, i) {
          var id = "prep-" + i;
          return '<li><input type="checkbox" id="' + id + '" data-prep="' + esc(t.k) + '" data-day="' + day + '"' + (ticks.indexOf(t.k) >= 0 ? " checked" : "") + '>' +
            '<label for="' + id + '">' + esc(t.t) + (t.s ? "<small>" + esc(t.s) + "</small>" : "") + "</label></li>";
        }).join("") + "</ul></div>";
    }
    html += "</div>";
    $("#v-today").innerHTML = html;
  }

  function prepFor(day) {
    var os = D.list.filter(function (o) { return o.date === day && o.status !== "cancelled"; });
    var sponge = {}, eggless = {}, photo = [], theme = [], msgs = 0, boxes = {}, packs = {}, cream = 0, ganache = 0;
    os.forEach(function (o) {
      (o.items || []).forEach(function (it) {
        var p = D.pm[it.pid]; if (!p) return;
        var opt = p.opts[it.opt || 0] || {}, q = it.qty || 1;
        if (p.kind === "cake" && p.cap) {
          var fl = it.base || p.id, kg = (opt.kg || 0) * q;
          var b = it.eggless ? eggless : sponge;
          b[fl] = b[fl] || { kg: 0, parts: [] };
          b[fl].kg += kg; b[fl].parts.push(T.kgLabel(opt.kg) + " for " + first(o.name));
          if (it.design === "photo") photo.push(first(o.name) + " (" + o.id + ")");
          if (p.design === "theme" || it.design === "theme") theme.push(pname(p.id) + " " + T.kgLabel(opt.kg) + " for " + first(o.name));
          if (it.message) msgs++;
          boxes[T.kgLabel(opt.kg)] = (boxes[T.kgLabel(opt.kg)] || 0) + q;
          if (fl === "truffle" || fl === "mocha") ganache += kg; else cream += kg;
        } else {
          var lbl = p.name + (p.opts.length > 1 ? ", " + T.optLabel(p, it.opt || 0, "en").replace(/^Box/, "box") : "") + (it.eggless ? ", eggless" : "");
          packs[lbl] = (packs[lbl] || 0) + q;
        }
      });
    });
    var tasks = [];
    Object.keys(sponge).forEach(function (fl) { tasks.push({ k: "sp-" + fl, t: "Bake " + pname(fl) + " sponge: " + T.kgLabel(sponge[fl].kg), s: sponge[fl].parts.join(", ") }); });
    Object.keys(eggless).forEach(function (fl) { tasks.push({ k: "eg-" + fl, t: "Eggless " + pname(fl) + " sponge: " + T.kgLabel(eggless[fl].kg), s: "Separate eggless tins. " + eggless[fl].parts.join(", ") }); });
    if (cream) tasks.push({ k: "cream", t: "Whip fresh cream for " + T.kgLabel(cream) + " of cake" });
    if (ganache) tasks.push({ k: "ganache", t: "Make chocolate ganache for " + T.kgLabel(ganache) + " of cake" });
    if (photo.length) tasks.push({ k: "photo", t: "Print " + plural(photo.length, "photo sheet"), s: photo.join(", ") });
    if (theme.length) tasks.push({ k: "theme", t: "Make toppers for " + plural(theme.length, "theme cake"), s: theme.join("; ") });
    if (msgs) tasks.push({ k: "msg", t: "Pipe " + plural(msgs, "message"), s: "Check each spelling against the order" });
    var bx = Object.keys(boxes);
    if (bx.length) tasks.push({ k: "boxes", t: "Cake boards and boxes: " + bx.map(function (k) { return boxes[k] + " x " + k; }).join(", ") });
    Object.keys(packs).forEach(function (k) { tasks.push({ k: "pk-" + k, t: "Pack " + packs[k] + " x " + k }); });
    return tasks;
  }

  /* ---------- Orders ---------- */
  var FILTERS = [
    ["upcoming", "Upcoming"], ["today", "Today"], ["site", "From your site"], ["due", "Balance due"], ["done", "Delivered"], ["cancelled", "Cancelled"], ["all", "All"], ["enq", "Enquiries"]
  ];
  function filtered(f) {
    var t0 = D.t0, l = D.list;
    var x = {
      upcoming: function () { return l.filter(function (o) { return o.date >= t0 && o.status !== "delivered" && o.status !== "cancelled"; }); },
      today: function () { return l.filter(function (o) { return o.date === t0; }); },
      site: function () { return l.filter(isSite).sort(function (a, b) { return a.placedAt < b.placedAt ? 1 : -1; }); },
      due: function () { return l.filter(function (o) { return due(o) > 0; }); },
      done: function () { return l.filter(function (o) { return o.status === "delivered"; }).reverse(); },
      cancelled: function () { return l.filter(function (o) { return o.status === "cancelled"; }).reverse(); },
      all: function () { return l.slice().reverse(); }
    }[f];
    return x ? x() : [];
  }
  function matchQ(o, q) {
    if (!q) return true;
    var hay = [o.id, o.name, T.digits(o.phone), T.areaName(o.area, "en"), (o.items || []).map(function (i) { return pname(i.pid) + " " + (i.message || ""); }).join(" ")].join(" ").toLowerCase();
    return q.toLowerCase().split(/\s+/).every(function (w) { return hay.indexOf(w) >= 0 || (/\d/.test(w) && T.digits(o.phone).indexOf(w.replace(/\D/g, "")) >= 0); });
  }

  function renderOrders() {
    var counts = {};
    FILTERS.forEach(function (f) { counts[f[0]] = f[0] === "enq" ? D.enq.filter(function (e) { return e.status === "new"; }).length : filtered(f[0]).length; });
    var html = '<div class="search"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>' +
      '<label class="vh" for="oq">Search orders</label><input type="search" id="oq" placeholder="Name, order ID, phone or area" value="' + esc(ui.q) + '" autocomplete="off"></div>' +
      '<div class="chips" role="group" aria-label="Show orders">' + FILTERS.map(function (f) {
        var c = counts[f[0]];
        var show = f[0] === "enq" ? (c ? '<span class="c">' + c + " new</span>" : "") : (f[0] === "all" || f[0] === "done" ? "" : '<span class="c">' + c + "</span>");
        return '<button type="button" data-filter="' + f[0] + '" aria-pressed="' + (ui.filter === f[0]) + '">' + f[1] + show + "</button>";
      }).join("") + "</div>" +
      '<div id="olist"></div>';
    $("#v-orders").innerHTML = html;
    renderOrderList();
  }

  function renderOrderList() {
    var box = $("#olist"), html = "";
    if (ui.filter === "enq") {
      var list = D.enq.filter(function (e) { return !ui.q || [e.id, e.name, e.org, e.kind, e.qty, e.notes].join(" ").toLowerCase().indexOf(ui.q.toLowerCase()) >= 0; });
      html = '<p class="lede">Bulk and corporate requests from the enquiry form on your site. Reply with a quote, then add it as an order once they confirm.</p>' +
        (list.length ? '<div class="olist">' + list.map(enqCard).join("") + "</div>" : '<p class="empty">No enquiries match.</p>');
      box.innerHTML = html;
      return;
    }
    var site = D.list.filter(isSite).sort(function (a, b) { return a.placedAt < b.placedAt ? 1 : -1; });
    if (site.length && ui.filter !== "site" && !ui.q) {
      html += '<div class="site-block"><h2>From your website</h2><p class="small muted" style="margin:0 0 .6rem">Newest first. Paid before they reach you.</p><div class="olist">' +
        site.slice(0, 3).map(function (o) { return orderCard(o, { showDate: true, quick: true }); }).join("") + "</div>" +
        (site.length > 3 ? '<div class="more-wrap"><button type="button" class="btn sm ghost" data-filter="site">See all ' + site.length + "</button></div>" : "") + "</div>";
    }
    var l = filtered(ui.filter).filter(function (o) { return matchQ(o, ui.q); });
    var shown = l.slice(0, ui.limit);
    if (!l.length) html += '<p class="empty">' + (ui.q ? "No orders match &ldquo;" + esc(ui.q) + "&rdquo;." : ui.filter === "site" ? "No orders from the website yet. Place one on the customer site and it lands here." : "Nothing here right now.") + "</p>";
    else if (ui.filter === "site") {
      html += '<div class="olist">' + shown.map(function (o) { return orderCard(o, { showDate: true, quick: true }); }).join("") + "</div>";
    } else {
      var lastDay = null, group = [];
      var flush = function () {
        if (!group.length) return;
        var di = T.dayInfo(lastDay, D.booked);
        html += '<h3 class="day-h">' + esc(dayLabel(lastDay)) + "<span>" + plural(group.length, "order") + ", " + di.booked + "/" + di.cap + " cakes</span></h3>" +
          '<div class="olist two">' + group.map(function (o) { return orderCard(o, { quick: o.date >= D.t0 }); }).join("") + "</div>";
        group = [];
      };
      shown.forEach(function (o) { if (o.date !== lastDay) { flush(); lastDay = o.date; } group.push(o); });
      flush();
    }
    if (l.length > shown.length) html += '<div class="more-wrap"><button type="button" class="btn ghost" data-more="1">Show more (' + (l.length - shown.length) + " left)</button></div>";
    box.innerHTML = html;
  }

  var ENQ_ST = { "new": ["New", "st-decorating"], quoted: ["Quoted", "st-baking"], won: ["Confirmed", "st-delivered"], lost: ["Not going ahead", "st-cancelled"] };
  function enqCard(e) {
    var st = ENQ_ST[e.status] || ENQ_ST["new"];
    return '<article class="ocard' + (e.src === "site" ? " is-site" : "") + '"><div class="ocard__top"><button type="button" class="ocard__open" data-enq="' + e.id + '">' + esc(e.kind) + ": " + esc(e.name) +
      "<small>" + e.id + " &middot; received " + esc(whenAt(e.at)) + "</small></button>" + '<span class="pill ' + st[1] + '">' + st[0] + "</span></div>" +
      (e.src === "site" ? '<div class="ocard__meta"><span class="pill tag-site">New from your site</span></div>' : "") +
      '<ul class="ocard__items"><li>' + esc(e.qty) + (e.items && e.items.length ? " (" + esc(e.items.join(", ")) + ")" : "") + "</li>" +
      (e.date ? "<li>Needed " + esc(T.fmtDate(e.date, "en")) + "</li>" : "") + (e.budget ? "<li>Budget " + esc(e.budget) + "</li>" : "") + "</ul></article>";
  }

  /* ---------- Sheet ---------- */
  var sheet = $("#sheet"), lastFocus = null, sheetCtx = null;
  function openSheet(title, html, ctx, keepScroll) {
    var body = $("#sheet-body"), st = body.scrollTop;
    $("#sheet-title").textContent = title;
    body.innerHTML = html;
    sheetCtx = ctx;
    if (!sheet.open) { lastFocus = document.activeElement; sheet.showModal(); body.scrollTop = 0; $("#sheet-close").focus(); }
    else body.scrollTop = keepScroll ? st : 0;
  }
  sheet.addEventListener("close", function () {
    var ctx = sheetCtx; sheetCtx = null; hideTip();
    var target = lastFocus && lastFocus.isConnected ? lastFocus : ctx && ctx.id ? $('[data-open="' + ctx.id + '"], [data-enq="' + ctx.id + '"], [data-cust="' + ctx.id + '"]') : null;
    if (target) target.focus(); else $("#view-title").focus({ preventScroll: true });
  });
  $("#sheet-close").addEventListener("click", function () { sheet.close(); });
  sheet.addEventListener("click", function (e) { if (e.target === sheet) sheet.close(); });

  function markSeen(id) {
    var s = T.load(T.KEYS.seen, []);
    if (s.indexOf(id) < 0) { s.push(id); T.save(T.KEYS.seen, s); }
  }

  function openOrder(id, keep) {
    snap();
    var o = findO(id); if (!o) return;
    if (isSite(o) && D.seen.indexOf(o.id) < 0) { markSeen(o.id); render(); }
    var f = T.flow(o), idx = f.indexOf(o.status), nx = o.status !== "cancelled" ? T.nextStatus(o) : null;
    var hist = {}; (o.history || []).forEach(function (h) { hist[h.s] = h.t; });
    var a = T.area(o.area);
    var bal = o.total - o.paid, d = due(o);

    var h = '<div class="row-btns" style="margin-bottom:.8rem">' + statusPill(o) + payPill(o) + (isSite(o) ? '<span class="pill tag-site">New from your site</span>' : "") + "</div>";

    h += '<div class="block"><h3>When and where</h3><dl class="kv">' +
      "<dt>Date</dt><dd>" + esc(dayLabel(o.date)) + "</dd>" +
      "<dt>Slot</dt><dd>" + esc(T.slotLabel(o.slot, "en")) + "</dd>" +
      "<dt>" + (o.mode === "delivery" ? "Delivery" : "Pickup") + "</dt><dd>" + (o.mode === "delivery" ? esc((a ? a.name : o.area) + (o.fee ? ", " + T.rupees(o.fee) + " charge" : "")) : "From the kitchen, Saibaba Colony") + "</dd>" +
      (o.address ? "<dt>Address</dt><dd>" + esc(o.address) + (o.landmark ? "<br><span class=\"muted\">Landmark: " + esc(o.landmark) + "</span>" : "") + "</dd>" : "") +
      (o.rider ? "<dt>Rider</dt><dd>" + esc(o.rider) + "</dd>" : "") +
      "<dt>Placed</dt><dd>" + esc(whenAt(o.placedAt)) + (isSite(o) ? ", on your website" : "") + "</dd>" +
      "</dl></div>";

    h += '<div class="block"><h3>Customer</h3><dl class="kv"><dt>Name</dt><dd>' + esc(o.name) + "</dd><dt>Phone</dt><dd>" + esc(T.fmtPhone(o.phone)) + "</dd>" +
      (o.email ? "<dt>Email</dt><dd>" + esc(o.email) + "</dd>" : "") + "</dl>" +
      '<div class="row-btns" style="margin-top:.7rem"><button type="button" class="btn sm quiet" data-demo="call" data-name="' + esc(first(o.name)) + '">Call</button>' +
      '<button type="button" class="btn sm quiet" data-demo="wa" data-name="' + esc(first(o.name)) + '">WhatsApp</button></div></div>';

    h += '<div class="block"><h3>Items</h3><ul class="lines">' + (o.items || []).map(function (it) {
      var bits = itemBits(it);
      return "<li><span><b>" + esc(itemTitle(it)) + "</b>" + (bits.length ? '<span class="sub">' + esc(bits.join(", ")) + "</span>" : "") +
        (it.message ? '<span class="sub">Message: <span class="piped">&ldquo;' + esc(it.message) + "&rdquo;</span></span>" : "") +
        (it.note ? '<span class="sub">Note card: &ldquo;' + esc(it.note) + "&rdquo;</span>" : "") +
        (it.photo ? '<img class="ref" src="' + esc(it.photo) + '" width="64" height="64" alt="Reference photo from ' + esc(first(o.name)) + '">' : "") +
        "</span><span>" + T.rupees(itemAmount(it, o)) + "</span></li>";
    }).join("") +
      (o.fee ? "<li><span>Delivery charge</span><span>" + T.rupees(o.fee) + "</span></li>" : "") +
      "<li><span><b>Total</b></span><span>" + T.rupees(o.total) + "</span></li></ul>" +
      (o.note ? '<p class="note-box" style="margin:.7rem 0 0">Customer note: ' + esc(o.note) + "</p>" : "") + "</div>";

    h += '<div class="block"><h3>Payment</h3><dl class="kv">' +
      "<dt>Paid online</dt><dd>" + T.rupees(o.paid) + " by " + (o.method === "card" ? "card" : "UPI") + (o.payMode === "advance" ? " (advance)" : " (full)") + "</dd>" +
      (bal > 0 ? "<dt>Balance</dt><dd>" + T.rupees(bal) + (o.balancePaid ? ", collected" : ", to collect on " + (o.mode === "delivery" ? "delivery" : "pickup")) + "</dd>" : "") +
      "</dl>" + (d ? '<button type="button" class="btn wide" style="margin-top:.7rem" data-act="collect" data-id="' + o.id + '">Mark ' + T.rupees(d) + " collected</button>" : "") + "</div>";

    var steps = o.status === "cancelled" ? ["confirmed", "cancelled"] : f;
    h += '<div class="block"><h3>Progress</h3><ol class="steps">' + steps.map(function (s, i) {
      var cls = o.status === "cancelled" ? (s === "cancelled" ? "now" : "done") : i < idx ? "done" : i === idx ? "now" : "todo";
      var mark = cls === "todo" ? "" : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
      return '<li class="' + cls + '"><span class="dot">' + mark + "</span><span><b>" + esc(T.statusLabel(o, "en", s)) + (s === "out" && o.rider && cls !== "todo" ? " with " + esc(o.rider) : "") + "</b>" +
        "<small>" + (hist[s] ? esc(whenAt(hist[s])) : cls === "todo" ? "Not yet" : "") + "</small></span></li>";
    }).join("") + "</ol>";
    if (o.status === "cancelled") {
      h += '<p class="small muted">This order is cancelled. The customer sees it as cancelled when tracking.</p>' +
        '<button type="button" class="btn ghost wide" data-act="restore" data-id="' + o.id + '">Restore order</button>';
    } else {
      if (nx === "out") {
        var cur = o.rider || T.RIDERS[0];
        h += '<fieldset class="riders" id="riders"><legend>Who is delivering?</legend>' + T.RIDERS.map(function (r, i) {
          return '<label><input type="radio" name="rider" value="' + esc(r) + '"' + (r === cur ? " checked" : "") + (i === 0 ? ' data-focus="1"' : "") + ">" + esc(r) + "</label>";
        }).join("") + "</fieldset>";
      }
      if (nx) h += '<button type="button" class="btn wide" data-act="next" data-id="' + o.id + '" data-focus-next="1">' + esc(nextVerb(o, nx)) + "</button>";
      else h += '<p class="small" style="font-weight:700;color:var(--sage)">Done. ' + (o.mode === "pickup" ? "Picked up." : "Delivered.") + "</p>";
      h += '<div class="row-btns" style="margin-top:.6rem">' +
        (idx > 0 ? '<button type="button" class="btn sm ghost" data-act="undo" data-id="' + o.id + '">Undo: back to ' + esc(T.statusLabel(o, "en", f[idx - 1])) + "</button>" : "") +
        (o.status !== "delivered" ? '<button type="button" class="btn sm danger" data-act="cancel" data-id="' + o.id + '" data-confirm="Tap again to cancel">Cancel order</button>' : "") +
        "</div>";
    }
    h += '<p class="small muted" style="margin:.8rem 0 0">Each step shows on the customer&rsquo;s tracking page for ' + o.id + ".</p></div>";
    openSheet(o.id + " · " + o.name, h, { type: "order", id: o.id }, keep);
  }

  function orderAction(act, id, btn) {
    snap();
    var o = findO(id); if (!o) return;
    var msg = "";
    if (act === "next") {
      var nx = T.nextStatus(o); if (!nx) return;
      var patch = { status: nx };
      if (nx === "out") { var r = $('#sheet-body input[name="rider"]:checked'); patch.rider = (r && r.value) || o.rider || T.RIDERS[0]; }
      if (nx === "delivered" && due(o)) patch.balancePaid = true;
      T.patchOrder(id, patch);
      msg = id + ": " + T.statusLabel(Object.assign({}, o, patch), "en") + (nx === "out" ? " with " + patch.rider : "") + ". " +
        (patch.balancePaid ? "Balance " + T.rupees(due(o)) + " marked collected. " : "") + "The customer sees it when tracking.";
    } else if (act === "undo") {
      var f = T.flow(o), i = f.indexOf(o.status);
      if (i > 0) { var p2 = { status: f[i - 1] }; if (f[i] === "out") p2.rider = ""; T.patchOrder(id, p2); msg = id + " moved back to " + T.statusLabel(o, "en", f[i - 1]) + "."; }
    } else if (act === "cancel") {
      if (!armed(btn)) return;
      T.patchOrder(id, { status: "cancelled" }); msg = id + " cancelled.";
    } else if (act === "restore") {
      T.patchOrder(id, { status: "confirmed", rider: "" }); msg = id + " restored as Confirmed.";
    } else if (act === "collect") {
      T.patchOrder(id, { balancePaid: true }); msg = "Balance " + T.rupees(due(o)) + " from " + first(o.name) + " marked collected.";
    }
    render();
    if (sheet.open && sheetCtx && sheetCtx.id === id) {
      openOrder(id, true);
      var f2 = $("#sheet-body [data-focus-next]") || $("#sheet-body .steps .now") || $("#sheet-close");
      if (f2) { if (!f2.matches("button")) f2.setAttribute("tabindex", "-1"); f2.focus(); }
    }
    if (msg) toast(msg);
  }

  function armed(btn) {
    if (!btn) return true;
    if (btn.classList.contains("armed")) return true;
    btn.classList.add("armed");
    var orig = btn.textContent;
    btn.textContent = btn.getAttribute("data-confirm") || "Tap again";
    setTimeout(function () { if (btn.isConnected) { btn.classList.remove("armed"); btn.textContent = orig; } }, 5000);
    return false;
  }

  function quickNext(id, btn) {
    snap();
    var o = findO(id); if (!o) return;
    var nx = T.nextStatus(o);
    if (nx === "out") { openOrder(id); var rf = $("#riders input:checked"); if (rf) rf.focus(); return; }
    var patch = { status: nx };
    if (nx === "delivered" && due(o)) patch.balancePaid = true;
    T.patchOrder(id, patch);
    render();
    var again = $('[data-next="' + id + '"]') || $('[data-open="' + id + '"]');
    if (again) again.focus();
    toast(id + ": " + T.statusLabel(Object.assign({}, o, patch), "en") + "." + (patch.balancePaid ? " Balance " + T.rupees(due(o)) + " marked collected." : "") + " The customer sees it when tracking.");
  }

  function openEnquiry(id) {
    snap();
    var e = D.enq.find(function (x) { return x.id === id; }); if (!e) return;
    var st = ENQ_ST[e.status] || ENQ_ST["new"];
    var h = '<div class="row-btns" style="margin-bottom:.8rem"><span class="pill ' + st[1] + '">' + st[0] + "</span>" + (e.src === "site" ? '<span class="pill tag-site">New from your site</span>' : "") + "</div>" +
      '<div class="block"><h3>Request</h3><dl class="kv">' +
      "<dt>Occasion</dt><dd>" + esc(e.kind) + "</dd><dt>Quantity</dt><dd>" + esc(e.qty) + "</dd>" +
      (e.items && e.items.length ? "<dt>Items</dt><dd>" + esc(e.items.join(", ")) + "</dd>" : "") +
      (e.date ? "<dt>Needed on</dt><dd>" + esc(longDate(e.date)) + "</dd>" : "") +
      (e.budget ? "<dt>Budget</dt><dd>" + esc(e.budget) + "</dd>" : "") +
      (e.delivery ? "<dt>Delivery</dt><dd>" + esc(e.delivery) + "</dd>" : "") +
      (e.notes ? "<dt>Notes</dt><dd>" + esc(e.notes) + "</dd>" : "") +
      "<dt>Received</dt><dd>" + esc(whenAt(e.at)) + "</dd></dl></div>" +
      '<div class="block"><h3>Contact</h3><dl class="kv"><dt>Name</dt><dd>' + esc(e.name) + "</dd>" + (e.org ? "<dt>Organisation</dt><dd>" + esc(e.org) + "</dd>" : "") +
      "<dt>Phone</dt><dd>" + esc(T.fmtPhone(e.phone)) + "</dd>" + (e.email ? "<dt>Email</dt><dd>" + esc(e.email) + "</dd>" : "") + "</dl>" +
      '<div class="row-btns" style="margin-top:.7rem"><button type="button" class="btn sm quiet" data-demo="call" data-name="' + esc(first(e.name)) + '">Call</button>' +
      '<button type="button" class="btn sm quiet" data-demo="wa" data-name="' + esc(first(e.name)) + '">WhatsApp</button></div></div>' +
      '<div class="block"><h3>Where it stands</h3><div class="row-btns">' +
      ["quoted", "won", "lost", "new"].filter(function (s) { return s !== e.status; }).map(function (s) {
        return '<button type="button" class="btn sm ' + (s === "quoted" || s === "won" ? "" : "ghost") + '" data-enq-status="' + s + '" data-id="' + e.id + '">' +
          { quoted: "Mark quoted", won: "Mark confirmed", lost: "Not going ahead", "new": "Back to new" }[s] + "</button>";
      }).join("") + '</div><p class="small muted" style="margin:.7rem 0 0">Send the quote on WhatsApp or by phone. Once they pay the advance, add it to your calendar as an order.</p></div>';
    openSheet(e.kind + " · " + e.name, h, { type: "enq", id: e.id });
  }

  /* ---------- Calendar ---------- */
  function renderCalendar() {
    var t0 = D.t0, ym = ui.calMonth.split("-"), y = +ym[0], mo = +ym[1] - 1;
    var firstD = new Date(y, mo, 1, 12), days = new Date(y, mo + 1, 0).getDate();
    var lead = (firstD.getDay() + 6) % 7;
    var minM = T.addDays(t0, -40).slice(0, 7), maxM = T.addDays(t0, 100).slice(0, 7);
    var prev = new Date(y, mo - 1, 1, 12), next = new Date(y, mo + 1, 1, 12);
    var prevM = T.iso(prev).slice(0, 7), nextM = T.iso(next).slice(0, 7);
    var html = '<div class="card cal"><div class="cal-head">' +
      '<button type="button" class="icon-btn" data-cal-month="' + prevM + '" aria-label="Previous month"' + (prevM < minM ? " disabled" : "") + '><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>' +
      '<h2 id="cal-title" aria-live="polite">' + MONTHS[mo] + " " + y + "</h2>" +
      '<button type="button" class="icon-btn" data-cal-month="' + nextM + '" aria-label="Next month"' + (nextM > maxM ? " disabled" : "") + '><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></div>' +
      '<div class="cal-week" aria-hidden="true"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div>' +
      '<div class="cal-grid" role="group" aria-labelledby="cal-title">';
    for (var i = 0; i < lead; i++) html += "<span></span>";
    for (var dd = 1; dd <= days; dd++) {
      var d = y + "-" + pad(mo + 1) + "-" + pad(dd), di = T.dayInfo(d, D.booked);
      var past = d < t0, cls = "cal-cell", txt, aria;
      if (past) cls += " past";
      if (di.closed) cls += " closed"; else if (di.full) cls += " full"; else if (di.left <= 2 && !past) cls += " few";
      if (d === t0) cls += " today";
      txt = di.closed ? (di.off ? "Off" : "Closed") : di.booked + "/" + di.cap;
      aria = longDate(d) + ": " + (di.closed ? (di.off ? "weekly off" : "closed") : di.booked + " of " + di.cap + " cakes" + (di.full ? ", full" : "")) + (d === t0 ? ", today" : "");
      html += '<button type="button" class="' + cls + '" data-day="' + d + '" aria-pressed="' + (d === ui.calSel) + '" aria-label="' + esc(aria) + '">' +
        '<span class="d">' + dd + '</span><span class="c">' + txt + "</span>" +
        (di.closed ? "" : '<span class="bar" aria-hidden="true"><i style="width:' + Math.min(100, Math.round(di.booked / Math.max(1, di.cap) * 100)) + '%"></i></span>') + "</button>";
    }
    html += "</div>" +
      '<ul class="legend"><li><i></i>Open</li><li><i class="l-full"></i>Full</li><li><i class="l-closed"></i>Closed or weekly off</li><li><i class="l-today"></i>Today</li></ul></div>' +
      '<div class="card" id="day-panel" style="margin-top:.9rem"></div>';

    /* Closed days coming up */
    var dm = T.daysMap(), blocked = Object.keys(dm).filter(function (k) { return dm[k].blocked && k >= t0; }).sort();
    html += '<div class="sec"><div class="sec-h"><h2>Closed days</h2></div><div class="card"><ul class="lines">' +
      "<li><span>" + (D.s.offDay >= 0 && D.s.offDay <= 6 ? "Every " + WEEKDAYS[D.s.offDay] + " (weekly off)" : "No weekly off day") + '<span class="sub">Change it in Settings</span></span><span><a href="#/settings">Settings</a></span></li>' +
      blocked.map(function (k) { return "<li><span>" + esc(longDate(k)) + '<span class="sub">Closed by you</span></span><span><button type="button" class="btn sm ghost" data-reopen="' + k + '">Reopen</button></span></li>'; }).join("") +
      "</ul>" + (blocked.length ? "" : '<p class="small muted" style="margin:.5rem 0 0">Tap any date above to close it for a holiday or a family function.</p>') + "</div></div>";
    $("#v-calendar").innerHTML = html;
    renderDayPanel();
  }

  function renderDayPanel() {
    var d = ui.calSel, di = T.dayInfo(d, D.booked), t0 = D.t0, past = d < t0;
    var os = D.list.filter(function (o) { return o.date === d; });
    var inLead = !past && T.dayDiff(t0, d) < D.s.leadDays;
    var say = di.closed ? "Closed. Customers can&rsquo;t choose this day." :
      di.full ? "Full: " + di.booked + " of " + di.cap + " cakes. Customers see it as booked." :
      di.booked + " of " + di.cap + " cakes booked. Customers can still order " + di.left + ".";
    var h = '<h2 style="font:600 1.15rem/1.2 var(--display);margin-bottom:.35rem">' + esc(longDate(d)) + (d === t0 ? " (today)" : "") + "</h2>" +
      '<p class="small" style="margin:0 0 .6rem">' + (past ? "Past day: " + plural(os.filter(function (o) { return o.status !== "cancelled"; }).length, "order") + "." : say) +
      (inLead && !di.closed ? " It is inside your " + plural(D.s.leadDays, "day") + " lead time, so new cake orders can&rsquo;t pick it." : "") + "</p>";
    if (!past) {
      h += '<div class="cap-row"><span class="lbl" id="cap-lbl">Cakes this day<small>Default ' + D.s.cap + (di.cap !== +D.s.cap ? ", changed for this day" : "") + "</small></span>" +
        '<span class="stepper" role="group" aria-labelledby="cap-lbl"><button type="button" data-cap="-1" aria-label="One cake fewer">&minus;</button><output aria-live="polite">' + di.cap + '</output><button type="button" data-cap="1" aria-label="One cake more">+</button></span></div>' +
        (di.cap !== +D.s.cap ? '<p style="margin:-.2rem 0 .5rem"><button type="button" class="btn sm ghost" data-cap="reset">Back to default (' + D.s.cap + ")</button></p>" : "");
      if (di.off || di.opened) {
        h += '<div class="switch-row"><label for="day-switch">Open this day for orders<small>Normally your weekly off (' + WEEKDAYS[T.fromIso(d).getDay()] + ")</small></label>" +
          '<input type="checkbox" role="switch" class="switch" id="day-switch" data-day-switch="open"' + (di.opened ? " checked" : "") + "></div>";
      } else {
        h += '<div class="switch-row"><label for="day-switch">Close this day<small>Holiday, family function or a full kitchen</small></label>' +
          '<input type="checkbox" role="switch" class="switch" id="day-switch" data-day-switch="blocked"' + (di.blocked ? " checked" : "") + "></div>";
      }
      if (di.closed && os.filter(function (o) { return o.status !== "cancelled"; }).length) h += '<p class="note-box">' + plural(os.length, "order is", "orders are") + " already booked on this day. Closing only stops new orders.</p>";
    }
    h += '<h3 class="slot-h">Orders<span>' + plural(os.length, "order") + "</span></h3>" +
      (os.length ? '<div class="olist">' + os.map(function (o) { return orderCard(o, { quick: !past }); }).join("") + "</div>" : '<p class="empty">No orders on this day.</p>');
    $("#day-panel").innerHTML = h;
  }

  /* ---------- Menu ---------- */
  function renderMenu() {
    var html = '<p class="lede" style="margin-top:0">Change a price, mark an item sold out or hide it. Your website shows the change straight away.</p>' +
      '<div class="card" style="margin-bottom:1rem"><p class="small" style="margin:0"><b>Extras on every cake:</b> eggless +' + T.rupees(T.EGGLESS_HALF_KG) + " per half kg, " +
      T.DESIGNS.filter(function (d) { return d.flat || d.perKg; }).map(function (d) { return d.en.toLowerCase() + " +" + T.rupees(d.flat || d.perKg) + (d.perKg ? " per kg" : ""); }).join(", ") +
      ". Boxes: eggless +" + T.rupees(40) + " a box.</p></div>";
    T.CATS.forEach(function (c) {
      var ps = D.menu.filter(function (p) { return p.cat === c.id; });
      if (!ps.length) return;
      html += '<div class="sec"><div class="sec-h"><h2>' + esc(c.en) + '</h2><span class="small muted">' + plural(ps.length, "item") + "</span></div>" + ps.map(prodRow).join("") + "</div>";
    });
    $("#v-menu").innerHTML = html;
  }
  function prodRow(p) {
    var pills = [];
    if (p.soldOut) pills.push('<span class="pill pay-due">Sold out</span>');
    if (p.hidden) pills.push('<span class="pill tag-line">Hidden</span>');
    if (p.season) { var z = T.SEASONS[p.season]; pills.push(p.inSeason ? '<span class="pill pay-ok">' + esc(z.en) + ", in season</span>" : '<span class="pill st-cancelled">' + esc(z.en) + ", opens " + esc(z.opens) + "</span>"); }
    var min = Math.min.apply(null, p.opts.map(function (o) { return o.price; }));
    var html = '<details class="prod' + (p.hidden ? " is-hidden" : "") + '" data-prod="' + p.id + '"' + (ui.openProd === p.id ? " open" : "") + "><summary>" +
      '<img src="' + T.img(p.img[0], 160) + '" width="52" height="52" alt="" loading="lazy">' +
      '<span class="t"><b>' + esc(p.name) + "</b><span>" + (p.opts.length > 1 ? "from " : "") + T.rupees(min) + (p.opts[0].kg ? " for " + T.kgLabel(p.opts[0].kg) : p.opts[0].n ? " for " + p.opts[0].n : "") + "</span>" +
      (pills.length ? '<span class="pills">' + pills.join("") + "</span>" : "") + "</span>" +
      '<svg class="chev" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></summary>' +
      '<div class="prod-body"><form data-prod-form="' + p.id + '" novalidate><div class="prices">' +
      p.opts.map(function (o, i) {
        var id = "pr-" + p.id + "-" + i;
        return '<div class="field"><label for="' + id + '">' + esc(p.opts.length > 1 || o.kg || o.n ? T.optLabel(p, i, "en") : "Price") + '</label><div class="rupee"><span aria-hidden="true">₹</span>' +
          '<input type="number" inputmode="numeric" min="10" max="100000" step="10" id="' + id + '" value="' + o.price + '" aria-describedby="' + p.id + '-err"></div></div>';
      }).join("") + "</div>" +
      '<p class="err" id="' + p.id + '-err" hidden>Enter a price between ₹10 and ₹1,00,000.</p>' +
      '<button type="submit" class="btn sm">Save prices</button></form>' +
      '<div style="margin-top:.6rem"><div class="switch-row"><label for="so-' + p.id + '">Sold out<small>Shows &ldquo;Sold out&rdquo; and can&rsquo;t be ordered</small></label><input type="checkbox" role="switch" class="switch" id="so-' + p.id + '" data-soldout="' + p.id + '"' + (p.soldOut ? " checked" : "") + "></div>" +
      '<div class="switch-row"><label for="hd-' + p.id + '">Hide from the website<small>For items you are not making for now</small></label><input type="checkbox" role="switch" class="switch" id="hd-' + p.id + '" data-hidden="' + p.id + '"' + (p.hidden ? " checked" : "") + "></div></div>" +
      "</div></details>";
    return html;
  }

  /* ---------- More ---------- */
  function renderMore() {
    var links = [
      ["customers", "Customers", "Repeat customers, order history and birthdays coming up", '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18.5 14.8c1.6.8 2.6 2.4 3 5.2"/>'],
      ["reports", "Reports", "Orders and money by week, top flavours", '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'],
      ["settings", "Settings", "Delivery areas and charges, slots, advance, lead time", '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>']
    ];
    $("#v-more").innerHTML = '<ul class="more-list">' + links.map(function (l) {
      return '<li><a href="#/' + l[0] + '"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + l[3] + "</svg><span><b>" + l[1] + "</b><span>" + l[2] + "</span></span></a></li>";
    }).join("") + "</ul>";
  }

  /* ---------- Customers ---------- */
  function renderCustomers() {
    var cs = T.customers(), bd = birthdays();
    var html = '<div class="sec"><div class="sec-h"><h2>Birthdays coming up</h2><span class="small muted">From last year&rsquo;s orders</span></div>';
    if (!bd.length) html += '<p class="empty">No birthdays from last year in the next few weeks.</p>';
    else html += '<ul class="clist">' + bd.map(function (b) {
      var d = T.fromIso(b.u.date), it = b.order && b.order.items[0];
      return '<li class="bday"><span class="when"><b>' + d.getDate() + "</b>" + MONTHS[d.getMonth()].slice(0, 3) + "</span>" +
        "<p><b>" + esc(b.u.who) + "&rsquo;s birthday, " + (b.u.inDays === 0 ? "today" : "in " + plural(b.u.inDays, "day")) + "</b>" + esc(b.c.name) +
        (it ? " ordered " + esc(itemLine(it).replace(/, (with egg|eggless)/i, "")) + " for it last year." : " ordered for it last year.") + "</p>" +
        (b.sent ? '<button type="button" class="btn sm ghost" disabled>Reminder sent</button>' :
          '<button type="button" class="btn sm quiet" data-remind="' + esc(b.key) + '" data-name="' + esc(first(b.c.name)) + '" data-who="' + esc(b.u.who) + '">Send reminder</button>') + "</li>";
    }).join("") + "</ul>";
    html += "</div>";
    var rep = cs.filter(function (c) { return c.repeat; }).length;
    html += '<div class="sec"><div class="sec-h"><h2>All customers</h2><span class="small muted">' + cs.length + " people</span></div>" +
      '<div class="search"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>' +
      '<label class="vh" for="cq">Search customers</label><input type="search" id="cq" placeholder="Name, phone or area" value="' + esc(ui.custQ) + '" autocomplete="off"></div>' +
      '<div class="chips" role="group" aria-label="Show customers">' +
      [["all", "All", cs.length], ["repeat", "Repeat", rep], ["once", "One order", cs.length - rep]].map(function (f) {
        return '<button type="button" data-cfilter="' + f[0] + '" aria-pressed="' + (ui.custFilter === f[0]) + '">' + f[1] + '<span class="c">' + f[2] + "</span></button>";
      }).join("") + '</div><div id="clist"></div></div>';
    $("#v-customers").innerHTML = html;
    renderCustList(cs);
  }
  function renderCustList(cs) {
    cs = cs || T.customers();
    var q = ui.custQ.toLowerCase();
    var l = cs.filter(function (c) {
      if (ui.custFilter === "repeat" && !c.repeat) return false;
      if (ui.custFilter === "once" && c.repeat) return false;
      if (!q) return true;
      return (c.name + " " + T.digits(c.phone) + " " + T.areaName(c.area, "en")).toLowerCase().indexOf(q) >= 0;
    });
    var shown = l.slice(0, ui.custLimit);
    $("#clist").innerHTML = (shown.length ? '<ul class="clist">' + shown.map(function (c) {
      var ini = c.name.split(" ").map(function (w) { return w[0]; }).join("").slice(0, 2);
      return '<li class="cust"><span class="av" aria-hidden="true">' + esc(ini) + '</span><span class="t"><button type="button" data-cust="' + esc(c.key) + '">' + esc(c.name) + "</button>" +
        "<span>" + esc(T.areaName(c.area, "en") || "Pickup") + " &middot; " + plural(c.count, "order") + " &middot; " + (c.last > D.t0 ? "next " : "last ") + esc(T.fmtDate(c.last, "en", "day")) + "</span></span>" +
        '<span class="v"><b>' + T.rupees(c.spent) + "</b>" + (c.repeat ? '<span class="pill tag-soft">Repeat</span>' : '<span class="small muted">New</span>') + "</span></li>";
    }).join("") + "</ul>" : '<p class="empty">No customers match.</p>') +
      (l.length > shown.length ? '<div class="more-wrap"><button type="button" class="btn ghost" data-cmore="1">Show more (' + (l.length - shown.length) + " left)</button></div>" : "");
  }
  function openCustomer(key) {
    snap();
    var c = T.customers().find(function (x) { return x.key === key; }); if (!c) return;
    var os = c.orders.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    var h = '<div class="block"><dl class="kv"><dt>Phone</dt><dd>' + esc(T.fmtPhone(c.phone)) + "</dd><dt>Area</dt><dd>" + esc(T.areaName(c.area, "en") || "Pickup") + "</dd>" +
      "<dt>Orders</dt><dd>" + c.count + (c.repeat ? ' <span class="pill tag-soft">Repeat customer</span>' : "") + "</dd><dt>Spent</dt><dd>" + T.rupees(c.spent) + "</dd>" +
      "<dt>First order</dt><dd>" + esc(longDate(c.first)) + "</dd></dl>" +
      '<div class="row-btns" style="margin-top:.7rem"><button type="button" class="btn sm quiet" data-demo="call" data-name="' + esc(first(c.name)) + '">Call</button>' +
      '<button type="button" class="btn sm quiet" data-demo="wa" data-name="' + esc(first(c.name)) + '">WhatsApp</button></div></div>';
    if (c.upcoming.length) h += '<div class="block"><h3>Coming up</h3><ul class="lines">' + c.upcoming.map(function (u) {
      return "<li><span>" + esc(u.who) + "&rsquo;s birthday<span class=\"sub\">" + esc(longDate(u.date)) + ", ordered for it last year</span></span><span>" + (u.inDays === 0 ? "Today" : "in " + plural(u.inDays, "day")) + "</span></li>";
    }).join("") + "</ul></div>";
    h += '<div class="block"><h3>Order history</h3><ul class="lines">' + os.map(function (o) {
      return '<li><span><button type="button" class="btn sm ghost" style="margin-bottom:.3rem" data-open="' + o.id + '">' + o.id + "</button> " + esc(T.fmtDate(o.date, "en") + " " + o.date.slice(0, 4)) +
        '<span class="sub">' + esc((o.items || []).map(itemTitle).join(", ")) + "</span><span class=\"sub\">" + statusPill(o) + "</span></span><span>" + T.rupees(o.total) + "</span></li>";
    }).join("") + "</ul></div>";
    openSheet(c.name, h, { type: "cust", id: c.key });
  }

  /* ---------- Reports ---------- */
  function niceMax(v) { if (v <= 0) return 1; var p = Math.pow(10, Math.floor(Math.log10(v))), f = v / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p; }
  function renderReports() {
    var t0 = D.t0, ws = T.weekStart(t0), weeks = [];
    // Up to 8 weeks, but never weeks before the first full week of orders on record.
    var first = D.list.reduce(function (m, o) { return T.dayDiff(o.date, t0) <= 70 && o.date < m ? o.date : m; }, t0);
    var firstMon = T.weekStart(first); if (firstMon < first) firstMon = T.addDays(firstMon, 7);
    var nW = Math.max(4, Math.min(8, Math.floor(T.dayDiff(firstMon, ws) / 7) + 1));
    for (var i = nW - 1; i >= 0; i--) weeks.push({ start: T.addDays(ws, -7 * i), n: 0, rev: 0 });
    var from = weeks[0].start, to = T.addDays(ws, 6);
    var inRange = D.list.filter(function (o) { return o.status !== "cancelled" && o.date >= from && o.date <= to; });
    var cakes = {}, others = {}, egg = 0, eggless = 0, del = 0, pick = 0, slots = {};
    inRange.forEach(function (o) {
      var w = weeks[Math.floor(T.dayDiff(from, o.date) / 7)];
      if (w) { w.n++; w.rev += o.total; }
      if (o.mode === "delivery") del++; else pick++;
      slots[o.slot] = (slots[o.slot] || 0) + 1;
      (o.items || []).forEach(function (it) {
        var p = D.pm[it.pid]; if (!p) return;
        if (p.kind === "cake") {
          cakes[p.name] = (cakes[p.name] || 0) + (it.qty || 1);
          if (p.egg === "kg") { if (it.eggless) eggless++; else egg++; }
        } else others[p.name] = (others[p.name] || 0) + (it.qty || 1);
      });
    });
    var totN = inRange.length, totRev = inRange.reduce(function (t, o) { return t + o.total; }, 0);
    var html = '<p class="lede" style="margin-top:0">Last ' + nW + ' weeks, ' + esc(T.fmtDate(from, "en", "day")) + " to " + esc(T.fmtDate(to, "en", "day")) + ". Cancelled orders left out.</p>" +
      '<div class="tiles four">' +
      '<div class="tile dark"><span>Revenue</span><b>' + T.rupees(totRev) + "</b><small>" + nW + " weeks</small></div>" +
      '<div class="tile"><span>Orders</span><b>' + totN + "</b><small>About " + Math.round(totN / nW) + " a week</small></div>" +
      '<div class="tile"><span>Average order</span><b>' + T.rupees(totN ? totRev / totN : 0) + "</b><small>Including delivery</small></div>" +
      '<div class="tile"><span>Eggless cakes</span><b>' + Math.round(eggless / Math.max(1, egg + eggless) * 100) + "%</b><small>" + eggless + " of " + (egg + eggless) + " cakes</small></div></div>";

    html += colChart("Revenue by week", weeks.map(function (w) { return w.rev; }), weeks, function (v) { return kshort(v); }, function (w) { return T.rupees(w.rev) + " from " + plural(w.n, "order"); });
    html += colChart("Orders by week", weeks.map(function (w) { return w.n; }), weeks, function (v) { return String(v); }, function (w) { return plural(w.n, "order") + ", " + T.rupees(w.rev); });
    html += '<details class="table card" style="margin-top:.75rem"><summary>See the numbers as a table</summary><table><thead><tr><th scope="col">Week of</th><th class="r" scope="col">Orders</th><th class="r" scope="col">Revenue</th></tr></thead><tbody>' +
      weeks.map(function (w, i) { return "<tr><td>" + esc(T.fmtDate(w.start, "en", "day")) + (i === nW - 1 ? " (this week)" : "") + '</td><td class="r">' + w.n + '</td><td class="r">' + T.rupees(w.rev) + "</td></tr>"; }).join("") +
      "</tbody></table></details>";

    html += hbarCard("Top cakes", "Cakes ordered in " + nW + " weeks, by type", cakes, function (n) { return plural(n, "cake"); }, 8);
    html += hbarCard("Boxes and hampers", "Boxes and hampers ordered in " + nW + " weeks", others, function (n) { return String(n); }, 8);
    var dp = {}; dp["Delivery"] = del; dp["Pickup"] = pick;
    html += hbarCard("Delivery or pickup", "Share of orders", dp, function (n) { return Math.round(n / Math.max(1, del + pick) * 100) + "%"; }, 2);
    var sl = {}; D.s.slots.forEach(function (s) { sl[s.label] = slots[s.id] || 0; });
    html += hbarCard("Busiest slots", "Orders per time slot", sl, function (n) { return String(n); }, 4, true);
    $("#v-reports").innerHTML = html;
  }
  function colChart(title, vals, weeks, fmt, tipFor) {
    var max = niceMax(Math.max.apply(null, vals)), peak = vals.indexOf(Math.max.apply(null, vals));
    var h = '<div class="sec"><div class="sec-h"><h2>' + esc(title) + '</h2><span class="small muted">Scale to ' + esc(fmt(max)) + "</span></div>" +
      '<div class="card chart" style="--n:' + vals.length + '"><div class="cols" role="group" aria-label="' + esc(title + ", one bar per week") + '">' +
      '<span class="grid" style="bottom:50%"></span><span class="grid" style="bottom:100%"></span>';
    vals.forEach(function (v, i) {
      var pct = Math.round(v / max * 100), label = i === peak || i === vals.length - 1;
      var tipTxt = "Week of " + T.fmtDate(weeks[i].start, "en", "day") + ": " + tipFor(weeks[i]) + (i === vals.length - 1 ? " (this week, includes bookings)" : "");
      h += '<span class="col' + (i === vals.length - 1 ? " cur" : "") + '" role="img" tabindex="0" aria-label="' + esc(tipTxt) + '" data-tip="' + esc(tipTxt) + '">' +
        '<i style="height:' + pct + '%"></i>' + (label ? '<span class="v" style="bottom:calc(' + pct + '% + 3px)">' + esc(fmt(v)) + "</span>" : "") + "</span>";
    });
    h += '</div><div class="col-labels" aria-hidden="true">' + weeks.map(function (w, i) { return "<span>" + (i === weeks.length - 1 ? "This<br>week" : esc(T.fmtDate(w.start, "en", "day")).replace(" ", "<br>")) + "</span>"; }).join("") + "</div>" +
      '<p class="chart-cap">Each bar is one week, Monday to Sunday. This week (lighter) includes orders booked for the coming days.</p></div></div>';
    return h;
  }
  function hbarCard(title, cap, obj, fmt, limit, keepOrder) {
    var keys = Object.keys(obj);
    if (!keepOrder) keys.sort(function (a, b) { return obj[b] - obj[a]; });
    keys = keys.slice(0, limit);
    var max = Math.max.apply(null, keys.map(function (k) { return obj[k]; }).concat([1]));
    return '<div class="sec"><div class="sec-h"><h2>' + esc(title) + '</h2></div><div class="card"><p class="small muted" style="margin:0 0 .7rem">' + esc(cap) + '</p><ul class="hbars">' +
      keys.map(function (k) {
        return '<li class="hbar"><span title="' + esc(k) + '">' + esc(k) + '</span><span class="track"><span class="ba"><i style="width:' + Math.max(1, Math.round(obj[k] / max * 100)) + '%"></i></span><b>' + esc(fmt(obj[k])) + "</b></span></li>";
      }).join("") + "</ul></div></div>";
  }

  /* ---------- Settings ---------- */
  var HOURS = ["7 am", "8 am", "9 am", "10 am", "11 am", "12 pm", "4 pm", "5 pm", "6 pm", "7 pm", "8 pm", "9 pm", "10 pm"];
  function opt(v, label, cur) { return '<option value="' + esc(v) + '"' + (String(v) === String(cur) ? " selected" : "") + ">" + esc(label) + "</option>"; }
  function renderSettings() {
    var s = D.s;
    var html = '<div class="sec"><div class="sec-h"><h2>Orders</h2><span class="saved" id="saved-orders" aria-live="polite"></span></div><div class="card"><div class="set-grid">' +
      '<div class="field"><label for="set-adv">Advance to confirm</label><select id="set-adv" data-set="advancePct">' + [25, 30, 40, 50, 60, 75, 100].map(function (v) { return opt(v, v === 100 ? "Full payment only" : v + "%", s.advancePct); }).join("") + "</select></div>" +
      '<div class="field"><label for="set-lead">Order ahead (cakes)</label><select id="set-lead" data-set="leadDays">' + [1, 2, 3, 4, 5].map(function (v) { return opt(v, plural(v, "day"), s.leadDays); }).join("") + "</select></div>" +
      '<div class="field"><label for="set-cap">Cakes per day</label><input type="number" inputmode="numeric" id="set-cap" min="1" max="30" value="' + esc(s.cap) + '" data-set="cap"></div>' +
      '<div class="field"><label for="set-off">Weekly off</label><select id="set-off" data-set="offDay">' + opt(-1, "No weekly off", s.offDay) + WEEKDAYS.map(function (w, i) { return opt(i, w, s.offDay); }).join("") + "</select></div>" +
      '<div class="field"><label for="set-open">Opens at</label><select id="set-open" data-set="open">' + HOURS.slice(0, 6).map(function (h) { return opt(h, h, s.open); }).join("") + "</select></div>" +
      '<div class="field"><label for="set-close">Closes at</label><select id="set-close" data-set="close">' + HOURS.slice(6).map(function (h) { return opt(h, h, s.close); }).join("") + "</select></div>" +
      '</div><p class="hint" style="margin:0">Theme designs need one more day and kids theme cakes two more. Boxes and hampers can be ordered for the next day. Customers can always pay in full.</p></div></div>';

    html += '<div class="sec"><div class="sec-h"><h2>Delivery and pickup slots</h2><span class="saved" id="saved-slots" aria-live="polite"></span></div><div class="card">' +
      s.slots.map(function (sl) {
        return '<div class="switch-row"><label for="sl-' + sl.id + '">' + esc(sl.label) + "<small>" + (sl.on ? "Customers can pick it" : "Hidden on the website") + "</small></label>" +
          '<input type="checkbox" role="switch" class="switch" id="sl-' + sl.id + '" data-slot="' + sl.id + '"' + (sl.on ? " checked" : "") + "></div>";
      }).join("") + '<p class="hint" style="margin:.4rem 0 0">Areas marked &ldquo;evening only&rdquo; get the 4 pm and 6 pm slots.</p></div></div>';

    html += '<div class="sec"><div class="sec-h"><h2>Delivery areas and charges</h2><span class="saved" id="saved-areas" aria-live="polite"></span></div><div class="card">' +
      s.areas.map(function (a) {
        return '<div class="area-row"><div class="nm">' + esc(a.name) +
          '<br><label><input type="checkbox" data-far="' + a.id + '"' + (a.far ? " checked" : "") + ">Evening only</label></div>" +
          '<div class="rupee"><span aria-hidden="true">₹</span><input type="number" inputmode="numeric" min="0" max="1000" step="10" value="' + a.fee + '" data-fee="' + a.id + '" aria-label="Delivery charge for ' + esc(a.name) + '"></div>' +
          '<button type="button" class="icon-btn" data-del-area="' + a.id + '" aria-label="Remove ' + esc(a.name) + '"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg></button></div>';
      }).join("") +
      '<form class="add-area" id="add-area" novalidate><div class="field" style="margin:0"><label for="na-name">New area</label><input type="text" id="na-name" autocomplete="off" aria-describedby="na-err"></div>' +
      '<div class="field" style="margin:0"><label for="na-fee">Charge</label><div class="rupee"><span aria-hidden="true">₹</span><input type="number" inputmode="numeric" id="na-fee" min="0" max="1000" step="10" value="100"></div></div>' +
      '<p class="err" id="na-err" hidden style="grid-column:1/-1;margin:0"></p><button type="submit" class="btn ghost">Add area</button></form></div></div>';

    html += '<div class="sec"><div class="sec-h"><h2>Demo data</h2></div><div class="card"><p class="small" style="margin:0 0 .7rem">Clears the orders you placed, status changes, prices, closed days and settings, and puts the sample data back.</p>' +
      '<button type="button" class="btn danger" data-reset="1" data-confirm="Tap again to reset">Reset demo data</button></div></div>';
    $("#v-settings").innerHTML = html;
  }
  function savedFlash(id, text) {
    var el = $("#" + id); if (el) { el.textContent = text || "Saved"; setTimeout(function () { if (el.isConnected) el.textContent = ""; }, 2500); }
  }

  /* ---------- Events ---------- */
  document.addEventListener("click", function (e) {
    var t = e.target.closest("button, a"); if (!t) return;
    var d = t.dataset;
    if (d.open) { openOrder(d.open); return; }
    if (d.next) { quickNext(d.next, t); return; }
    if (d.enq) { openEnquiry(d.enq); return; }
    if (d.cust) { openCustomer(d.cust); return; }
    if (d.act) { orderAction(d.act, d.id, t); return; }
    if (d.enqStatus) {
      T.setEnquiryStatus(d.id, d.enqStatus); render(); openEnquiry(d.id);
      toast(d.id + ": " + ENQ_ST[d.enqStatus][0] + ".");
      var fb = $("#sheet-body .block:last-child button"); if (fb) fb.focus();
      return;
    }
    if (d.demo) {
      toast(d.demo === "call" ? "Demo: on your own app this calls " + (d.name || "the customer") + " from your phone." : "Demo: on your own app this opens a WhatsApp chat with " + (d.name || "the customer") + ".");
      return;
    }
    if (d.remind) {
      var rem = T.load(T.KEYS.reminders, {}); rem[d.remind] = D.t0; T.save(T.KEYS.reminders, rem);
      toast("Demo: on your own app this sends " + d.name + " a WhatsApp reminder about " + d.who + "’s birthday with a link to order. Nothing was sent.");
      render();
      return;
    }
    if (d.filter) { ui.filter = d.filter; ui.limit = 40; renderOrders(); var fb2 = $('[data-filter="' + d.filter + '"]'); if (fb2) fb2.focus(); return; }
    if (d.more) { ui.limit += 40; renderOrderList(); return; }
    if (d.cfilter) { ui.custFilter = d.cfilter; ui.custLimit = 30; renderCustomers(); var fb3 = $('[data-cfilter="' + d.cfilter + '"]'); if (fb3) fb3.focus(); return; }
    if (d.cmore) { ui.custLimit += 30; renderCustList(); return; }
    if (d.bake != null) { ui.bakeOff = +d.bake; renderToday(); var fb4 = $('[data-bake="' + d.bake + '"]'); if (fb4) fb4.focus(); return; }
    if (d.calMonth) { if (t.disabled) return; ui.calMonth = d.calMonth; renderCalendar(); var fb5 = $('[data-cal-month="' + d.calMonth + '"]'); if (fb5 && !fb5.disabled) fb5.focus(); else $("#cal-title").focus(); return; }
    if (d.day) { ui.calSel = d.day; $$(".cal-cell").forEach(function (c) { c.setAttribute("aria-pressed", String(c.dataset.day === d.day)); }); renderDayPanel(); if (window.innerWidth < 900) $("#day-panel").scrollIntoView({ block: "start", behavior: "smooth" }); return; }
    if (d.cap) {
      var cur = T.dayInfo(ui.calSel, D.booked).cap;
      if (d.cap === "reset") T.saveDay(ui.calSel, { cap: null });
      else T.saveDay(ui.calSel, { cap: Math.max(0, Math.min(30, cur + +d.cap)) });
      snap(); renderCalendar();
      var fb6 = $('[data-cap="' + (d.cap === "reset" ? "1" : d.cap) + '"]'); if (fb6) fb6.focus();
      var ni = T.dayInfo(ui.calSel, D.booked);
      toast(longDate(ui.calSel) + ": " + ni.cap + " cakes. " + (ni.full ? "Shows as booked on your website." : ni.left + " still open on your website."));
      return;
    }
    if (d.reopen) { T.saveDay(d.reopen, { blocked: false }); snap(); renderCalendar(); toast(longDate(d.reopen) + " is open for orders again."); $("#cal-title").focus(); return; }
    if (d.delArea) {
      var s = T.settings(); if (s.areas.length <= 1) { toast("Keep at least one delivery area."); return; }
      var gone = s.areas.find(function (a) { return a.id === d.delArea; });
      s.areas = s.areas.filter(function (a) { return a.id !== d.delArea; }); T.saveSettings(s); snap(); renderSettings();
      toast((gone ? gone.name : "Area") + " removed. Customers there see pickup only."); $("#na-name").focus(); return;
    }
    if (d.reset) {
      if (!armed(t)) return;
      T.resetDemo(); ui.calSel = T.today(); ui.calMonth = T.today().slice(0, 7); render(); toast("Demo data reset."); $("#view-title").focus(); return;
    }
  });

  document.addEventListener("change", function (e) {
    var t = e.target, d = t.dataset;
    if (d.prep) {
      var all = T.load(T.KEYS.prep, {}), l = all[d.day] || [];
      if (t.checked) { if (l.indexOf(d.prep) < 0) l.push(d.prep); } else l = l.filter(function (k) { return k !== d.prep; });
      all[d.day] = l; T.save(T.KEYS.prep, all);
      var id = t.id; snap(); renderToday(); var again = $("#" + id); if (again) again.focus();
      return;
    }
    if (d.daySwitch) {
      var patch = {}; patch[d.daySwitch] = t.checked;
      T.saveDay(ui.calSel, patch); snap(); renderCalendar(); var sw = $("#day-switch"); if (sw) sw.focus();
      var di = T.dayInfo(ui.calSel, D.booked);
      toast(longDate(ui.calSel) + (di.closed ? " is closed. Customers can’t pick it." : " is open. Customers can pick it."));
      return;
    }
    if (d.soldout || d.hidden) {
      var pid = d.soldout || d.hidden, p = {};
      if (d.soldout) p.soldOut = t.checked; else p.hidden = t.checked;
      T.saveMenu(pid, p); ui.openProd = pid; snap(); renderMenu(); var sw2 = $("#" + t.id); if (sw2) sw2.focus();
      var nm = D.pm[pid].name;
      toast(d.soldout ? (t.checked ? nm + " marked sold out on your website." : nm + " can be ordered again.") : (t.checked ? nm + " hidden from your website." : nm + " shows on your website again."));
      return;
    }
    if (d.set) {
      var s = T.settings(), k = d.set, v = t.value;
      if (k === "cap") { v = Math.round(+v); if (!(v >= 1 && v <= 30)) { t.setAttribute("aria-invalid", "true"); toast("Cakes per day must be between 1 and 30."); return; } t.removeAttribute("aria-invalid"); }
      else if (k === "advancePct" || k === "leadDays" || k === "offDay") v = +v;
      s[k] = v; T.saveSettings(s); snap(); savedFlash("saved-orders");
      toast(k === "advancePct" ? (v === 100 ? "Customers now pay in full to confirm." : "Customers now pay a " + v + "% advance to confirm.") :
        k === "leadDays" ? "Cakes now need " + plural(v, "day") + " notice." : k === "cap" ? "Default is now " + v + " cakes a day." :
        k === "offDay" ? (v < 0 ? "No weekly off day." : "Weekly off is now " + WEEKDAYS[v] + ".") : "Hours saved: " + s.open + " to " + s.close + ".");
      return;
    }
    if (d.slot) {
      var s2 = T.settings(), sl = s2.slots.find(function (x) { return x.id === d.slot; });
      if (!t.checked && s2.slots.filter(function (x) { return x.on; }).length <= 1) { t.checked = true; toast("Keep at least one slot open."); return; }
      sl.on = t.checked; T.saveSettings(s2); snap(); renderSettings(); var sw3 = $("#sl-" + d.slot); if (sw3) sw3.focus(); savedFlash("saved-slots");
      toast(sl.label + (sl.on ? " is open on your website." : " is hidden on your website."));
      return;
    }
    if (d.fee || d.far) {
      var s3 = T.settings(), a = s3.areas.find(function (x) { return x.id === (d.fee || d.far); });
      if (d.fee) { var fv = Math.round(+t.value); if (!(fv >= 0 && fv <= 1000)) { t.setAttribute("aria-invalid", "true"); toast("Charge must be between ₹0 and ₹1,000."); return; } t.removeAttribute("aria-invalid"); a.fee = fv; }
      else a.far = t.checked;
      T.saveSettings(s3); snap(); savedFlash("saved-areas");
      toast(d.fee ? a.name + ": delivery charge " + T.rupees(a.fee) + "." : a.name + (a.far ? ": evening slots only." : ": all slots."));
    }
  });

  document.addEventListener("input", function (e) {
    if (e.target.id === "oq") { ui.q = e.target.value.trim(); ui.limit = 40; renderOrderList(); }
    if (e.target.id === "cq") { ui.custQ = e.target.value.trim(); ui.custLimit = 30; renderCustList(); }
  });

  document.addEventListener("toggle", function (e) {
    var dt = e.target; if (!dt.matches || !dt.matches("details.prod")) return;
    if (dt.open) ui.openProd = dt.dataset.prod; else if (ui.openProd === dt.dataset.prod) ui.openProd = null;
  }, true);

  document.addEventListener("submit", function (e) {
    var f = e.target;
    if (f.dataset.prodForm) {
      e.preventDefault();
      var pid = f.dataset.prodForm, ins = $$("input", f), prices = [], bad = null;
      ins.forEach(function (i) { var v = Math.round(+i.value); if (!(v >= 10 && v <= 100000)) { bad = bad || i; i.setAttribute("aria-invalid", "true"); } else i.removeAttribute("aria-invalid"); prices.push(v); });
      $("#" + pid + "-err").hidden = !bad;
      if (bad) { bad.focus(); return; }
      T.saveMenu(pid, { prices: prices }); ui.openProd = pid; snap(); renderMenu();
      var b = $('[data-prod-form="' + pid + '"] button[type="submit"]'); if (b) b.focus();
      toast(D.pm[pid].name + ": new prices are live on your website.");
      return;
    }
    if (f.id === "add-area") {
      e.preventDefault();
      var nm = $("#na-name").value.trim(), fee = Math.round(+$("#na-fee").value), err = $("#na-err"), s = T.settings();
      var msg = !nm ? "Type the area name." : !(fee >= 0 && fee <= 1000) ? "Charge must be between ₹0 and ₹1,000." :
        s.areas.some(function (a) { return a.name.toLowerCase() === nm.toLowerCase(); }) ? nm + " is already in the list." : "";
      if (msg) { err.textContent = msg; err.hidden = false; $("#na-name").setAttribute("aria-invalid", "true"); $("#na-name").focus(); return; }
      var id = nm.toLowerCase().replace(/[^a-z0-9]+/g, "") || "area";
      while (s.areas.some(function (a) { return a.id === id; })) id += "x";
      s.areas.push({ id: id, name: nm, fee: fee, alias: [nm.toLowerCase()] });
      T.saveSettings(s); snap(); renderSettings(); savedFlash("saved-areas", "Added");
      $("#na-name").focus();
      toast(nm + " added at " + T.rupees(fee) + ". Customers can check it on your website.");
    }
  });

  /* Orders placed in another tab (the customer site) show up here without a reload. */
  var knownSite = T.orders().filter(isSite).map(function (o) { return o.id; });
  window.addEventListener("storage", function (e) {
    if (e.key && e.key.indexOf("thenmozhi:") !== 0) return;
    var now = T.orders().filter(isSite);
    var fresh = now.filter(function (o) { return knownSite.indexOf(o.id) < 0; });
    knownSite = now.map(function (o) { return o.id; });
    var ae = document.activeElement, aeId = ae && ae.id;
    render();
    if (aeId && $("#" + aeId)) $("#" + aeId).focus();
    if (sheet.open && sheetCtx) {
      if (sheetCtx.type === "order") openOrder(sheetCtx.id, true);
      else if (sheetCtx.type === "enq") openEnquiry(sheetCtx.id);
    }
    if (fresh.length && window.demoKit) {
      var o = fresh[fresh.length - 1];
      window.demoKit.notifyOwner({ title: "New order from your site", body: first(o.name) + ", " + T.fmtDate(o.date, "en") + ", " + T.rupees(o.paid) + (o.paid >= o.total ? " paid" : " advance paid") });
    }
  });

  route(false);
})();
