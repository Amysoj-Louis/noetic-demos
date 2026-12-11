(function () {
  "use strict";
  var T = window.TO;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };

  var state = {
    flavour: "truffle", weight: 1, eggless: false, style: "simple", message: "",
    photo: "", extras: [], mode: "delivery", area: "", address: "", date: "", slot: ""
  };
  var current = null; // order being paid for

  /* ---------- Fill placeholders in static copy ---------- */
  var minFee = Math.min.apply(null, T.AREAS.map(function (a) { return a.fee; }));
  var fill = {
    "{eggless}": T.rupees(T.EGGLESS_PER_HALF_KG),
    "{photo}": T.rupees(T.STYLES[1].flat),
    "{theme}": T.rupees(T.STYLES[2].perKg),
    "{minfee}": T.rupees(minFee)
  };
  $$("#egg-note, .note-box p, label[for=mode-delivery] span").forEach(function (el) {
    var h = el.innerHTML;
    Object.keys(fill).forEach(function (k) { h = h.split(k).join(fill[k]); });
    el.innerHTML = h;
  });
  $("#fee-list").textContent = T.AREAS.map(function (a) { return a.name + " " + T.rupees(a.fee); }).join(", ") + ". Pickup is free.";
  $("#eggless-hint").textContent = "(+" + T.rupees(T.EGGLESS_PER_HALF_KG) + " per half kg)";

  /* ---------- Menu ---------- */
  function renderMenu(eggless) {
    $("#flavour-cards").innerHTML = T.FLAVOURS.map(function (f) {
      var rows = T.WEIGHTS.map(function (w) {
        return "<tr><th scope=\"row\">" + T.weightLabel(w) + "</th><td>" + T.rupees(T.cakePrice(f.id, w, eggless, "simple")) + "</td></tr>";
      }).join("");
      return '<article class="card"><img src="' + f.img + '" width="800" height="500" loading="lazy" alt="' + esc(f.name) + ' cake">' +
        '<div class="card-body"><h3>' + esc(f.name) + '</h3><p class="muted small" style="margin:0">' + esc(f.note) + "</p>" +
        (eggless ? '<span class="tag" style="align-self:flex-start">Eggless</span>' : "") +
        '<table class="price-table"><caption class="visually-hidden">' + esc(f.name) + (eggless ? " eggless" : "") + " prices by weight</caption>" + rows + "</table>" +
        '<a class="btn btn-ghost btn-sm" style="margin-top:.6rem" href="#order" data-pick="' + f.id + '">Order this cake</a></div></article>';
    }).join("");
  }
  renderMenu(false);
  $$(".toggle button").forEach(function (b) {
    b.addEventListener("click", function () {
      $$(".toggle button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      renderMenu(b.dataset.egg === "eggless");
    });
  });
  $("#flavour-cards").addEventListener("click", function (e) {
    var a = e.target.closest("[data-pick]");
    if (!a) return;
    var r = $("#fl-" + a.dataset.pick);
    if (r) { r.checked = true; r.dispatchEvent(new Event("change", { bubbles: true })); }
    var eg = $('.toggle button[aria-pressed="true"]').dataset.egg === "eggless";
    $("#eggless").checked = eg; state.eggless = eg; update();
  });

  $("#extra-cards").innerHTML = T.EXTRAS.map(function (x) {
    return '<article class="card"><img src="' + x.img + '" width="800" height="500" loading="lazy" alt="' + esc(x.name) + '">' +
      '<div class="card-body"><span class="tag" style="align-self:flex-start">' + esc(x.group) + "</span><h3>" + esc(x.name) + '</h3><p class="muted small" style="margin:0">' + esc(x.note) +
      '</p><div class="row-price"><strong>' + T.rupees(x.price) + '</strong><a class="btn btn-ghost btn-sm" href="#order" data-extra="' + x.id + '">Add to order</a></div></div></article>';
  }).join("");
  $("#extra-cards").addEventListener("click", function (e) {
    var a = e.target.closest("[data-extra]");
    if (!a) return;
    var c = $("#ex-" + a.dataset.extra);
    if (c && !c.checked) { c.checked = true; c.dispatchEvent(new Event("change", { bubbles: true })); }
    toast(a.closest(".card").querySelector("h3").textContent + " added to your order.");
  });

  /* ---------- Builder controls ---------- */
  $("#flavour-choices").innerHTML = T.FLAVOURS.map(function (f) {
    return '<div class="choice flavour-choice"><input type="radio" name="flavour" id="fl-' + f.id + '" value="' + f.id + '"' + (f.id === state.flavour ? " checked" : "") + ">" +
      '<label for="fl-' + f.id + '"><img src="' + f.img.replace("w=800", "w=160") + '" width="52" height="52" loading="lazy" alt=""><span class="txt"><b>' + esc(f.name) +
      '</b><span>from ' + T.rupees(f.prices[0]) + " for half kg</span></span></label></div>";
  }).join("");

  $("#weight-choices").innerHTML = T.WEIGHTS.map(function (w) {
    var id = "w-" + String(w).replace(".", "-");
    return '<div class="choice center"><input type="radio" name="weight" id="' + id + '" value="' + w + '"' + (w === state.weight ? " checked" : "") + '><label for="' + id + '"><b>' + (w === 0.5 ? "&frac12;" : w) + ' kg</b><span data-wprice="' + w + '"></span></label></div>';
  }).join("");

  $("#style-choices").innerHTML = T.STYLES.map(function (s) {
    var add = s.flat ? "+" + T.rupees(s.flat) : s.perKg ? "+" + T.rupees(s.perKg) + " per kg" : "Included";
    return '<div class="choice"><input type="radio" name="style" id="st-' + s.id + '" value="' + s.id + '"' + (s.id === state.style ? " checked" : "") + '><label for="st-' + s.id + '"><b>' + esc(s.name) + " &middot; " + add + "</b><span>" + esc(s.note) + "</span></label></div>";
  }).join("");

  $("#extra-choices").innerHTML = T.EXTRAS.map(function (x) {
    return '<div class="extra"><img src="' + x.img.replace("w=800", "w=160") + '" width="48" height="48" loading="lazy" alt=""><label for="ex-' + x.id + '">' + esc(x.name) + "<span>" + T.rupees(x.price) + '</span></label><input type="checkbox" id="ex-' + x.id + '" name="extras" value="' + x.id + '"></div>';
  }).join("");

  var areaSel = $("#area");
  areaSel.innerHTML = '<option value="">Choose your area</option>' + T.AREAS.map(function (a) {
    return '<option value="' + a.id + '">' + esc(a.name) + " (" + T.rupees(a.fee) + ")</option>";
  }).join("");

  // Dates: next 10 days from tomorrow; the first two are fully booked to show capacity.
  var dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var monNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var dates = [];
  for (var i = 1; i <= 10; i++) dates.push(T.isoDay(i));
  $("#date-choices").innerHTML = dates.map(function (iso, idx) {
    var d = T.fromIso(iso);
    var full = idx < 2;
    var few = idx === 3;
    var status = full ? '<span class="full">Fully booked</span>' : few ? '<span class="few">2 left</span>' : "<span>" + monNames[d.getMonth()] + "</span>";
    var aria = dayNames[d.getDay()] + " " + d.getDate() + " " + monNames[d.getMonth()] + (full ? ", fully booked" : few ? ", 2 cakes left" : "");
    return '<div class="choice"><input type="radio" name="date" id="d-' + iso + '" value="' + iso + '"' + (full ? " disabled" : "") + ' aria-label="' + aria + '"><label for="d-' + iso + '"><span>' + dayNames[d.getDay()] + "</span><b>" + d.getDate() + "</b>" + status + "</label></div>";
  }).join("");

  $("#slot-choices").innerHTML = T.SLOTS.map(function (s, i) {
    return '<div class="choice center"><input type="radio" name="slot" id="sl-' + i + '" value="' + s + '"><label for="sl-' + i + '"><b>' + s + "</b></label></div>";
  }).join("");

  /* ---------- Pricing ---------- */
  function lines(o) {
    var f = T.FLAVOURS.find(function (x) { return x.id === o.flavour; });
    var s = T.STYLES.find(function (x) { return x.id === o.style; });
    var base = T.cakePrice(o.flavour, o.weight, false, "simple");
    var out = [[f.name + ", " + T.weightLabel(o.weight), base]];
    if (o.eggless) out.push(["Eggless", T.EGGLESS_PER_HALF_KG * (o.weight / 0.5)]);
    if (s.flat || s.perKg) out.push([s.name, s.flat + s.perKg * o.weight]);
    o.extras.forEach(function (id) {
      var x = T.EXTRAS.find(function (e) { return e.id === id; });
      out.push([x.name, x.price]);
    });
    if (o.mode === "delivery") {
      var a = T.AREAS.find(function (x) { return x.id === o.area; });
      out.push([a ? "Delivery to " + a.name : "Delivery (choose area)", a ? a.fee : 0]);
    } else {
      out.push(["Pickup, Saibaba Colony", 0]);
    }
    return out;
  }
  function total(o) { return lines(o).reduce(function (t, l) { return t + l[1]; }, 0); }
  function linesHtml(o) {
    return lines(o).map(function (l) {
      return "<li><span>" + esc(l[0]) + "</span><span>" + (l[1] ? T.rupees(l[1]) : "Free") + "</span></li>";
    }).join("");
  }

  function update() {
    $$("[data-wprice]").forEach(function (el) {
      el.textContent = T.rupees(T.cakePrice(state.flavour, +el.dataset.wprice, state.eggless, state.style));
    });
    var extra = [];
    if (state.message) extra.push('<li><span>Message: "' + esc(state.message) + '"</span><span></span></li>');
    if (state.date) {
      var d = T.fromIso(state.date);
      extra.push("<li><span>" + dayNames[d.getDay()] + " " + d.getDate() + " " + monNames[d.getMonth()] + (state.slot ? ", " + esc(state.slot) : "") + "</span><span></span></li>");
    }
    $("#sum-lines").innerHTML = linesHtml(state) + extra.join("");
    var t = T.rupees(total(state));
    $("#sum-total").textContent = t;
    $("#mt-total").textContent = t;
  }

  var form = $("#builder");
  form.addEventListener("change", function (e) {
    var t = e.target;
    if (t.name === "flavour") state.flavour = t.value;
    if (t.name === "weight") state.weight = +t.value;
    if (t.id === "eggless") state.eggless = t.checked;
    if (t.name === "style") state.style = t.value;
    if (t.name === "extras") state.extras = $$('input[name="extras"]:checked').map(function (c) { return c.value; });
    if (t.name === "mode") {
      state.mode = t.value;
      $("#delivery-fields").hidden = state.mode !== "delivery";
      $("#pickup-note").hidden = state.mode === "delivery";
    }
    if (t.id === "area") { state.area = t.value; clearErr(areaSel, "#area-err"); }
    if (t.name === "date") { state.date = t.value; $("#date-err").hidden = true; }
    if (t.name === "slot") { state.slot = t.value; $("#slot-err").hidden = true; }
    update();
  });

  var msg = $("#message");
  msg.addEventListener("input", function () {
    state.message = msg.value.trim();
    $("#msg-preview").textContent = state.message || "Your message appears here";
    $("#msg-count").textContent = (30 - msg.value.length) + " letters left";
    update();
  });
  $("#address").addEventListener("input", function (e) { state.address = e.target.value.trim(); if (state.address) clearErr(e.target, "#addr-err"); });

  /* Reference photo: preview locally only, keep a small thumbnail for the owner's demo view. */
  var refInput = $("#refphoto");
  var refPrev = $("#ref-preview");
  var refUrl = null;
  refInput.addEventListener("change", function () {
    var file = refInput.files && refInput.files[0];
    if (!file || !/^image\//.test(file.type)) return;
    if (refUrl) URL.revokeObjectURL(refUrl);
    refUrl = URL.createObjectURL(file);
    var img = $("img", refPrev);
    img.onload = function () {
      try {
        var c = document.createElement("canvas");
        var side = 160, sc = Math.max(side / img.naturalWidth, side / img.naturalHeight);
        c.width = side; c.height = side;
        var w = img.naturalWidth * sc, h = img.naturalHeight * sc;
        c.getContext("2d").drawImage(img, (side - w) / 2, (side - h) / 2, w, h);
        state.photo = c.toDataURL("image/jpeg", 0.7);
      } catch (e) { state.photo = ""; }
    };
    img.src = refUrl;
    refPrev.classList.add("show");
  });
  $("#ref-remove").addEventListener("click", function () {
    refInput.value = "";
    state.photo = "";
    refPrev.classList.remove("show");
    refInput.focus();
  });

  function setErr(el, sel) { if (el) el.setAttribute("aria-invalid", "true"); $(sel).hidden = false; }
  function clearErr(el, sel) { if (el) el.removeAttribute("aria-invalid"); $(sel).hidden = true; }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var first = null;
    if (state.mode === "delivery") {
      if (!state.area) { setErr(areaSel, "#area-err"); first = first || areaSel; }
      if (!state.address) { setErr($("#address"), "#addr-err"); first = first || $("#address"); }
    }
    if (!state.date) { setErr(null, "#date-err"); first = first || $('input[name="date"]:not(:disabled)'); }
    if (!state.slot) { setErr(null, "#slot-err"); first = first || $('input[name="slot"]'); }
    if (first) { first.focus(); first.scrollIntoView({ block: "center" }); return; }
    current = JSON.parse(JSON.stringify(state));
    current.total = total(current);
    $("#pay-lines").innerHTML = linesHtml(current);
    $("#pay-total").textContent = T.rupees(current.total);
    $("#amt-full-v").textContent = T.rupees(current.total) + " now";
    $("#amt-adv-v").textContent = T.rupees(Math.ceil(current.total / 2)) + " now, rest on delivery";
    showOnly("#checkout");
    $("#cname").focus();
  });

  function showOnly(sel) {
    $("#checkout").hidden = sel !== "#checkout";
    $("#done").hidden = sel !== "#done";
    var target = $(sel);
    target.scrollIntoView({ block: "start" });
  }

  $("#back-btn").addEventListener("click", function () {
    $("#checkout").hidden = true;
    $("#order").scrollIntoView({ block: "start" });
  });

  /* ---------- Payment (demo) ---------- */
  var updatePayBtn = function () {
    if (!current) return;
    var adv = $("#amt-adv").checked;
    var amt = adv ? Math.ceil(current.total / 2) : current.total;
    $("#pay-btn").textContent = "Pay " + T.rupees(amt) + " by " + ($("#m-card").checked ? "card" : "UPI");
  };
  $("#pay-form").addEventListener("change", updatePayBtn);
  form.addEventListener("submit", function () { setTimeout(updatePayBtn, 0); });

  $("#pay-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("#cname"), phone = $("#cphone");
    var bad = null;
    if (!name.value.trim()) { setErr(name, "#cname-err"); bad = bad || name; } else clearErr(name, "#cname-err");
    var digits = phone.value.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
    if (digits.length !== 10) { setErr(phone, "#cphone-err"); bad = bad || phone; } else clearErr(phone, "#cphone-err");
    if (bad) { bad.focus(); return; }

    var adv = $("#amt-adv").checked;
    var order = {
      id: "TO-" + (3000 + Math.floor(Math.random() * 6000)),
      seeded: false,
      placedAt: new Date().toISOString(),
      date: current.date,
      name: name.value.trim().split(/\s+/)[0],
      flavour: current.flavour,
      weight: current.weight,
      eggless: current.eggless,
      style: current.style,
      message: current.message,
      slot: current.slot,
      mode: current.mode,
      area: current.mode === "delivery" ? current.area : "",
      extras: current.extras,
      photo: current.photo,
      total: current.total,
      paid: adv ? Math.ceil(current.total / 2) : current.total,
      payMethod: $("#m-card").checked ? "card" : "upi",
      status: "new"
    };
    var list = T.loadPlaced();
    list.push(order);
    if (!T.savePlaced(list)) { order.photo = ""; list[list.length - 1] = order; T.savePlaced(list); }

    $("#done-no").textContent = order.id;
    var d = T.fromIso(order.date);
    $("#done-lines").innerHTML = linesHtml(current) +
      (order.message ? '<li><span>Message: "' + esc(order.message) + '"</span><span></span></li>' : "") +
      "<li><span>" + (order.mode === "delivery" ? "Delivery" : "Pickup") + " on " + dayNames[d.getDay()] + " " + d.getDate() + " " + monNames[d.getMonth()] + ", " + esc(order.slot) + "</span><span></span></li>" +
      "<li><span><strong>Total</strong></span><span>" + T.rupees(order.total) + "</span></li>";
    $("#done-pay").textContent = adv
      ? "Advance paid: " + T.rupees(order.paid) + ". Balance " + T.rupees(order.total - order.paid) + " on " + (order.mode === "delivery" ? "delivery" : "pickup") + "."
      : "Paid in full: " + T.rupees(order.paid) + ".";
    showOnly("#done");
    $("#done").focus();
  });

  $("#again-btn").addEventListener("click", function () {
    $("#done").hidden = true;
    $("#pay-form").reset();
    $("#order").scrollIntoView({ block: "start" });
  });

  /* ---------- WhatsApp (demo) ---------- */
  var toastTimer;
  function toast(text) {
    var t = $("#toast");
    t.textContent = text;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); }, 3500);
  }
  $("#wa-btn").addEventListener("click", function () {
    toast("On your own site this opens your WhatsApp.");
  });

  /* Mobile sticky total while the order form is on screen. */
  var mt = $("#mobile-total");
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      var on = entries[0].isIntersecting;
      mt.classList.toggle("show", on);
      document.body.classList.toggle("has-total", on);
    }, { threshold: 0.05 }).observe(form);
  }

  update();
})();
