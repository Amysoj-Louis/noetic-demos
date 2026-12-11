/* Rangsaaz Atelier demo: owner's dashboard. Seeded rows plus anything placed on index.html in this browser. */
(function () {
  var inr = RS.inr, T = RS.today();
  var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function ago(n, h) { var d = RS.addDays(T, -n); d.setHours(h || 11, 20); return d.toISOString(); }
  function fmt(isoStr) { var d = new Date(isoStr); return d.getDate() + " " + MON[d.getMonth()]; }
  function fmtTime(isoStr) { var d = new Date(isoStr); var h = d.getHours(), m = d.getMinutes(); return fmt(isoStr) + ", " + ((h % 12) || 12) + ":" + (m < 10 ? "0" : "") + m + (h < 12 ? " am" : " pm"); }
  function it(id, size, qty) { var p = RS.find(id); return { id: id, name: p.name, size: size, qty: qty || 1, price: p.price }; }
  function tot(items, pay) { var s = items.reduce(function (a, l) { return a + l.price * l.qty; }, 0); return s + (s >= 2999 ? 0 : 149) + (pay === "COD" ? 49 : 0); }

  var seedOrders = [
    { no: "RS-418207", at: ago(0, 10), name: "Ananya Mehta", city: "Pune", state: "Maharashtra", items: [it("kesar-saree", "Free size")], pay: "UPI", status: "new" },
    { no: "RS-418166", at: ago(1, 18), name: "Ritika Sharma", city: "Jaipur", state: "Rajasthan", items: [it("gulnar-kurta", "M"), it("basant-kurta", "M")], pay: "COD", status: "new" },
    { no: "RS-418031", at: ago(2, 13), name: "Pooja Iyer", city: "Chennai", state: "Tamil Nadu", items: [it("haldi-lehenga", "S")], pay: "Card", status: "stitched" },
    { no: "RS-417952", at: ago(4, 16), name: "Kavya Agarwal", city: "Delhi", state: "Delhi", items: [it("phool-coord", "S", 2)], pay: "UPI", status: "shipped" },
    { no: "RS-417880", at: ago(6, 12), name: "Sneha Rathore", city: "Udaipur", state: "Rajasthan", items: [it("neelam-saree", "Free size")], pay: "UPI", status: "shipped" },
    { no: "RS-417801", at: ago(9, 20), name: "Meera Joshi", city: "Ahmedabad", state: "Gujarat", items: [it("mehfil-kurta", "L")], pay: "COD", status: "shipped" }
  ];
  seedOrders.forEach(function (o) { o.total = tot(o.items, o.pay); });

  /* Seed rentals: one booking per run of booked days in data.js */
  var people = ["Nidhi Kothari", "Isha Choudhary", "Aditi Singh", "Tanvi Jain", "Riya Saxena", "Simran Gill", "Priya Bansal", "Khushi Goyal", "Divya Rao", "Neha Tiwari", "Shruti Vyas", "Muskan Arora", "Payal Shekhawat", "Aarti Malhotra", "Sakshi Gupta", "Bhavna Soni", "Ira Kapoor", "Jhanvi Purohit"];
  var seedRentals = [], pi = 0;
  RS.rentals.forEach(function (r) {
    var runs = [], b = r.booked.slice().sort(function (a, c) { return a - c; });
    b.forEach(function (n) { var last = runs[runs.length - 1]; if (last && n === last[0] + last[1]) last[1]++; else runs.push([n, 1]); });
    runs.forEach(function (run, k) {
      var rent = r.perDay * run[1], adv = Math.round(rent / 2);
      seedRentals.push({ no: "RN-" + (52010 + pi * 37), at: ago(3 + (pi % 9), 15), outfit: r.id, name: r.name, size: r.sizes[k % r.sizes.length], date: RS.iso(RS.addDays(T, run[0])), days: run[1],
        customer: people[pi % people.length], occasion: ["Wedding", "Reception", "Sangeet", "Engagement"][pi % 4], pickup: k % 2 ? "Delivery in Jaipur" : "Store pickup",
        pay: pi % 3 ? "UPI" : "Card", rent: rent, advance: adv, deposit: r.deposit, paid: adv + r.deposit, balance: rent - adv });
      pi++;
    });
  });

  var seedEnq = [
    { no: "MM-90412", at: ago(1, 12), name: "Harshita Rawat", type: "Lehenga", by: RS.iso(RS.addDays(T, 40)), notes: "Mint green, light work, for my sister's sangeet. Budget around 30k.", m: { Bust: "34", Waist: "28", Hip: "38", Shoulder: "14", Length: "41", Sleeve: "" } },
    { no: "MM-90388", at: ago(3, 17), name: "Vandana Pareek", type: "Saree blouse", by: RS.iso(RS.addDays(T, 12)), notes: "Boat neck, elbow sleeve, for a Kanjivaram I already have.", m: { Bust: "38", Waist: "33", Hip: "", Shoulder: "15", Length: "15", Sleeve: "11" } }
  ];

  var D, ORDERS, RENTALS, ENQ;
  function loadAll() {
    D = RS.load();
    ORDERS = D.orders.map(function (o) { o.mine = true; return o; }).concat(seedOrders);
    ORDERS.forEach(function (o) { if (D.status[o.no]) o.status = D.status[o.no]; });
    RENTALS = D.rentals.map(function (r) { r.mine = true; return r; }).concat(seedRentals);
    ENQ = D.enquiries.map(function (q) { q.mine = true; return q; }).concat(seedEnq);
  }

  function stats() {
    var newC = ORDERS.filter(function (o) { return o.status === "new"; }).length;
    var toShip = ORDERS.filter(function (o) { return o.status !== "shipped"; }).length;
    var in30 = RENTALS.filter(function (r) { var d = new Date(r.date + "T00:00:00"); return d >= T && d <= RS.addDays(T, 30); }).length;
    var rec = payments().reduce(function (a, p) { return a + (p.received ? p.amount : 0); }, 0);
    document.getElementById("stats").innerHTML =
      '<div class="stat"><b>' + newC + '</b><span>New orders</span></div>' +
      '<div class="stat"><b>' + toShip + '</b><span>Still to ship</span></div>' +
      '<div class="stat"><b>' + in30 + '</b><span>Rentals in next 30 days</span></div>' +
      '<div class="stat"><b>' + inr(rec) + '</b><span>Payments received</span></div>';
  }

  function orders() {
    var el = document.getElementById("p-orders");
    el.innerHTML = '<h2 class="sr">Orders</h2>' + ORDERS.map(function (o) {
      return '<article class="ocard"><div class="top"><span class="id">' + o.no + (o.mine ? ' <span class="badge you">You</span>' : '') + '</span><span class="badge ' + o.status + '">' + o.status + '</span></div>' +
        '<div class="meta">' + fmtTime(o.at) + ' &middot; ' + esc(o.name) + ', ' + esc(o.city) + '</div>' +
        '<ul style="margin:8px 0;padding-left:18px;font-size:.9rem">' + o.items.map(function (l) { return '<li>' + esc(l.name) + ', ' + esc(l.size) + (l.qty > 1 ? ' &times; ' + l.qty : '') + '</li>'; }).join("") + '</ul>' +
        '<div class="top"><b>' + inr(o.total) + '</b><span class="meta">' + (o.pay === "COD" ? "Cash on delivery" : "Paid by " + o.pay) + '</span></div>' +
        '<div class="status-row" role="group" aria-label="Status for ' + o.no + '">' + ["new", "stitched", "shipped"].map(function (s) {
          return '<button type="button" data-no="' + o.no + '" data-st="' + s + '" aria-pressed="' + (o.status === s) + '">' + s.charAt(0).toUpperCase() + s.slice(1) + '</button>';
        }).join("") + '</div></article>';
    }).join("");
  }

  var cm = { y: T.getFullYear(), m: T.getMonth() };
  function rentals() {
    var el = document.getElementById("p-rentals"), first = new Date(cm.y, cm.m, 1), n = new Date(cm.y, cm.m + 1, 0).getDate(), lead = (first.getDay() + 6) % 7;
    var html = '<h2 class="sr">Rentals calendar</h2><div class="cal-head" style="margin-bottom:10px"><button type="button" class="day" style="aspect-ratio:auto;width:44px;height:44px" id="mPrev" aria-label="Previous month">&lsaquo;</button><b style="font-family:var(--serif);font-size:1.3rem" aria-live="polite">' + MONTHS[cm.m] + ' ' + cm.y + '</b><button type="button" class="day" style="aspect-ratio:auto;width:44px;height:44px" id="mNext" aria-label="Next month">&rsaquo;</button></div>' +
      '<div class="legend" style="margin:0 0 12px"><span><i style="background:#e9c9cf"></i>Booked</span><span><i style="background:var(--maroon)"></i>Booked by you (demo)</span><span><i style="outline:2px solid var(--gold);background:var(--ivory)"></i>Today</span></div><div class="owner-cols">';
    RS.rentals.forEach(function (r) {
      var map = {};
      RENTALS.filter(function (x) { return x.outfit === r.id; }).forEach(function (x) {
        for (var i = 0; i < x.days; i++) map[RS.iso(RS.addDays(new Date(x.date + "T00:00:00"), i))] = x;
      });
      var cells = ["M", "T", "W", "T", "F", "S", "S"].map(function (d) { return '<span class="dw" aria-hidden="true">' + d + '</span>'; }).join("");
      for (var i = 0; i < lead; i++) cells += "<span style='background:none'></span>";
      var count = 0;
      for (var d = 1; d <= n; d++) {
        var key = RS.iso(new Date(cm.y, cm.m, d)), x = map[key];
        if (x) count++;
        cells += '<span class="' + (x ? (x.mine ? "yu" : "bk") : "") + (key === RS.iso(T) ? " td" : "") + '" title="' + (x ? esc(x.customer) + ", " + x.no : "Free") + '">' + d + '</span>';
      }
      var upcoming = RENTALS.filter(function (x) { return x.outfit === r.id && new Date(x.date + "T00:00:00") >= T; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; }).slice(0, 3);
      html += '<article class="ocard"><div class="top"><span class="id">' + r.name + '</span><span class="meta">' + count + ' day' + (count === 1 ? "" : "s") + ' booked</span></div>' +
        '<div class="mini-cal" role="img" aria-label="' + r.name + ': ' + count + ' days booked in ' + MONTHS[cm.m] + '">' + cells + '</div>' +
        '<div style="margin-top:10px">' + (upcoming.length ? upcoming.map(function (x) {
          return '<div class="pay-row"><span>' + fmt(x.date + "T00:00:00") + (x.days > 1 ? ' (' + x.days + ' days)' : '') + ' &middot; ' + esc(x.customer) + (x.mine ? ' <span class="badge you">You</span>' : '') + '<br><span class="meta">' + x.no + ', size ' + esc(x.size) + ', ' + esc(x.pickup) + '</span></span><span style="text-align:right"><b>' + inr(x.balance) + '</b><br><span class="meta">due at pickup</span></span></div>';
        }).join("") : '<p class="meta">No upcoming bookings.</p>') + '</div></article>';
    });
    el.innerHTML = html + '</div>';
  }

  function payments() {
    var list = [];
    ORDERS.forEach(function (o) {
      var cod = o.pay === "COD";
      list.push({ at: o.at, what: "Order " + o.no + ", " + o.name, via: cod ? "Cash on delivery" : o.pay, amount: o.total, received: !cod || o.status === "shipped", mine: o.mine });
    });
    RENTALS.forEach(function (r) {
      list.push({ at: r.at, what: "Rental " + r.no + ", advance + deposit", via: r.pay, amount: r.paid, received: true, mine: r.mine, dep: r.deposit });
    });
    return list.sort(function (a, b) { return a.at < b.at ? 1 : -1; });
  }
  function paymentsView() {
    var p = payments(), got = 0, pend = 0, dep = 0, by = {};
    p.forEach(function (x) { if (x.received) { got += x.amount; by[x.via] = (by[x.via] || 0) + x.amount; } else pend += x.amount; if (x.dep) dep += x.dep; });
    document.getElementById("p-payments").innerHTML = '<h2 class="sr">Payments</h2>' +
      '<div class="ocard"><div class="pay-row"><span>Received</span><b>' + inr(got) + '</b></div>' +
      Object.keys(by).map(function (k) { return '<div class="pay-row"><span class="meta">by ' + k + '</span><span>' + inr(by[k]) + '</span></div>'; }).join("") +
      '<div class="pay-row"><span>Cash on delivery still to collect</span><b>' + inr(pend) + '</b></div>' +
      '<div class="pay-row" style="border:0"><span>Rental deposits held (to refund on return)</span><b>' + inr(dep) + '</b></div></div>' +
      '<div class="ocard">' + p.map(function (x) {
        return '<div class="pay-row"><span>' + esc(x.what) + (x.mine ? ' <span class="badge you">You</span>' : '') + '<br><span class="meta">' + fmtTime(x.at) + ' &middot; ' + x.via + '</span></span><span style="text-align:right"><b>' + inr(x.amount) + '</b><br><span class="badge ' + (x.received ? "shipped" : "new") + '">' + (x.received ? "Received" : "Pending") + '</span></span></div>';
      }).join("") + '</div>';
  }

  function enquiries() {
    document.getElementById("p-enq").innerHTML = '<h2 class="sr">Stitching enquiries</h2>' + ENQ.map(function (q) {
      var m = Object.keys(q.m).filter(function (k) { return q.m[k]; }).map(function (k) { return k + " " + esc(q.m[k]) + '"'; }).join(", ");
      return '<article class="ocard"><div class="top"><span class="id">' + q.no + (q.mine ? ' <span class="badge you">You</span>' : '') + '</span><span class="meta">' + fmtTime(q.at) + '</span></div>' +
        '<p style="margin:6px 0"><b>' + esc(q.name) + '</b> &middot; ' + esc(q.type) + (q.by ? ' &middot; needed by ' + fmt(q.by + "T00:00:00") : '') + '</p>' +
        '<p class="meta" style="margin:0 0 6px">' + (m || "Measurements: will take on call") + '</p>' +
        (q.notes ? '<p style="margin:0;font-size:.9rem">' + esc(q.notes) + '</p>' : '') + '</article>';
    }).join("");
  }

  function all() { loadAll(); stats(); orders(); rentals(); paymentsView(); enquiries(); }

  /* Tabs */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  function select(tab) {
    tabs.forEach(function (t) { var on = t === tab; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; document.getElementById(t.getAttribute("aria-controls")).hidden = !on; });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { select(t); });
    t.addEventListener("keydown", function (e) {
      var j = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : null; if (j == null) return;
      var nt = tabs[(j + tabs.length) % tabs.length]; select(nt); nt.focus();
    });
  });

  document.getElementById("main").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.dataset.st) {
      var d = RS.load(); d.status[b.dataset.no] = b.dataset.st; RS.save(d); all();
      var again = document.querySelector('[data-no="' + b.dataset.no + '"][data-st="' + b.dataset.st + '"]'); if (again) again.focus();
      var t = document.getElementById("toast"); t.textContent = b.dataset.no + " marked " + b.dataset.st + ". On your own site the customer gets an SMS."; t.classList.add("show"); setTimeout(function () { t.classList.remove("show"); }, 2600);
      return;
    }
    if (b.id === "mPrev" || b.id === "mNext") { var nd = new Date(cm.y, cm.m + (b.id === "mNext" ? 1 : -1), 1); cm.y = nd.getFullYear(); cm.m = nd.getMonth(); rentals(); document.getElementById(b.id).focus(); return; }
    if (b.id === "resetBtn") { localStorage.removeItem("rangsaaz_demo_v1"); all(); }
  });

  document.getElementById("todayLbl").textContent = T.getDate() + " " + MON[T.getMonth()] + " " + T.getFullYear();
  window.addEventListener("storage", all);
  all();
})();
