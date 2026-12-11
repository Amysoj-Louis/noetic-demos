/* Rangsaaz Atelier demo: owner app. Hash routes, bottom tabs, detail sheets. Reads and writes the same localStorage as the customer site. */
(function () {
  "use strict";
  const view = document.getElementById("view"), sheet = document.getElementById("sheet"), sheetBody = document.getElementById("sheetBody");
  const inr = RS.inr;
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const toDate = s => (typeof s === "string" ? (s.length === 10 ? RS.parse(s) : new Date(s)) : s);
  const fmtD = (s, o) => { const d = toDate(s); o = o || {}; return (o.dow ? DOW[d.getDay()] + ", " : "") + d.getDate() + " " + MON[d.getMonth()] + (o.year ? " " + d.getFullYear() : ""); };
  const fmtT = s => { const d = new Date(s), h = d.getHours(), m = d.getMinutes(); return ((h % 12) || 12) + ":" + RS.pad(m) + (h < 12 ? " am" : " pm"); };
  const tmin = s => { const m = /(\d+):(\d+)\s*(am|pm)/.exec(s || ""); if (!m) return 0; return ((+m[1] % 12) + (m[3] === "pm" ? 12 : 0)) * 60 + +m[2]; };
  const isoT = () => RS.iso(RS.today());
  const dueBack = r => RS.iso(RS.addDays(RS.parse(r.date), r.days));
  function ago(s) {
    const mins = Math.round((Date.now() - new Date(s).getTime()) / 60000);
    if (mins < 2) return "just now"; if (mins < 60) return mins + " min ago";
    const h = Math.round(mins / 60); if (h < 24 && new Date(s).getDate() === new Date().getDate()) return h + " h ago";
    const d = Math.round((RS.today() - RS.parse(RS.iso(new Date(s)))) / 86400000);
    return d <= 1 ? "Yesterday" : d + " days ago";
  }
  function toast(msg) { const el = document.getElementById("toast"), host = sheet.open ? sheet : document.body; if (el.parentNode !== host) host.appendChild(el); el.textContent = msg; el.classList.add("show"); clearTimeout(el._h); el._h = setTimeout(() => el.classList.remove("show"), 3200); }
  const label = (type, s) => { const f = RS.STEPS[type].find(x => x[0] === s); return f ? f[1] : s; };
  const pill = r => '<span class="pill s-' + r.status + '">' + label(r.type, r.status) + '</span>';
  const siteBadge = r => (r.mine ? '<span class="pill site">New from your site</span>' : "");
  function custKey(p) { let h = 7; String(RS.digits(p)).split("").forEach(c => { h = (h * 31 + c.charCodeAt(0)) >>> 0; }); return h.toString(36); }
  const first = n => String(n || "").split(" ")[0];

  let ALL = [];
  const refresh = () => { ALL = RS.records(); };
  const find = no => ALL.find(r => r.no === no);

  /* ---------- What needs the owner ---------- */
  function actionFor(r) {
    const t = isoT();
    if (r.type === "order" && r.status === "placed") return { text: "Start stitching", lvl: "act" };
    if (r.type === "order" && r.status === "packed") return { text: "Hand to courier", lvl: "act" };
    if (r.type === "return" && r.status === "requested") return { text: "Arrange pickup", lvl: "act" };
    if (r.type === "stitch" && r.status === "new") return { text: "Send a price", lvl: "act" };
    if (r.type === "rental") {
      if (r.status === "picked" && dueBack(r) < t) return { text: "Overdue since " + fmtD(dueBack(r)), lvl: "warn" };
      if (r.status === "picked" && dueBack(r) === t) return { text: "Due back today", lvl: "act" };
      if (r.status === "ready" && r.date === t) return { text: "Pickup today", lvl: "act" };
      if (r.status === "booked" && r.date <= RS.iso(RS.addDays(RS.today(), 1))) return { text: "Get it ready for pickup", lvl: "act" };
    }
    return null;
  }
  function summary(r) {
    if (r.type === "order") return esc(r.items[0].name) + " (" + esc(r.items[0].size) + ")" + (r.items.length > 1 ? " + " + (r.items.length - 1) + " more" : r.items[0].qty > 1 ? " &times; " + r.items[0].qty : "");
    if (r.type === "rental") return esc(r.outfitName) + ", " + esc(r.size) + " &middot; " + fmtD(r.date) + (r.days > 1 ? " (" + r.days + " days)" : "");
    if (r.type === "stitch") return esc(r.kind) + " for " + esc(r.occasion).toLowerCase() + " &middot; by " + fmtD(r.by);
    return esc(r.item.name) + " (" + esc(r.item.size) + ") &rarr; " + (r.want === "exchange" ? "size " + esc(r.size) : "refund");
  }
  function amount(r) {
    if (r.type === "order") return inr(r.total);
    if (r.type === "rental") return inr(r.rent);
    if (r.type === "stitch") return r.quote ? inr(r.quote) : "No price yet";
    return inr(r.item.price);
  }
  function payText(r) {
    if (r.type === "order") return r.pay === "COD" ? (r.status === "delivered" ? "COD collected" : "COD: collect " + inr(r.total)) : "Paid by " + r.pay;
    if (r.type === "rental") return r.status === "returned" ? "Deposit refunded" : r.status === "picked" ? "Fully paid, deposit held" : "Advance + deposit paid";
    if (r.type === "stitch") return !r.quote ? "Waiting for your price" : ["confirmed", "stitching", "ready"].indexOf(r.status) > -1 ? "50% advance paid" : "Price sent";
    return r.want === "exchange" ? "Exchange" : "Refund";
  }
  function value(r) {
    if (r.type === "order") return r.total;
    if (r.type === "rental") return r.rent;
    if (r.type === "stitch") return r.quote && ["confirmed", "stitching", "ready"].indexOf(r.status) > -1 ? r.quote : 0;
    return 0;
  }
  /* Money actually received, with the day it came in */
  function payments() {
    const ev = [];
    ALL.forEach(r => {
      if (r.type === "order") {
        if (r.pay !== "COD") ev.push({ at: r.at, amt: r.total, pay: r.pay, r: r });
        else if (r.status === "delivered") ev.push({ at: RS.stepTime(r, "delivered") || r.at, amt: r.total, pay: "COD", r: r });
      } else if (r.type === "rental") {
        ev.push({ at: r.at, amt: r.adv, pay: r.pay, r: r });
        if (r.status === "picked" || r.status === "returned") ev.push({ at: RS.stepTime(r, "picked") || r.date + "T12:00:00", amt: r.bal, pay: "At pickup", r: r });
      } else if (r.type === "stitch" && r.quote) {
        if (["confirmed", "stitching", "ready"].indexOf(r.status) > -1) ev.push({ at: RS.stepTime(r, "confirmed") || r.at, amt: Math.round(r.quote / 2), pay: "UPI", r: r });
        if (r.status === "ready") ev.push({ at: RS.stepTime(r, "ready") || r.at, amt: r.quote - Math.round(r.quote / 2), pay: "UPI", r: r });
      }
    });
    return ev;
  }

  /* ---------- Today ---------- */
  function today() {
    const t = RS.today(), ti = isoT(), h = new Date().getHours();
    const ev = payments(), wk = RS.addDays(t, -6), m1 = new Date(t.getFullYear(), t.getMonth(), 1);
    const sum = from => ev.filter(e => new Date(e.at) >= from && new Date(e.at) <= new Date()).reduce((a, e) => a + e.amt, 0);
    const cod = ALL.filter(r => r.type === "order" && r.pay === "COD" && r.status !== "delivered").reduce((a, r) => a + r.total, 0);
    const dep = ALL.filter(r => r.type === "rental" && r.status !== "returned").reduce((a, r) => a + r.dep, 0);
    const mine = ALL.filter(r => r.mine).slice(0, 3);
    const acts = ALL.map(r => ({ r: r, a: actionFor(r) })).filter(x => x.a);
    const sched = [];
    ALL.forEach(r => {
      if (r.type !== "rental") return;
      if (r.trial.date === ti && (r.status === "booked" || r.status === "ready")) sched.push({ m: tmin(r.trial.time), time: r.trial.time, r: r, text: "Trial fitting: " + esc(r.cust) + ", " + esc(r.outfitName) + " (" + esc(r.size) + ")" });
      if (r.date === ti && (r.status === "booked" || r.status === "ready")) sched.push({ m: r.pickup === "delivery" ? 600 : 660, time: r.pickup === "delivery" ? "10:00 am" : "From 11 am", r: r, text: (r.pickup === "delivery" ? "Deliver: " : "Pickup: ") + esc(r.cust) + ", " + esc(r.outfitName) });
      if (r.status === "picked" && dueBack(r) <= ti) sched.push({ m: 720, time: "By 12 pm", r: r, text: "Return due: " + esc(r.cust) + ", " + esc(r.outfitName) + " (refund " + inr(r.dep) + " deposit)" });
    });
    ALL.filter(r => r.type === "order" && r.status === "packed").forEach(r => sched.push({ m: 1020, time: "5:00 pm", r: r, text: "Courier pickup: " + r.no + ", " + esc(r.cust) }));
    sched.sort((a, b) => a.m - b.m);
    const week = [];
    for (let i = 1; i <= 7; i++) {
      const d = RS.iso(RS.addDays(t, i)), items = [];
      ALL.forEach(r => {
        if (r.type === "rental" && r.status !== "returned") {
          if (r.trial.date === d) items.push({ r: r, text: "Trial " + r.trial.time + ": " + esc(first(r.cust)) + ", " + esc(r.outfitName) });
          if (r.date === d) items.push({ r: r, text: "Pickup: " + esc(first(r.cust)) + ", " + esc(r.outfitName) });
          if (dueBack(r) === d) items.push({ r: r, text: "Return: " + esc(first(r.cust)) + ", " + esc(r.outfitName) });
        }
        if (r.type === "stitch" && r.by === d && r.status !== "ready") items.push({ r: r, text: "Stitching due: " + esc(first(r.cust)) + ", " + esc(r.kind) });
      });
      if (items.length) week.push({ d: d, items: items });
    }
    const row = (r, main, sub, right, dot) => '<li><a class="row" href="#/o/' + r.no + '">' + (dot ? '<span class="dot ' + dot + '" aria-hidden="true"></span>' : "") + '<span><span class="t">' + main + '</span><span class="s">' + sub + '</span></span><span class="r">' + right + '</span></a></li>';
    return '<div class="hello"><h1 tabindex="-1">' + (h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening") + '</h1><p class="muted">' + fmtD(t, { dow: true, year: true }) + ' &middot; ' + acts.length + ' thing' + (acts.length === 1 ? "" : "s") + ' need you</p></div>' +
      '<div class="tiles"><div class="tile hero"><b>' + inr(sum(wk)) + '</b><span>Received in the last 7 days</span></div><div class="tile"><b>' + inr(sum(m1)) + '</b><span>Received in ' + MONTHS[t.getMonth()] + '</span></div>' +
      '<div class="tile"><b>' + inr(cod) + '</b><span>Cash on delivery to collect</span></div><div class="tile"><b>' + inr(dep) + '</b><span>Rental deposits you hold</span></div></div>' +
      (mine.length ? '<section class="card new-site" aria-labelledby="nsT"><div class="card-head"><h2 id="nsT">New from your site</h2><a href="#/orders">All orders</a></div><ul class="rows">' +
        mine.map(r => row(r, r.no + " &middot; " + esc(r.cust), summary(r), amount(r) + '<small>' + ago(r.at) + '</small>')).join("") + '</ul></section>' : "") +
      '<div class="two-col"><section class="card" aria-labelledby="naT"><div class="card-head"><h2 id="naT">Needs action</h2><a href="#/orders/all/action">See all</a></div>' +
      (acts.length ? '<ul class="rows">' + acts.slice(0, 7).map(x => row(x.r, x.a.text, x.r.no + " &middot; " + esc(x.r.cust) + " &middot; " + summary(x.r), "&rsaquo;", x.a.lvl)).join("") + '</ul>' : '<p class="empty">Nothing waiting. Nice.</p>') + '</section>' +
      '<section class="card" aria-labelledby="tsT"><h2 id="tsT">Today at the shop</h2>' +
      (sched.length ? '<ul class="rows">' + sched.map(s => '<li><a class="row" href="#/o/' + s.r.no + '"><span class="time">' + s.time + '</span><span class="t" style="font-weight:600">' + s.text + '</span><span class="r">&rsaquo;</span></a></li>').join("") + '</ul>' : '<p class="empty">No pickups, trials or returns today.</p>') + '</section></div>' +
      '<section class="card" aria-labelledby="nwT"><div class="card-head"><h2 id="nwT">Next 7 days</h2><a href="#/rentals">Rentals calendar</a></div>' +
      (week.length ? week.map(w => '<p class="group-h">' + fmtD(w.d, { dow: true }) + '</p><ul class="rows">' + w.items.map(x => '<li><a class="row" href="#/o/' + x.r.no + '"><span class="dot" aria-hidden="true"></span><span class="t" style="font-weight:600">' + x.text + '</span><span class="r">&rsaquo;</span></a></li>').join("") + '</ul>').join("") : '<p class="empty">Nothing booked.</p>') + '</section>';
  }

  /* ---------- Orders ---------- */
  const TYPES = [["all", "All"], ["order", "Shop"], ["rental", "Rentals"], ["stitch", "Stitching"], ["return", "Returns"]];
  const of = { q: "" };
  function orders(type, status) {
    type = TYPES.some(x => x[0] === type) ? type : "all";
    status = status || "any";
    const steps = type === "all" ? [] : RS.STEPS[type];
    return '<h1 tabindex="-1">Orders</h1><div class="toolbar"><div class="search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><label class="sr" for="oq">Search orders</label><input id="oq" type="search" placeholder="Name, ID or phone" value="' + esc(of.q) + '" autocomplete="off"></div>' +
      '<div class="chips" role="group" aria-label="Type">' + TYPES.map(x => '<a class="chip" href="#/orders/' + x[0] + '"' + (x[0] === type ? ' aria-current="page"' : "") + '>' + x[1] + ' <i>' + ALL.filter(r => x[0] === "all" || r.type === x[0]).length + '</i></a>').join("") + '</div>' +
      '<div><label for="ost">Status</label><select id="ost" data-type="' + type + '"><option value="any">Any status</option><option value="action"' + (status === "action" ? " selected" : "") + '>Needs action</option>' +
      steps.map(s => '<option value="' + s[0] + '"' + (status === s[0] ? " selected" : "") + '>' + s[1] + '</option>').join("") + '</select></div></div><div id="olist">' + orderList(type, status) + '</div>';
  }
  function orderList(type, status) {
    const q = of.q.trim().toLowerCase(), qd = RS.digits(q);
    const list = ALL.filter(r => (type === "all" || r.type === type) && (status === "any" || (status === "action" ? actionFor(r) : r.status === status)) &&
      (!q || r.cust.toLowerCase().indexOf(q) > -1 || r.no.toLowerCase().indexOf(q) > -1 || (qd.length >= 3 && RS.digits(r.phone).indexOf(qd) > -1)));
    return '<p class="count-line" aria-live="polite">' + list.length + ' shown</p>' + (list.length ? list.map(r => {
      const a = actionFor(r);
      return '<a class="ocard' + (r.mine ? " mine" : "") + '" href="#/o/' + r.no + '"><div class="top"><span class="id">' + r.no + ' ' + siteBadge(r) + '</span>' + pill(r) + '</div>' +
        '<div class="who">' + RS.TYPE_LABEL[r.type] + ' &middot; ' + esc(r.cust) + ', ' + esc(r.city) + ' &middot; ' + ago(r.at) + '</div><div class="what">' + summary(r) + '</div>' +
        '<div class="bot"><span class="pay">' + payText(r) + (a ? ' &middot; <span style="color:var(--maroon)">' + a.text + '</span>' : "") + '</span><span class="amt">' + amount(r) + '</span></div></a>';
    }).join("") : '<p class="empty">Nothing matches. Try another filter.</p>');
  }

  /* ---------- Record sheet ---------- */
  const kv = (k, v, cls) => '<div class="kv' + (cls ? " " + cls : "") + '"><span>' + k + '</span><span>' + v + '</span></div>';
  function sheetHead(title) { return '<div class="sheet-head"><h2 id="sheetTitle" tabindex="-1">' + title + '</h2><button type="button" class="x" data-close aria-label="Close">&times;</button></div>'; }
  function recordSheet(no) {
    const r = find(no);
    if (!r) return sheetHead("Not found") + '<div class="sheet-body"><p>This record is not in this browser any more.</p></div>';
    const steps = RS.STEPS[r.type], cur = steps.findIndex(s => s[0] === r.status), next = steps[cur + 1];
    const custBtns = '<div class="btn-row"><button type="button" class="btn ghost sm" data-act="call" data-no="' + r.no + '">Call</button><button type="button" class="btn ghost sm" data-act="wa" data-no="' + r.no + '">WhatsApp</button><a class="btn quiet sm" href="#/cust/' + custKey(r.phone) + '">Customer history</a></div>';
    let body = "";
    if (r.type === "order") {
      body = '<section class="card"><h3>Items</h3><ul class="items">' + r.items.map(l => { const p = RS.product(l.id); return '<li>' + (p ? '<img src="' + RS.img(p.img, 120) + '" alt="" width="48" height="60" loading="lazy" style="object-position:' + p.focus + '">' : "<span></span>") + '<span><b>' + esc(l.name) + '</b><br><span class="small muted">Size ' + esc(l.size) + ' &times; ' + l.qty + '</span></span><b class="num">' + inr(l.price * l.qty) + '</b></li>'; }).join("") + '</ul></section>' +
        '<section class="card"><h3>Money</h3>' + kv("Subtotal", inr(r.sub)) + kv("Shipping", r.ship ? inr(r.ship) : "Free") + (r.codFee ? kv("COD fee", inr(r.codFee)) : "") + (r.disc ? kv("Offer code " + esc(r.code || ""), "&minus;" + inr(r.disc)) : "") + kv("Total", inr(r.total), "total") +
        kv(r.pay === "COD" ? "Cash on delivery" : "Paid by " + r.pay, r.pay === "COD" ? (r.status === "delivered" ? "Collected" : "To collect") : "Received", r.pay === "COD" && r.status !== "delivered" ? "due" : "good") + '</section>' +
        '<section class="card"><h3>Ship to</h3><p class="m0">' + esc(r.cust) + ', ' + RS.fmtPhone(r.phone) + '<br>' + esc(r.addr) + '<br>' + esc(r.city) + ' ' + esc(r.pin) + ', ' + esc(r.state) + '</p>' +
        (cur >= 3 ? '<p class="small" style="margin:8px 0 0"><b>Courier (sample):</b> AWB ' + RS.awb(r.no) + '</p>' : "") +
        '<div class="btn-row"><a class="btn quiet sm" href="#/slip/' + r.no + '">Print packing slip</a></div></section>';
      const rets = ALL.filter(x => x.type === "return" && x.order === r.no);
      if (rets.length) body += '<section class="card"><h3>Return requests</h3><ul class="rows">' + rets.map(x => '<li><a class="row" href="#/o/' + x.no + '"><span class="dot act"></span><span><span class="t">' + x.no + '</span><span class="s">' + summary(x) + '</span></span>' + pill(x) + '</a></li>').join("") + '</ul></section>';
    } else if (r.type === "rental") {
      const o = RS.rental(r.outfit);
      body = '<section class="card"><ul class="items"><li><img src="' + RS.img(o.img, 120) + '" alt="" width="48" height="60" loading="lazy"><span><b>' + esc(r.outfitName) + '</b><br><span class="small muted">Size ' + esc(r.size) + ' &middot; ' + esc(r.occasion) + '</span></span><span></span></li></ul>' +
        kv("Trial fitting", fmtD(r.trial.date, { dow: true }) + ", " + r.trial.time) + kv(r.pickup === "delivery" ? "Delivery" : "Store pickup", fmtD(r.date, { dow: true })) + kv("Return by noon", fmtD(dueBack(r), { dow: true })) +
        (r.pickup === "delivery" && r.area ? kv("Deliver to", esc(r.area) + ", Jaipur") : "") + '</section>' +
        '<section class="card"><h3>Money</h3>' + kv("Rent, " + r.days + " day" + (r.days > 1 ? "s" : ""), inr(r.rent)) + kv("Advance paid (" + r.pay + ")", inr(r.adv), "good") +
        kv("Balance" + (r.delFee ? " incl. delivery" : ""), r.status === "picked" || r.status === "returned" ? "Collected " + inr(r.bal) : "Due at pickup " + inr(r.bal), r.status === "picked" || r.status === "returned" ? "good" : "due") +
        kv("Deposit", r.status === "returned" ? "Refunded " + inr(r.dep) : "Holding " + inr(r.dep), r.status === "returned" ? "good" : "") + '</section>';
    } else if (r.type === "stitch") {
      const ms = Object.keys(r.m || {}).filter(k => r.m[k]);
      body = '<section class="card">' + kv("Outfit", esc(r.kind)) + kv("Occasion", esc(r.occasion)) + kv("Needed by", fmtD(r.by, { dow: true })) + kv("Fabric", esc(r.fabric)) + kv("Budget", esc(r.budget)) +
        (r.notes ? '<p style="margin:10px 0 0">&ldquo;' + esc(r.notes) + '&rdquo;</p>' : "") + '</section>' +
        '<section class="card"><h3>Measurements (inches)</h3>' + (r.measure === "store" ? '<p class="m0">Wants to be measured at the store. Fix a time on the call.</p>' : ms.length ? '<div class="meas">' + ms.map(k => '<div>' + k + '<b>' + esc(r.m[k]) + '</b></div>').join("") + '</div>' : '<p class="m0">None given. Take them on the call.</p>') + '</section>' +
        '<section class="card"><h3>Price</h3><form id="quoteForm" data-no="' + r.no + '" novalidate><div class="field"><label for="quoteIn">Your price for this piece</label><div class="prefix"><span>₹</span><input id="quoteIn" inputmode="numeric" value="' + (r.quote || "") + '"></div><p class="hint">The customer gets it on WhatsApp with a link to pay the 50% advance.</p></div>' +
        '<button class="btn block">' + (r.quote ? "Update price" : "Send price") + '</button></form></section>';
    } else {
      const o = find(r.order);
      body = '<section class="card">' + kv("Order", o ? '<a href="#/o/' + o.no + '">' + o.no + '</a>' : esc(r.order)) + kv("Item", esc(r.item.name) + ", " + esc(r.item.size)) + kv("Reason", esc(r.reason)) +
        kv("Wants", r.want === "exchange" ? "Exchange for size " + esc(r.size) : "Refund of " + inr(r.item.price)) + (r.notes ? '<p style="margin:10px 0 0">&ldquo;' + esc(r.notes) + '&rdquo;</p>' : "") + '</section>';
    }
    return sheetHead(RS.TYPE_LABEL[r.type] + " " + r.no) + '<div class="sheet-body">' +
      '<section class="card"><div class="card-head"><h3 class="m0">' + esc(r.cust) + '</h3>' + pill(r) + '</div><p class="small muted m0">' + RS.fmtPhone(r.phone) + ' &middot; ' + esc(r.city) + ' &middot; placed ' + fmtD(r.at, { dow: true }) + ', ' + fmtT(r.at) + (r.mine ? ' &middot; <b style="color:var(--maroon)">New from your site</b>' : "") + '</p>' + custBtns + '</section>' +
      '<section class="card"><h3>Status</h3><p class="small muted">Tap a step to update it. The customer sees it on the tracking page and gets a WhatsApp message.</p><ol class="steps">' + steps.map((s, i) => {
        const when = RS.stepTime(r, s[0]);
        return '<li><button type="button" class="' + (i < cur ? "done" : "") + '" data-st="' + s[0] + '" data-no="' + r.no + '" aria-pressed="' + (i === cur) + '"><span class="n">' + (i + 1) + '</span><span>' + s[1] + '</span><span class="when">' + (i <= cur && when ? fmtD(when) + ", " + fmtT(when) : "") + '</span></button></li>';
      }).join("") + '</ol>' + (next ? '<button type="button" class="btn block" style="margin-top:10px" data-st="' + next[0] + '" data-no="' + r.no + '">Mark as ' + next[1].toLowerCase() + '</button>' : "") +
      '<p class="small" style="margin:10px 0 0"><a href="index.html#/track/' + r.no + '" data-peek="' + r.no + '">See what the customer sees</a></p></section>' + body +
      '<section class="card"><h3>History</h3><ol class="timeline">' + r.hist.slice().reverse().map(x => '<li><span>' + label(r.type, x[0]) + '</span><span class="muted">' + fmtD(x[1]) + ', ' + fmtT(x[1]) + '</span></li>').join("") + '</ol></section></div>';
  }

  /* ---------- Packing slip ---------- */
  function slip(no) {
    const r = find(no); if (!r || r.type !== "order") return '<h1 tabindex="-1">Not found</h1><p><a href="#/orders">Back to orders</a></p>';
    const shipped = ["shipped", "delivered"].indexOf(r.status) > -1;
    return '<h1 class="sr" tabindex="-1">Packing slip ' + r.no + '</h1><div class="slip-tools"><a class="btn quiet" href="#/o/' + r.no + '" data-back="1">Back</a><button type="button" class="btn" data-act="print">Print</button></div>' +
      '<article class="slip"><div class="slip-head"><div><b>Rangsaaz Atelier</b>Sample address: C-Scheme, Jaipur, Rajasthan 302001</div><div style="text-align:right"><b style="font-family:var(--sans);font-size:1.1rem">' + r.no + '</b>' + fmtD(r.at, { year: true }) + '</div></div>' +
      '<h3>Ship to</h3><p class="m0"><b>' + esc(r.cust) + '</b><br>' + esc(r.addr) + '<br>' + esc(r.city) + ' ' + esc(r.pin) + ', ' + esc(r.state) + '<br>Phone ' + RS.fmtPhone(r.phone) + '</p>' +
      '<h3>Items</h3><table><thead><tr><th scope="col">Item</th><th scope="col">Size</th><th scope="col">Qty</th></tr></thead><tbody>' + r.items.map(l => '<tr><td>' + esc(l.name) + '</td><td>' + esc(l.size) + '</td><td>' + l.qty + '</td></tr>').join("") + '</tbody></table>' +
      (r.pay === "COD" ? '<p class="cod">Cash on delivery: collect ' + inr(r.total) + '</p>' : '<p class="cod">Prepaid (' + r.pay + '). Do not collect cash.</p>') +
      '<h3>Courier (sample)</h3>' + (shipped ? '<div class="bars" aria-hidden="true"></div><p class="awb m0">AWB ' + RS.awb(r.no) + '</p>' : '<p class="m0">AWB is added when you mark it shipped.</p>') +
      '<p class="small" style="margin-top:14px">Thank you for shopping with us. Wrong size? Ask for an exchange within 7 days on our website, under Returns.</p></article>';
  }

  /* ---------- Rentals ---------- */
  let rsel = RS.RENTALS[0].id;
  const cm = { y: RS.today().getFullYear(), m: RS.today().getMonth() };
  const initials = n => String(n).split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
  function rentalsView() {
    const t = RS.today(), ti = isoT(), outfits = RS.rentals(true);
    const days = []; for (let i = 0; i < 14; i++) days.push(RS.addDays(t, i));
    let board = '<div class="board-wrap" tabindex="0" role="region" aria-label="Next 14 days, all outfits"><table class="board"><thead><tr><th scope="col"><span class="sr">Outfit</span></th>' +
      days.map(d => '<th scope="col"' + (RS.iso(d) === ti ? ' class="today"' : "") + '>' + DOW[d.getDay()].slice(0, 2) + '<br>' + d.getDate() + '</th>').join("") + '</tr></thead><tbody>';
    outfits.forEach(o => {
      const map = RS.dayMap(o.id);
      board += '<tr><th scope="row">' + esc(o.name.replace(/ Lehenga$/, "")) + '</th>' + days.map(d => {
        const k = RS.iso(d), e = map[k], lab = fmtD(d) + ", " + o.name;
        if (e && e.kind === "booking") return '<td><button type="button" class="b-book' + (e.rec.date === k ? " start" : "") + '" data-open="' + e.rec.no + '" aria-label="' + lab + ': ' + esc(e.rec.cust) + ', ' + e.rec.no + '">' + (e.rec.date === k ? initials(e.rec.cust) : "") + '</button></td>';
        if (e) return '<td><button type="button" class="b-block" data-block="' + o.id + '|' + k + '" aria-label="' + lab + ': blocked by you. Tap to free it.">&times;</button></td>';
        return '<td><span aria-label="' + lab + ': free" role="img"></span></td>';
      }).join("") + '</tr>';
    });
    board += '</tbody></table></div>';
    const o = RS.rental(rsel), map = RS.dayMap(o.id), firstD = new Date(cm.y, cm.m, 1), n = new Date(cm.y, cm.m + 1, 0).getDate(), lead = (firstD.getDay() + 6) % 7;
    let cells = ["M", "T", "W", "T", "F", "S", "S"].map(d => '<span class="dw" aria-hidden="true">' + d + '</span>').join("");
    for (let i = 0; i < lead; i++) cells += '<span class="blank"></span>';
    for (let d = 1; d <= n; d++) {
      const dt = new Date(cm.y, cm.m, d), k = RS.iso(dt), e = map[k], past = k < ti, base = d + " " + MONTHS[cm.m];
      if (e && e.kind === "booking") cells += '<button type="button" class="b-book' + (e.rec.date === k ? " start" : "") + (k === ti ? " today" : "") + '" data-open="' + e.rec.no + '" aria-label="' + base + ': booked by ' + esc(e.rec.cust) + '">' + d + '<small>' + esc(first(e.rec.cust)) + '</small></button>';
      else if (e) cells += '<button type="button" class="b-block' + (k === ti ? " today" : "") + '" data-block="' + o.id + '|' + k + '" aria-label="' + base + ': blocked. Tap to free it."' + (past ? " disabled" : "") + '>' + d + '<small>Blocked</small></button>';
      else cells += '<button type="button" class="' + (past ? "past" : "") + (k === ti ? " today" : "") + '" data-block="' + o.id + '|' + k + '" aria-label="' + base + ': free. Tap to block."' + (past ? " disabled" : "") + '>' + d + '</button>';
    }
    const upcoming = ALL.filter(r => r.type === "rental" && r.outfit === o.id && dueBack(r) >= ti).sort((a, b) => (a.date < b.date ? -1 : 1));
    return '<h1 tabindex="-1">Rentals</h1><section class="card"><div class="card-head"><h2>Next 14 days</h2><span class="small muted">Initials mark the pickup day</span></div>' + board +
      '<div class="legend"><span><i style="background:var(--maroon)"></i>Pickup</span><span><i style="background:#ead0d5"></i>With the customer</span><span><i class="b-block"></i>Blocked by you</span></div></section>' +
      '<section class="card"><h2>Calendar per outfit</h2><div class="chips" role="group" aria-label="Outfit">' + outfits.map(x => '<button type="button" class="chip" data-outfit="' + x.id + '" aria-pressed="' + (x.id === rsel) + '">' + esc(x.name.replace(/ Lehenga$/, "")) + '</button>').join("") + '</div>' +
      '<p class="small muted" style="margin:8px 0">Tap a free day to block it (dry cleaning, alterations, a trunk show). Customers cannot pick blocked days. Tap a booking to open it.</p>' +
      '<div class="cal-nav"><button type="button" id="mPrev" aria-label="Previous month">&lsaquo;</button><b aria-live="polite">' + MONTHS[cm.m] + ' ' + cm.y + '</b><button type="button" id="mNext" aria-label="Next month">&rsaquo;</button></div>' +
      '<div class="month">' + cells + '</div><div class="legend"><span><i style="background:var(--maroon)"></i>Pickup day</span><span><i style="background:#ead0d5"></i>Booked</span><span><i class="b-block"></i>Blocked</span><span><i style="outline:2px solid var(--gold);background:#fff"></i>Today</span></div></section>' +
      '<section class="card"><div class="card-head"><h2>Coming up: ' + esc(o.name) + '</h2><a href="#/edit/' + o.id + '">Edit outfit</a></div>' + (upcoming.length ? '<ul class="rows">' + upcoming.map(r => '<li><a class="row" href="#/o/' + r.no + '"><span class="dot ' + (actionFor(r) ? "act" : "") + '"></span><span><span class="t">' + fmtD(r.date, { dow: true }) + (r.days > 1 ? ", " + r.days + " days" : "") + ' &middot; ' + esc(r.cust) + ' ' + siteBadge(r) + '</span><span class="s">' + r.no + ', size ' + esc(r.size) + ', trial ' + fmtD(r.trial.date) + ' ' + r.trial.time + '</span></span>' + pill(r) + '</a></li>').join("") + '</ul>' : '<p class="empty">No bookings ahead.</p>') + '</section>';
  }

  /* ---------- Catalogue ---------- */
  const cat = { seg: "shop", f: "all" };
  function catalogue() {
    const ps = RS.products(true), rs = RS.rentals(true);
    const list = cat.seg === "shop" ? ps.filter(p => cat.f === "all" || (cat.f === "live" && !p.hidden && !p.soldOut) || (cat.f === "sold" && p.soldOut) || (cat.f === "hidden" && p.hidden)) : rs.filter(r => cat.f === "all" || (cat.f === "live" && !r.hidden) || (cat.f === "hidden" && r.hidden));
    const fs = cat.seg === "shop" ? [["all", "All"], ["live", "On the site"], ["sold", "Sold out"], ["hidden", "Hidden"]] : [["all", "All"], ["live", "On the site"], ["hidden", "Hidden"]];
    return '<h1 tabindex="-1">Catalogue</h1><div class="chips" role="group" aria-label="What to show"><button type="button" class="chip" data-seg="shop" aria-pressed="' + (cat.seg === "shop") + '">Shop pieces <i>' + ps.length + '</i></button><button type="button" class="chip" data-seg="rent" aria-pressed="' + (cat.seg === "rent") + '">Rental outfits <i>' + rs.length + '</i></button></div>' +
      '<div class="chips" role="group" aria-label="Filter" style="margin:6px 0 10px">' + fs.map(f => '<button type="button" class="chip" data-catf="' + f[0] + '" aria-pressed="' + (cat.f === f[0]) + '">' + f[1] + '</button>').join("") + '</div>' +
      '<p class="count-line">Changes here show on your site at once. Tap a piece to edit.</p>' +
      (list.length ? list.map(x => {
        const isP = x.kind === "product";
        const sub = isP ? (x.sizes.length > 1 ? x.inStock.length + " of " + x.sizes.length + " sizes in stock" + (x.inStock.length && x.inStock.length < x.sizes.length ? " (out: " + x.sizes.filter(s => x.inStock.indexOf(s) === -1).join(", ") + ")" : "") : (x.soldOut ? "Out of stock" : "In stock")) : "Deposit " + inr(x.dep) + " &middot; sizes " + x.sizes.join(", ");
        return '<button type="button" class="prow' + (x.hidden ? " off" : "") + '" data-edit="' + x.id + '"><img src="' + RS.img(x.img, 120) + '" alt="" width="52" height="66" loading="lazy" style="object-position:' + x.focus + '"><span><span class="t">' + esc(x.name) + '</span><span class="s">' + sub + '</span></span>' +
          '<span class="p">' + (isP ? inr(x.price) : inr(x.perDay) + '<small class="muted"> /day</small>') + '<br>' + (x.hidden ? '<span class="pill hid">Hidden</span>' : isP && x.soldOut ? '<span class="pill sold">Sold out</span>' : '<span class="pill s-delivered">On site</span>') + '</span></button>';
      }).join("") : '<p class="empty">Nothing here.</p>') +
      '<button type="button" class="btn ghost block" data-act="addnew" style="margin-top:6px">Add a new piece</button>';
  }
  function editSheet(id) {
    const p = RS.product(id), r = p ? null : RS.rental(id);
    if (!p && !r) return sheetHead("Not found") + '<div class="sheet-body"></div>';
    const x = p || r;
    let form;
    if (p) {
      form = '<div class="grid2"><div class="field"><label for="ePrice">Price</label><div class="prefix"><span>₹</span><input id="ePrice" inputmode="numeric" value="' + p.price + '"></div></div>' +
        '<div class="field"><label for="eMrp">Old price (optional)</label><div class="prefix"><span>₹</span><input id="eMrp" inputmode="numeric" value="' + (p.mrp || "") + '"></div><p class="hint">Shown crossed out.</p></div></div>' +
        '<div class="field"><span class="sec-h" id="szL">Sizes in stock</span><div class="size-toggles" role="group" aria-labelledby="szL">' + p.sizes.map(s => '<button type="button" data-sz="' + s + '" aria-pressed="' + (p.out.indexOf(s) === -1) + '">' + s + '</button>').join("") + '</div><p class="hint">Green is in stock. Tap to mark a size sold out.</p></div>' +
        '<label class="switch"><span class="lb">Sold out<small>Keeps it on the site with a "Sold out" label</small></span><input type="checkbox" id="eSold"' + (p.sold ? " checked" : "") + '></label>' +
        '<label class="switch"><span class="lb">Hide from site<small>For pieces you are restocking or not selling now</small></span><input type="checkbox" id="eHide"' + (p.hidden ? " checked" : "") + '></label>';
    } else {
      form = '<div class="grid2"><div class="field"><label for="eDay">Rent per day</label><div class="prefix"><span>₹</span><input id="eDay" inputmode="numeric" value="' + r.perDay + '"></div></div>' +
        '<div class="field"><label for="eVal">Outfit value</label><div class="prefix"><span>₹</span><input id="eVal" inputmode="numeric" value="' + r.value + '"></div><p class="hint" id="depHint">Deposit ' + inr(r.dep) + ' (' + RS.settings().depPct + '%)</p></div></div>' +
        '<label class="switch"><span class="lb">Hide from site<small>Customers cannot see or book it</small></span><input type="checkbox" id="eHide"' + (r.hidden ? " checked" : "") + '></label>' +
        '<p class="small" style="margin:10px 0 0">To block dates, use the <a href="#/rentals" data-outfitlink="' + r.id + '">rentals calendar</a>.</p>';
    }
    return sheetHead("Edit " + esc(x.name)) + '<div class="sheet-body"><section class="card"><ul class="items"><li><img src="' + RS.img(x.img, 120) + '" alt="" width="48" height="60" style="object-position:' + x.focus + '"><span><b>' + esc(x.name) + '</b><br><span class="small muted">' + (p ? esc(p.cat) + ' &middot; ' + esc(p.colour) : 'Rental &middot; ' + esc(r.colour)) + '</span></span><span></span></li></ul></section>' +
      '<form id="editForm" class="card" data-id="' + x.id + '" data-kind="' + (p ? "p" : "r") + '" novalidate>' + form + '<p class="err" id="eErr" role="alert" hidden style="color:#a1121f;font-weight:700"></p>' +
      '<div class="btn-row"><button class="btn">Save</button><a class="btn quiet" href="index.html#/' + (p ? "p" : "r") + '/' + x.id + '">View on site</a></div>' +
      '<button type="button" class="btn quiet block" data-act="resetitem" data-id="' + x.id + '" style="margin-top:8px">Undo my changes to this piece</button></form></div>';
  }

  /* ---------- Customers ---------- */
  const cf = { q: "", f: "all" };
  function custs() {
    const map = {};
    ALL.forEach(r => {
      const k = custKey(r.phone), c = map[k] = map[k] || { k: k, name: r.cust, phone: r.phone, city: r.city, recs: [], spent: 0, last: r.at, mine: false };
      c.recs.push(r); c.spent += value(r); if (r.at > c.last) c.last = r.at; if (r.mine) c.mine = true;
    });
    return Object.keys(map).map(k => map[k]).map(c => { c.buys = c.recs.filter(r => r.type !== "return").length; return c; });
  }
  function customers() {
    return '<h1 tabindex="-1">Customers</h1><div class="toolbar"><div class="search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><label class="sr" for="cq">Search customers</label><input id="cq" type="search" placeholder="Name, city or phone" value="' + esc(cf.q) + '" autocomplete="off"></div>' +
      '<div class="chips" role="group" aria-label="Filter">' + [["all", "All"], ["repeat", "Repeat"], ["site", "New from your site"]].map(f => '<button type="button" class="chip" data-cf="' + f[0] + '" aria-pressed="' + (cf.f === f[0]) + '">' + f[1] + '</button>').join("") + '</div></div><div id="clist">' + custList() + '</div>';
  }
  function custList() {
    const q = cf.q.trim().toLowerCase(), qd = RS.digits(q);
    const list = custs().filter(c => (cf.f === "all" || (cf.f === "repeat" && c.buys > 1) || (cf.f === "site" && c.mine)) &&
      (!q || c.name.toLowerCase().indexOf(q) > -1 || String(c.city).toLowerCase().indexOf(q) > -1 || (qd.length >= 3 && RS.digits(c.phone).indexOf(qd) > -1))).sort((a, b) => b.spent - a.spent);
    const repeat = custs().filter(c => c.buys > 1).length;
    return '<p class="count-line" aria-live="polite">' + list.length + ' customers &middot; ' + repeat + ' came back more than once</p><section class="card"><ul class="rows">' + list.map(c => {
      const kinds = { order: 0, rental: 0, stitch: 0 }; c.recs.forEach(r => { if (kinds[r.type] != null) kinds[r.type]++; });
      const parts = []; if (kinds.order) parts.push(kinds.order + " order" + (kinds.order > 1 ? "s" : "")); if (kinds.rental) parts.push(kinds.rental + " rental" + (kinds.rental > 1 ? "s" : "")); if (kinds.stitch) parts.push(kinds.stitch + " stitching");
      return '<li><a class="row" href="#/cust/' + c.k + '"><span class="pill" aria-hidden="true" style="width:40px;height:40px;justify-content:center;font-size:.8rem">' + initials(c.name) + '</span><span><span class="t">' + esc(c.name) + (c.buys > 1 ? ' <span class="pill s-delivered">Repeat</span>' : "") + (c.mine ? ' <span class="pill site">Site</span>' : "") + '</span><span class="s">' + parts.join(", ") + ' &middot; ' + esc(c.city) + '</span></span><span class="r">' + inr(c.spent) + '<small>' + fmtD(c.last) + '</small></span></a></li>';
    }).join("") + '</ul></section>';
  }
  function custSheet(k) {
    const c = custs().find(x => x.k === k);
    if (!c) return sheetHead("Not found") + '<div class="sheet-body"></div>';
    return sheetHead(esc(c.name)) + '<div class="sheet-body"><section class="card"><p class="m0">' + RS.fmtPhone(c.phone) + ' &middot; ' + esc(c.city) + (c.buys > 1 ? ' &middot; <span class="pill s-delivered">Repeat customer</span>' : "") + '</p>' +
      '<div class="btn-row"><button type="button" class="btn ghost sm" data-act="call" data-no="' + c.recs[0].no + '">Call</button><button type="button" class="btn ghost sm" data-act="wa" data-no="' + c.recs[0].no + '">WhatsApp</button></div></section>' +
      '<div class="tiles"><div class="tile"><b>' + inr(c.spent) + '</b><span>Spent with you</span></div><div class="tile"><b>' + c.buys + '</b><span>Orders, rentals, stitching</span></div></div>' +
      '<section class="card"><h3>History</h3><ul class="rows">' + c.recs.map(r => '<li><a class="row" href="#/o/' + r.no + '"><span class="dot ' + (actionFor(r) ? "act" : "ok") + '"></span><span><span class="t">' + r.no + ' &middot; ' + RS.TYPE_LABEL[r.type] + '</span><span class="s">' + fmtD(r.at) + ' &middot; ' + summary(r) + '</span></span><span class="r">' + amount(r) + '<small>' + label(r.type, r.status) + '</small></span></a></li>').join("") + '</ul></section></div>';
  }

  /* ---------- Reports ---------- */
  function reports() {
    const t = RS.today(), weeks = [];
    for (let i = 7; i >= 0; i--) { const end = RS.addDays(t, -7 * i), start = RS.addDays(end, -6); weeks.push({ start: start, end: RS.addDays(end, 1), sales: 0, n: 0 }); }
    const from = weeks[0].start;
    const recs = ALL.filter(r => r.type !== "return" && new Date(r.at) >= from);
    recs.forEach(r => { const w = weeks.find(x => new Date(r.at) >= x.start && new Date(r.at) < x.end); if (w) { w.sales += value(r); w.n++; } });
    const total = weeks.reduce((a, w) => a + w.sales, 0), count = weeks.reduce((a, w) => a + w.n, 0);
    const shopOrders = recs.filter(r => r.type === "order"), aov = shopOrders.length ? shopOrders.reduce((a, r) => a + r.total, 0) / shopOrders.length : 0;
    const split = [["Shop orders", recs.filter(r => r.type === "order").reduce((a, r) => a + value(r), 0)], ["Rentals", recs.filter(r => r.type === "rental").reduce((a, r) => a + value(r), 0)], ["Stitching", recs.filter(r => r.type === "stitch").reduce((a, r) => a + value(r), 0)]];
    const items = {}; shopOrders.forEach(r => r.items.forEach(l => { const x = items[l.name] = items[l.name] || { n: 0, amt: 0 }; x.n += l.qty; x.amt += l.price * l.qty; }));
    const top = Object.keys(items).map(k => [k, items[k].amt, items[k].n]).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const payBy = {}; recs.forEach(r => { if (r.type === "order" || r.type === "rental") { const k = r.pay === "COD" ? "Cash on delivery" : r.pay; payBy[k] = (payBy[k] || 0) + value(r); } });
    const cities = {}; recs.forEach(r => { if (r.type === "order") cities[r.city] = (cities[r.city] || 0) + r.total; });
    const ti = isoT(), in30 = RS.iso(RS.addDays(t, 30));
    const util = RS.rentals(true).map(o => { const m = RS.dayMap(o.id); let n = 0; for (let i = 0; i < 30; i++) { const e = m[RS.iso(RS.addDays(t, i))]; if (e && e.kind === "booking") n++; } return [o.name, n]; });
    const lbl = w => w.start.getDate() + " " + MON[w.start.getMonth()];
    return '<h1 tabindex="-1">Reports</h1><p class="muted small">Last 8 weeks, up to today. Sales count shop orders, rental rent and confirmed stitching.</p>' +
      '<div class="tiles"><div class="tile hero"><b>' + inr(total) + '</b><span>Sales, 8 weeks</span></div><div class="tile"><b>' + count + '</b><span>Orders and bookings</span></div>' +
      '<div class="tile"><b>' + inr(aov) + '</b><span>Average shop order</span></div><div class="tile"><b>' + util.reduce((a, u) => a + u[1], 0) + ' days</b><span>Rentals booked, next 30 days</span></div></div>' +
      '<section class="card"><h2>Sales by week</h2>' + chart(weeks.map(w => w.sales), weeks.map(lbl), inr, "Sales") + '</section>' +
      '<section class="card"><h2>Orders and bookings by week</h2>' + chart(weeks.map(w => w.n), weeks.map(lbl), n => String(n), "Orders") + '</section>' +
      '<div class="two-col"><section class="card"><h2>Where sales came from</h2>' + hbars(split, inr) + '</section>' +
      '<section class="card"><h2>Top pieces</h2>' + hbars(top, inr, x => x[2] + " sold") + '</section>' +
      '<section class="card"><h2>How customers paid</h2>' + hbars(Object.keys(payBy).map(k => [k, payBy[k]]).sort((a, b) => b[1] - a[1]), inr) + '</section>' +
      '<section class="card"><h2>Top cities (shop orders)</h2>' + hbars(Object.keys(cities).map(k => [k, cities[k]]).sort((a, b) => b[1] - a[1]).slice(0, 5), inr) + '</section></div>' +
      '<section class="card"><h2>Rental outfits: days booked in the next 30</h2>' + hbars(util.sort((a, b) => b[1] - a[1]), n => n + " of 30", null, 30) + '<p class="small muted" style="margin:10px 0 0">Until ' + fmtD(in30) + '.</p></section>';
  }
  function chart(vals, labels, fmt, name) {
    const max = Math.max.apply(null, vals.concat([1])), step = Math.pow(10, Math.floor(Math.log10(max))), top = Math.ceil(max / step) * step;
    const iMax = vals.indexOf(Math.max.apply(null, vals)), last = vals.length - 1;
    return '<div class="chart" aria-hidden="false">' + vals.map((v, i) => {
      const h = Math.round(v / top * 100);
      return '<div class="bar' + (i === last ? " cur" : "") + '" tabindex="0" role="img" aria-label="Week of ' + labels[i] + ': ' + fmt(v) + '" style="--h:' + h + '%"><span class="tip" aria-hidden="true">' + labels[i] + ': ' + fmt(v) + '</span>' +
        ((i === iMax || i === last) && v ? '<em aria-hidden="true">' + fmt(v) + '</em>' : "") + '<i style="height:' + h + '%"></i></div>';
    }).join("") + '</div><div class="axis" aria-hidden="true">' + labels.map((l, i) => '<span>' + (i % 2 === 1 || i === last ? l : "") + '</span>').join("") + '</div>' +
      '<details class="table-view"><summary>Show as a table</summary><table><thead><tr><th scope="col">Week of</th><th scope="col">' + name + '</th></tr></thead><tbody>' + vals.map((v, i) => '<tr><td>' + labels[i] + '</td><td>' + fmt(v) + '</td></tr>').join("") + '</tbody></table></details>';
  }
  function hbars(rows, fmt, extra, cap) {
    if (!rows.length) return '<p class="empty">No data yet.</p>';
    const max = cap || Math.max.apply(null, rows.map(r => r[1]).concat([1]));
    return '<ul class="hbars">' + rows.map(r => '<li><span class="lab"><span>' + esc(r[0]) + (extra ? ' <span class="muted small">' + extra(r) + '</span>' : "") + '</span><b>' + fmt(r[1]) + '</b></span><span class="track" aria-hidden="true"><span class="fill" style="display:block;width:' + Math.max(1, Math.round(r[1] / max * 100)) + '%"></span></span></li>').join("") + '</ul>';
  }

  /* ---------- Settings ---------- */
  function settingsView() {
    const s = RS.settings(), rani = RS.rental("rani-bridal");
    const num = (id, lab, v, pre, suf, hint) => '<div class="field"><label for="' + id + '">' + lab + '</label><div class="' + (pre ? "prefix" : "suffix") + '">' + (pre ? '<span>' + pre + '</span>' : "") + '<input id="' + id + '" inputmode="numeric" value="' + v + '">' + (suf ? '<span>' + suf + '</span>' : "") + '</div>' + (hint ? '<p class="hint"' + (id === "sDep" ? ' id="depPrev"' : "") + '>' + hint + '</p>' : "") + '</div>';
    return '<h1 tabindex="-1">Settings</h1><p class="muted small">Your site uses these at once: shipping, cash on delivery, rental advance and deposit, hours and the offer code.</p><form id="setForm" novalidate>' +
      '<section class="card"><h2 class="sec-h">Shop hours</h2><div class="grid2"><div class="field"><label for="sOpen">Opens</label><input id="sOpen" type="time" value="' + s.open + '"></div><div class="field"><label for="sClose">Closes</label><input id="sClose" type="time" value="' + s.close + '"></div></div>' +
      '<div class="field"><label for="sOff">Weekly off</label><select id="sOff">' + DAYS.map(d => '<option' + (s.off === d ? " selected" : "") + '>' + d + '</option>').join("") + '</select></div></section>' +
      '<section class="card"><h2 class="sec-h">Shipping</h2><div class="grid2">' + num("sShip", "Shipping charge", s.shipFlat, "₹") + num("sFree", "Free shipping above", s.freeAbove, "₹") + '</div>' +
      '<label class="switch"><span class="lb">Cash on delivery<small>Show COD at checkout</small></span><input type="checkbox" id="sCod"' + (s.cod ? " checked" : "") + '></label>' + num("sCodFee", "COD fee", s.codFee, "₹") + '</section>' +
      '<section class="card"><h2 class="sec-h">Rentals</h2><div class="grid2">' + num("sAdv", "Advance to book", s.advPct, "", "% of rent") + num("sDep", "Refundable deposit", s.depPct, "", "% of value", "Rani Bridal: " + inr(rani.dep)) + '</div>' +
      num("sDel", "Delivery in Jaipur", s.cityDel, "₹") + '</section>' +
      '<section class="card"><h2 class="sec-h">Offer code</h2><label class="switch"><span class="lb">Offer is on<small>Customers can use it at checkout</small></span><input type="checkbox" id="sCpOn"' + (s.couponOn ? " checked" : "") + '></label>' +
      '<div class="field"><label for="sCp">Code</label><input id="sCp" value="' + esc(s.couponCode) + '" autocapitalize="characters" maxlength="16"></div><div class="grid2">' + num("sCpOff", "Amount off", s.couponOff, "₹") + num("sCpMin", "Minimum order", s.couponMin, "₹") + '</div>' +
      '<p class="hint">Run one for Teej, Diwali or a first order. This demo only has one code.</p></section>' +
      '<p class="err" id="sErr" role="alert" hidden style="color:#a1121f;font-weight:700"></p><button class="btn block">Save settings</button></form>' +
      '<section class="card" style="margin-top:16px"><h2 class="sec-h">Demo data</h2><p class="small">Clears the orders, bookings and changes you made in this browser. The sample data stays.</p><button type="button" class="btn danger block" id="resetBtn">Clear what I did in this browser</button></section>';
  }
  function more() {
    const n = custs().filter(c => c.buys > 1).length;
    const link = (h, t, s) => '<a href="' + h + '"><span>' + t + '<small>' + s + '</small></span><span class="chev" aria-hidden="true">&rsaquo;</span></a>';
    return '<h1 tabindex="-1">More</h1><nav class="menu-list" aria-label="More">' +
      link("#/customers", "Customers", custs().length + " people, " + n + " repeat") + link("#/reports", "Reports", "Sales by week, top pieces, payments") + link("#/settings", "Settings", "Hours, shipping, COD, rental deposit, offer code") +
      link("#/orders/stitch", "Stitching enquiries", ALL.filter(r => r.type === "stitch" && r.status === "new").length + " waiting for a price") + link("#/orders/return", "Returns and exchanges", ALL.filter(r => r.type === "return" && r.status === "requested").length + " to arrange") +
      link("index.html", "Open your customer site", "See what customers see") + '</nav>';
  }

  /* ---------- Router ---------- */
  const TAB = { today: "today", orders: "orders", slip: "orders", rentals: "rentals", catalogue: "catalogue", more: "more", customers: "more", reports: "more", settings: "more" };
  const SHEETS = { o: "orders", edit: "catalogue", cust: "customers" };
  let base = "", fromApp = false, silentClose = false;
  function renderBase(path, keep) {
    const p = path.split("/"), y = window.scrollY;
    let html;
    switch (p[0]) {
      case "orders": html = orders(p[1], p[2]); break;
      case "slip": html = slip(p[1]); break;
      case "rentals": html = rentalsView(); break;
      case "catalogue": html = catalogue(); break;
      case "more": html = more(); break;
      case "customers": html = customers(); break;
      case "reports": html = reports(); break;
      case "settings": html = settingsView(); break;
      default: p[0] = "today"; html = today();
    }
    view.innerHTML = html;
    const tab = TAB[p[0]] || "today";
    document.querySelectorAll(".o-tabs a").forEach(a => { if (a.dataset.tab === tab) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    document.title = (p[0] === "slip" ? "Packing slip" : p[0].charAt(0).toUpperCase() + p[0].slice(1)) + " | Rangsaaz Atelier owner app (demo)";
    if (keep) window.scrollTo(0, y); else { window.scrollTo(0, 0); const h1 = view.querySelector("h1"); if (h1) h1.focus({ preventScroll: true }); }
    badge();
  }
  function badge() { const n = ALL.filter(r => actionFor(r)).length, b = document.getElementById("ordBadge"); b.textContent = n; b.hidden = !n; b.setAttribute("aria-label", n + " need action"); }
  let sheetKey = "";
  function openSheet(html, key) {
    const same = sheet.open && key === sheetKey, y = sheet.scrollTop;
    sheetBody.innerHTML = html; sheetKey = key;
    if (!sheet.open) sheet.showModal();
    if (same) { sheet.scrollTop = y; return; }
    sheet.scrollTop = 0;
    const h = document.getElementById("sheetTitle"); if (h) h.focus();
  }
  function closeSheetSilently() { if (sheet.open) { silentClose = true; sheet.close(); silentClose = false; } }
  sheet.addEventListener("close", () => { const el = document.getElementById("toast"); if (el.parentNode !== document.body) document.body.appendChild(el); });
  function route(keep) {
    refresh();
    const p = location.hash.replace(/^#\/?/, "").split("/").map(decodeURIComponent);
    if (SHEETS[p[0]]) {
      if (!base || keep === "rebase") renderBase(base || SHEETS[p[0]], true); else if (keep) renderBase(base, true);
      if (!base) base = SHEETS[p[0]];
      openSheet(p[0] === "o" ? recordSheet(p[1]) : p[0] === "edit" ? editSheet(p[1]) : custSheet(p[1]), p.join("/"));
      return;
    }
    closeSheetSilently();
    const path = p.filter(Boolean).join("/") || "today";
    const same = path === base;
    base = path;
    renderBase(path, keep || same);
  }
  function rerender() { route(true); }
  function closeSheet() {
    if (fromApp) history.back(); else location.replace("#/" + (base || "today"));
  }
  sheet.addEventListener("close", () => { if (!silentClose && SHEETS[location.hash.replace(/^#\/?/, "").split("/")[0]]) closeSheet(); });
  sheet.addEventListener("click", e => { if (e.target === sheet) sheet.close(); });

  /* ---------- Events ---------- */
  function onClick(e) {
    const b = e.target.closest("button, a[data-peek], a[data-outfitlink], a[data-back]"); if (!b) return;
    const ds = b.dataset;
    if (ds.back && fromApp) { e.preventDefault(); history.back(); return; }
    if (ds.peek) { try { sessionStorage.setItem("rangsaaz_peek", ds.peek); } catch (er) { /* ignore */ } return; }
    if (ds.outfitlink) { rsel = ds.outfitlink; return; }
    if (ds.close != null) { sheet.close(); return; }
    if (ds.st) {
      const r = find(ds.no); if (!r || r.status === ds.st) return;
      const keys = RS.STEPS[r.type].map(x => x[0]), from = keys.indexOf(r.status), to = keys.indexOf(ds.st);
      (to > from ? keys.slice(from + 1, to + 1) : [ds.st]).forEach(k => RS.setStatus(r.no, k));
      if (r.type === "rental" && ds.st === "returned") RS.update(d => { d.refund[r.no] = new Date().toISOString(); });
      rerender();
      const fb = sheet.querySelector('.steps [data-st="' + ds.st + '"]'); if (fb) fb.focus({ preventScroll: true });
      const lab = label(r.type, ds.st);
      toast(r.no + " is now \"" + lab + "\". " + first(r.cust) + " sees it on the tracking page" + (r.type === "rental" && ds.st === "returned" ? " and the " + inr(r.dep) + " deposit is marked refunded." : " and gets a WhatsApp update."));
      return;
    }
    if (ds.act === "call" || ds.act === "wa") { const r = find(ds.no); toast(ds.act === "call" ? "On your own app this calls " + first(r.cust) + " at " + RS.fmtPhone(r.phone) + "." : "On your own app this opens your WhatsApp chat with " + first(r.cust) + "."); return; }
    if (ds.act === "print") { window.print(); return; }
    if (ds.act === "addnew") { toast("On your own app you add photos, price, sizes and fabric here, and it goes live on your site."); return; }
    if (ds.act === "resetitem") { RS.update(d => { delete d.cat[ds.id]; delete d.rcat[ds.id]; }); rerender(); toast("Back to the original details."); return; }
    if (ds.open) { location.hash = "#/o/" + ds.open; return; }
    if (ds.block) {
      const pr = ds.block.split("|"), o = RS.rental(pr[0]); let on;
      RS.update(d => { const a = d.blocks[pr[0]] = d.blocks[pr[0]] || []; const i = a.indexOf(pr[1]); if (i > -1) { a.splice(i, 1); on = false; } else { a.push(pr[1]); on = true; } });
      const inMonth = !!b.closest(".month"); rerender();
      const nb = view.querySelector((inMonth ? ".month " : ".board ") + '[data-block="' + ds.block + '"]'); if (nb) nb.focus({ preventScroll: true });
      toast((on ? "Blocked " : "Freed ") + fmtD(pr[1]) + " for " + o.name + ". " + (on ? "Customers cannot pick it now." : "Customers can book it again."));
      return;
    }
    if (ds.outfit) { rsel = ds.outfit; rerender(); const nb = view.querySelector('[data-outfit="' + rsel + '"]'); if (nb) nb.focus({ preventScroll: true }); return; }
    if (b.id === "mPrev" || b.id === "mNext") { const nd = new Date(cm.y, cm.m + (b.id === "mNext" ? 1 : -1), 1); cm.y = nd.getFullYear(); cm.m = nd.getMonth(); rerender(); document.getElementById(b.id).focus({ preventScroll: true }); return; }
    if (ds.seg) { cat.seg = ds.seg; cat.f = "all"; rerender(); view.querySelector('[data-seg="' + ds.seg + '"]').focus({ preventScroll: true }); return; }
    if (ds.catf) { cat.f = ds.catf; rerender(); view.querySelector('[data-catf="' + ds.catf + '"]').focus({ preventScroll: true }); return; }
    if (ds.edit) { location.hash = "#/edit/" + ds.edit; return; }
    if (ds.sz) { b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true"); return; }
    if (ds.cf) { cf.f = ds.cf; document.getElementById("clist").innerHTML = custList(); document.querySelectorAll("[data-cf]").forEach(x => x.setAttribute("aria-pressed", x.dataset.cf === cf.f)); return; }
    if (b.id === "resetBtn") {
      if (!b.dataset.armed) { b.dataset.armed = "1"; b.textContent = "Tap again to clear everything you did here"; return; }
      [RS.KEY, "rangsaaz_cart_v2", "rangsaaz_wish_v1"].forEach(k => localStorage.removeItem(k));
      ["rangsaaz_draft_v2", "rangsaaz_rdraft_v2", "rangsaaz_peek"].forEach(k => sessionStorage.removeItem(k));
      toast("Cleared. Only the sample data is left."); location.hash = "#/today"; rerender();
    }
  }
  view.addEventListener("click", onClick);
  sheet.addEventListener("click", onClick);
  view.addEventListener("input", e => {
    if (e.target.id === "oq") { of.q = e.target.value; const s = document.getElementById("ost"); document.getElementById("olist").innerHTML = orderList(s.dataset.type, s.value); }
    if (e.target.id === "cq") { cf.q = e.target.value; document.getElementById("clist").innerHTML = custList(); }
    if (e.target.id === "sDep") { const v = +e.target.value, o = RS.rental("rani-bridal"); document.getElementById("depPrev").textContent = v > 0 && v <= 100 ? "Rani Bridal: " + inr(Math.round(o.value * v / 100 / 500) * 500) : "Enter 1 to 100"; }
  });
  view.addEventListener("change", e => { if (e.target.id === "ost") location.hash = "#/orders/" + e.target.dataset.type + (e.target.value !== "any" ? "/" + e.target.value : ""); });
  sheet.addEventListener("input", e => { if (e.target.id === "eVal") { const v = +e.target.value; document.getElementById("depHint").textContent = v > 0 ? "Deposit " + inr(RS.deposit({ value: v })) + " (" + RS.settings().depPct + "%)" : "Enter the outfit value"; } });
  function intv(id) { const v = document.getElementById(id).value.replace(/[,\s₹]/g, ""); return /^\d+$/.test(v) ? +v : NaN; }
  sheet.addEventListener("submit", e => {
    e.preventDefault();
    const f = e.target;
    if (f.id === "quoteForm") {
      const n = intv("quoteIn"), r = find(f.dataset.no);
      if (!(n >= 300)) { const inp = document.getElementById("quoteIn"); inp.setAttribute("aria-invalid", "true"); inp.focus(); toast("Enter a price in rupees, for example 4500."); return; }
      RS.update(d => { d.quote[r.no] = n; });
      if (r.status === "new") RS.setStatus(r.no, "quoted");
      rerender(); toast("Price " + inr(n) + " sent to " + first(r.cust) + " on WhatsApp (demo), with a link to pay " + inr(Math.round(n / 2)) + " advance.");
      return;
    }
    if (f.id === "editForm") {
      const id = f.dataset.id, err = document.getElementById("eErr");
      if (f.dataset.kind === "p") {
        const price = intv("ePrice"), mrpRaw = document.getElementById("eMrp").value.trim(), mrp = mrpRaw ? intv("eMrp") : 0;
        if (!(price >= 100)) { err.textContent = "Enter a price of at least ₹100."; err.hidden = false; document.getElementById("ePrice").focus(); return; }
        if (mrpRaw && !(mrp > price)) { err.textContent = "The old price must be higher than the price, or empty."; err.hidden = false; document.getElementById("eMrp").focus(); return; }
        const out = Array.prototype.filter.call(f.querySelectorAll("[data-sz]"), b => b.getAttribute("aria-pressed") !== "true").map(b => b.dataset.sz);
        RS.update(d => { d.cat[id] = { price: price, mrp: mrp, out: out, sold: document.getElementById("eSold").checked, hidden: document.getElementById("eHide").checked }; });
      } else {
        const day = intv("eDay"), val = intv("eVal");
        if (!(day >= 100) || !(val >= 1000)) { err.textContent = "Enter the rent per day and the outfit value in rupees."; err.hidden = false; return; }
        RS.update(d => { d.rcat[id] = { perDay: day, value: val, hidden: document.getElementById("eHide").checked }; });
      }
      err.hidden = true; rerender(); toast("Saved. Your site shows this now.");
    }
  });
  view.addEventListener("submit", e => {
    e.preventDefault();
    if (e.target.id !== "setForm") return;
    const err = document.getElementById("sErr"), v = {
      open: document.getElementById("sOpen").value || "11:00", close: document.getElementById("sClose").value || "20:00", off: document.getElementById("sOff").value,
      shipFlat: intv("sShip"), freeAbove: intv("sFree"), cod: document.getElementById("sCod").checked, codFee: intv("sCodFee"),
      advPct: intv("sAdv"), depPct: intv("sDep"), cityDel: intv("sDel"),
      couponOn: document.getElementById("sCpOn").checked, couponCode: document.getElementById("sCp").value.trim().toUpperCase(), couponOff: intv("sCpOff"), couponMin: intv("sCpMin")
    };
    const bad = [["sShip", v.shipFlat >= 0], ["sFree", v.freeAbove >= 0], ["sCodFee", v.codFee >= 0], ["sAdv", v.advPct >= 10 && v.advPct <= 100], ["sDep", v.depPct >= 0 && v.depPct <= 100], ["sDel", v.cityDel >= 0], ["sCp", /^[A-Z0-9]{3,16}$/.test(v.couponCode)], ["sCpOff", v.couponOff >= 0], ["sCpMin", v.couponMin >= 0]].find(x => !x[1]);
    if (bad) { err.textContent = "Please check: " + document.querySelector('label[for="' + bad[0] + '"]').textContent + (bad[0] === "sAdv" ? " (10 to 100)" : bad[0] === "sCp" ? " (3 to 16 letters or numbers)" : "") + "."; err.hidden = false; document.getElementById(bad[0]).focus(); return; }
    if (v.close <= v.open) { err.textContent = "Closing time must be after opening time."; err.hidden = false; document.getElementById("sClose").focus(); return; }
    err.hidden = true;
    RS.update(d => { d.set = v; });
    rerender(); toast("Saved. Your site uses these settings now.");
  });

  window.addEventListener("hashchange", () => { fromApp = true; route(false); });
  window.addEventListener("storage", e => {
    if (e.key !== RS.KEY) return;
    const before = ALL.filter(r => r.mine).length;
    route(true);
    const mine = ALL.filter(r => r.mine);
    if (mine.length > before) toast("New from your site: " + mine[0].no + ", " + mine[0].cust + ".");
  });
  const t = RS.today();
  document.getElementById("todayLbl").textContent = DOW[t.getDay()] + ", " + t.getDate() + " " + MON[t.getMonth()];
  route(false);
})();
