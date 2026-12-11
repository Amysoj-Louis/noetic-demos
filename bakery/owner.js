(function () {
  "use strict";
  var T = window.TO;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  var monNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var STATUS = {
    "new": { label: "To bake", cls: "st-new" },
    baked: { label: "Baked", cls: "st-baked" },
    out: { label: "Out for delivery", cls: "st-out" },
    ready: { label: "Ready for pickup", cls: "st-out" },
    done: { label: "Handed over", cls: "st-done" }
  };
  var today = T.isoDay(0);

  function loadStatus() { try { return JSON.parse(localStorage.getItem(T.STATUS_KEY)) || {}; } catch (e) { return {}; } }
  function saveStatus(s) { try { localStorage.setItem(T.STATUS_KEY, JSON.stringify(s)); } catch (e) {} }

  function allOrders() {
    var st = loadStatus();
    var list = T.seedOrders().concat(T.loadPlaced());
    list.forEach(function (o) { if (st[o.id]) o.status = st[o.id]; });
    var slotIdx = function (s) { return T.SLOTS.indexOf(s); };
    return list.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : slotIdx(a.slot) - slotIdx(b.slot); });
  }

  function dayLabel(iso) {
    var d = T.fromIso(iso);
    var off = Math.round((d - T.fromIso(today)) / 864e5);
    var pre = off === 0 ? "Today, " : off === 1 ? "Tomorrow, " : "";
    return pre + dayNames[d.getDay()] + " " + d.getDate() + " " + monNames[d.getMonth()];
  }

  function card(o) {
    var f = T.FLAVOURS.find(function (x) { return x.id === o.flavour; });
    var s = T.STYLES.find(function (x) { return x.id === o.style; });
    var a = T.AREAS.find(function (x) { return x.id === o.area; });
    var st = STATUS[o.status] || STATUS["new"];
    var full = o.paid >= o.total;
    var pay = full
      ? '<span class="pill paid">Paid in full ' + T.rupees(o.paid) + "</span>"
      : '<span class="pill adv">Advance ' + T.rupees(o.paid) + ", " + T.rupees(o.total - o.paid) + " due</span>";
    var extras = (o.extras || []).map(function (id) {
      var x = T.EXTRAS.find(function (e) { return e.id === id; });
      return x ? x.name : "";
    }).filter(Boolean);
    var next = "";
    if (o.status === "new") next = '<button type="button" class="btn btn-primary btn-sm" aria-describedby="h-' + o.id + '" data-id="' + o.id + '" data-to="baked">Mark baked</button>';
    else if (o.status === "baked") next = o.mode === "delivery"
      ? '<button type="button" class="btn btn-primary btn-sm" aria-describedby="h-' + o.id + '" data-id="' + o.id + '" data-to="out">Out for delivery</button>'
      : '<button type="button" class="btn btn-primary btn-sm" aria-describedby="h-' + o.id + '" data-id="' + o.id + '" data-to="ready">Ready for pickup</button>';
    else if (o.status === "out" || o.status === "ready") next = '<button type="button" class="btn btn-ghost btn-sm" aria-describedby="h-' + o.id + '" data-id="' + o.id + '" data-to="done">Mark handed over</button>';
    else next = '<button type="button" class="btn btn-ghost btn-sm" aria-describedby="h-' + o.id + '" data-id="' + o.id + '" data-to="new">Undo</button>';

    return '<article class="order' + (o.seeded ? "" : " new-order") + '" aria-labelledby="h-' + o.id + '">' +
      '<div class="order-top"><div><h3 id="h-' + o.id + '">' + esc(o.slot) + " &middot; " + esc(o.name) + "</h3>" +
      '<span class="small muted">' + o.id + (o.seeded ? "" : " &middot; <strong style=\"color:var(--rose-dark)\">New from website</strong>") + "</span></div>" +
      '<span class="pill ' + st.cls + '">' + st.label + "</span></div>" +
      "<dl>" +
      "<dt>Cake</dt><dd>" + esc(f ? f.name : o.flavour) + ", " + T.weightLabel(o.weight) + (o.eggless ? ", eggless" : ", with egg") + "</dd>" +
      "<dt>Design</dt><dd>" + esc(s ? s.name : "") + "</dd>" +
      "<dt>Message</dt><dd>" + (o.message ? "&ldquo;" + esc(o.message) + "&rdquo;" : '<span class="muted">None</span>') + "</dd>" +
      (extras.length ? "<dt>Treats</dt><dd>" + esc(extras.join(", ")) + "</dd>" : "") +
      "<dt>" + (o.mode === "delivery" ? "Delivery" : "Pickup") + "</dt><dd>" + (o.mode === "delivery" ? esc(a ? a.name : "") : "From the kitchen") + "</dd>" +
      (o.photo ? '<dt>Reference</dt><dd><img class="ref" src="' + o.photo + '" width="56" height="56" alt="Reference photo from ' + esc(o.name) + '"></dd>' : "") +
      "<dt>Payment</dt><dd>" + pay + ' <span class="small muted">' + (o.payMethod === "card" ? "Card" : "UPI") + "</span></dd>" +
      "</dl>" +
      '<div class="order-actions">' + next + "</div></article>";
  }

  function render() {
    var list = allOrders();
    var todays = list.filter(function (o) { return o.date === today; });
    var upcoming = list.filter(function (o) { return o.date > today; });

    $("#today-line").textContent = dayLabel(today);
    var hr = new Date().getHours();
    $("#greet").textContent = (hr < 12 ? "Good morning" : hr < 17 ? "Good afternoon" : "Good evening") + ", Thenmozhi";
    var collected = list.filter(function (o) { return o.date >= today; }).reduce(function (t, o) { return t + o.paid; }, 0);
    var due = list.filter(function (o) { return o.date >= today; }).reduce(function (t, o) { return t + (o.total - o.paid); }, 0);
    var toBake = todays.filter(function (o) { return o.status === "new"; }).length;
    $("#stats").innerHTML =
      '<div class="stat"><b>' + todays.length + "</b><span>Cakes today</span></div>" +
      '<div class="stat"><b>' + toBake + "</b><span>Still to bake</span></div>" +
      '<div class="stat"><b>' + T.rupees(due) + "</b><span>Balance to collect</span></div>";

    // Capacity: next 7 days
    var cap = "";
    for (var i = 0; i < 7; i++) {
      var iso = T.isoDay(i);
      var n = list.filter(function (o) { return o.date === iso; }).length;
      var pct = Math.min(100, Math.round((n / T.CAKES_PER_DAY) * 100));
      var d = T.fromIso(iso);
      var isFull = n >= T.CAKES_PER_DAY;
      cap += '<div class="cap-day" role="img" aria-label="' + dayLabel(iso) + ": " + n + " of " + T.CAKES_PER_DAY + " cakes" + (isFull ? ", full" : "") + '">' +
        '<span class="cap-num">' + n + "/" + T.CAKES_PER_DAY + "</span>" +
        '<div class="cap-bar"><div class="cap-fill' + (isFull ? " full" : "") + '" style="height:' + pct + '%"></div></div>' +
        "<span>" + (i === 0 ? "Today" : dayNames[d.getDay()].slice(0, 3)) + "<br>" + d.getDate() + "</span></div>";
    }
    $("#cap").innerHTML = cap;
    $("#cap-note").textContent = "Limit " + T.CAKES_PER_DAY + " cakes a day. Full days close on the website by themselves, so customers pick the next open date. Advances collected for upcoming orders: " + T.rupees(collected) + ".";

    $("#panel-today").innerHTML = todays.length
      ? '<div class="orders">' + todays.map(card).join("") + "</div>"
      : '<p class="empty">No cakes today.</p>';

    var byDay = {};
    upcoming.forEach(function (o) { (byDay[o.date] = byDay[o.date] || []).push(o); });
    var days = Object.keys(byDay).sort();
    $("#panel-up").innerHTML = days.length ? days.map(function (iso) {
      return '<h3 class="day-title">' + dayLabel(iso) + ' <span class="small muted">(' + byDay[iso].length + " of " + T.CAKES_PER_DAY + ")</span></h3>" +
        '<div class="orders">' + byDay[iso].map(card).join("") + "</div>";
    }).join("") : '<p class="empty">No upcoming orders.</p>';
  }

  // Tabs
  var tabs = [$("#tab-today"), $("#tab-up")];
  function select(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      $("#" + t.getAttribute("aria-controls")).hidden = !on;
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { select(t); });
    t.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); select(tabs[(i + 1) % 2], true); }
    });
  });

  var toastTimer;
  function toast(text) {
    var t = $("#toast");
    t.textContent = text;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); }, 3000);
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-to]");
    if (!b) return;
    var st = loadStatus();
    st[b.dataset.id] = b.dataset.to;
    saveStatus(st);
    render();
    var again = document.querySelector('button[data-id="' + b.dataset.id + '"]');
    if (again) again.focus();
    var lbl = STATUS[b.dataset.to].label;
    toast(b.dataset.id + ": " + (b.dataset.to === "new" ? "moved back to To bake" : lbl) + (b.dataset.to === "out" ? ". The customer gets a message." : "."));
  });

  $("#reset").addEventListener("click", function () {
    try { localStorage.removeItem(T.STORE_KEY); localStorage.removeItem(T.STATUS_KEY); } catch (e) {}
    render();
    toast("Demo orders reset.");
  });

  // If a website order exists, open Upcoming so it is easy to find.
  render();
  if (T.loadPlaced().length) select(tabs[1]);
})();
