/* FullBar Mobiles demo: the owner's app. Reads and writes the same localStorage store as the customer site. */
(function () {
  "use strict";
  var F = window.FB, esc = F.esc, money = F.money;
  var view = document.getElementById("view"), sheet = document.getElementById("sheet"), toastEl = document.getElementById("otoast");
  var S = { orderF: "all", orderQ: "", seg: "new", stockF: "all", stockQ: "", open: {}, repF: "open", exF: "new", custQ: "", day: F.iso(F.day(0)), rep: "rev", added: "", armed: "", sheet: null };

  /* ---------- labels ---------- */
  var ST = { confirmed: "Confirmed", ready: "Ready for pickup", out: "Out for delivery", shipped: "Shipped", delivered: "Delivered", cancelled: "Cancelled",
    booked: "Booked", received: "Phone received", repairing: "Repairing", collected: "Collected", "new": "New", called: "Called", accepted: "Accepted", declined: "Declined" };
  var MODE = { pickup: "Pickup", delivery: "Delivery", ship: "Courier", walkin: "Walk-in" };
  var ISS = { screen: "Screen", battery: "Battery", port: "Charging port", glass: "Back glass", speaker: "Speaker or mic", camera: "Camera", water: "Water damage", software: "Software" };
  var CONDL = { likenew: "Like new", good: "Good, light marks", fair: "Fair, visible scratches", cracked: "Screen cracked", dead: "Does not switch on" };
  var CHIP = { confirmed: "lime", booked: "lime", "new": "lime", ready: "ink", accepted: "ink", out: "line", shipped: "line", received: "line", repairing: "line", called: "line", cancelled: "x", declined: "x" };
  var ICO = {
    swap: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
    plus: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M12 9v6M9 12h6"/>', ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>',
    reset: '<path d="M4 4v6h6M20 12a8 8 0 1 1-2.3-5.7L20 9"/>'
  };
  function stLabel(x, st) { st = st || x.status; if (st === "delivered" && x.mode === "pickup") return "Picked up"; if (st === "ready" && !x.items) return "Ready to collect"; return ST[st] || st; }
  function chip(x, st) { st = st || x.status; var c = CHIP[st]; return '<span class="chip' + (c ? " chip--" + c : "") + '">' + esc(stLabel(x, st)) + '</span>'; }
  function slotText(x) { return x.mode === "ship" ? "ships " + F.fmtDay(x.slotDay).toLowerCase() : F.fmtDay(x.slotDay) + ", " + F.fmtSlot(x.slot); }
  function itemsText(o) { return o.items.map(function (i) { return i.name + (i.qty > 1 ? " x" + i.qty : ""); }).join(", "); }
  function atText(at) { return F.fmtDay(at.slice(0, 10)) + ", " + F.fmtTime(at.slice(11, 16)); }
  function pay(o) {
    if (o.status === "cancelled") return { t: o.paid ? "Booking refunded" : "Cancelled", due: 0 };
    if (o.status === "delivered") return { t: "Paid " + money(o.total), due: 0 };
    var due = o.total - o.paid;
    return due > 0 ? { t: money(o.paid) + " paid, " + money(due) + " due", due: due } : { t: "Paid in full", due: 0 };
  }
  function short(n) { return n >= 100000 ? "\u20B9" + (n / 100000).toFixed(1) + "L" : n >= 1000 ? "\u20B9" + Math.round(n / 1000) + "k" : "\u20B9" + n; }
  function svg(k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICO[k] + '</svg>'; }
  function head(title, sub, right) { return '<div class="vhead"><div><h1 tabindex="-1">' + esc(title) + '</h1>' + (sub ? '<p>' + esc(sub) + '</p>' : "") + '</div>' + (right || "") + '</div>'; }
  function filters(name, list, cur) {
    return '<div class="filters" role="group" aria-label="Filter">' + list.map(function (f) {
      return '<button type="button" data-act="filter" data-name="' + name + '" data-v="' + f[0] + '" aria-pressed="' + (f[0] === cur) + '">' + esc(f[1]) + (f[2] != null ? ' <i>' + f[2] + '</i>' : "") + '</button>';
    }).join("") + '</div>';
  }
  function search(id, label, val) {
    return '<div class="search"><label class="vh" for="' + id + '">' + esc(label) + '</label><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>' +
      '<input id="' + id + '" type="search" placeholder="' + esc(label) + '" value="' + esc(val) + '" autocomplete="off"></div>';
  }
  function toast(msg) { var host = sheet.open ? sheet : document.body; if (toastEl.parentNode !== host) host.appendChild(toastEl); toastEl.innerHTML = msg; toastEl.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(function () { toastEl.classList.remove("show"); }, 2600); }
  function weekStart(back) { var d = F.day(0); d.setDate(d.getDate() - (d.getDay() + 6) % 7 - 7 * (back || 0)); return d; }
  function art(p, hex) {
    if (p.type === "acc") return '<span class="prod__art"><img src="' + F.IMG(F.PH[p.photo], 120) + '" alt="" width="48" height="48" loading="lazy"></span>';
    return '<span class="prod__art">' + F.phoneSVG(p, hex || (p.variants[0] && p.variants[0].hex), "mini") + '</span>';
  }
  function lowCount() {
    var s = F.settings(), n = 0;
    F.catalog(true).forEach(function (p) { if (p.type === "used" || p.hidden) return; p.variants.forEach(function (v) { if (v.qty > 0 && v.qty <= s.lowAt) n++; }); });
    return n;
  }

  /* ---------- today ---------- */
  function today() {
    var os = F.orders(), rs = F.repairs(), xs = F.exchanges(), t0 = F.iso(F.day(0));
    var live = os.filter(function (o) { return o.status !== "cancelled"; });
    function since(d) { var a = live.filter(function (o) { return o.at.slice(0, 10) >= d; }); return { n: a.length, sum: a.reduce(function (s, o) { return s + o.total; }, 0) }; }
    var td = since(t0), wk = since(F.iso(weekStart(0))), mStart = F.day(0); mStart.setDate(1); var mo = since(F.iso(mStart));
    var open = live.filter(function (o) { return o.status !== "delivered"; }), due = open.reduce(function (s, o) { return s + pay(o).due; }, 0), dueN = open.filter(function (o) { return pay(o).due > 0; }).length;
    var todo = [
      [os.filter(function (o) { return o.status === "confirmed"; }).length, "Orders to get ready or pack", "#/orders/todo"],
      [rs.filter(function (r) { return r.status === "booked" && r.slotDay <= t0; }).length, "Repair bookings due today", "#/repairs/booked"],
      [rs.filter(function (r) { return r.status === "ready"; }).length, "Repaired phones waiting for collection", "#/repairs/ready"],
      [xs.filter(function (x) { return x.status === "new"; }).length, "Exchange requests to call back", "#/exchanges"],
      [lowCount(), "Variants running low", "#/stock/low"]
    ];
    var days = []; for (var i = 0; i < 7; i++) days.push(F.iso(F.day(i)));
    var dl = dayItems(S.day);
    view.innerHTML = head("Today", F.fmtDay(t0, false) + ". Pickups, deliveries and repairs at a glance.") +
      '<div class="kpis">' +
        '<div class="kpi kpi--dark"><span>Sales today</span><b class="num">' + money(td.sum) + '</b><small>' + td.n + (td.n === 1 ? " order" : " orders") + '</small></div>' +
        '<div class="kpi"><span>This week</span><b class="num">' + money(wk.sum) + '</b><small>' + wk.n + ' orders since Monday</small></div>' +
        '<div class="kpi"><span>This month</span><b class="num">' + money(mo.sum) + '</b><small>' + mo.n + ' orders</small></div>' +
        '<div class="kpi"><span>To collect</span><b class="num">' + money(due) + '</b><small>Balance on ' + dueN + ' open orders</small></div>' +
      '</div>' +
      '<section class="sect" aria-labelledby="naH"><h2 id="naH">Needs you</h2><ul class="card todo">' + todo.map(function (x) {
        return '<li><a href="' + x[2] + '"><b class="num' + (x[0] ? "" : " zero") + '">' + x[0] + '</b><span>' + esc(x[1]) + '</span></a></li>';
      }).join("") + '</ul></section>' +
      '<section class="sect" aria-labelledby="schH"><h2 id="schH">Schedule</h2>' +
        '<div class="days" role="group" aria-label="Pick a day">' + days.map(function (d) {
          var n = dayItems(d).length, p = F.fmtDay(d, false).split(" ");
          return '<button type="button" data-act="day" data-v="' + d + '" aria-pressed="' + (d === S.day) + '" aria-label="' + esc(F.fmtDay(d, false) + ", " + n + " booked") + '"><span>' + (d === t0 ? "Today" : p[0]) + '</span><b>' + p[1] + '</b><i>' + n + '</i></button>';
        }).join("") + '</div>' +
        '<ul class="card rows" style="margin-top:10px">' + (dl.length ? dl.map(function (e) {
          var x = e.x, isO = !!x.items;
          return '<li><button type="button" class="row" data-act="' + (isO ? "order" : "repair") + '" data-id="' + x.id + '">' +
            '<span class="row__id"><span class="slot">' + esc(x.mode === "ship" ? "Ships today" : F.fmtSlot(x.slot)) + '</span> ' + esc(isO ? MODE[x.mode] : "Repair, " + MODE[x.mode].toLowerCase()) + '</span>' +
            '<span class="row__right">' + chip(x) + '</span>' +
            '<span class="row__name">' + esc(x.name) + '</span><span></span>' +
            '<span class="row__sub">' + esc(isO ? itemsText(x) : x.model + ": " + x.issues.map(function (k) { return ISS[k]; }).join(", ")) + (isO && pay(x).due ? " \u00B7 collect " + money(pay(x).due) : "") + '</span></button></li>';
        }).join("") : '<li class="empty">Nothing booked for this day yet.</li>') + '</ul></section>';
  }
  function dayItems(d) {
    var a = [];
    F.orders().forEach(function (o) { if (o.status !== "cancelled" && o.slotDay === d) a.push({ x: o, k: o.slot || "00" }); });
    F.repairs().forEach(function (r) { if (r.slotDay === d) a.push({ x: r, k: r.slot || "00" }); });
    return a.sort(function (p, q) { return p.k < q.k ? -1 : p.k > q.k ? 1 : 0; });
  }

  /* ---------- orders ---------- */
  var OF = { all: function () { return true; }, todo: function (o) { return o.status === "confirmed"; }, moving: function (o) { return ["ready", "out", "shipped"].indexOf(o.status) >= 0; }, done: function (o) { return o.status === "delivered"; }, cancelled: function (o) { return o.status === "cancelled"; } };
  function orders(f) {
    if (f && OF[f]) S.orderF = f;
    var os = F.orders();
    view.innerHTML = head("Orders", "Newest first. Orders from your website are marked.") + search("oq", "Name, phone, order ID or model", S.orderQ) +
      filters("orderF", [["all", "All", os.length], ["todo", "To get ready", os.filter(OF.todo).length], ["moving", "Ready or on the way", os.filter(OF.moving).length], ["done", "Done", os.filter(OF.done).length], ["cancelled", "Cancelled", os.filter(OF.cancelled).length]], S.orderF) +
      '<ul class="card rows" id="olist"></ul>';
    fillOrders();
  }
  function fillOrders() {
    var q = S.orderQ.trim().toLowerCase(), qd = q.replace(/\D/g, "");
    var list = F.orders().filter(OF[S.orderF]).filter(function (o) {
      if (!q) return true;
      return (o.id + " " + o.name + " " + itemsText(o)).toLowerCase().indexOf(q) >= 0 || (qd.length >= 3 && F.digits(o.phone).indexOf(qd) >= 0);
    });
    document.getElementById("olist").innerHTML = list.length ? list.map(function (o) {
      return '<li><button type="button" class="row" data-act="order" data-id="' + o.id + '">' +
        '<span class="row__id">' + o.id + (o.src === "site" ? ' <span class="newtag">New from your site</span>' : "") + '</span>' +
        '<span class="row__right"><b class="num">' + money(o.total) + '</b></span>' +
        '<span class="row__name">' + esc(o.name) + '</span><span class="row__right">' + chip(o) + '</span>' +
        '<span class="row__sub">' + esc(itemsText(o)) + '<br>' + esc(MODE[o.mode] + ": " + slotText(o) + " \u00B7 " + pay(o).t) + '</span></button></li>';
    }).join("") : '<li class="empty">No orders match.</li>';
  }
  function orderSheet(o) {
    var steps = F.stepsFor(o.mode), i = steps.indexOf(o.status), nx = i >= 0 && i < steps.length - 1 ? steps[i + 1] : null, pv = i > 0 ? steps[i - 1] : null, p = pay(o);
    var nxL = { ready: "Mark ready for pickup", out: "Send out for delivery", shipped: "Mark shipped", delivered: o.mode === "pickup" ? "Picked up, balance paid" : "Mark delivered" }[nx];
    var addr = o.addr ? [o.addr.line, o.addr.area, o.addr.city].filter(Boolean).join(", ") + (o.pin ? " " + o.pin : "") : (o.mode !== "pickup" ? (o.area || "") + (o.pin ? " " + o.pin : "") : "");
    var armed = S.armed === "cancel:" + o.id;
    return sh(o.id, "Placed " + atText(o.at) + (o.src === "site" ? ", from your website" : ""),
      '<p style="display:flex;gap:6px;flex-wrap:wrap;margin:0 0 4px">' + chip(o) + (o.src === "site" ? '<span class="newtag">New from your site</span>' : "") + '</p>' +
      (o.status === "cancelled" ? '<p class="note">This order is cancelled.' + (o.src === "site" ? " Stock went back on the site." : "") + '</p>' :
        '<div class="steps" style="--n:' + steps.length + '">' + steps.map(function (s, k) { return '<span class="' + (k < i ? "done" : k === i ? "now" : "") + '">' + esc(stLabel(o, s)) + '</span>'; }).join("") + '</div>') +
      '<hr><dl class="kv"><dt>Customer</dt><dd>' + esc(o.name) + '</dd><dt>Phone</dt><dd class="num">' + esc(o.phone) + '</dd>' +
      '<dt>' + esc(MODE[o.mode]) + '</dt><dd>' + esc(slotText(o)) + '</dd>' + (addr ? '<dt>Address</dt><dd>' + esc(addr) + '</dd>' : "") + '</dl><hr>' +
      '<ul class="ilist">' + o.items.map(function (it) { return '<li><span>' + esc(it.name) + (it.qty > 1 ? " x" + it.qty : "") + '<small>' + esc(it.vlabel || "") + '</small></span><b>' + money(it.price * it.qty) + '</b></li>'; }).join("") + '</ul><hr>' +
      '<dl class="kv"><dt>Subtotal</dt><dd>' + money(o.sub) + '</dd><dt>Delivery</dt><dd>' + (o.fee ? money(o.fee) : "Free") + '</dd><dt>Total</dt><dd>' + money(o.total) + '</dd>' +
      '<dt>Paid online (' + esc(o.method || "UPI") + ')</dt><dd>' + money(o.paid) + '</dd><dt>Payment</dt><dd>' + esc(p.t) + '</dd></dl>' +
      (o.exchange ? '<p class="note" style="margin-top:12px"><b>Exchange:</b> ' + esc(o.exchange.model + " " + o.exchange.storage + ", " + (CONDL[o.exchange.cond] || "").toLowerCase()) + '. Estimate ' + money(o.exchange.lo) + ' to ' + money(o.exchange.hi) + '. Check the phone at handover. <a href="#/exchanges/all" data-act="close">Exchange requests</a></p>' : ""),
      (nx && o.status !== "cancelled" ? '<button class="btn btn--primary btn--block" type="button" data-act="ostatus" data-id="' + o.id + '" data-v="' + nx + '">' + esc(nxL) + '</button>' : "") +
      '<div class="grid2"><button class="btn btn--line" type="button" data-act="wa">WhatsApp update</button>' +
      (o.status === "cancelled" ? '<button class="btn btn--line" type="button" data-act="ostatus" data-id="' + o.id + '" data-v="confirmed">Reopen order</button>' :
        pv ? '<button class="btn btn--line" type="button" data-act="ostatus" data-id="' + o.id + '" data-v="' + pv + '">Back one step</button>' :
        '<button class="btn btn--danger" type="button" data-act="cancel" data-id="' + o.id + '">' + (armed ? "Tap again to cancel" : "Cancel order") + '</button>') + '</div>');
  }

  /* ---------- stock ---------- */
  function stock(f) {
    if (f === "low") { S.seg = "new"; S.stockF = "low"; }
    var c = F.catalog(true), s = F.settings();
    var segs = [["new", "New phones"], ["used", "Used phones"], ["acc", "Accessories"]];
    var fl = S.seg === "used" ? [["all", "All"], ["available", "Available"], ["reserved", "Reserved"], ["sold", "Sold"], ["hidden", "Hidden"]]
      : [["all", "All"], ["low", "Low or sold out"], ["hidden", "Hidden"]];
    if (!fl.some(function (x) { return x[0] === S.stockF; })) S.stockF = "all";
    view.innerHTML = head("Stock and prices", "Changes show on your website straight away.", S.seg === "used" ? '<a class="btn btn--dark btn--sm" href="#/intake">Add used phone</a>' : "") +
      '<div class="seg" role="group" aria-label="Stock type">' + segs.map(function (x) { return '<button type="button" data-act="seg" data-v="' + x[0] + '" aria-pressed="' + (S.seg === x[0]) + '">' + x[1] + ' <span class="muted">' + c.filter(function (p) { return p.type === x[0]; }).length + '</span></button>'; }).join("") + '</div>' +
      (S.added && S.seg === "used" ? '<p class="note note--lime" style="margin-bottom:10px"><b>' + esc(S.added) + ' is live on your site.</b> <a href="index.html#/p/' + esc(S.added.toLowerCase().replace("-", "")) + '">See it as a customer</a></p>' : "") +
      search("sq", "Search model", S.stockQ) + filters("stockF", fl, S.stockF) + '<div id="slist"></div>' +
      (S.seg !== "used" ? '<p class="small muted" style="margin-top:10px">Low stock means ' + s.lowAt + ' or fewer left. Change it in Settings.</p>' : "");
    fillStock();
  }
  function fillStock() {
    var s = F.settings(), q = S.stockQ.trim().toLowerCase();
    var list = F.catalog(true).filter(function (p) { return p.type === S.seg && (!q || ((p.brand || "") + " " + p.name + " " + (p.unit || "")).toLowerCase().indexOf(q) >= 0); });
    if (S.seg === "used") {
      list = list.filter(function (p) { return S.stockF === "all" || (S.stockF === "hidden" ? p.hidden : p.ustatus === S.stockF); }).sort(function (a, b) { return (b.fresh || 0) - (a.fresh || 0); });
      document.getElementById("slist").innerHTML = list.length ? '<div class="card">' + list.map(usedRow).join("") + '</div>' : '<p class="card empty">No used phones match.</p>';
      return;
    }
    list = list.filter(function (p) { return S.stockF === "all" || (S.stockF === "hidden" ? p.hidden : p.variants.some(function (v) { return v.qty <= s.lowAt; })); });
    document.getElementById("slist").innerHTML = list.length ? list.map(prodHTML).join("") : '<p class="card empty">Nothing matches.</p>';
  }
  function prodHTML(p) {
    var s = F.settings(), low = p.variants.filter(function (v) { return v.qty > 0 && v.qty <= s.lowAt; }).length, out = p.variants.filter(function (v) { return v.qty <= 0; }).length;
    var hx = (p.variants.filter(function (v) { return v.qty > 0; })[0] || p.variants[0]).hex;
    return '<details class="card prod" id="pd-' + p.id + '" data-pid="' + p.id + '"' + (S.open[p.id] ? " open" : "") + '><summary>' + art(p, hx) +
      '<span><span class="prod__name">' + esc((p.brand ? p.brand + " " : "") + p.name) + '</span><span class="prod__meta"><span>' + p.totalQty + ' in stock \u00B7 from ' + money(p.minPrice) + '</span>' +
      (p.soldOut ? '<span class="chip chip--ink">Sold out</span>' : "") + (!p.soldOut && out ? '<span class="chip chip--warn">' + out + ' sold out</span>' : "") + (low ? '<span class="chip chip--lime">' + low + ' low</span>' : "") + (p.hidden ? '<span class="chip chip--x">Hidden</span>' : "") + '</span></span><span class="chev" aria-hidden="true"></span></summary>' +
      '<div class="prod__body"><label class="toggle"><input type="checkbox" id="hd-' + p.id + '" data-act="hide" data-id="' + p.id + '"' + (p.hidden ? "" : " checked") + '> Show on website</label>' +
      p.st.map(function (st, si) {
        var price = p.variants.filter(function (v) { return v.si === si; })[0].price;
        return '<div class="stbox"><div class="stbox__head"><b>' + esc(st[0]) + '</b><label class="price-in"><span aria-hidden="true">\u20B9</span><span class="vh">Price for ' + esc(st[0]) + '</span><input id="pr-' + p.id + '-' + si + '" data-act="price" data-key="' + p.id + '|' + si + '" inputmode="numeric" value="' + price + '"></label></div>' +
          '<ul class="qrows">' + p.colours.map(function (c, ci) {
            var v = p.variants.filter(function (x) { return x.ci === ci && x.si === si; })[0], k = p.id + "|" + ci + "-" + si, lab = c[0] + " " + st[0];
            return '<li><span class="sw" style="background:' + c[1] + '"></span><span class="nm">' + esc(c[0]) + ' ' + (v.qty <= 0 ? '<span class="chip chip--ink">Sold out</span>' : v.qty <= s.lowAt ? '<span class="chip chip--lime">Low</span>' : "") + '</span>' +
              '<span class="stepper"><button type="button" id="qm-' + k.replace(/\W/g, "_") + '" data-act="qty" data-key="' + k + '" data-d="-1" aria-label="One less, ' + esc(lab) + '"' + (v.qty <= 0 ? " disabled" : "") + '>\u2212</button><output aria-live="polite" aria-label="' + esc(lab) + ' in stock">' + v.qty + '</output>' +
              '<button type="button" id="qp-' + k.replace(/\W/g, "_") + '" data-act="qty" data-key="' + k + '" data-d="1" aria-label="One more, ' + esc(lab) + '">+</button></span></li>';
          }).join("") + '</ul></div>';
      }).join("") + '</div></details>';
  }
  function usedRow(p) {
    var g = { A: "lime", B: "line", C: "" }[p.grade];
    return '<div class="usedrow">' + art(p, p.colour[1]) + '<div><div class="prod__name">' + esc(p.brand + " " + p.name + " " + p.variants[0].storage + ", " + p.colour[0]) + '</div>' +
      '<div class="prod__meta"><span class="mono">' + esc(p.unit) + '</span><span class="chip' + (g ? " chip--" + g : "") + '">Grade ' + p.grade + '</span>' + F.batt(p.batt, true) + (p.hidden ? '<span class="chip chip--x">Hidden</span>' : "") + '</div></div>' +
      '<div class="usedrow__ctl"><label class="price-in"><span aria-hidden="true">\u20B9</span><span class="vh">Price for ' + esc(p.unit) + '</span><input id="up-' + p.id + '" data-act="uprice" data-id="' + p.id + '" inputmode="numeric" value="' + p.price + '"></label>' +
      '<label class="vh" for="us-' + p.id + '">Status of ' + esc(p.unit) + '</label><select id="us-' + p.id + '" data-act="ustatus" data-id="' + p.id + '">' + ["available", "reserved", "sold"].map(function (v) { return '<option value="' + v + '"' + (p.ustatus === v ? " selected" : "") + '>' + v.charAt(0).toUpperCase() + v.slice(1) + '</option>'; }).join("") + '</select>' +
      '<label class="toggle"><input type="checkbox" id="hd-' + p.id + '" data-act="hide" data-id="' + p.id + '"' + (p.hidden ? "" : " checked") + '> On site</label></div></div>';
  }

  /* ---------- used phone intake ---------- */
  var SWATCH = [["Black", "#1d1e21"], ["White", "#ecebe7"], ["Blue", "#2f4f72"], ["Green", "#7d8466"], ["Gold", "#c9b8a3"], ["Light blue", "#b8cde0"], ["Purple", "#6b4f7a"], ["Silver", "#c8c8c4"]];
  var IN = { brand: "Samsung", model: "", st: "8/128", hex: "#1d1e21", colour: "Black", grade: "B", batt: "", price: "", g5: true, specs: "", notes: "Checked on all 9 points. Bill from the first owner available." };
  function intake() {
    var b = ["Apple", "Samsung", "OnePlus", "Vivo", "Oppo", "Redmi", "realme", "Motorola", "Nothing", "Google", "iQOO"];
    var st = ["64GB", "128GB", "256GB", "512GB", "4/64", "4/128", "6/128", "8/128", "8/256", "12/256"];
    var bt = +IN.batt;
    view.innerHTML = '<p style="margin:0 0 4px"><a href="#/stock" class="small">\u2190 Stock</a></p>' + head("Add a used phone", "It goes on your website as soon as you save.") +
      '<form id="inForm" class="card pad" novalidate>' +
      '<div class="grid2"><div class="field"><label for="in-brand">Brand</label><select id="in-brand" data-in="brand">' + b.map(function (x) { return '<option' + (x === IN.brand ? " selected" : "") + '>' + x + '</option>'; }).join("") + '</select></div>' +
      '<div class="field"><label for="in-st">Storage</label><select id="in-st" data-in="st">' + st.map(function (x) { return '<option' + (x === IN.st ? " selected" : "") + '>' + x + '</option>'; }).join("") + '</select></div></div>' +
      '<div class="field"><label for="in-model">Model</label><input id="in-model" data-in="model" value="' + esc(IN.model) + '" placeholder="For example Galaxy S23" aria-describedby="e-model" autocomplete="off"><p class="err" id="e-model"></p></div>' +
      '<fieldset class="field" style="border:0;padding:0;margin:12px 0 0"><legend class="lbl" style="padding:0;margin-bottom:5px">Colour</legend><div class="radios">' + SWATCH.map(function (c) {
        return '<label class="swl' + (c[1] === IN.hex ? " is-on" : "") + '"><input type="radio" name="in-hex" data-in="hex" value="' + c[1] + '"' + (c[1] === IN.hex ? " checked" : "") + '><span class="sw" style="background:' + c[1] + '"></span><span class="vh">' + c[0] + '</span></label>';
      }).join("") + '</div></fieldset>' +
      '<div class="field"><label for="in-colour">Colour name shown on the site</label><input id="in-colour" data-in="colour" value="' + esc(IN.colour) + '" aria-describedby="e-colour"><p class="err" id="e-colour"></p></div>' +
      '<fieldset class="field" style="border:0;padding:0;margin:12px 0 0"><legend class="lbl" style="padding:0;margin-bottom:5px">Grade</legend><div class="radios">' + ["A", "B", "C"].map(function (g) {
        return '<label class="' + (g === IN.grade ? "is-on" : "") + '"><input type="radio" name="in-grade" data-in="grade" value="' + g + '"' + (g === IN.grade ? " checked" : "") + '>' + g + '</label>';
      }).join("") + '</div><p class="small muted" id="gradeNote" style="margin:6px 0 0">' + esc(F.GRADES[IN.grade].en) + '</p></fieldset>' +
      '<div class="grid2"><div class="field"><label for="in-batt">Battery health %</label><input id="in-batt" data-in="batt" inputmode="numeric" value="' + esc(IN.batt) + '" placeholder="50 to 100" aria-describedby="e-batt"><p class="err" id="e-batt"></p></div>' +
      '<div class="field"><label for="in-price">Price (\u20B9)</label><input id="in-price" data-in="price" inputmode="numeric" value="' + esc(IN.price) + '" placeholder="18999" aria-describedby="e-price"><p class="err" id="e-price"></p></div></div>' +
      '<p id="battPrev" class="small" style="margin:8px 0 0">' + (bt >= 50 && bt <= 100 ? "Customers will see: " + F.batt(bt, true) + " " + esc(F.battLabel(bt)) : "Customers see a battery meter for this number.") + '</p>' +
      '<label class="toggle" style="margin-top:6px"><input type="checkbox" data-in="g5"' + (IN.g5 ? " checked" : "") + '> 5G phone</label>' +
      '<div class="field"><label for="in-specs">Key specs (optional, comma separated)</label><input id="in-specs" data-in="specs" value="' + esc(IN.specs) + '" placeholder="6.1&quot; OLED, 50MP dual"></div>' +
      '<div class="field"><label for="in-notes">Notes for the buyer</label><textarea id="in-notes" data-in="notes">' + esc(IN.notes) + '</textarea></div>' +
      '<button class="btn btn--primary btn--block" type="submit" style="margin-top:16px">Save and put on site</button></form>';
  }
  function intakeErrs() {
    var e = {};
    if (String(IN.model).trim().length < 2) e.model = "Type the model name.";
    if (String(IN.colour).trim().length < 2) e.colour = "Type a colour name.";
    var b = +IN.batt; if (!(b >= 50 && b <= 100)) e.batt = "Enter a number from 50 to 100.";
    var p = +IN.price; if (!(p >= 1000 && p <= 300000)) e.price = "Enter a price from \u20B91,000.";
    return e;
  }
  function saveIntake() {
    var e = intakeErrs(), first = null;
    ["model", "colour", "batt", "price"].forEach(function (k) {
      var inp = document.getElementById("in-" + k), m = document.getElementById("e-" + k);
      m.textContent = e[k] || ""; inp.setAttribute("aria-invalid", e[k] ? "true" : "false"); if (e[k] && !first) first = inp;
    });
    if (first) { first.focus(); return; }
    var d = F.load(), n = d.usedAdded.length + 21, name = String(IN.model).trim(), br = IN.brand;
    var cam = br === "Apple" ? (/1[12]\b/.test(name) ? "square" : "pill") : br === "Samsung" ? "stack" : br === "OnePlus" ? "circle" : br === "Google" ? "bar" : "square";
    var specs = String(IN.specs).split(",").map(function (x) { return x.trim(); }).filter(Boolean);
    var u = { id: "u24" + n, unit: "U-24" + n, brand: br, name: name.indexOf(br + " ") === 0 && br !== "OnePlus" ? name.slice(br.length + 1) : name, st: IN.st, colour: [String(IN.colour).trim(), IN.hex],
      grade: IN.grade, batt: +IN.batt, price: Math.round(+IN.price), g5: !!IN.g5, cam: cam, lenses: br === "Apple" ? 2 : 3, fresh: 20 + n,
      specs: specs.length ? specs : [IN.st + " storage"], notes: String(IN.notes).trim(), photos: ["d", "p"], added: F.iso(F.day(0)) };
    d.usedAdded.push(u); F.save(d);
    S.added = u.unit; S.seg = "used"; S.stockF = "all"; S.stockQ = "";
    IN.model = ""; IN.batt = ""; IN.price = ""; IN.specs = "";
    toast("<b>" + esc(u.unit) + "</b> is on your website now");
    location.hash = "#/stock";
  }

  /* ---------- repairs ---------- */
  var RF = { open: function (r) { return r.status !== "collected"; }, booked: function (r) { return r.status === "booked"; }, inrepair: function (r) { return r.status === "received" || r.status === "repairing"; }, ready: function (r) { return r.status === "ready"; }, collected: function (r) { return r.status === "collected"; } };
  function repairs(f) {
    if (f && RF[f]) S.repF = f;
    var rs = F.repairs();
    view.innerHTML = head("Repair jobs", "From booking to collection. Final bill goes on the job.") +
      filters("repF", [["open", "Open", rs.filter(RF.open).length], ["booked", "Booked", rs.filter(RF.booked).length], ["inrepair", "In repair", rs.filter(RF.inrepair).length], ["ready", "Ready", rs.filter(RF.ready).length], ["collected", "Collected", rs.filter(RF.collected).length]], S.repF) +
      '<div class="board">' + (rs.filter(RF[S.repF]).sort(function (a, b) { if (S.repF === "collected") return 0; var x = a.slotDay + a.slot, y = b.slotDay + b.slot; return x < y ? -1 : x > y ? 1 : 0; }).map(function (r) {
        return '<button type="button" class="jcard" data-act="repair" data-id="' + r.id + '"><span class="jcard__top"><span class="row__id">' + r.id + (r.src === "site" ? ' <span class="newtag">New from your site</span>' : "") + '</span>' + chip(r) + '</span>' +
          '<h3>' + esc(r.model) + '</h3><span class="small">' + esc(r.issues.map(function (k) { return ISS[k]; }).join(", ")) + ' \u00B7 ' + esc(r.name) + '</span>' +
          '<span class="small muted">' + esc(MODE[r.mode] + ", " + F.fmtDay(r.slotDay) + " " + F.fmtSlot(r.slot)) + ' \u00B7 ' + (r.final ? "Bill " + money(r.final) : "Quote from " + money(r.quote)) + '</span></button>';
      }).join("") || '<p class="card empty">No repair jobs here.</p>') + '</div>';
  }
  function repairSheet(r) {
    var steps = F.stepsFor("repair"), i = steps.indexOf(r.status), nx = i < steps.length - 1 ? steps[i + 1] : null, pv = i > 0 ? steps[i - 1] : null;
    var nxL = { received: "Phone received", repairing: "Start repair", ready: "Ready, tell the customer", collected: "Collected and paid" }[nx];
    return sh(r.id, "Booked " + atText(r.at) + (r.src === "site" ? ", from your website" : ""),
      '<p style="display:flex;gap:6px;flex-wrap:wrap;margin:0 0 4px">' + chip(r) + (r.src === "site" ? '<span class="newtag">New from your site</span>' : "") + '</p>' +
      '<div class="steps" style="--n:5">' + steps.map(function (s, k) { return '<span class="' + (k < i ? "done" : k === i ? "now" : "") + '">' + esc(stLabel(r, s)) + '</span>'; }).join("") + '</div><hr>' +
      '<dl class="kv"><dt>Customer</dt><dd>' + esc(r.name) + '</dd><dt>Phone</dt><dd class="num">' + esc(r.phone) + '</dd><dt>Model</dt><dd>' + esc(r.brand + ", " + r.model) + '</dd>' +
      '<dt>Problem</dt><dd>' + esc(r.issues.map(function (k) { return ISS[k]; }).join(", ")) + '</dd><dt>' + esc(MODE[r.mode]) + '</dt><dd>' + esc(F.fmtDay(r.slotDay) + ", " + F.fmtSlot(r.slot)) + '</dd>' +
      (r.mode === "pickup" && (r.line || r.pin) ? '<dt>Pickup from</dt><dd>' + esc([r.line, r.pin].filter(Boolean).join(", ")) + '</dd>' : "") +
      '<dt>Quote shown</dt><dd>From ' + money(r.quote) + '</dd></dl>' + (r.note ? '<p class="note" style="margin-top:10px">' + esc(r.note) + '</p>' : "") +
      '<div class="field"><label for="rfinal">Final bill (\u20B9)</label><div style="display:flex;gap:8px"><input id="rfinal" inputmode="numeric" value="' + (r.final || "") + '" placeholder="' + r.quote + '"><button class="btn btn--dark btn--sm" type="button" data-act="rfinal" data-id="' + r.id + '">Save</button></div></div>',
      (nx ? '<button class="btn btn--primary btn--block" type="button" data-act="rstatus" data-id="' + r.id + '" data-v="' + nx + '">' + esc(nxL) + '</button>' : "") +
      '<div class="grid2"><button class="btn btn--line" type="button" data-act="wa">WhatsApp update</button>' + (pv ? '<button class="btn btn--line" type="button" data-act="rstatus" data-id="' + r.id + '" data-v="' + pv + '">Back one step</button>' : '<span></span>') + '</div>');
  }

  /* ---------- exchanges ---------- */
  function exchanges(f) {
    if (f) S.exF = f;
    var xs = F.exchanges(), by = function (s) { return function (x) { return s === "all" || x.status === s; }; };
    view.innerHTML = '<p style="margin:0 0 4px"><a href="#/more" class="small">\u2190 More</a></p>' + head("Exchange requests", "Old phones customers want to trade in or sell. Call, check, agree a price.") +
      filters("exF", [["new", "New", xs.filter(by("new")).length], ["called", "Called", xs.filter(by("called")).length], ["accepted", "Accepted", xs.filter(by("accepted")).length], ["declined", "Declined", xs.filter(by("declined")).length], ["all", "All", xs.length]], S.exF) +
      '<ul class="card rows">' + (xs.filter(by(S.exF)).map(function (x) {
        return '<li><button type="button" class="row" data-act="exch" data-id="' + x.id + '"><span class="row__id">' + x.id + (x.src === "site" ? ' <span class="newtag">New from your site</span>' : "") + '</span><span class="row__right">' + chip(x) + '</span>' +
          '<span class="row__name">' + esc(x.model + " " + x.storage) + '</span><span class="row__right"><b class="num">' + (x.agreed ? money(x.agreed) : "") + '</b></span>' +
          '<span class="row__sub">' + esc((x.agreed ? "" : "Estimate " + money(x.lo) + " to " + money(x.hi) + " \u00B7 ") + (CONDL[x.cond] || "") + " \u00B7 " + x.name + " \u00B7 " + (x.forOrder ? "With order " + x.forOrder : x.intent === "sell" ? "Selling only" : "Wants to exchange")) + '</span></button></li>';
      }).join("") || '<li class="empty">Nothing here.</li>') + '</ul>';
  }
  function exSheet(x) {
    var mid = Math.round((x.lo + x.hi) / 200) * 100;
    return sh(x.id, "Sent " + atText(x.at) + (x.src === "site" ? ", from your website" : ""),
      '<p style="margin:0 0 10px">' + chip(x) + '</p><dl class="kv"><dt>Customer</dt><dd>' + esc(x.name) + '</dd><dt>Phone</dt><dd class="num">' + esc(x.phone) + '</dd>' +
      '<dt>Old phone</dt><dd>' + esc(x.model + " " + x.storage) + '</dd><dt>Condition</dt><dd>' + esc(CONDL[x.cond] || x.cond) + '</dd><dt>Site estimate</dt><dd>' + money(x.lo) + ' to ' + money(x.hi) + '</dd>' +
      '<dt>For</dt><dd>' + esc(x.forOrder ? "Order " + x.forOrder : x.intent === "sell" ? "Selling only" : "Exchange on a new phone") + '</dd>' + (x.agreed ? '<dt>Agreed</dt><dd>' + money(x.agreed) + '</dd>' : "") + '</dl>' +
      '<div class="field"><label for="xamt">Agreed value after checking (\u20B9)</label><input id="xamt" inputmode="numeric" value="' + (x.agreed || mid) + '"></div>',
      '<button class="btn btn--primary btn--block" type="button" data-act="xaccept" data-id="' + x.id + '">Accept at this value</button>' +
      '<div class="grid2"><button class="btn btn--line" type="button" data-act="xstatus" data-id="' + x.id + '" data-v="called"' + (x.status === "called" ? " disabled" : "") + '>Mark called</button>' +
      '<button class="btn btn--danger" type="button" data-act="xstatus" data-id="' + x.id + '" data-v="declined"' + (x.status === "declined" ? " disabled" : "") + '>Decline</button></div>');
  }

  /* ---------- customers ---------- */
  function people() {
    var m = {};
    function add(x, kind) {
      var k = F.digits(x.phone), c = m[k] || (m[k] = { name: x.name, phone: x.phone, area: "", list: [], spent: 0, visits: 0, last: "" });
      if (x.area && !c.area) c.area = x.area;
      c.list.push({ kind: kind, x: x });
      if (kind !== "x" && x.status !== "cancelled") { c.visits++; c.spent += kind === "o" ? x.total : (x.status === "collected" ? x.final || 0 : 0); }
      if (x.at > c.last) c.last = x.at;
    }
    F.orders().forEach(function (o) { add(o, "o"); }); F.repairs().forEach(function (r) { add(r, "r"); }); F.exchanges().forEach(function (x) { add(x, "x"); });
    return Object.keys(m).map(function (k) { m[k].key = k; m[k].list.sort(function (a, b) { return a.x.at < b.x.at ? 1 : -1; }); return m[k]; }).sort(function (a, b) { return a.last < b.last ? 1 : -1; });
  }
  function customers() {
    var ps = people();
    view.innerHTML = '<p style="margin:0 0 4px"><a href="#/more" class="small">\u2190 More</a></p>' + head("Customers", ps.length + " people, " + ps.filter(function (p) { return p.visits > 1; }).length + " came back more than once.") +
      search("cq", "Search name, phone or area", S.custQ) + '<ul class="card rows" id="clist"></ul>';
    fillCustomers();
  }
  function fillCustomers() {
    var q = S.custQ.trim().toLowerCase(), qd = q.replace(/\D/g, "");
    var ps = people().filter(function (p) { return !q || (p.name + " " + p.area).toLowerCase().indexOf(q) >= 0 || (qd.length >= 3 && p.key.indexOf(qd) >= 0); });
    document.getElementById("clist").innerHTML = ps.map(function (p) {
      return '<li><button type="button" class="row" data-act="cust" data-id="' + p.key + '"><span class="row__name">' + esc(p.name) + '</span><span class="row__right"><b class="num">' + money(p.spent) + '</b></span>' +
        '<span class="row__sub">' + esc((p.area ? p.area + " \u00B7 " : "") + p.phone + " \u00B7 " + p.visits + (p.visits === 1 ? " visit" : " visits") + ", last " + F.fmtDay(p.last.slice(0, 10)).toLowerCase()) + (p.visits > 1 ? ' <span class="chip chip--lime">Repeat</span>' : "") + '</span></button></li>';
    }).join("") || '<li class="empty">No one matches.</li>';
  }
  function custSheet(key) {
    var p = people().filter(function (x) { return x.key === key; })[0]; if (!p) return "";
    return sh(p.name, p.phone + (p.area ? ", " + p.area : ""),
      '<dl class="kv"><dt>Spent with you</dt><dd>' + money(p.spent) + '</dd><dt>Visits</dt><dd>' + p.visits + (p.visits > 1 ? ' <span class="chip chip--lime">Repeat</span>' : "") + '</dd></dl><hr>' +
      '<h3 style="font-size:15px;margin-bottom:6px">History</h3><ul class="ilist">' + p.list.map(function (e) {
        var x = e.x, what = e.kind === "o" ? itemsText(x) : e.kind === "r" ? "Repair: " + x.model + ", " + x.issues.map(function (k) { return ISS[k].toLowerCase(); }).join(", ") : "Exchange request: " + x.model;
        var amt = e.kind === "o" ? money(x.total) : e.kind === "r" ? (x.final ? money(x.final) : "from " + money(x.quote)) : (x.agreed ? money(x.agreed) : "");
        return '<li><span>' + esc(what) + '<small>' + esc(x.id + " \u00B7 " + F.fmtDay(x.at.slice(0, 10), false) + " \u00B7 " + stLabel(x)) + '</small></span><b>' + amt + '</b></li>';
      }).join("") + '</ul>',
      '<button class="btn btn--line btn--block" type="button" data-act="wa">Message on WhatsApp</button>');
  }

  /* ---------- reports ---------- */
  function reports() {
    var os = F.orders().filter(function (o) { return o.status !== "cancelled"; }), rs = F.repairs(), weeks = [];
    for (var i = 7; i >= 0; i--) {
      var a = F.iso(weekStart(i)), e = new Date(weekStart(i)); e.setDate(e.getDate() + 7); var b = F.iso(e);
      var w = os.filter(function (o) { var d = o.at.slice(0, 10); return d >= a && d < b; });
      weeks.push({ lbl: i === 0 ? "This wk" : F.fmtDay(a, false).split(" ").slice(1).join(" "), rev: w.reduce(function (s, o) { return s + o.total; }, 0), n: w.length });
    }
    var key = S.rep === "rev" ? "rev" : "n", max = Math.max.apply(null, weeks.map(function (w) { return w[key]; }).concat([1]));
    var from = F.iso(weekStart(7)), rec = os.filter(function (o) { return o.at.slice(0, 10) >= from; });
    var units = {}, split = { "new": 0, used: 0, acc: 0 };
    rec.forEach(function (o) { o.items.forEach(function (it) {
      split[it.type] = (split[it.type] || 0) + it.price * it.qty;
      if (it.type === "acc") return;
      var nm = it.type === "used" ? "Used " + it.name.replace(/,? used [ABC]$/, "").replace(/ (\d+GB|\d+\/\d+)$/, "") : it.name;
      units[nm] = (units[nm] || 0) + it.qty;
    }); });
    var top = Object.keys(units).map(function (k) { return [k, units[k]]; }).sort(function (a, b) { return b[1] - a[1] || (a[0] < b[0] ? -1 : 1); }).slice(0, 6);
    var tot = split["new"] + split.used + split.acc || 1, rev = rec.reduce(function (s, o) { return s + o.total; }, 0);
    var rdone = rs.filter(function (r) { return r.status === "collected" && r.at.slice(0, 10) >= from; }), rrev = rdone.reduce(function (s, r) { return s + (r.final || 0); }, 0);
    var modes = { pickup: 0, delivery: 0, ship: 0 }; rec.forEach(function (o) { modes[o.mode]++; });
    view.innerHTML = '<p style="margin:0 0 4px"><a href="#/more" class="small">\u2190 More</a></p>' + head("Reports", "Orders placed on your website in the last 8 weeks. Cancelled orders left out.") +
      '<div class="kpis"><div class="kpi kpi--dark"><span>Website orders</span><b class="num">' + money(rev) + '</b><small>' + rec.length + ' orders</small></div>' +
      '<div class="kpi"><span>Average order</span><b class="num">' + money(rec.length ? rev / rec.length : 0) + '</b><small>per order</small></div>' +
      '<div class="kpi"><span>Repairs</span><b class="num">' + money(rrev) + '</b><small>' + rdone.length + ' jobs collected</small></div>' +
      '<div class="kpi"><span>How they got it</span><b class="num" style="font-size:18px">' + modes.pickup + ' / ' + modes.delivery + ' / ' + modes.ship + '</b><small>pickup / delivery / courier</small></div></div>' +
      '<section class="sect card pad" aria-labelledby="wkH"><h2 id="wkH" style="font-size:17px;margin-bottom:10px">Sales by week</h2>' +
        '<div class="seg" role="group" aria-label="Show"><button type="button" data-act="rep" data-v="rev" aria-pressed="' + (S.rep === "rev") + '">Revenue</button><button type="button" data-act="rep" data-v="n" aria-pressed="' + (S.rep === "n") + '">Orders</button></div>' +
        '<div class="bars" role="img" aria-label="' + esc(weeks.map(function (w) { return w.lbl + ": " + (key === "rev" ? money(w.rev) : w.n + " orders"); }).join(", ")) + '">' + weeks.map(function (w, k) {
          return '<div class="bar' + (k === 7 ? " is-now" : "") + '"><b>' + (key === "rev" ? short(w.rev) : w.n) + '</b><i style="height:' + Math.max(1, Math.round(w[key] / max * 100)) + '%"></i></div>';
        }).join("") + '</div><div class="barlbl" aria-hidden="true">' + weeks.map(function (w) { return '<span>' + esc(w.lbl) + '</span>'; }).join("") + '</div></section>' +
      '<div class="twocol"><section class="sect card pad" aria-labelledby="tmH"><h2 id="tmH" style="font-size:17px;margin-bottom:12px">Top models</h2><ul class="hbars">' + top.map(function (t) {
          return '<li><span>' + esc(t[0]) + '</span><span class="num">' + t[1] + (t[1] === 1 ? " sold" : " sold") + '</span><span class="track"><i style="width:' + Math.round(t[1] / top[0][1] * 100) + '%"></i></span></li>';
        }).join("") + '</ul></section>' +
      '<section class="sect card pad" aria-labelledby="spH"><h2 id="spH" style="font-size:17px;margin-bottom:12px">Where the money came from</h2>' +
        '<div class="split" role="img" aria-label="New phones ' + Math.round(split["new"] / tot * 100) + ' percent, used phones ' + Math.round(split.used / tot * 100) + ' percent, accessories ' + Math.round(split.acc / tot * 100) + ' percent">' +
        '<i style="width:' + split["new"] / tot * 100 + '%;background:var(--ink)"></i><i style="width:' + split.used / tot * 100 + '%;background:var(--lime)"></i><i style="width:' + split.acc / tot * 100 + '%;background:#fff"></i></div>' +
        '<ul class="legend"><li><i style="background:var(--ink)"></i>New phones<b>' + money(split["new"]) + '</b></li><li><i style="background:var(--lime)"></i>Used phones<b>' + money(split.used) + '</b></li><li><i style="background:#fff"></i>Accessories<b>' + money(split.acc) + '</b></li></ul></section></div>';
  }

  /* ---------- settings ---------- */
  function settings() {
    var s = F.settings();
    function num(id, label, v, hint) { return '<div class="field"><label for="' + id + '">' + esc(label) + '</label><input id="' + id + '" inputmode="numeric" value="' + v + '"' + (hint ? ' aria-describedby="' + id + '-h"' : "") + '>' + (hint ? '<p class="small muted" id="' + id + '-h" style="margin:0">' + esc(hint) + '</p>' : "") + '</div>'; }
    function tm(id, label, v) { return '<div class="field"><label for="' + id + '">' + esc(label) + '</label><input id="' + id + '" type="time" value="' + v + '"></div>'; }
    view.innerHTML = '<p style="margin:0 0 4px"><a href="#/more" class="small">\u2190 More</a></p>' + head("Settings", "Your website uses these straight away.") +
      '<form id="setForm" novalidate><section class="card pad"><h2 style="font-size:17px">Shop hours</h2><div class="grid2">' + tm("s-open", "Mon to Sat opens", s.open) + tm("s-close", "Mon to Sat closes", s.close) + tm("s-sunOpen", "Sunday opens", s.sunOpen) + tm("s-sunClose", "Sunday closes", s.sunClose) + '</div></section>' +
      '<section class="card pad sect"><h2 style="font-size:17px">Pickup times customers can pick</h2><div style="display:grid;gap:2px;margin-top:6px">' + s.slots.map(function (sl, i) {
        return '<label class="toggle"><input type="checkbox" id="s-slot' + i + '" data-slot="' + sl + '"' + (s.slotsOff[sl] ? "" : " checked") + '> ' + esc(F.fmtSlot(sl)) + '</label>';
      }).join("") + '</div></section>' +
      '<section class="card pad sect"><h2 style="font-size:17px">Payments and delivery</h2><div class="grid2">' + num("s-booking", "Booking amount per phone (\u20B9)", s.booking) + num("s-cbeFee", "Coimbatore delivery fee (\u20B9)", s.cbeFee) +
        num("s-freeAbove", "Free delivery above (\u20B9)", s.freeAbove) + num("s-tnFee", "Tamil Nadu courier fee (\u20B9)", s.tnFee) + num("s-pickupFee", "Repair home pickup fee (\u20B9)", s.pickupFee) +
        '<div class="field"><label for="s-cutoff">Same-day delivery until</label><select id="s-cutoff">' + [12, 13, 14, 15, 16, 17, 18].map(function (h) { return '<option value="' + h + '"' + (h === +s.cutoff ? " selected" : "") + '>' + F.fmtTime(F.pad(h) + ":00") + '</option>'; }).join("") + '</select></div></div></section>' +
      '<section class="card pad sect"><h2 style="font-size:17px">Stock</h2>' + num("s-lowAt", "Flag as low stock at", s.lowAt, "At or below this number, your site shows how many are left.") + '</section>' +
      '<p class="err" id="setErr" role="alert"></p><button class="btn btn--primary btn--block" type="submit" style="margin-top:14px">Save settings</button></form>' +
      '<section class="card pad sect"><h2 style="font-size:17px">Demo data</h2><p class="small muted" style="margin:6px 0 10px">Clear the test orders, stock changes and settings made in this browser.</p><button class="btn btn--danger btn--block" type="button" data-act="reset">' + (S.armed === "reset" ? "Tap again to clear demo data" : "Reset demo data") + '</button></section>';
  }
  function saveSettings() {
    var s = F.settings(), o = {}, bad = "";
    ["open", "close", "sunOpen", "sunClose"].forEach(function (k) { var v = document.getElementById("s-" + k).value; if (!/^\d\d:\d\d$/.test(v)) bad = "Check the shop hours."; o[k] = v; });
    if (o.close <= o.open || o.sunClose <= o.sunOpen) bad = "Closing time must be after opening time.";
    ["booking", "cbeFee", "freeAbove", "tnFee", "pickupFee", "lowAt"].forEach(function (k) { var v = String(document.getElementById("s-" + k).value).replace(/[^\d]/g, ""); if (v === "") bad = "Fill in every amount."; o[k] = +v; });
    if (o.booking < 100) bad = "Booking amount must be at least \u20B9100.";
    o.cutoff = +document.getElementById("s-cutoff").value;
    o.slotsOff = {}; [].forEach.call(document.querySelectorAll("[data-slot]"), function (c) { if (!c.checked) o.slotsOff[c.getAttribute("data-slot")] = true; });
    if (Object.keys(o.slotsOff).length === s.slots.length) bad = "Keep at least one pickup time on.";
    document.getElementById("setErr").textContent = bad;
    if (bad) return;
    F.update(function (d) { for (var k in o) d.settings[k] = o[k]; });
    toast("Saved. <b>Your website uses these now.</b>");
  }

  /* ---------- more ---------- */
  function more() {
    var xs = F.exchanges().filter(function (x) { return x.status === "new"; }).length, ps = people();
    var items = [["#/exchanges", "swap", "Exchange requests", xs + " new to call back"], ["#/customers", "user", "Customers", ps.length + " people, history and repeat buyers"], ["#/reports", "chart", "Reports", "Sales by week, top models"],
      ["#/intake", "plus", "Add a used phone", "Grade, battery, price. Goes live on the site"], ["#/settings", "gear", "Settings", "Hours, pickup times, fees, booking amount"], ["index.html", "ext", "Open your website", "See what customers see"]];
    view.innerHTML = head("More", "") + '<ul class="card morelist">' + items.map(function (x) {
      return '<li><a href="' + x[0] + '"><span class="ico">' + svg(x[1]) + '</span><span><b>' + esc(x[2]) + '</b><small>' + esc(x[3]) + '</small></span></a></li>';
    }).join("") + '</ul>';
  }

  /* ---------- sheet ---------- */
  function sh(title, sub, body, foot) {
    return '<div class="sh"><div class="sh__head"><div><h2 id="sheetTitle">' + esc(title) + '</h2><p>' + esc(sub) + '</p></div><button class="x" type="button" data-act="close" aria-label="Close">\u00D7</button></div>' +
      '<div class="sh__body">' + body + '</div>' + (foot ? '<div class="sh__foot">' + foot + '</div>' : "") + '</div>';
  }
  function openSheet(kind, id) {
    S.sheet = { kind: kind, id: id };
    var html = sheetHTML(); if (!html) return;
    sheet.innerHTML = html;
    if (!sheet.open) sheet.showModal();
    var b = sheet.querySelector(".sh__body"); if (b) b.scrollTop = 0;
  }
  function sheetHTML() {
    var k = S.sheet && S.sheet.kind, id = S.sheet && S.sheet.id;
    if (k === "cust") return custSheet(id);
    var x = F.find(id); if (!x) return "";
    return k === "order" ? orderSheet(x) : k === "repair" ? repairSheet(x) : exSheet(x);
  }
  function refreshSheet() {
    if (!sheet.open) return;
    var a = sheet.contains(document.activeElement) ? document.activeElement : null, fid = a && a.id, fact = a && a.getAttribute("data-act"), fv = a && a.getAttribute("data-v");
    var y = (sheet.querySelector(".sh__body") || {}).scrollTop || 0;
    sheet.innerHTML = sheetHTML();
    var b = sheet.querySelector(".sh__body"); if (b) b.scrollTop = y;
    var f = (fid && document.getElementById(fid)) || (fact && sheet.querySelector('[data-act="' + fact + '"]' + (fv ? '[data-v="' + fv + '"]' : "") + ':not([disabled])'));
    (f || sheet.querySelector(".btn--primary") || sheet.querySelector(".x")).focus();
  }
  sheet.addEventListener("click", function (e) { if (e.target === sheet) sheet.close(); });
  sheet.addEventListener("close", function () { S.sheet = null; S.armed = ""; });

  /* ---------- router ---------- */
  var VIEWS = { today: today, orders: orders, stock: stock, repairs: repairs, more: more, exchanges: exchanges, customers: customers, reports: reports, settings: settings, intake: intake };
  var TAB = { exchanges: "more", customers: "more", reports: "more", settings: "more", intake: "stock" };
  function parts() { return (location.hash || "").replace(/^#\/?/, "").split("/"); }
  function route(keep) {
    var h = parts(), r = VIEWS[h[0]] ? h[0] : "today";
    VIEWS[r](keep ? null : h[1]);
    var tab = TAB[r] || r;
    [].forEach.call(document.querySelectorAll(".otabs a"), function (a) { if (a.getAttribute("data-tab") === tab) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    badges();
    document.title = (r.charAt(0).toUpperCase() + r.slice(1)) + " | FullBar Mobiles owner (demo)";
  }
  function refresh() {
    var a = document.activeElement, id = a && a.id, y = window.scrollY;
    route(true); window.scrollTo(0, y);
    if (id && view.contains(document.getElementById(id))) document.getElementById(id).focus({ preventScroll: true });
    refreshSheet();
  }
  function badges() {
    function set(id, n) { var e = document.getElementById(id); e.hidden = !n; e.textContent = n; }
    set("nOrders", F.orders().filter(function (o) { return o.status === "confirmed"; }).length);
    set("nStock", lowCount());
    var t0 = F.iso(F.day(0)); set("nRepairs", F.repairs().filter(function (r) { return (r.status === "booked" && r.slotDay <= t0) || r.status === "ready"; }).length);
    set("nMore", F.exchanges().filter(function (x) { return x.status === "new"; }).length);
  }

  /* ---------- events ---------- */
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-act]"); if (!b) return;
    var act = b.getAttribute("data-act"), id = b.getAttribute("data-id"), v = b.getAttribute("data-v");
    if (act === "filter") { S[b.getAttribute("data-name")] = v; if (b.getAttribute("data-name") === "stockF") { [].forEach.call(b.parentNode.children, function (c) { c.setAttribute("aria-pressed", c === b); }); fillStock(); } else if (b.getAttribute("data-name") === "orderF") { [].forEach.call(b.parentNode.children, function (c) { c.setAttribute("aria-pressed", c === b); }); fillOrders(); } else { route(true); var nb = view.querySelector('[data-act="filter"][data-v="' + v + '"]'); if (nb) nb.focus(); } return; }
    if (act === "seg") { S.seg = v; S.stockF = "all"; S.added = ""; route(true); view.querySelector('[data-act="seg"][data-v="' + v + '"]').focus(); return; }
    if (act === "day") { S.day = v; refresh(); view.querySelector('[data-act="day"][data-v="' + v + '"]').focus(); return; }
    if (act === "rep") { S.rep = v; refresh(); view.querySelector('[data-act="rep"][data-v="' + v + '"]').focus(); return; }
    if (act === "order" || act === "repair" || act === "exch" || act === "cust") { openSheet(act, id); return; }
    if (act === "close") { sheet.close(); return; }
    if (act === "wa") { toast("On your own app this opens <b>WhatsApp</b> with the update typed in."); return; }
    if (act === "ostatus") { F.setStatus(id, v); S.armed = ""; refresh(); toast(id + ": <b>" + esc(stLabel(F.find(id))) + "</b>. The customer's tracking page shows it."); return; }
    if (act === "cancel") {
      if (S.armed !== "cancel:" + id) { S.armed = "cancel:" + id; refreshSheet(); setTimeout(function () { if (S.armed === "cancel:" + id) { S.armed = ""; refreshSheet(); } }, 4000); return; }
      F.setStatus(id, "cancelled"); S.armed = ""; refresh(); toast(id + " cancelled."); return;
    }
    if (act === "rstatus") {
      if (v === "collected") { var r = F.find(id); if (!r.final) F.update(function (d) { d.final[id] = r.quote; }); }
      F.setStatus(id, v); refresh(); toast(id + ": <b>" + esc(stLabel(F.find(id))) + "</b>"); return;
    }
    if (act === "rfinal") { var amt = +String(document.getElementById("rfinal").value).replace(/\D/g, ""); if (!amt) { document.getElementById("rfinal").focus(); return; } F.update(function (d) { d.final[id] = amt; }); refresh(); toast("Final bill saved: <b>" + money(amt) + "</b>"); return; }
    if (act === "xstatus") { F.setStatus(id, v); refresh(); toast(id + ": <b>" + ST[v] + "</b>"); return; }
    if (act === "xaccept") { var xa = +String(document.getElementById("xamt").value).replace(/\D/g, ""); if (!xa) { document.getElementById("xamt").focus(); return; } F.update(function (d) { d.exAmt[id] = xa; d.status[id] = "accepted"; }); refresh(); toast(id + " accepted at <b>" + money(xa) + "</b>"); return; }
    if (act === "qty") {
      var k = b.getAttribute("data-key"), dd = +b.getAttribute("data-d"), pid = k.split("|")[0], p0 = F.product(pid), vk = k.split("|")[1];
      var cur = p0.variants.filter(function (x) { return x.key === vk; })[0].qty;
      F.update(function (d) { d.qty[k] = Math.max(0, cur + dd); });
      var el = document.getElementById("pd-" + pid), fid = b.id; S.open[pid] = true;
      var tmp = document.createElement("div"); tmp.innerHTML = prodHTML(F.product(pid)); el.parentNode.replaceChild(tmp.firstChild, el);
      var nf = document.getElementById(fid); if (nf && !nf.disabled) nf.focus(); else { var alt = document.getElementById(fid.replace(/^qm/, "qp")); if (alt) alt.focus(); }
      badges(); return;
    }
    if (act === "reset") {
      if (S.armed !== "reset") { S.armed = "reset"; route(true); view.querySelector('[data-act="reset"]').focus(); setTimeout(function () { if (S.armed === "reset") { S.armed = ""; if (parts()[0] === "settings") route(true); } }, 4000); return; }
      F.reset(); S.armed = ""; S.added = ""; route(true); toast("Demo data cleared."); return;
    }
  });
  document.addEventListener("change", function (e) {
    var t = e.target, act = t.getAttribute("data-act");
    if (act === "hide") { var id = t.getAttribute("data-id"), on = t.checked; F.update(function (d) { if (on) delete d.hidden[id]; else d.hidden[id] = true; }); refresh(); toast(on ? "Showing on your website." : "Hidden from your website."); return; }
    if (act === "price" || act === "uprice") {
      var n = +String(t.value).replace(/\D/g, ""), key = t.getAttribute("data-key"), uid = t.getAttribute("data-id");
      if (!(n >= 100)) { t.setAttribute("aria-invalid", "true"); toast("Enter a price of at least \u20B9100."); return; }
      t.removeAttribute("aria-invalid");
      F.update(function (d) { if (act === "price") d.price[key] = n; else d.usedPrice[uid] = n; });
      refresh(); toast("Price set to <b>" + money(n) + "</b>. Your website shows it now."); return;
    }
    if (act === "ustatus") { var u = t.getAttribute("data-id"), sv = t.value; F.update(function (d) { d.usedStatus[u] = sv; }); refresh(); toast(sv === "available" ? "Back on sale on your website." : "Shows as sold out on your website."); return; }
    var k = t.getAttribute("data-in");
    if (k) { IN[k] = t.type === "checkbox" ? t.checked : t.value; if (k === "hex") { var c = SWATCH.filter(function (x) { return x[1] === t.value; })[0]; if (c) IN.colour = c[0]; } if (k === "hex" || k === "grade") { intake(); var f = view.querySelector('[data-in="' + k + '"]:checked'); if (f) f.focus(); } }
  });
  document.addEventListener("toggle", function (e) { var d = e.target; if (d.classList && d.classList.contains("prod")) S.open[d.getAttribute("data-pid")] = d.open; }, true);
  document.addEventListener("input", function (e) {
    var t = e.target;
    if (t.id === "oq") { S.orderQ = t.value; fillOrders(); return; }
    if (t.id === "sq") { S.stockQ = t.value; fillStock(); return; }
    if (t.id === "cq") { S.custQ = t.value; fillCustomers(); return; }
    var k = t.getAttribute("data-in");
    if (k && t.type !== "radio" && t.type !== "checkbox") {
      IN[k] = t.value;
      if (k === "batt") { var bt = +t.value; document.getElementById("battPrev").innerHTML = bt >= 50 && bt <= 100 ? "Customers will see: " + F.batt(bt, true) + " " + esc(F.battLabel(bt)) : "Customers see a battery meter for this number."; }
    }
  });
  document.addEventListener("submit", function (e) {
    if (e.target.id === "inForm") { e.preventDefault(); saveIntake(); }
    if (e.target.id === "setForm") { e.preventDefault(); saveSettings(); }
  });
  window.addEventListener("hashchange", function () {
    if (!/^#\//.test(location.hash) && location.hash) return;
    if (sheet.open) sheet.close();
    route(); window.scrollTo(0, 0);
    var h = view.querySelector("h1"); if (h) h.focus({ preventScroll: true });
  });
  window.addEventListener("storage", function (e) { if (e.key === F.KEY || e.key === null) refresh(); });
  document.querySelector(".skip").addEventListener("click", function (e) { e.preventDefault(); view.focus(); });

  document.getElementById("obarDate").textContent = F.fmtDay(F.iso(F.day(0)), false) + " \u00B7 Owner's view";
  route();
})();
