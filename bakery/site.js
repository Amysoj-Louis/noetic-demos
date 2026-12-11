/* Thenmozhi's Oven customer site: hash-routed pages (#/menu, #/item/truffle, #/checkout/2 ...). Data lives in data.js. */
(function () {
  "use strict";
  var T = window.TO, STR = window.STR;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  }
  var MINE = "thenmozhi:mine", CO = "thenmozhi:checkout", VERIFIED = "thenmozhi:verified";
  var lang = T.load(T.KEYS.lang, "en") === "ta" ? "ta" : "en";
  function t(k, v) {
    var s = (STR[lang] && STR[lang][k] != null) ? STR[lang][k] : (STR.en[k] != null ? STR.en[k] : k);
    if (v) s = s.replace(/\{(\w+)\}/g, function (m, x) { return v[x] != null ? v[x] : m; });
    return s;
  }
  function L(o) { return o ? (lang === "ta" && o.ta ? o.ta : o.en) : ""; }
  /* Tamil copy for item text, falling back to English. */
  function pt(p, k) { var ta = lang === "ta" && window.STR_TA_ITEMS && window.STR_TA_ITEMS[p.id]; return ta && ta[k] ? ta[k] : p[k]; }
  function dnote(d) { return lang === "ta" && window.STR_TA_DESIGNS && window.STR_TA_DESIGNS[d.id] ? window.STR_TA_DESIGNS[d.id] : d.note; }
  var R = T.rupees;
  function fd(d, style) { return T.fmtDate(d, lang, style || "short"); }
  var DAYS = { en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], ta: ["ஞாயிறு", "திங்கள்", "செவ்வாய்", "புதன்", "வியாழன்", "வெள்ளி", "சனி"] };

  var IC = {
    check: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    pin: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    home: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M3 10l9-6 9 6v10H3z"/><path d="M9 20v-6h6v6"/></svg>',
    egg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="2"/><circle cx="12" cy="12" r="4.2" fill="currentColor" stroke="none"/></svg>',
    cal: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
    clock: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    arrow: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    back: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
    minus: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 12h12"/></svg>',
    plus: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 6v12M6 12h12"/></svg>',
    info: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5v.5"/></svg>',
    bike: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="5.5" cy="17" r="3"/><circle cx="18.5" cy="17" r="3"/><path d="M5.5 17l4-7h5l4 7M9.5 10 8 7H6M14.5 10l1.5-3h2"/></svg>'
  };
  var VEG = '<span class="veg" aria-hidden="true"></span>';

  /* ---------- Shared bits ---------- */
  var main = $("#main");
  var cleanups = [];
  function onLeave(fn) { cleanups.push(fn); }

  var toastTimer;
  function toast(html) {
    var el = $("#toast");
    el.innerHTML = html;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("show"); }, 4200);
  }
  function setBar(html) {
    var bar = $("#action-bar");
    if (html) { bar.innerHTML = html; bar.hidden = false; document.body.classList.add("has-bar"); }
    else { bar.innerHTML = ""; bar.hidden = true; document.body.classList.remove("has-bar"); }
    return bar;
  }
  function notify(title, body) { if (window.demoKit && window.demoKit.notifyOwner) window.demoKit.notifyOwner({ title: title, body: body }); }

  function cartLines() { return T.cart(); }
  function cartCount() { return cartLines().reduce(function (n, l) { return n + (l.qty || 1); }, 0); }
  function updateBadge() {
    var n = cartCount();
    $("#cart-count").textContent = n;
    $("#cart-count").classList.toggle("on", n > 0);
    $("#cart-link").setAttribute("aria-label", t("cartLabel", { n: n }));
  }
  function canEggless(p) { return p.egg === "kg" || typeof p.egg === "number"; }
  function fromPrice(p, eggless) {
    return Math.min.apply(null, p.opts.map(function (o, i) { return T.unitPrice(p, { opt: i, eggless: eggless && canEggless(p), design: p.design === true ? "simple" : "" }); }));
  }
  function designObj(id) { return T.DESIGNS.find(function (d) { return d.id === id; }); }
  function lineDesc(l, p) {
    var bits = [];
    if (p.base && l.base) { var b = T.PRODUCTS.find(function (x) { return x.id === l.base; }); if (b) bits.push(b.name); }
    bits.push(T.optLabel(p, l.opt, lang));
    if (canEggless(p)) bits.push(l.eggless ? t("eggless") : t("withEgg"));
    if (p.design === true && l.design && l.design !== "simple") bits.push(L(designObj(l.design)));
    if (p.design === "theme") bits.push(L(designObj("theme")));
    return bits.join(" · ");
  }
  /* Lead time and cakes needed for a set of lines. */
  function needFor(lines) {
    var ml = T.menu(), lead = 1, cakes = 0;
    lines.forEach(function (l) {
      var p = ml.find(function (x) { return x.id === l.pid; }); if (!p) return;
      lead = Math.max(lead, T.leadFor(p, l));
      if (p.cap) cakes += l.qty || 1;
    });
    return { lead: lead, cakes: cakes };
  }
  function dayStatus(d, need, booked) {
    var off = T.dayDiff(T.today(), d), di = T.dayInfo(d, booked);
    if (di.closed) return { ok: false, k: "closed", label: t("dClosed") };
    if (off < need.lead) return { ok: false, k: "soon", label: t("dSoon") };
    if (need.cakes > 0 && di.left === 0) return { ok: false, k: "full", label: t("dFull") };
    if (need.cakes > 0 && di.left < need.cakes) return { ok: false, k: "full", label: t("dLeft", { n: di.left }) };
    if (need.cakes > 0 && di.left <= 2) return { ok: true, k: "few", label: t("dLeft", { n: di.left }) };
    return { ok: true, k: "open", label: t("dOpen") };
  }
  function earliestFor(lines) {
    var need = needFor(lines), booked = T.bookedMap(), t0 = T.today();
    for (var i = need.lead; i < 120; i++) { var d = T.addDays(t0, i); if (dayStatus(d, need, booked).ok) return d; }
    return null;
  }
  function nextFreeCake() { return earliestFor([{ pid: "vanilla", opt: 1, qty: 1, design: "simple" }]); }

  function hoursText() {
    var s = T.settings(), off = +s.offDay;
    if (!(off >= 0 && off <= 6)) return t("hoursAll", { open: esc(s.open), close: esc(s.close) });
    return t("hoursText", { from: DAYS[lang][(off + 1) % 7], to: DAYS[lang][(off + 6) % 7], open: esc(s.open), close: esc(s.close), off: DAYS[lang][off] });
  }
  function visitHTML() {
    return '<div class="visit">' +
      '<div class="visit-row">' + IC.pin + '<div><span class="tag">' + t("sampleAddr") + '</span><p>' + esc(T.BIZ.address) + '</p><p class="muted small">' + t("pickupNote") + "</p></div></div>" +
      '<div class="visit-row">' + IC.clock + "<div><strong>" + t("hoursLabel") + "</strong><p>" + hoursText() + "</p></div></div></div>";
  }
  function stepperHTML(id, val, label) {
    return '<div class="stepper" role="group" aria-label="' + esc(label) + '"><button type="button" class="step-btn" data-step="-1" data-for="' + id + '" aria-label="' + t("less") + '">' + IC.minus +
      '</button><output id="' + id + '" aria-live="polite">' + val + '</output><button type="button" class="step-btn" data-step="1" data-for="' + id + '" aria-label="' + t("more") + '">' + IC.plus + "</button></div>";
  }
  function tags(p) {
    var out = [];
    if (p.soldOut) out.push('<span class="tag tag-warn">' + t("soldOut") + "</span>");
    if (p.season) out.push(p.inSeason ? '<span class="tag tag-fest">' + L(T.SEASONS[p.season]) + "</span>" : '<span class="tag">' + t("seasonBack", { d: T.SEASONS[p.season].opens }) + "</span>");
    if (canEggless(p)) out.push('<span class="tag tag-veg">' + VEG + t("egglessAvail") + "</span>");
    else if (p.egg === "none") out.push('<span class="tag tag-veg">' + VEG + t("naturallyEggless") + "</span>");
    return out.join("");
  }
  function cardHTML(p, eggless) {
    var off = p.soldOut || !p.inSeason;
    return '<article class="pcard' + (off ? " is-off" : "") + '"><a class="pcard-link" href="#/item/' + p.id + '">' +
      '<div class="pcard-img"><img src="' + T.img(p.img[0]) + '" width="800" height="600" loading="lazy" alt=""></div>' +
      '<div class="pcard-body"><h3>' + esc(p.name) + '</h3><p class="pcard-short">' + esc(pt(p, "short")) + "</p>" +
      '<p class="pcard-price">' + t("from", { p: "<strong>" + R(fromPrice(p, eggless)) + "</strong>" }) + "</p>" +
      '<div class="tags">' + tags(p) + "</div></div></a></article>";
  }

  /* ---------- Live cake sketch (signature detail) ---------- */
  var svgN = 0;
  function shade(hex, amt) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    function f(c) { return Math.max(0, Math.min(255, Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt))); }
    return "#" + ((1 << 24) + (f(r) << 16) + (f(g) << 8) + f(b)).toString(16).slice(1);
  }
  function cakeSVG(o) {
    var Lk = T.LOOKS[o.look] || T.LOOKS.vanilla, kg = o.kg || 1, id = "ck" + (++svgN);
    var tiers = kg <= 0.5 ? [[150, 58]] : kg <= 1 ? [[188, 66]] : kg <= 1.5 ? [[212, 84]] : kg <= 2 ? [[224, 62], [150, 54]] : [[236, 56], [176, 48], [120, 42]];
    var cx = 170, base = 214, ry = 13, out = [], defs = [];
    var edge = shade(Lk.frost, -0.22), light = shade(Lk.frost, 0.1);
    var bw = tiers[0][0] / 2 + 24;
    out.push('<ellipse cx="' + cx + '" cy="' + (base + 5) + '" rx="' + bw + '" ry="16" fill="#c99a45"/>');
    out.push('<ellipse cx="' + cx + '" cy="' + (base + 2) + '" rx="' + bw + '" ry="15" fill="#e6c77a"/>');
    var y = base, info = [];
    tiers.forEach(function (tr) {
      var w = tr[0], h = tr[1], x = cx - w / 2, top = y - h;
      out.push('<path d="M' + x + " " + top + "V" + y + "A" + (w / 2) + " " + ry + " 0 0 0 " + (x + w) + " " + y + "V" + top + 'Z" fill="' + Lk.frost + '" stroke="' + edge + '" stroke-width="1.3"/>');
      out.push('<path d="M' + (x + w * 0.8) + " " + (top + 4) + "V" + (y + ry * 0.55) + '" stroke="' + shade(Lk.frost, -0.08) + '" stroke-width="' + (w * 0.12) + '" opacity=".55"/>');
      out.push('<ellipse cx="' + cx + '" cy="' + top + '" rx="' + (w / 2) + '" ry="' + ry + '" fill="' + light + '" stroke="' + edge + '" stroke-width="1.3"/>');
      var n = Math.max(6, Math.round(w / 15));
      for (var k = 0; k <= n; k++) {
        var px = x + k * (w / n), dx = (px - cx) / (w / 2), py = y + ry * Math.sqrt(Math.max(0, 1 - dx * dx));
        out.push('<circle cx="' + px.toFixed(1) + '" cy="' + (py - 2).toFixed(1) + '" r="5" fill="' + light + '" stroke="' + edge + '" stroke-width="1"/>');
      }
      info.push({ x: x, w: w, top: top, y: y, h: h });
      y = top;
    });
    var topT = info[info.length - 1];
    var drip = { truffle: "#2b160c", cookies: "#2b1a12", butterscotch: "#a35d16", mocha: "#3b2418" }[o.look];
    if (drip && o.design !== "photo") {
      out.push('<ellipse cx="' + cx + '" cy="' + topT.top + '" rx="' + (topT.w / 2 - 1) + '" ry="' + (ry - 1) + '" fill="' + drip + '"/>');
      var lens = [10, 18, 8, 22, 12, 16, 9, 20, 11, 15];
      var m = Math.round(topT.w / 17);
      for (var j = 1; j < m; j++) {
        var qx = topT.x + j * (topT.w / m), qd = (qx - cx) / (topT.w / 2), qy = topT.top + ry * Math.sqrt(Math.max(0, 1 - qd * qd));
        out.push('<rect x="' + (qx - 4).toFixed(1) + '" y="' + (qy - 5).toFixed(1) + '" width="8" height="' + (lens[j % 10] + 5) + '" rx="4" fill="' + drip + '"/>');
      }
    }
    /* Sprinkles for theme designs */
    if (o.design === "theme") {
      var cols = ["#b8321f", "#e0a816", "#4f6b4a", "#2f6fb0", "#d9608a"];
      info.forEach(function (tr, ti) {
        for (var s = 0; s < 9; s++) {
          var sx = tr.x + 12 + ((s * 37 + ti * 13) % (tr.w - 24)), sy = tr.top + 14 + ((s * 23 + ti * 7) % Math.max(8, tr.h - 26));
          out.push('<rect x="' + sx + '" y="' + sy + '" width="7" height="2.6" rx="1.3" fill="' + cols[(s + ti) % 5] + '" transform="rotate(' + ((s * 47) % 180) + " " + sx + " " + sy + ')"/>');
        }
      });
    }
    /* Top: photo plaque, or toppings */
    var tx = [-0.62, -0.31, 0, 0.31, 0.62];
    if (o.design === "photo") {
      if (o.photo) {
        defs.push('<pattern id="' + id + 'p" patternContentUnits="objectBoundingBox" width="1" height="1"><image href="' + o.photo + '" width="1" height="1" preserveAspectRatio="xMidYMid slice"/></pattern>');
        out.push('<ellipse cx="' + cx + '" cy="' + topT.top + '" rx="' + (topT.w / 2 - 14) + '" ry="' + (ry - 3.5) + '" fill="url(#' + id + 'p)" stroke="#fff" stroke-width="2"/>');
      } else {
        out.push('<ellipse cx="' + cx + '" cy="' + topT.top + '" rx="' + (topT.w / 2 - 14) + '" ry="' + (ry - 3.5) + '" fill="#d6e4ef" stroke="#fff" stroke-width="2"/>');
        out.push('<path d="M' + (cx - 22) + " " + (topT.top + 4) + "l12-7 8 5 9-8 15 10" + '" fill="none" stroke="#7d9ab3" stroke-width="2"/>');
      }
    } else {
      tx.forEach(function (f, i) {
        var px = cx + f * (topT.w / 2), py = topT.top - 3 + (i % 2 ? 3 : -1);
        switch (o.look) {
          case "vanilla": case "pineapple":
            if (o.look === "pineapple" && i % 2) out.push('<rect x="' + (px - 6) + '" y="' + (py - 6) + '" width="12" height="10" rx="2.5" fill="#f2c230" stroke="#c99410"/>');
            else out.push('<path d="M' + px + " " + (py - 6) + "q4 -10 9 -12" + '" stroke="#4f6b4a" stroke-width="1.8" fill="none"/><circle cx="' + px + '" cy="' + py + '" r="6.5" fill="#b8321f"/><circle cx="' + (px - 2) + '" cy="' + (py - 2) + '" r="1.6" fill="#fff" opacity=".6"/>');
            break;
          case "strawberry":
            out.push('<path d="M' + (px - 7) + " " + (py - 4) + "q7 18 14 0z" + '" fill="#c0283e"/><path d="M' + (px - 6) + " " + (py - 4) + "l3 -4 3 3 3 -3 3 4z" + '" fill="#4f6b4a"/>');
            break;
          case "truffle": case "mocha":
            if (o.look === "mocha" && i % 2) out.push('<ellipse cx="' + px + '" cy="' + py + '" rx="4.5" ry="6.5" fill="#4a2c1a" transform="rotate(30 ' + px + " " + py + ')"/><path d="M' + px + " " + (py - 5) + "v10" + '" stroke="#b98a68" stroke-width="1.2" transform="rotate(30 ' + px + " " + py + ')"/>');
            else out.push('<circle cx="' + px + '" cy="' + py + '" r="8" fill="' + shade(Lk.frost, 0.22) + '"/><path d="M' + (px - 4) + " " + py + "a4 4 0 1 1 4 4a2 2 0 1 1 -2 -2" + '" fill="none" stroke="' + Lk.accent + '" stroke-width="1.4"/>');
            break;
          case "cookies":
            out.push('<circle cx="' + px + '" cy="' + (py - 4) + '" r="9.5" fill="#241712" stroke="#3a2418" stroke-width="2"/><path d="M' + (px - 9) + " " + (py - 4) + "h19" + '" stroke="#f7f1e7" stroke-width="2.4"/>');
            break;
          case "butterscotch":
            out.push('<path d="M' + (px - 6) + " " + (py + 2) + "l5 -14 7 12z" + '" fill="#8f5212" opacity=".9"/>');
            break;
          case "redvelvet":
            out.push('<circle cx="' + px + '" cy="' + (py + 2) + '" r="3" fill="#9b2335"/><circle cx="' + (px + 6) + '" cy="' + py + '" r="2.2" fill="#9b2335"/>');
            break;
          case "plum":
            if (i === 2) out.push('<path d="M' + (px - 16) + " " + py + "q8 -10 16 0q-8 6 -16 0zM" + px + " " + py + "q8 -10 16 0q-8 6 -16 0z" + '" fill="#3f6b3a"/><circle cx="' + px + '" cy="' + (py - 2) + '" r="3.6" fill="#b8321f"/><circle cx="' + (px - 5) + '" cy="' + (py + 1) + '" r="3.2" fill="#b8321f"/><circle cx="' + (px + 5) + '" cy="' + (py + 1) + '" r="3.2" fill="#b8321f"/>');
            break;
        }
      });
    }
    if (o.shape === "heart") {
      var hx = cx, hy = topT.top - 8;
      out.push('<path d="M' + hx + " " + (hy + 12) + "c-14 -9 -16 -20 -8 -23c4 -1.5 7 1 8 4c1 -3 4 -5.5 8 -4c8 3 6 14 -8 23z" + '" fill="' + Lk.accent + '" stroke="#fff" stroke-width="1.5"/>');
    }
    if (o.design === "theme") {
      var ax = cx, ay = topT.top - 6;
      out.push('<path d="M' + (ax - 34) + " " + ay + "a34 34 0 0 1 68 0" + '" fill="none" stroke="#b8321f" stroke-width="6"/>');
      out.push('<path d="M' + (ax - 27) + " " + ay + "a27 27 0 0 1 54 0" + '" fill="none" stroke="#e0a816" stroke-width="6"/>');
      out.push('<path d="M' + (ax - 20) + " " + ay + "a20 20 0 0 1 40 0" + '" fill="none" stroke="#4f6b4a" stroke-width="6"/>');
      [[-58, -34], [56, -40]].forEach(function (s) {
        var sx = ax + s[0], sy = ay + s[1];
        out.push('<path d="M' + sx + " " + (sy + 10) + "V" + (ay + 4) + '" stroke="#8a6a3a" stroke-width="2"/>');
        out.push('<path d="M' + sx + " " + (sy - 9) + "l2.6 5.6 6.1 .7 -4.6 4.1 1.3 6 -5.4 -3.1 -5.4 3.1 1.3 -6 -4.6 -4.1 6.1 -.7z" + '" fill="#e0a816" stroke="#a67a0c"/>');
      });
    }
    /* Message piped on the front of the widest tier */
    if (o.message) {
      var mt = info[0], fs = 21, len = Array.from(o.message).length, maxW = mt.w - 30;
      if (len * fs * 0.5 > maxW) fs = Math.max(11, maxW / (len * 0.5));
      out.push('<text x="' + cx + '" y="' + (mt.top + mt.h * 0.58 + ry * 0.45).toFixed(1) + '" text-anchor="middle" font-family="Fraunces, \'Noto Serif Tamil\', Georgia, serif" font-style="italic" font-weight="600" font-size="' + fs.toFixed(1) + '" fill="' + Lk.ink + '">' + esc(o.message) + "</text>");
    }
    if (o.eggless) {
      out.push('<g transform="translate(14 14)"><rect x="0" y="0" width="22" height="22" rx="2" fill="#fff" stroke="#2e7d32" stroke-width="2.2"/><circle cx="11" cy="11" r="6" fill="#2e7d32"/>' +
        '<text x="30" y="16" font-family="Figtree, sans-serif" font-size="13" font-weight="700" fill="#2e6b30">' + esc(t("eggless")) + "</text></g>");
    }
    if (o.kgLabel) out.push('<text x="16" y="242" font-family="Figtree, sans-serif" font-size="13" font-weight="600" fill="#6a4a3a">' + esc(o.kgLabel) + "</text>");
    return '<svg viewBox="0 0 340 250" role="img" aria-label="' + esc(o.label || t("preview")) + '" class="cake-svg">' + (defs.length ? "<defs>" + defs.join("") + "</defs>" : "") + out.join("") + "</svg>";
  }

  /* Reference photo: keep a small square thumbnail (stays in this browser). */
  function readPhoto(file, cb) {
    if (!file || !/^image\//.test(file.type)) return;
    var url = URL.createObjectURL(file), img = new Image();
    img.onload = function () {
      try {
        var c = document.createElement("canvas"), side = 160, sc = Math.max(side / img.naturalWidth, side / img.naturalHeight);
        c.width = side; c.height = side;
        var w = img.naturalWidth * sc, h = img.naturalHeight * sc;
        c.getContext("2d").drawImage(img, (side - w) / 2, (side - h) / 2, w, h);
        cb(c.toDataURL("image/jpeg", 0.72));
      } catch (e) { cb(""); }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  }
  function photoFieldHTML(idp, photo) {
    return '<div class="field"><label for="' + idp + '-photo">' + t("refPhoto") + '</label>' +
      '<input type="file" id="' + idp + '-photo" accept="image/*" aria-describedby="' + idp + '-ph-hint">' +
      '<span class="hint" id="' + idp + '-ph-hint">' + t("refHint") + "</span>" +
      '<div class="ref-prev' + (photo ? " show" : "") + '" id="' + idp + '-ph-prev"><img alt="' + t("refPhoto") + '" width="72" height="72" src="' + (photo || "data:,") + '">' +
      '<button type="button" class="btn btn-ghost btn-sm" id="' + idp + '-ph-rm">' + t("removePhoto") + "</button></div></div>";
  }
  function bindPhoto(idp, set) {
    var inp = $("#" + idp + "-photo"), prev = $("#" + idp + "-ph-prev"), rm = $("#" + idp + "-ph-rm");
    if (!inp) return;
    inp.addEventListener("change", function () {
      readPhoto(inp.files && inp.files[0], function (data) { set(data); $("img", prev).src = data || "data:,"; prev.classList.toggle("show", !!data); });
    });
    rm.addEventListener("click", function () { inp.value = ""; set(""); prev.classList.remove("show"); inp.focus(); });
  }

  function addToCart(line, editKey) {
    var c = cartLines();
    if (editKey) {
      var i = c.findIndex(function (x) { return x.key === editKey; });
      if (i >= 0) { line.key = editKey; c[i] = line; T.saveCart(c); updateBadge(); return "updated"; }
    }
    var same = c.find(function (x) { return x.pid === line.pid && x.opt === line.opt && !!x.eggless === !!line.eggless && !x.message && !line.message && !x.note && !line.note && !x.photo && !line.photo && (x.design || "") === (line.design || "") && (x.base || "") === (line.base || ""); });
    var p = T.product(line.pid);
    if (same && p && p.kind !== "cake") same.qty = Math.min(20, (same.qty || 1) + (line.qty || 1));
    else { line.key = "k" + Date.now().toString(36) + Math.floor(Math.random() * 1e4); c.push(line); }
    if (!T.saveCart(c)) { line.photo = ""; T.saveCart(c); }
    updateBadge();
    return "added";
  }

  /* ---------- Area checker ---------- */
  function areaResultHTML(a) {
    var slots = T.slotsFor(a.id).map(function (s) { return T.slotLabel(s.id, lang); }).join(", ");
    var ed = nextFreeCake();
    return '<div class="result ok"><p class="result-h">' + IC.check + "<span>" + t("yes", { a: esc(T.areaName(a.id, lang)) }) + "</span></p>" +
      '<dl class="kv"><dt>' + t("charge") + "</dt><dd>" + R(a.fee) + "</dd><dt>" + t("slots") + "</dt><dd>" + esc(slots) + "</dd>" +
      (ed ? "<dt>" + t("earliestCake") + "</dt><dd>" + fd(ed, "long") + "</dd>" : "") + "</dl>" +
      (a.far ? '<p class="small muted">' + t("farNote", { a: esc(T.areaName(a.id, lang)) }) + "</p>" : "") +
      '<a class="btn btn-primary btn-sm" href="#/build">' + t("startOrder") + "</a></div>";
  }
  function areaChecker(host, idp) {
    var areas = T.settings().areas;
    host.innerHTML = '<form class="checker" novalidate><label for="' + idp + '-in">' + t("checkLabel") + "</label>" +
      '<div class="checker-row"><input type="text" id="' + idp + '-in" list="' + idp + '-list" autocomplete="off" placeholder="' + esc(t("checkPh")) + '">' +
      '<button type="submit" class="btn btn-primary">' + t("checkBtn") + "</button></div>" +
      '<datalist id="' + idp + '-list">' + areas.map(function (a) { return '<option value="' + esc(lang === "ta" && a.ta ? a.ta : a.name) + '">'; }).join("") + "</datalist>" +
      '<div class="checker-out" id="' + idp + '-out" aria-live="polite"></div></form>';
    var form = $("form", host), inp = $("input", host), out = $("#" + idp + "-out");
    function run() {
      var q = inp.value.trim(); if (!q) { inp.focus(); return; }
      var res = T.findArea(q);
      if (res.match) { out.innerHTML = areaResultHTML(res.match); return; }
      out.innerHTML = '<div class="result no"><p class="result-h">' + IC.info + "<span>" + t("no", { a: esc(q) }) + "</span></p><p>" + t("noHelp") + "</p>" +
        (res.suggestions.length ? '<p class="small"><strong>' + t("didYouMean") + '</strong></p><div class="chip-row">' + res.suggestions.map(function (a) {
          return '<button type="button" class="chip" data-area="' + esc(a.name) + '">' + esc(T.areaName(a.id, lang)) + "</button>";
        }).join("") + "</div>" : "") + "</div>";
    }
    form.addEventListener("submit", function (e) { e.preventDefault(); run(); });
    out.addEventListener("click", function (e) { var b = e.target.closest("[data-area]"); if (b) { inp.value = b.dataset.area; run(); } });
  }

  /* ---------- Pages ---------- */
  function home() {
    var s = T.settings(), m = T.menu().filter(function (p) { return !p.hidden; });
    var minFee = Math.min.apply(null, s.areas.map(function (a) { return a.fee; }));
    var nf = nextFreeCake();
    var feat = m.filter(function (p) { return p.feat <= 6; }).sort(function (a, b) { return a.feat - b.feat; });
    var fest = T.inSeason("christmas") ? "christmas" : T.inSeason("diwali") ? "diwali" : "";
    var faqs = [1, 2, 4, 5];
    main.innerHTML =
      '<section class="hero"><div class="wrap hero-grid"><div class="hero-copy">' +
      '<p class="eyebrow">' + t("heroEyebrow") + "</p><h1>" + t("heroTitle") + '</h1><p class="lede">' + t("heroLede") + "</p>" +
      '<div class="btn-row"><a class="btn btn-primary" href="#/build">' + t("ctaBuild") + '</a><a class="btn btn-ghost" href="#/menu">' + t("ctaMenu") + "</a></div>" +
      (nf ? '<p class="next-free">' + IC.cal + "<span>" + t("nextFree", { d: "<strong>" + fd(nf, "long") + "</strong>" }) + "</span></p>" : "") +
      '<ul class="facts"><li>' + IC.pin + "<span>" + t("fact1", { p: R(minFee) }) + "</span></li><li>" + IC.home + "<span>" + t("fact2") + "</span></li><li>" + IC.egg + "<span>" + t("fact3") + "</span></li></ul></div>" +
      '<div class="hero-photo"><img src="' + T.img("1557925923-cd4648e211a0") + '" width="800" height="680" alt="A round chocolate cake with cookies on top, held in two hands" fetchpriority="high"></div></div></section>' +

      '<section class="sec"><div class="wrap"><div class="sec-head"><div><h2>' + t("sigTitle") + "</h2><p>" + t("sigSub") + '</p></div><a class="link-arrow" href="#/menu">' + t("seeAll") + IC.arrow + "</a></div>" +
      '<div class="scroller" role="list">' + feat.map(function (p) { return '<div role="listitem">' + cardHTML(p) + "</div>"; }).join("") + "</div></div></section>" +

      '<section class="sec band"><div class="wrap"><div class="sec-head"><div><h2>' + t("occTitle") + "</h2><p>" + t("occSub") + "</p></div></div>" +
      '<div class="occ-grid">' + T.OCCASIONS.map(function (o) {
        return '<a class="occ-tile" href="#/occasion/' + o.id + '"><img src="' + T.img(o.img) + '" width="800" height="600" loading="lazy" alt=""><span>' + L(o) + "</span></a>";
      }).join("") + "</div></div></section>" +

      (fest ? '<section class="sec"><div class="wrap"><div class="fest"><img src="' + T.img(fest === "diwali" ? "1695568181363-af5c78f4d059" : "1607877107150-de8a24f3900b") + '" width="800" height="800" loading="lazy" alt="' + (fest === "diwali" ? "Sweets and nuts on a brass tray with rose petals" : "A white Christmas cake with cherries and a small fruit cake on a red table") + '">' +
        '<div class="fest-copy"><h2>' + t("festTitle", { s: L(T.SEASONS[fest]) }) + "</h2><p>" + t("festText") + '</p><a class="btn btn-light" href="#/occasion/festival">' + t("festBtn") + "</a></div></div></div></section>" : "") +

      '<section class="sec"><div class="wrap"><h2>' + t("howTitle") + '</h2><ol class="how">' +
      ["1", "2", "3"].map(function (n) { return '<li><span class="how-n">' + n + "</span><h3>" + t("how" + n + "t") + "</h3><p>" + t("how" + n, { pct: s.advancePct }) + "</p></li>"; }).join("") +
      "</ol></div></section>" +

      '<section class="sec band"><div class="wrap two-col"><div><h2>' + t("checkTitle") + '</h2><div id="home-check"></div><p><a class="link-arrow" href="#/delivery">' + t("allAreas") + IC.arrow + "</a></p></div>" +
      "<div><h2>" + t("visitTitle") + "</h2>" + visitHTML() + "</div></div></section>" +

      '<section class="sec"><div class="wrap"><div class="bulk-tease"><div><h2>' + t("bulkTeaseTitle") + "</h2><p>" + t("bulkTeaseText") + '</p></div><a class="btn btn-primary" href="#/bulk">' + t("bulkTeaseBtn") + "</a></div></div></section>" +

      '<section class="sec band"><div class="wrap narrow"><h2>' + t("faqTitle") + "</h2>" + faqList(faqs) + '<p><a class="link-arrow" href="#/faq">' + t("allFaq") + IC.arrow + "</a></p></div></section>";
    areaChecker($("#home-check"), "hc");
    return "";
  }

  function faqList(nums) {
    var s = T.settings();
    return '<div class="faq">' + nums.map(function (n) {
      return "<details><summary>" + t("q" + n) + "</summary><p>" + t("a" + n, { n: s.leadDays, p: R(T.EGGLESS_HALF_KG), pct: s.advancePct }) + "</p></details>";
    }).join("") + "</div>";
  }

  /* Menu with filters */
  var mf = { cat: "all", eggless: false, occ: "", sort: "feat" };
  function menuPage(r) {
    if (r.q.get("cat")) mf.cat = r.q.get("cat");
    if (r.q.get("occ") != null) mf.occ = r.q.get("occ");
    main.innerHTML = '<section class="sec page-top"><div class="wrap">' +
      '<nav class="crumbs" aria-label="Breadcrumb"><a href="#/">' + t("nHome") + "</a><span aria-hidden=\"true\">/</span><span aria-current=\"page\">" + t("nMenu") + "</span></nav>" +
      "<h1>" + t("menuTitle") + '</h1><p class="lede">' + t("menuSub") + "</p>" +
      '<div class="filters"><div class="chip-row" role="radiogroup" aria-label="' + t("catLabel") + '" id="cat-chips">' +
      [{ id: "all", en: STR.en.all, ta: STR.ta.all }].concat(T.CATS).map(function (c) {
        return '<button type="button" class="chip" role="radio" data-cat="' + c.id + '" aria-checked="' + (mf.cat === c.id) + '">' + L(c) + "</button>";
      }).join("") + "</div>" +
      '<div class="filter-row"><label class="switch-label" for="f-egg"><input type="checkbox" role="switch" class="switch" id="f-egg"' + (mf.eggless ? " checked" : "") + ">" + VEG + t("egglessOnly") + "</label>" +
      '<div class="sel"><label for="f-occ">' + t("occLabel") + '</label><select id="f-occ"><option value="">' + t("anyOcc") + "</option>" +
      T.OCCASIONS.map(function (o) { return '<option value="' + o.id + '"' + (mf.occ === o.id ? " selected" : "") + ">" + L(o) + "</option>"; }).join("") + "</select></div>" +
      '<div class="sel"><label for="f-sort">' + t("sortLabel") + '</label><select id="f-sort">' +
      [["feat", "sortFeat"], ["low", "sortLow"], ["high", "sortHigh"]].map(function (o) { return '<option value="' + o[0] + '"' + (mf.sort === o[0] ? " selected" : "") + ">" + t(o[1]) + "</option>"; }).join("") + "</select></div></div></div>" +
      '<p class="count" id="m-count" aria-live="polite"></p><div class="grid" id="m-grid"></div></div></section>';
    function draw() {
      var list = T.menu().filter(function (p) {
        if (p.hidden) return false;
        if (mf.cat !== "all" && p.cat !== mf.cat) return false;
        if (mf.eggless && !(canEggless(p) || p.egg === "none")) return false;
        if (mf.occ && p.occ.indexOf(mf.occ) < 0) return false;
        return true;
      });
      list.sort(function (a, b) {
        var oa = (a.soldOut || !a.inSeason) ? 1 : 0, ob = (b.soldOut || !b.inSeason) ? 1 : 0;
        if (oa !== ob) return oa - ob;
        if (mf.sort === "low") return fromPrice(a, mf.eggless) - fromPrice(b, mf.eggless);
        if (mf.sort === "high") return fromPrice(b, mf.eggless) - fromPrice(a, mf.eggless);
        return a.feat - b.feat;
      });
      $("#m-count").textContent = list.length === 1 ? t("count1") : t("count", { n: list.length });
      $("#m-grid").innerHTML = list.length ? list.map(function (p) { return cardHTML(p, mf.eggless); }).join("") :
        '<div class="empty"><p>' + t("none") + '</p><button type="button" class="btn btn-ghost btn-sm" id="m-clear">' + t("clear") + "</button></div>";
      var q = [];
      if (mf.cat !== "all") q.push("cat=" + mf.cat);
      if (mf.occ) q.push("occ=" + mf.occ);
      var h = "#/menu" + (q.length ? "?" + q.join("&") : "");
      if (location.hash !== h) history.replaceState(null, "", h);
    }
    $("#cat-chips").addEventListener("click", function (e) {
      var b = e.target.closest("[data-cat]"); if (!b) return;
      mf.cat = b.dataset.cat;
      $$("#cat-chips .chip").forEach(function (c) { c.setAttribute("aria-checked", String(c === b)); });
      draw();
    });
    $("#cat-chips").addEventListener("keydown", function (e) {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      var cs = $$("#cat-chips .chip"), i = cs.indexOf(document.activeElement);
      if (i < 0) return;
      e.preventDefault(); var n = cs[(i + (e.key === "ArrowRight" ? 1 : cs.length - 1)) % cs.length]; n.focus(); n.click();
    });
    $("#f-egg").addEventListener("change", function (e) { mf.eggless = e.target.checked; draw(); });
    $("#f-occ").addEventListener("change", function (e) { mf.occ = e.target.value; draw(); });
    $("#f-sort").addEventListener("change", function (e) { mf.sort = e.target.value; draw(); });
    main.addEventListener("click", function clr(e) { if (e.target.id === "m-clear") { mf = { cat: "all", eggless: false, occ: "", sort: "feat" }; render({ keepScroll: true }); } });
    draw();
    var mc = $('#cat-chips [aria-checked="true"]'); if (mc) mc.parentNode.scrollLeft = mc.offsetLeft - 20;
    return t("menuTitle");
  }

  /* Item detail */
  var ist = null;
  function itemPage(r) {
    var p = T.product(r.args[0]);
    if (!p || p.hidden) return notFound();
    var editKey = r.q.get("edit") || "";
    if (!ist || ist.pid !== p.id || ist.editKey !== editKey) {
      var from = editKey ? cartLines().find(function (l) { return l.key === editKey; }) : null;
      var def1 = p.opts.findIndex(function (o) { return o.kg === 1; });
      ist = from ? Object.assign({}, from, { editKey: editKey }) : {
        pid: p.id, opt: def1 >= 0 ? def1 : 0, qty: 1, eggless: false,
        design: p.design === true ? "simple" : p.design === "theme" ? "theme" : "", message: "", base: p.base ? p.base[0] : "", note: "", photo: "", editKey: ""
      };
    }
    var cat = T.CATS.find(function (c) { return c.id === p.cat; });
    var avail = p.inSeason && !p.soldOut;
    var isCake = p.kind === "cake";
    var optLegend = p.opts[0].kg ? t("weight") : p.opts[0].n ? t("boxSize") : t("option");
    var related = T.menu().filter(function (x) { return !x.hidden && x.id !== p.id && (x.cat === p.cat || x.occ.some(function (o) { return p.occ.indexOf(o) >= 0; })); })
      .sort(function (a, b) { return ((a.soldOut || !a.inSeason) - (b.soldOut || !b.inSeason)) || ((a.cat === p.cat ? 0 : 1) - (b.cat === p.cat ? 0 : 1)) || a.feat - b.feat; }).slice(0, 4);

    var form = "";
    if (p.base) {
      form += '<fieldset><legend>' + t("baseLabel") + '</legend><div class="opt-grid">' + p.base.map(function (b) {
        var bp = T.PRODUCTS.find(function (x) { return x.id === b; });
        return '<div class="choice"><input type="radio" name="base" id="base-' + b + '" value="' + b + '"' + (ist.base === b ? " checked" : "") + '><label for="base-' + b + '"><b>' + esc(bp.name) + "</b></label></div>";
      }).join("") + "</div></fieldset>";
    }
    if (p.opts.length > 1 || p.opts[0].kg || p.opts[0].n) {
      form += '<fieldset><legend>' + optLegend + '</legend><div class="opt-grid">' + p.opts.map(function (o, i) {
        return '<div class="choice center"><input type="radio" name="opt" id="opt-' + i + '" value="' + i + '"' + (ist.opt === i ? " checked" : "") + '><label for="opt-' + i + '"><b>' + T.optLabel(p, i, lang) + '</b><span data-oprice="' + i + '"></span>' +
          (o.kg ? '<span class="small">' + t("serves", { n: T.serves(o.kg) }) + "</span>" : "") + "</label></div>";
      }).join("") + "</div></fieldset>";
    }
    if (canEggless(p)) {
      form += '<fieldset><legend>' + t("eggChoice") + '</legend><div class="opt-grid two">' +
        '<div class="choice center"><input type="radio" name="egg" id="egg-0" value="0"' + (!ist.eggless ? " checked" : "") + '><label for="egg-0"><b>' + t("withEgg") + "</b></label></div>" +
        '<div class="choice center"><input type="radio" name="egg" id="egg-1" value="1"' + (ist.eggless ? " checked" : "") + '><label for="egg-1"><b>' + VEG + t("eggless") + "</b><span>" +
        (p.egg === "kg" ? t("egglessAdd", { p: R(T.EGGLESS_HALF_KG) }) : t("egglessAddFlat", { p: R(p.egg) })) + "</span></label></div></div></fieldset>";
    } else {
      form += '<p class="egg-note">' + (p.egg === "none" ? VEG + t("eggNone") : t("eggFalse")) + "</p>";
    }
    if (p.design === true) {
      form += '<fieldset><legend>' + t("design") + '</legend><div class="opt-stack" id="design-opts">' + T.DESIGNS.map(function (d) {
        var add = d.flat ? t("plus", { p: R(d.flat) }) : d.perKg ? t("perKg", { p: R(d.perKg) }) : t("included");
        return '<div class="choice"><input type="radio" name="design" id="ds-' + d.id + '" value="' + d.id + '"' + (ist.design === d.id ? " checked" : "") + '><label for="ds-' + d.id + '"><b>' + L(d) + " · " + add + "</b><span>" + esc(dnote(d)) + (d.minKg ? ". " + t("themeMin") : "") + "</span></label></div>";
      }).join("") + "</div></fieldset>";
    }
    if (p.msg === "cake") {
      form += '<div class="field"><label for="it-msg">' + t("message") + '</label><input type="text" id="it-msg" maxlength="30" autocomplete="off" value="' + esc(ist.message) + '" aria-describedby="it-msg-hint it-msg-count">' +
        '<span class="hint" id="it-msg-hint">' + t("msgHint") + '</span><span class="hint" id="it-msg-count" aria-live="polite"></span></div>';
    } else if (p.msg === "note") {
      form += '<div class="field"><label for="it-note">' + t("giftNote") + '</label><textarea id="it-note" maxlength="80" rows="2" aria-describedby="it-note-hint">' + esc(ist.note) + '</textarea><span class="hint" id="it-note-hint">' + t("giftHint") + "</span></div>";
    }
    if (p.design === "theme" || p.design === true) form += '<div id="photo-wrap">' + photoFieldHTML("it", ist.photo) + "</div>";
    if (!isCake) form += '<div class="field"><span class="label" id="qty-l">' + t("qty") + "</span>" + stepperHTML("it-qty", ist.qty, t("qty")) + "</div>";

    var gallery = '<div class="gallery"><div class="g-main"><img id="g-img" src="' + T.img(p.img[0]) + '" width="800" height="640" alt="' + esc(p.name) + '"></div>' +
      (p.img.length > 1 ? '<div class="g-thumbs">' + p.img.map(function (im, i) {
        return '<button type="button" class="g-thumb" data-img="' + im + '" aria-label="' + t("photosOf", { n: i + 1, m: p.img.length }) + '" aria-pressed="' + (i === 0) + '"><img src="' + T.img(im, 240) + '" width="120" height="96" alt=""></button>';
      }).join("") + "</div>" : "") + "</div>";

    var availHTML = !p.inSeason ? '<p class="avail off">' + IC.info + "<span><strong>" + t("notAvailable") + ".</strong> " + t("seasonalNote", { d: T.SEASONS[p.season].opens }) + "</span></p>"
      : p.soldOut ? '<p class="avail off">' + IC.info + "<span>" + t("soldOutNote") + "</span></p>"
      : '<p class="avail" id="it-avail"></p>';

    main.innerHTML = '<section class="sec page-top"><div class="wrap">' +
      '<nav class="crumbs" aria-label="Breadcrumb"><a href="#/menu">' + t("backMenu") + '</a><span aria-hidden="true">/</span><a href="#/menu?cat=' + p.cat + '">' + L(cat) + '</a><span aria-hidden="true">/</span><span aria-current="page">' + esc(p.name) + "</span></nav>" +
      '<div class="item-grid">' + gallery +
      '<div class="item-info"><h1>' + esc(p.name) + '</h1><p class="lede">' + esc(pt(p, "short")) + "</p>" +
      '<p class="item-price"><span id="it-price"></span> <span class="muted" id="it-opt"></span></p><div class="tags">' + tags(p) + "</div>" +
      availHTML + '<p class="muted">' + esc(pt(p, "desc")) + "</p>" +
      '<form id="item-form" class="item-form" novalidate>' + form + "</form>" +
      (isCake && p.look ? '<div class="preview-card"><h2 class="h-small">' + t("preview") + '</h2><div id="it-svg"></div><p class="hint">' + t("previewNote") + "</p></div>" : "") +
      '<div class="included"><h2 class="h-small">' + t("whatYouGet") + "</h2><ul>" + pt(p, "includes").map(function (x) { return "<li>" + IC.check + "<span>" + esc(x) + "</span></li>"; }).join("") + "</ul></div>" +
      (p.design === true ? '<p class="small"><a href="#/build?p=' + p.id + '">' + t("customise") + "</a></p>" : "") +
      "</div></div></div></section>" +
      (related.length ? '<section class="sec band"><div class="wrap"><h2>' + t("related") + '</h2><div class="scroller">' + related.map(function (x) { return "<div>" + cardHTML(x) + "</div>"; }).join("") + "</div></div></section>" : "");

    var bar = setBar('<div class="bar-price"><span class="small" id="bar-opt"></span><strong id="bar-price"></strong></div>' +
      '<button type="button" class="btn btn-primary" id="it-add"' + (avail ? "" : " disabled") + ">" + (ist.editKey ? t("updateCart") : t("addToCart")) + "</button>");

    function line() { return { pid: p.id, opt: ist.opt, qty: isCake ? 1 : ist.qty, eggless: canEggless(p) && ist.eggless, design: ist.design, message: p.msg === "cake" ? ist.message : "", base: ist.base, note: p.msg === "note" ? ist.note : "", photo: ist.photo }; }
    function update() {
      var o = p.opts[ist.opt] || p.opts[0];
      var themeOk = !o.kg || o.kg >= 1;
      var th = $("#ds-theme");
      if (th) { th.disabled = !themeOk; if (!themeOk && ist.design === "theme") { ist.design = "simple"; $("#ds-simple").checked = true; } }
      var pw = $("#photo-wrap");
      if (pw) pw.hidden = !(p.design === "theme" || ist.design === "photo" || ist.design === "theme");
      $$("[data-oprice]").forEach(function (el) { el.textContent = R(T.unitPrice(p, Object.assign(line(), { opt: +el.dataset.oprice }))); });
      var l = line(), unit = T.unitPrice(p, l), tot = unit * (l.qty || 1);
      $("#it-price").textContent = R(tot);
      $("#it-opt").textContent = lineDesc(l, p) + (l.qty > 1 ? " × " + l.qty : "");
      $("#bar-price").textContent = R(tot);
      $("#bar-opt").textContent = T.optLabel(p, l.opt, lang) + (l.qty > 1 ? " × " + l.qty : "");
      var c = $("#it-msg-count"); if (c) c.textContent = t("lettersLeft", { n: 30 - Array.from(ist.message).length });
      var av = $("#it-avail");
      if (av) {
        var ed = earliestFor([l]), lead = T.leadFor(p, l);
        av.innerHTML = IC.cal + "<span>" + (ed ? t("earliest", { d: "<strong>" + fd(ed, "long") + "</strong>" }) + ". " : "") + (lead <= 1 ? t("leadNote1") : t("leadNote", { n: lead })) + "</span>";
      }
      var sv = $("#it-svg");
      if (sv) {
        var lk = p.base ? ist.base : p.look;
        sv.innerHTML = cakeSVG({ look: lk, kg: o.kg, design: p.design === "theme" ? "theme" : ist.design, message: l.message, eggless: l.eggless, photo: ist.photo, shape: p.id === "heart" ? "heart" : "",
          kgLabel: o.kg ? T.kgLabel(o.kg) + " · " + t("serves", { n: T.serves(o.kg) }) : "", label: t("preview") + ": " + p.name + ", " + lineDesc(l, p) + (l.message ? ', "' + l.message + '"' : "") });
      }
    }
    var f = $("#item-form");
    f.addEventListener("change", function (e) {
      var tg = e.target;
      if (tg.name === "opt") ist.opt = +tg.value;
      if (tg.name === "egg") ist.eggless = tg.value === "1";
      if (tg.name === "design") ist.design = tg.value;
      if (tg.name === "base") ist.base = tg.value;
      update();
    });
    f.addEventListener("submit", function (e) { e.preventDefault(); });
    var mi = $("#it-msg"); if (mi) mi.addEventListener("input", function () { ist.message = mi.value; update(); });
    var ni = $("#it-note"); if (ni) ni.addEventListener("input", function () { ist.note = ni.value; });
    bindPhoto("it", function (d) { ist.photo = d; update(); });
    main.addEventListener("click", function (e) {
      var sb = e.target.closest(".step-btn");
      if (sb && sb.dataset.for === "it-qty") { ist.qty = Math.max(1, Math.min(20, ist.qty + +sb.dataset.step)); $("#it-qty").textContent = ist.qty; update(); }
      var th = e.target.closest(".g-thumb");
      if (th) { $("#g-img").src = T.img(th.dataset.img); $$(".g-thumb").forEach(function (b) { b.setAttribute("aria-pressed", String(b === th)); }); }
    });
    $("#it-add", bar).addEventListener("click", function () {
      if (!avail) return;
      var res = addToCart(line(), ist.editKey);
      if (res === "updated") { ist = null; location.hash = "#/cart"; toast(t("updated")); return; }
      ist = null;
      toast(IC.check + " " + t("added") + ' <a href="#/cart">' + t("viewCart") + "</a>");
      render({ keepScroll: true });
    });
    update();
    return p.name;
  }

  /* Occasion pages */
  function occasionPage(r) {
    var occ = T.OCCASIONS.find(function (o) { return o.id === r.args[0]; });
    if (!occ) return notFound();
    var key = { birthday: "Birthday", anniversary: "Anniversary", kids: "Kids", festival: "Festival" }[occ.id];
    var tipKey = { birthday: "Birthday", anniversary: "Anniv", kids: "Kids", festival: "Fest" }[occ.id];
    var items = T.menu().filter(function (p) { return !p.hidden && p.occ.indexOf(occ.id) >= 0; }).sort(function (a, b) { return a.feat - b.feat; });
    var body;
    if (occ.id === "festival") {
      var now = items.filter(function (p) { return p.inSeason; }), later = items.filter(function (p) { return !p.inSeason; });
      body = (now.length ? "<h2>" + t("occNow") + '</h2><div class="grid">' + now.map(function (p) { return cardHTML(p); }).join("") + "</div>" : "") +
        (later.length ? "<h2>" + t("occLater") + '</h2><div class="grid">' + later.map(function (p) { return cardHTML(p); }).join("") + "</div>" : "") +
        '<div class="bulk-tease small-tease"><p>' + t("bulkTeaseText") + '</p><a class="btn btn-ghost btn-sm" href="#/bulk">' + t("bulkTeaseBtn") + "</a></div>";
    } else {
      body = '<div class="grid">' + items.map(function (p) { return cardHTML(p); }).join("") + "</div>";
    }
    main.innerHTML = '<section class="occ-hero"><img src="' + T.img(occ.img) + '" width="800" height="600" alt=""><div class="wrap occ-hero-copy">' +
      '<nav class="crumbs crumbs-light" aria-label="Breadcrumb"><a href="#/">' + t("nHome") + '</a><span aria-hidden="true">/</span><span aria-current="page">' + t("nOcc") + "</span></nav>" +
      "<h1>" + L(occ) + "</h1><p>" + t("occ" + key) + "</p></div></section>" +
      '<section class="sec"><div class="wrap"><div class="chip-row occ-switch" aria-label="' + t("nOcc") + '">' + T.OCCASIONS.map(function (o) {
        return '<a class="chip" href="#/occasion/' + o.id + '"' + (o.id === occ.id ? ' aria-current="page"' : "") + ">" + L(o) + "</a>";
      }).join("") + "</div>" +
      '<div class="tips"><h2 class="h-small">' + t("occTips") + "</h2><ul><li>" + t("tip" + tipKey + "1") + "</li><li>" + t("tip" + tipKey + "2") + "</li></ul></div>" +
      body + "</div></section>";
    var cc = $(".occ-switch [aria-current]"); if (cc) cc.parentNode.scrollLeft = cc.offsetLeft - 20;
    return L(occ);
  }

  /* Cake builder */
  var bst = null;
  function buildPage(r) {
    var flavours = T.menu().filter(function (p) { return p.kind === "cake" && p.design === true && !p.hidden; });
    var editKey = r.q.get("edit") || "", preset = r.q.get("p");
    if (!bst || bst.editKey !== editKey || (preset && bst.preset !== preset)) {
      var from = editKey ? cartLines().find(function (l) { return l.key === editKey; }) : null;
      bst = from ? Object.assign({}, from, { editKey: editKey }) : { pid: preset && flavours.some(function (f) { return f.id === preset; }) ? preset : "truffle", opt: 1, eggless: false, design: "simple", message: "", photo: "", editKey: "", preset: preset || "" };
    }
    function cur() { return flavours.find(function (f) { return f.id === bst.pid; }) || flavours[0]; }
    main.innerHTML = '<section class="sec page-top"><div class="wrap">' +
      "<h1>" + t("buildTitle") + '</h1><p class="lede">' + t("buildSub") + "</p>" +
      '<div class="build-grid"><div class="build-preview"><div class="preview-card"><div id="b-svg"></div><p class="b-summary" id="b-sum"></p><p class="b-total"><span>' + t("total") + '</span><strong id="b-total"></strong></p><p class="hint">' + t("previewNote") + "</p></div></div>" +
      '<form id="b-form" class="build-form" novalidate>' +
      '<fieldset><legend><span class="step-num">1</span>' + t("b1") + '</legend><div class="flav-grid">' + flavours.map(function (f) {
        return '<div class="choice flav"><input type="radio" name="pid" id="bf-' + f.id + '" value="' + f.id + '"' + (bst.pid === f.id ? " checked" : "") + (f.soldOut ? " disabled" : "") + '><label for="bf-' + f.id + '"><img src="' + T.img(f.img[0], 240) + '" width="56" height="56" loading="lazy" alt=""><span><b>' + esc(f.name) + "</b><span>" + (f.soldOut ? t("soldOut") : t("from", { p: R(f.opts[0].price) })) + "</span></span></label></div>";
      }).join("") + "</div></fieldset>" +
      '<fieldset><legend><span class="step-num">2</span>' + t("b2") + '</legend><div class="opt-grid four">' + [0, 1, 2, 3].map(function (i) {
        return '<div class="choice center"><input type="radio" name="opt" id="bw-' + i + '" value="' + i + '"' + (bst.opt === i ? " checked" : "") + '><label for="bw-' + i + '"><b data-wl="' + i + '"></b><span data-wp="' + i + '"></span></label></div>';
      }).join("") + '</div><p class="hint" id="b-serves"></p>' +
      '<label class="switch-label boxed" for="b-egg"><input type="checkbox" role="switch" class="switch" id="b-egg"' + (bst.eggless ? " checked" : "") + ">" + VEG + "<span>" + t("eggless") + ' <span class="hint">(' + t("egglessAdd", { p: R(T.EGGLESS_HALF_KG) }) + ")</span></span></label></fieldset>" +
      '<fieldset><legend><span class="step-num">3</span>' + t("b3") + '</legend><div class="opt-stack">' + T.DESIGNS.map(function (d) {
        var add = d.flat ? t("plus", { p: R(d.flat) }) : d.perKg ? t("perKg", { p: R(d.perKg) }) : t("included");
        return '<div class="choice"><input type="radio" name="design" id="bd-' + d.id + '" value="' + d.id + '"' + (bst.design === d.id ? " checked" : "") + '><label for="bd-' + d.id + '"><b>' + L(d) + " · " + add + "</b><span>" + esc(dnote(d)) + (d.minKg ? ". " + t("themeMin") : "") + "</span></label></div>";
      }).join("") + "</div></fieldset>" +
      '<fieldset><legend><span class="step-num">4</span>' + t("b4") + '</legend><div class="field"><label for="b-msg">' + t("message") + '</label><input type="text" id="b-msg" maxlength="30" autocomplete="off" value="' + esc(bst.message) + '" aria-describedby="b-msg-hint b-msg-count"><span class="hint" id="b-msg-hint">' + t("msgHint") + '</span><span class="hint" id="b-msg-count" aria-live="polite"></span></div>' +
      photoFieldHTML("b", bst.photo) + "</fieldset>" +
      '<p class="small">' + t("buildMore") + ' <a href="#/item/kids">' + t("kidsLink") + '</a> · <a href="#/item/heart">' + t("heartLink") + "</a></p>" +
      "</form></div></div></section>";
    var bar = setBar('<div class="bar-mini" id="bar-mini" aria-hidden="true"></div><div class="bar-price"><span class="small" id="bar-opt"></span><strong id="bar-price"></strong></div>' +
      '<button type="button" class="btn btn-primary" id="b-add">' + (bst.editKey ? t("updateCart") : t("addToCart")) + "</button>");
    function line() { return { pid: bst.pid, opt: bst.opt, qty: 1, eggless: bst.eggless, design: bst.design, message: bst.message, base: "", note: "", photo: bst.photo }; }
    function update() {
      var p = cur(); if (!p) return;
      if (bst.opt >= p.opts.length) bst.opt = 1;
      var o = p.opts[bst.opt];
      var th = $("#bd-theme"); th.disabled = o.kg < 1;
      if (o.kg < 1 && bst.design === "theme") { bst.design = "simple"; $("#bd-simple").checked = true; }
      p.opts.forEach(function (op, i) {
        $('[data-wl="' + i + '"]').textContent = T.kgLabel(op.kg);
        $('[data-wp="' + i + '"]').textContent = R(T.unitPrice(p, Object.assign(line(), { opt: i, design: bst.design === "theme" && op.kg < 1 ? "simple" : bst.design })));
      });
      $("#b-serves").textContent = T.kgLabel(o.kg) + ": " + t("serves", { n: T.serves(o.kg) }) + ".";
      $("#b-msg-count").textContent = t("lettersLeft", { n: 30 - Array.from(bst.message).length });
      var l = line(), price = T.unitPrice(p, l);
      var ed = earliestFor([l]);
      var sumTxt = esc(p.name) + " · " + esc(lineDesc(l, p)) + (l.message ? ' · <em>"' + esc(l.message) + '"</em>' : "") + (ed ? "<br>" + t("earliest", { d: fd(ed, "long") }) : "");
      $("#b-sum").innerHTML = sumTxt;
      $("#b-total").textContent = R(price);
      $("#bar-price").textContent = R(price);
      $("#bar-opt").textContent = p.name + ", " + T.kgLabel(o.kg);
      var svgOpts = { look: p.look, kg: o.kg, design: bst.design, message: bst.message, eggless: bst.eggless, photo: bst.photo, kgLabel: T.kgLabel(o.kg) + " · " + t("serves", { n: T.serves(o.kg) }),
        label: t("preview") + ": " + p.name + ", " + lineDesc(l, p) + (l.message ? ', "' + l.message + '"' : "") };
      $("#b-svg").innerHTML = cakeSVG(svgOpts);
      $("#bar-mini").innerHTML = cakeSVG(Object.assign({}, svgOpts, { message: "", kgLabel: "", eggless: false }));
    }
    var f = $("#b-form");
    f.addEventListener("change", function (e) {
      var tg = e.target;
      if (tg.name === "pid") bst.pid = tg.value;
      if (tg.name === "opt") bst.opt = +tg.value;
      if (tg.id === "b-egg") bst.eggless = tg.checked;
      if (tg.name === "design") bst.design = tg.value;
      update();
    });
    f.addEventListener("submit", function (e) { e.preventDefault(); });
    $("#b-msg").addEventListener("input", function (e) { bst.message = e.target.value; update(); });
    bindPhoto("b", function (d) { bst.photo = d; update(); });
    $("#b-add", bar).addEventListener("click", function () {
      var res = addToCart(line(), bst.editKey);
      bst = null;
      location.hash = "#/cart";
      setTimeout(function () { toast(IC.check + " " + (res === "updated" ? t("updated") : t("added"))); }, 50);
    });
    update();
    return t("buildTitle");
  }

  /* Cart */
  function cartPage() {
    var c = cartLines(), ml = T.menu();
    if (!c.length) {
      main.innerHTML = '<section class="sec page-top"><div class="wrap narrow"><h1>' + t("cartTitle") + '</h1><div class="empty big"><p><strong>' + t("cartEmpty") + "</strong></p><p>" + t("cartEmptySub") + "</p>" +
        '<div class="btn-row center"><a class="btn btn-primary" href="#/build">' + t("ctaBuild") + '</a><a class="btn btn-ghost" href="#/menu">' + t("ctaMenu") + "</a></div></div></div></section>";
      return t("cartTitle");
    }
    var sub = c.reduce(function (s, l) { return s + T.lineTotal(l, ml); }, 0);
    var ed = earliestFor(c);
    var extras = ["cup-straw", "brw-fudge", "truffles", "cup-oreo"].map(function (id) { return ml.find(function (p) { return p.id === id; }); })
      .filter(function (p) { return p && !p.hidden && !p.soldOut && !c.some(function (l) { return l.pid === p.id; }); }).slice(0, 3);
    main.innerHTML = '<section class="sec page-top"><div class="wrap cart-grid"><div><h1>' + t("cartTitle") + "</h1>" +
      '<ul class="cart-list">' + c.map(function (l) {
        var p = ml.find(function (x) { return x.id === l.pid; }); if (!p) return "";
        var editHref = p.kind === "cake" && p.design === true && !p.base ? "#/build?edit=" + l.key : "#/item/" + p.id + "?edit=" + l.key;
        var unit = T.unitPrice(p, l);
        return '<li class="cart-line"><img src="' + T.img(p.img[0], 240) + '" width="72" height="72" alt="">' +
          '<div class="cl-body"><h2 class="cl-name">' + esc(p.name) + '</h2><p class="cl-desc">' + esc(lineDesc(l, p)) + "</p>" +
          (l.message ? '<p class="cl-msg">“' + esc(l.message) + "”</p>" : "") + (l.note ? '<p class="cl-msg">' + t("giftNote") + ": " + esc(l.note) + "</p>" : "") +
          (l.photo ? '<p class="small muted"><img class="cl-photo" src="' + l.photo + '" width="28" height="28" alt="">' + t("refPhoto") + "</p>" : "") +
          (p.soldOut || !p.inSeason ? '<p class="error">' + t("notAvailable") + "</p>" : "") +
          '<div class="cl-actions">' + (p.kind !== "cake" ? stepperHTML("q-" + l.key, l.qty || 1, t("qty") + ", " + p.name) : "") +
          '<a class="btn btn-ghost btn-sm" href="' + editHref + '">' + t("edit") + '</a><button type="button" class="btn btn-text btn-sm" data-rm="' + l.key + '">' + t("remove") + "</button></div></div>" +
          '<div class="cl-price"><strong>' + R(unit * (l.qty || 1)) + "</strong>" + ((l.qty || 1) > 1 ? '<span class="small muted">' + t("eachPrice", { p: R(unit) }) + "</span>" : "") + "</div></li>";
      }).join("") + "</ul>" +
      (extras.length ? '<h2 class="h-small">' + t("addExtras") + '</h2><div class="extras">' + extras.map(function (p) {
        return '<div class="extra"><img src="' + T.img(p.img[0], 240) + '" width="56" height="56" loading="lazy" alt=""><div><a href="#/item/' + p.id + '">' + esc(p.name) + '</a><span class="small muted">' + T.optLabel(p, 0, lang) + " · " + R(p.opts[0].price) + '</span></div><button type="button" class="btn btn-ghost btn-sm" data-quick="' + p.id + '" aria-label="' + t("add") + ": " + esc(p.name) + '">' + t("add") + "</button></div>";
      }).join("") + "</div>" : "") +
      '<p><a class="link-arrow" href="#/menu">' + t("addMore") + IC.arrow + "</a></p></div>" +
      '<aside class="cart-sum"><h2 class="h-small">' + t("summary") + '</h2><div class="sum-row"><span>' + t("itemsTotal") + "</span><strong>" + R(sub) + "</strong></div>" +
      '<p class="small muted">' + t("deliveryLater") + "</p>" + (ed ? '<p class="small">' + IC.cal + " " + t("cartLeadNote", { d: "<strong>" + fd(ed, "long") + "</strong>" }) + "</p>" : "") +
      '<a class="btn btn-primary btn-block hide-sm" href="#/checkout/1">' + t("checkout") + "</a></aside></div></section>";
    setBar('<div class="bar-price"><span class="small">' + t("itemsTotal") + "</span><strong>" + R(sub) + '</strong></div><a class="btn btn-primary" href="#/checkout/1">' + t("checkout") + "</a>");
    main.addEventListener("click", function (e) {
      var rm = e.target.closest("[data-rm]");
      if (rm) {
        var all = cartLines(), idx = all.findIndex(function (l) { return l.key === rm.dataset.rm; });
        if (idx < 0) return;
        var gone = all.splice(idx, 1)[0];
        T.saveCart(all); updateBadge(); render({ keepScroll: true });
        toast(t("removed") + ' <button type="button" class="toast-btn" id="undo-rm">' + t("undo") + "</button>");
        var u = $("#undo-rm");
        if (u) u.addEventListener("click", function () { var a = cartLines(); a.splice(idx, 0, gone); T.saveCart(a); updateBadge(); $("#toast").classList.remove("show"); if (parseHash().name === "cart") render({ keepScroll: true }); });
        return;
      }
      var q = e.target.closest("[data-quick]");
      if (q) { addToCart({ pid: q.dataset.quick, opt: 0, qty: 1, eggless: false, design: "", message: "", base: "", note: "", photo: "" }); render({ keepScroll: true }); toast(IC.check + " " + t("added")); return; }
      var sb = e.target.closest(".step-btn");
      if (sb) {
        var key = sb.dataset.for.slice(2), list = cartLines(), ln = list.find(function (l) { return l.key === key; });
        if (!ln) return;
        ln.qty = Math.max(1, Math.min(20, (ln.qty || 1) + +sb.dataset.step));
        T.saveCart(list); updateBadge(); render({ keepScroll: true });
        var again = $('.step-btn[data-for="' + sb.dataset.for + '"][data-step="' + sb.dataset.step + '"]'); if (again) again.focus();
      }
    });
    return t("cartTitle");
  }

  /* Checkout: 4 steps, each its own route so browser back works */
  function coLoad() {
    return Object.assign({ mode: "delivery", area: "", address: "", landmark: "", date: "", slot: "", name: "", phone: "", email: "", note: "", payMode: "advance", method: "upi" }, T.load(CO, {}));
  }
  function coSave(co) { T.save(CO, co); }
  function totals(lines, co) {
    var ml = T.menu(), sub = lines.reduce(function (s, l) { return s + T.lineTotal(l, ml); }, 0);
    var a = co.mode === "delivery" && co.area ? T.area(co.area) : null, fee = a ? a.fee : 0;
    return { sub: sub, fee: fee, total: sub + fee, area: a };
  }
  function phoneOk(p) { var d = T.digits(p); if (d.length === 12 && d.indexOf("91") === 0) d = d.slice(2); return d.length === 10 && /^[6-9]/.test(d); }
  function emailOk(e) { return !e || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e); }
  function stepValid(n, co, lines) {
    if (n === 1) return co.mode === "pickup" || (!!co.area && !!T.area(co.area) && co.address.trim().length > 3);
    if (n === 2) {
      if (!co.date || !dayStatus(co.date, needFor(lines), T.bookedMap()).ok) return false;
      return T.slotsFor(co.mode === "delivery" ? co.area : "").some(function (s) { return s.id === co.slot; });
    }
    if (n === 3) return !!co.name.trim() && phoneOk(co.phone) && emailOk(co.email.trim());
    return true;
  }
  function summaryHTML(lines, co) {
    var ml = T.menu(), tt = totals(lines, co);
    return '<ul class="sum-lines">' + lines.map(function (l) {
      var p = ml.find(function (x) { return x.id === l.pid; }); if (!p) return "";
      return "<li><span>" + esc(p.name) + ((l.qty || 1) > 1 ? " × " + l.qty : "") + '<small>' + esc(lineDesc(l, p)) + (l.message ? " · “" + esc(l.message) + "”" : "") + "</small></span><span>" + R(T.lineTotal(l, ml)) + "</span></li>";
    }).join("") +
      "<li><span>" + (co.mode === "pickup" ? t("pickupFree") : tt.area ? t("deliveryTo", { a: esc(T.areaName(tt.area.id, lang)) }) : t("deliveryFee")) + "</span><span>" + (co.mode === "pickup" ? t("free") : tt.area ? R(tt.fee) : "–") + "</span></li></ul>" +
      '<div class="sum-total"><span>' + t("total") + "</span><strong>" + R(tt.total) + "</strong></div>";
  }
  function checkoutPage(r) {
    var lines = cartLines();
    if (!lines.length) {
      main.innerHTML = '<section class="sec page-top"><div class="wrap narrow"><h1>' + t("checkout") + '</h1><div class="empty big"><p>' + t("emptyCheckout") + '</p><a class="btn btn-primary" href="#/menu">' + t("ctaMenu") + "</a></div></div></section>";
      return t("checkout");
    }
    var step = Math.max(1, Math.min(4, parseInt(r.args[0], 10) || 1));
    var co = coLoad();
    for (var i = 1; i < step; i++) if (!stepValid(i, co, lines)) { location.replace("#/checkout/" + i); return ""; }
    var names = [t("sDelivery"), t("sDate"), t("sDetails"), t("sPay")];
    var s = T.settings(), tt = totals(lines, co);
    var prog = '<ol class="progress" aria-label="' + t("progress") + '">' + names.map(function (nm, i) {
      var n = i + 1, st = n < step ? "done" : n === step ? "current" : "todo";
      var inner = '<span class="pg-n">' + (n < step ? IC.check : n) + '</span><span class="pg-l">' + nm + "</span>";
      return '<li class="' + st + '"' + (n === step ? ' aria-current="step"' : "") + ">" + (n < step ? '<a href="#/checkout/' + n + '">' + inner + "</a>" : inner) + "</li>";
    }).join("") + "</ol>";
    var body = "";
    if (step === 1) {
      var minFee = Math.min.apply(null, s.areas.map(function (a) { return a.fee; }));
      body = '<fieldset><legend class="h-small">' + t("howGet") + '</legend><div class="opt-grid two">' +
        '<div class="choice"><input type="radio" name="mode" id="m-del" value="delivery"' + (co.mode === "delivery" ? " checked" : "") + '><label for="m-del"><b>' + t("optDelivery") + "</b><span>" + t("deliverySub", { p: R(minFee) }) + "</span></label></div>" +
        '<div class="choice"><input type="radio" name="mode" id="m-pick" value="pickup"' + (co.mode === "pickup" ? " checked" : "") + '><label for="m-pick"><b>' + t("optPickup") + "</b><span>" + t("pickupSub") + "</span></label></div></div></fieldset>" +
        '<div id="del-fields"' + (co.mode === "pickup" ? " hidden" : "") + '><div class="field"><label for="co-area">' + t("area") + ' <span aria-hidden="true">*</span></label><select id="co-area" required aria-describedby="co-area-err co-area-note"><option value="">' + t("chooseArea") + "</option>" +
        s.areas.map(function (a) { return '<option value="' + a.id + '"' + (co.area === a.id ? " selected" : "") + ">" + esc(lang === "ta" && a.ta ? a.ta : a.name) + " (" + R(a.fee) + ")</option>"; }).join("") + "</select>" +
        '<span class="error" id="co-area-err" hidden>' + t("areaErr") + '</span><span class="hint" id="co-area-note">' + t("notListed") + "</span></div>" +
        '<div class="field"><label for="co-addr">' + t("address") + ' <span aria-hidden="true">*</span></label><textarea id="co-addr" rows="2" autocomplete="street-address" required aria-describedby="co-addr-hint co-addr-err">' + esc(co.address) + '</textarea><span class="hint" id="co-addr-hint">' + t("addressHint") + '</span><span class="error" id="co-addr-err" hidden>' + t("addressErr") + "</span></div>" +
        '<div class="field"><label for="co-land">' + t("landmark") + '</label><input type="text" id="co-land" value="' + esc(co.landmark) + '" autocomplete="off"></div></div>' +
        '<div class="note-box" id="pick-info"' + (co.mode === "pickup" ? "" : " hidden") + "><p>" + IC.home + " " + t("pickupInfo") + "</p><p class=\"small\">" + hoursText() + "</p></div>";
    } else if (step === 2) {
      var need = needFor(lines), booked = T.bookedMap(), t0 = T.today();
      var days = []; for (var d = 1; d <= 24; d++) days.push(T.addDays(t0, d));
      var slots = T.slotsFor(co.mode === "delivery" ? co.area : "");
      var a2 = co.mode === "delivery" ? T.area(co.area) : null;
      body = '<fieldset aria-describedby="date-legend date-err"><legend class="h-small">' + t("pickDate") + '</legend><p class="hint" id="date-legend">' + t("dateLegend", { n: s.leadDays }) + '</p><div class="date-grid">' + days.map(function (d) {
        var st = dayStatus(d, need, booked), dt = T.fromIso(d);
        return '<div class="choice day ' + st.k + '"><input type="radio" name="date" id="d-' + d + '" value="' + d + '"' + (co.date === d && st.ok ? " checked" : "") + (st.ok ? "" : " disabled") +
          ' aria-label="' + esc(fd(d, "long") + ", " + st.label) + '"><label for="d-' + d + '"><span class="dw">' + T.fmtDate(d, lang, "short").split(" ")[0] + '</span><b>' + dt.getDate() + '</b><span class="dm">' + st.label + "</span></label></div>";
      }).join("") + '</div><span class="error" id="date-err" hidden>' + t("dateErr") + "</span></fieldset>" +
        '<fieldset aria-describedby="slot-err"><legend class="h-small">' + t("pickSlot") + "</legend>" + (a2 && a2.far ? '<p class="hint">' + t("farNote", { a: esc(T.areaName(a2.id, lang)) }) + "</p>" : "") + '<div class="opt-grid two">' + slots.map(function (sl) {
          return '<div class="choice center"><input type="radio" name="slot" id="sl-' + sl.id + '" value="' + sl.id + '"' + (co.slot === sl.id ? " checked" : "") + '><label for="sl-' + sl.id + '"><b>' + esc(T.slotLabel(sl.id, lang)) + "</b></label></div>";
        }).join("") + '</div><span class="error" id="slot-err" hidden>' + t("slotErr") + "</span></fieldset>";
    } else if (step === 3) {
      body = '<div class="field"><label for="co-name">' + t("name") + ' <span aria-hidden="true">*</span></label><input type="text" id="co-name" autocomplete="name" required value="' + esc(co.name) + '" aria-describedby="co-name-err"><span class="error" id="co-name-err" hidden>' + t("nameErr") + "</span></div>" +
        '<div class="field"><label for="co-phone">' + t("phone") + ' <span aria-hidden="true">*</span></label><input type="tel" id="co-phone" autocomplete="tel" inputmode="tel" required value="' + esc(co.phone) + '" aria-describedby="co-phone-hint co-phone-err"><span class="hint" id="co-phone-hint">' + t("phoneHint") + '</span><span class="error" id="co-phone-err" hidden>' + t("phoneErr") + "</span></div>" +
        '<div class="field"><label for="co-email">' + t("email") + '</label><input type="email" id="co-email" autocomplete="email" value="' + esc(co.email) + '" aria-describedby="co-email-err"><span class="error" id="co-email-err" hidden>' + t("emailErr") + "</span></div>" +
        '<div class="field"><label for="co-note">' + t("noteBaker") + '</label><textarea id="co-note" rows="2" maxlength="160" aria-describedby="co-note-hint">' + esc(co.note) + '</textarea><span class="hint" id="co-note-hint">' + t("noteHint") + "</span></div>";
    } else {
      var adv = Math.ceil(tt.total * s.advancePct / 100), m = co.mode === "pickup" ? t("onPickup") : t("onDelivery");
      if (s.advancePct >= 100) co.payMode = "full";
      var a4 = tt.area;
      body = '<h2 class="h-small">' + t("review") + '</h2><dl class="review">' +
        "<dt>" + t("whenLabel") + "</dt><dd>" + fd(co.date, "long") + ", " + esc(T.slotLabel(co.slot, lang)) + ' <a href="#/checkout/2">' + t("changeLink") + "</a></dd>" +
        "<dt>" + t("whereLabel") + "</dt><dd>" + (co.mode === "pickup" ? t("pickupFree") : esc(co.address) + (co.landmark ? ", " + esc(co.landmark) : "") + ", " + esc(a4 ? T.areaName(a4.id, lang) : "")) + ' <a href="#/checkout/1">' + t("changeLink") + "</a></dd>" +
        "<dt>" + t("contactLabel") + "</dt><dd>" + esc(co.name) + ", " + esc(T.fmtPhone(co.phone)) + ' <a href="#/checkout/3">' + t("changeLink") + "</a></dd></dl>" +
        '<fieldset><legend class="h-small">' + t("howMuch") + '</legend><div class="opt-grid two">' +
        '<div class="choice"><input type="radio" name="pay" id="p-full" value="full"' + (co.payMode === "full" ? " checked" : "") + '><label for="p-full"><b>' + t("payFull") + "</b><span>" + t("payFullSub", { p: R(tt.total) }) + "</span></label></div>" +
        (s.advancePct < 100 ? '<div class="choice"><input type="radio" name="pay" id="p-adv" value="advance"' + (co.payMode === "advance" ? " checked" : "") + '><label for="p-adv"><b>' + t("payAdv", { pct: s.advancePct }) + "</b><span>" + t("payAdvSub", { p: R(adv), b: R(tt.total - adv), m: m }) + "</span></label></div>" : "") +
        "</div></fieldset>" +
        '<fieldset><legend class="h-small">' + t("payWith") + '</legend><div class="opt-grid two">' +
        '<div class="choice center"><input type="radio" name="method" id="pm-upi" value="upi"' + (co.method === "upi" ? " checked" : "") + '><label for="pm-upi"><b>' + t("upi") + "</b><span>" + t("upiSub") + "</span></label></div>" +
        '<div class="choice center"><input type="radio" name="method" id="pm-card" value="card"' + (co.method === "card" ? " checked" : "") + '><label for="pm-card"><b>' + t("card") + "</b><span>" + t("cardSub") + "</span></label></div></div></fieldset>" +
        '<div class="demo-note" role="note">' + IC.info + "<span>" + t("demoPay") + "</span></div>";
    }
    var nextLabel = step === 4 ? payLabel(co, tt, s) : t("next");
    main.innerHTML = '<section class="sec page-top"><div class="wrap">' +
      '<h1 class="co-h1">' + t("checkout") + ' <span class="muted">' + t("stepOf", { n: step }) + "</span></h1>" + prog +
      '<div class="co-grid"><form id="co-form" class="co-form" novalidate><h2 class="co-step-title">' + names[step - 1] + "</h2>" + body +
      '<div class="co-nav"><a class="btn btn-ghost" href="' + (step === 1 ? "#/cart" : "#/checkout/" + (step - 1)) + '">' + IC.back + t("back") + '</a><button type="submit" class="btn btn-primary" id="co-next">' + nextLabel + "</button></div></form>" +
      '<aside class="co-aside"><details class="co-sum" id="co-sum"><summary><span>' + t("summary") + '</span><strong id="co-sum-total">' + R(tt.total) + '</strong></summary><div id="co-sum-body">' + summaryHTML(lines, co) + "</div></details></aside></div></div></section>";
    var sumEl = $("#co-sum");
    var mq = window.matchMedia("(min-width: 900px)");
    if (mq.matches) sumEl.open = true;
    function refreshSum() { var tt2 = totals(lines, co); $("#co-sum-total").textContent = R(tt2.total); $("#co-sum-body").innerHTML = summaryHTML(lines, co); if (step === 4) $("#co-next").textContent = payLabel(co, tt2, s); }
    var form = $("#co-form");
    function err(id, show) { var el = $("#" + id + "-err"); if (el) el.hidden = !show; var inp = $("#" + id); if (inp) { if (show) inp.setAttribute("aria-invalid", "true"); else inp.removeAttribute("aria-invalid"); } }
    form.addEventListener("change", function (e) {
      var tg = e.target;
      if (tg.name === "mode") { co.mode = tg.value; $("#del-fields").hidden = co.mode === "pickup"; $("#pick-info").hidden = co.mode !== "pickup"; }
      if (tg.id === "co-area") { co.area = tg.value; err("co-area", false); var a = T.area(co.area); if (a && a.far && co.slot && co.slot !== "s3" && co.slot !== "s4") co.slot = ""; }
      if (tg.name === "date") { co.date = tg.value; $("#date-err").hidden = true; }
      if (tg.name === "slot") { co.slot = tg.value; $("#slot-err").hidden = true; }
      if (tg.name === "pay") co.payMode = tg.value;
      if (tg.name === "method") co.method = tg.value;
      coSave(co); refreshSum();
    });
    form.addEventListener("input", function (e) {
      var map = { "co-addr": "address", "co-land": "landmark", "co-name": "name", "co-phone": "phone", "co-email": "email", "co-note": "note" };
      var k = map[e.target.id]; if (!k) return;
      co[k] = e.target.value; coSave(co);
      if (e.target.getAttribute("aria-invalid")) {
        if (k === "address" && co.address.trim().length > 3) err("co-addr", false);
        if (k === "name" && co.name.trim()) err("co-name", false);
        if (k === "phone" && phoneOk(co.phone)) err("co-phone", false);
        if (k === "email" && emailOk(co.email.trim())) err("co-email", false);
      }
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var first = null;
      if (step === 1 && co.mode === "delivery") {
        if (!co.area) { err("co-area", true); first = first || $("#co-area"); }
        if (co.address.trim().length <= 3) { err("co-addr", true); first = first || $("#co-addr"); }
      }
      if (step === 2) {
        if (!co.date || !$('input[name="date"]:checked')) { $("#date-err").hidden = false; first = first || $('input[name="date"]:not(:disabled)'); }
        if (!co.slot || !$('input[name="slot"]:checked')) { $("#slot-err").hidden = false; first = first || $('input[name="slot"]'); }
      }
      if (step === 3) {
        if (!co.name.trim()) { err("co-name", true); first = first || $("#co-name"); }
        if (!phoneOk(co.phone)) { err("co-phone", true); first = first || $("#co-phone"); }
        if (!emailOk(co.email.trim())) { err("co-email", true); first = first || $("#co-email"); }
      }
      if (first) { first.focus(); first.scrollIntoView({ block: "center" }); return; }
      if (step < 4) { location.hash = "#/checkout/" + (step + 1); return; }
      pay(co, lines);
    });
    return t("checkout");
  }
  function payLabel(co, tt, s) {
    var amt = co.payMode === "advance" && s.advancePct < 100 ? Math.ceil(tt.total * s.advancePct / 100) : tt.total;
    return t("payBtn", { p: R(amt), m: co.method === "card" ? t("card") : t("upi") });
  }
  function pay(co, lines) {
    var btn = $("#co-next");
    btn.disabled = true; btn.textContent = t("processing");
    setTimeout(function () {
      var s = T.settings(), tt = totals(lines, co), ml = T.menu();
      var adv = co.payMode === "advance" && s.advancePct < 100;
      var paid = adv ? Math.ceil(tt.total * s.advancePct / 100) : tt.total;
      var items = lines.map(function (l) {
        var p = ml.find(function (x) { return x.id === l.pid; });
        return { pid: l.pid, name: p ? p.name : l.pid, opt: l.opt, optLabel: p ? T.optLabel(p, l.opt, "en") : "", qty: l.qty || 1, eggless: !!l.eggless, design: l.design || "", message: l.message || "", base: l.base || "", note: l.note || "", photo: l.photo || "", price: p ? T.unitPrice(p, l) : 0 };
      });
      var d = T.digits(co.phone); if (d.length === 12) d = d.slice(2);
      var o = T.placeOrder({ name: co.name.trim(), phone: d, email: co.email.trim(), mode: co.mode, area: co.mode === "delivery" ? co.area : "", address: co.mode === "delivery" ? co.address.trim() : "", landmark: co.mode === "delivery" ? co.landmark.trim() : "",
        date: co.date, slot: co.slot, items: items, subtotal: tt.sub, fee: tt.fee, total: tt.total, payMode: adv ? "advance" : "full", paid: paid, method: co.method, note: co.note.trim(), lang: lang });
      var mine = T.load(MINE, []); mine.unshift(o.id); T.save(MINE, mine.slice(0, 10));
      T.saveCart([]); updateBadge();
      T.save(CO, { name: co.name, phone: co.phone, email: co.email, mode: co.mode, area: co.area, address: co.address, landmark: co.landmark, payMode: co.payMode, method: co.method });
      var first = items[0], what = first.name + (first.optLabel ? " " + first.optLabel : "") + (items.length > 1 ? " +" + (items.length - 1) + " more" : "");
      notify("New order " + o.id, o.name.split(/\s+/)[0] + ", " + what + ", " + T.fmtDate(o.date, "en", "short") + ", " + R(paid) + (adv ? " advance paid" : " paid in full"));
      location.hash = "#/done/" + o.id;
    }, 1100);
  }

  /* Receipt */
  function itemRowsHTML(o) {
    var ml = T.menu();
    return o.items.map(function (it) {
      var p = ml.find(function (x) { return x.id === it.pid; }) || { name: it.name, opts: [{}], egg: false };
      var desc = p.opts ? lineDesc(it, p) : "";
      if (it.price == null) { var raw = T.PRODUCTS.find(function (x) { return x.id === it.pid; }); it.price = raw ? T.unitPrice(raw, it) : 0; }
      return '<li><span><strong>' + esc(it.name || p.name) + "</strong>" + (it.qty > 1 ? " × " + it.qty : "") + "<small>" + esc(desc) + (it.message ? " · “" + esc(it.message) + "”" : "") + (it.note ? " · " + esc(it.note) : "") + "</small></span><span>" + R((it.price || 0) * (it.qty || 1)) + "</span></li>";
    }).join("");
  }
  function donePage(r) {
    var o = T.order(r.args[0]);
    if (!o || o.src !== "site") {
      main.innerHTML = '<section class="sec page-top"><div class="wrap narrow"><h1>' + t("confirmed") + '</h1><div class="empty big"><p>' + t("receiptMissing") + '</p><a class="btn btn-primary" href="#/track">' + t("trackTitle") + "</a></div></div></section>";
      return t("confirmed");
    }
    var bal = o.total - o.paid, method = o.method === "card" ? t("card") : t("upi");
    var a = o.area ? T.area(o.area) : null;
    main.innerHTML = '<section class="sec page-top"><div class="wrap narrow">' +
      '<article class="receipt"><div class="rc-top"><div class="tick">' + IC.check + "</div><h1>" + t("confirmed") + "</h1><p>" + t("thanks", { name: esc(o.name.split(/\s+/)[0]) }) + "</p></div>" +
      '<div class="rc-id"><span>' + t("orderId") + "</span><strong>" + o.id + "</strong></div>" +
      '<dl class="rc-meta"><dt>' + t("whenLabel") + "</dt><dd>" + fd(o.date, "long") + ", " + esc(T.slotLabel(o.slot, lang)) + "</dd>" +
      "<dt>" + t("whereLabel") + "</dt><dd>" + (o.mode === "pickup" ? t("pickupFree") : esc(o.address) + (o.landmark ? ", " + esc(o.landmark) : "") + ", " + esc(a ? T.areaName(a.id, lang) : "")) + "</dd>" +
      "<dt>" + t("contactLabel") + "</dt><dd>" + esc(T.fmtPhone(o.phone)) + "</dd></dl>" +
      '<ul class="rc-lines">' + itemRowsHTML(o) +
      "<li><span>" + (o.mode === "pickup" ? t("pickupFree") : t("deliveryTo", { a: esc(a ? T.areaName(a.id, lang) : "") })) + "</span><span>" + (o.fee ? R(o.fee) : t("free")) + "</span></li></ul>" +
      '<div class="rc-total"><span>' + t("total") + "</span><strong>" + R(o.total) + "</strong></div>" +
      '<div class="rc-pay"><div><span>' + (bal > 0 ? t("paidNow", { m: method }) : t("paidFull") + ", " + method) + "</span><strong>" + R(o.paid) + "</strong></div>" +
      (bal > 0 ? "<div><span>" + (o.mode === "pickup" ? t("balancePick") : t("balanceDel")) + "</span><strong>" + R(bal) + "</strong></div>" : "") + "</div>" +
      '<h2 class="h-small">' + t("nextTitle") + '</h2><ol class="rc-next"><li>' + t("nextA") + "</li><li>" + (o.mode === "pickup" ? t("nextBp") : t("nextB")) + "</li>" + (bal > 0 ? "<li>" + t("nextC") + "</li>" : "") + "<li>" + t("nextD") + "</li></ol>" +
      '<div class="btn-col"><a class="btn btn-primary btn-block" href="#/track/' + o.id + '">' + t("trackBtn") + '</a><a class="btn btn-ghost btn-block" href="#/">' + t("homeBtn") + "</a></div></article>" +
      '<div class="demo-note" role="note">' + IC.info + "<span>" + t("demoOwner") + ' <a href="owner.html">' + t("seeOwner") + "</a></span></div></div></section>";
    return t("confirmed");
  }

  /* Tracking */
  function fmtTime(iso) {
    var d = new Date(iso); if (isNaN(d)) return "";
    var h = d.getHours(), m = d.getMinutes(), ap = h >= 12 ? "pm" : "am", hh = h % 12 || 12;
    return t("stepTime", { d: fd(T.iso(d), "short"), t: hh + ":" + (m < 10 ? "0" : "") + m + " " + ap });
  }
  function sampleOrder() {
    var t0 = T.today(), list = T.orders().filter(function (o) { return o.src === "seed" && o.date === t0; });
    return list.find(function (o) { return o.status === "out"; }) || list.find(function (o) { return o.status !== "cancelled"; }) || null;
  }
  function trackPage(r) {
    var id = (r.args[0] || "").toUpperCase();
    var mine = T.load(MINE, []), ver = T.load(VERIFIED, []);
    if (id && (mine.indexOf(id) >= 0 || ver.indexOf(id) >= 0) && T.order(id)) return trackView(id);
    var smp = sampleOrder();
    var myOrders = mine.map(function (x) { return T.order(x); }).filter(Boolean);
    main.innerHTML = '<section class="sec page-top"><div class="wrap narrow"><h1>' + t("trackTitle") + '</h1><p class="lede">' + t("trackSub") + "</p>" +
      '<form id="trk-form" class="panel" novalidate><div class="field"><label for="trk-id">' + t("orderIdLabel") + '</label><input type="text" id="trk-id" autocomplete="off" autocapitalize="characters" value="' + esc(id) + '" aria-describedby="trk-id-hint trk-id-err"><span class="hint" id="trk-id-hint">' + t("orderIdHint") + '</span><span class="error" id="trk-id-err" hidden>' + t("idErr") + "</span></div>" +
      '<div class="field"><label for="trk-ph">' + t("phone") + '</label><input type="tel" id="trk-ph" inputmode="tel" autocomplete="tel" aria-describedby="trk-ph-err"><span class="error" id="trk-ph-err" hidden>' + t("phoneErr") + "</span></div>" +
      '<p class="error" id="trk-nf" role="alert" hidden>' + t("notFound") + "</p>" +
      '<button type="submit" class="btn btn-primary btn-block">' + t("showOrder") + "</button></form>" +
      (myOrders.length ? '<h2 class="h-small">' + t("yourOrders") + '</h2><ul class="my-orders">' + myOrders.map(function (o) {
        return '<li><a href="#/track/' + o.id + '"><strong>' + o.id + "</strong><span>" + fd(o.date) + " · " + esc(T.statusLabel(o, lang)) + "</span>" + IC.arrow + "</a></li>";
      }).join("") + "</ul>" : "") +
      (smp ? '<div class="demo-note" role="note">' + IC.info + "<span>" + t("tryDemo", { id: "<strong>" + smp.id + "</strong>", p: "<strong>" + T.digits(smp.phone).slice(-4) + "</strong>" }) + ' <button type="button" class="btn btn-text btn-sm" id="trk-sample">' + t("useSample") + "</button></span></div>" : "") +
      "</div></section>";
    var f = $("#trk-form");
    if (smp) $("#trk-sample").addEventListener("click", function () { $("#trk-id").value = smp.id; $("#trk-ph").value = smp.phone; $("#trk-id").focus(); });
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var iv = $("#trk-id").value.trim().toUpperCase().replace(/\s+/g, ""), pv = $("#trk-ph").value;
      if (iv && !/^TO-/.test(iv) && /^\d+$/.test(iv)) iv = "TO-" + iv;
      $("#trk-id-err").hidden = !!iv; $("#trk-ph-err").hidden = T.digits(pv).length >= 4; $("#trk-nf").hidden = true;
      if (!iv) { $("#trk-id").focus(); return; }
      if (T.digits(pv).length < 4) { $("#trk-ph").focus(); return; }
      var o = T.findOrder(iv, pv);
      if (!o) { $("#trk-nf").hidden = false; return; }
      var v = T.load(VERIFIED, []); if (v.indexOf(o.id) < 0) { v.push(o.id); T.save(VERIFIED, v); }
      location.hash = "#/track/" + o.id;
    });
    return t("trackTitle");
  }
  function trackView(id) {
    function draw() {
      var o = T.order(id); if (!o) return;
      var seq = T.flow(o), cur = seq.indexOf(o.status), hist = {};
      (o.history || []).forEach(function (h) { hist[h.s] = h.t; });
      var a = o.area ? T.area(o.area) : null, bal = o.balancePaid ? 0 : o.total - o.paid;
      var steps = o.status === "cancelled" ? "" : '<ol class="trk-steps">' + seq.map(function (s, i) {
        var st = i < cur ? "done" : i === cur ? "current" : "todo";
        var extra = "";
        if (s === "out" && o.rider && i <= cur) extra = '<div class="rider">' + IC.bike + "<span>" + t("withRider", { r: esc(o.rider) }) + '</span><button type="button" class="btn btn-ghost btn-sm" id="call-rider">' + t("callRider", { r: esc(o.rider) }) + "</button></div>";
        return '<li class="' + st + '"' + (i === cur ? ' aria-current="step"' : "") + '><span class="ts-dot">' + (i <= cur ? IC.check : "") + '</span><div><strong>' + esc(T.statusLabel(o, lang, s)) + "</strong><span class=\"small muted\">" + (hist[s] && i <= cur ? fmtTime(hist[s]) : i > cur ? t("pending") : "") + "</span>" + extra + "</div></li>";
      }).join("") + "</ol>";
      $("#trk-body").innerHTML = '<div class="trk-head"><div><span class="small muted">' + t("orderId") + "</span><strong>" + o.id + '</strong></div><span class="pill ' + (o.status === "cancelled" ? "pill-bad" : o.status === "delivered" ? "pill-ok" : "") + '">' + esc(T.statusLabel(o, lang)) + "</span></div>" +
        '<p class="trk-when">' + IC.cal + "<span>" + fd(o.date, "long") + ", " + esc(T.slotLabel(o.slot, lang)) + " · " + (o.mode === "pickup" ? t("pickupFree") : t("deliveryTo", { a: esc(a ? T.areaName(a.id, lang) : "") })) + "</span></p>" +
        (o.status === "cancelled" ? '<p class="error">' + t("cancelledMsg") + "</p>" : "") + steps +
        '<h2 class="h-small">' + t("items") + '</h2><ul class="rc-lines">' + itemRowsHTML(o) + "</ul>" +
        '<p class="trk-bal">' + (bal > 0 ? t("balanceDue", { p: "<strong>" + R(bal) + "</strong>" }) : IC.check + " " + t("allPaid")) + "</p>";
      var cr = $("#call-rider"); if (cr) cr.addEventListener("click", function () { toast(t("riderNote")); });
    }
    main.innerHTML = '<section class="sec page-top"><div class="wrap narrow"><h1>' + t("trackTitle") + '</h1><div class="panel trk" id="trk-body" aria-live="polite"></div>' +
      '<div class="trk-foot"><p class="small muted">' + t("liveNote") + '</p><button type="button" class="btn btn-ghost btn-sm" id="trk-refresh">' + t("refresh") + "</button></div>" +
      '<div class="demo-note" role="note">' + IC.info + "<span>" + t("demoTrack") + ' <a href="owner.html">' + t("seeOwner") + "</a></span></div>" +
      '<p><a class="link-arrow" href="#/track">' + t("trackAnother") + IC.arrow + "</a></p></div></section>";
    draw();
    $("#trk-refresh").addEventListener("click", draw);
    var onStore = function (e) { if (!e.key || e.key.indexOf("thenmozhi:") === 0) draw(); };
    window.addEventListener("storage", onStore);
    var iv = setInterval(draw, 15000);
    onLeave(function () { window.removeEventListener("storage", onStore); clearInterval(iv); });
    return t("trackTitle") + " " + id;
  }

  /* Delivery areas */
  function deliveryPage() {
    var areas = T.settings().areas.slice().sort(function (a, b) { return a.fee - b.fee; });
    main.innerHTML = '<section class="sec page-top"><div class="wrap two-col wide-left"><div><h1>' + t("delTitle") + '</h1><p class="lede">' + t("delSub") + '</p><div id="del-check" class="panel"></div>' +
      '<div class="table-wrap"><table class="areas"><caption class="visually-hidden">' + t("tableCap") + "</caption><thead><tr><th scope=\"col\">" + t("thArea") + '</th><th scope="col">' + t("thCharge") + '</th><th scope="col">' + t("thSlots") + "</th></tr></thead><tbody>" +
      areas.map(function (a) { return '<tr><th scope="row">' + esc(lang === "ta" && a.ta ? a.ta : a.name) + "</th><td>" + R(a.fee) + "</td><td>" + (a.far ? t("eveningOnly") : t("allSlots")) + "</td></tr>"; }).join("") +
      "</tbody></table></div></div>" +
      '<div><div class="panel"><h2 class="h-small">' + t("goodToKnow") + '</h2><ul class="ticks"><li>' + IC.check + "<span>" + t("delR1") + "</span></li><li>" + IC.check + "<span>" + t("delR2") + "</span></li><li>" + IC.check + "<span>" + t("delR3") + "</span></li><li>" + IC.check + "<span>" + t("delR4") + "</span></li></ul></div>" +
      '<div class="panel"><h2 class="h-small">' + t("visitTitle") + "</h2>" + visitHTML() + "</div></div></div></section>";
    areaChecker($("#del-check"), "dc");
    return t("delTitle");
  }

  /* Bulk enquiry */
  var KINDS = ["office", "wedding", "birthday", "school", "festival", "other"], BITEMS = ["cupcakes", "brownies", "truffles", "cakes", "hampers", "cookies"];
  function bulkPage() {
    var minD = T.addDays(T.today(), 5);
    main.innerHTML = '<section class="sec page-top"><div class="wrap two-col wide-left"><div><h1>' + t("bulkTitle") + '</h1><p class="lede">' + t("bulkSub") + "</p>" +
      '<form id="bulk-form" class="panel" novalidate>' +
      '<div class="field"><label for="bk-name">' + t("name") + ' <span aria-hidden="true">*</span></label><input type="text" id="bk-name" autocomplete="name" required aria-describedby="bk-name-err"><span class="error" id="bk-name-err" hidden>' + t("nameErr") + "</span></div>" +
      '<div class="field"><label for="bk-phone">' + t("phone") + ' <span aria-hidden="true">*</span></label><input type="tel" id="bk-phone" inputmode="tel" autocomplete="tel" required aria-describedby="bk-phone-err"><span class="error" id="bk-phone-err" hidden>' + t("phoneErr") + "</span></div>" +
      '<div class="field"><label for="bk-email">' + t("email") + '</label><input type="email" id="bk-email" autocomplete="email" aria-describedby="bk-email-err"><span class="error" id="bk-email-err" hidden>' + t("emailErr") + "</span></div>" +
      '<div class="field"><label for="bk-org">' + t("bOrg") + '</label><input type="text" id="bk-org" autocomplete="organization"></div>' +
      '<div class="field"><label for="bk-kind">' + t("bKind") + '</label><select id="bk-kind">' + KINDS.map(function (k) { return '<option value="' + k + '">' + t("k_" + k) + "</option>"; }).join("") + "</select></div>" +
      '<fieldset aria-describedby="bk-items-err"><legend class="label">' + t("bItems") + ' <span aria-hidden="true">*</span></legend><div class="check-grid">' + BITEMS.map(function (k) {
        return '<label class="check"><input type="checkbox" name="bitems" value="' + k + '"><span>' + t("i_" + k) + "</span></label>";
      }).join("") + '</div><span class="error" id="bk-items-err" hidden>' + t("bItemsErr") + "</span></fieldset>" +
      '<div class="field"><label for="bk-qty">' + t("bQty") + ' <span aria-hidden="true">*</span></label><input type="text" id="bk-qty" required aria-describedby="bk-qty-hint bk-qty-err"><span class="hint" id="bk-qty-hint">' + t("bQtyHint") + '</span><span class="error" id="bk-qty-err" hidden>' + t("bQtyErr") + "</span></div>" +
      '<div class="field"><label for="bk-date">' + t("bDate") + ' <span aria-hidden="true">*</span></label><input type="date" id="bk-date" min="' + minD + '" required aria-describedby="bk-date-err"><span class="error" id="bk-date-err" hidden>' + t("bDateErr") + "</span></div>" +
      '<div class="field"><label for="bk-budget">' + t("bBudget") + '</label><input type="text" id="bk-budget" inputmode="text"></div>' +
      '<div class="field"><label for="bk-area">' + t("bArea") + '</label><input type="text" id="bk-area" list="bk-areas"><datalist id="bk-areas">' + T.settings().areas.map(function (a) { return '<option value="' + esc(a.name) + '">'; }).join("") + "</datalist></div>" +
      '<div class="field"><label for="bk-notes">' + t("bNotes") + '</label><textarea id="bk-notes" rows="3" maxlength="400" aria-describedby="bk-notes-hint"></textarea><span class="hint" id="bk-notes-hint">' + t("bNotesHint") + "</span></div>" +
      '<button type="submit" class="btn btn-primary btn-block">' + t("bSubmit") + "</button></form><div id=\"bulk-done\"></div></div>" +
      '<div><div class="panel"><ul class="ticks"><li>' + IC.check + "<span>" + t("bInfo1") + "</span></li><li>" + IC.check + "<span>" + t("bInfo2") + "</span></li><li>" + IC.check + "<span>" + t("bInfo3") + "</span></li></ul></div>" +
      '<img class="side-photo" src="' + T.img("1563729784474-d77dbb933a9e") + '" width="800" height="1000" loading="lazy" alt="Strawberry cream cupcakes lined up on a pink tray"></div></div></section>';
    var f = $("#bulk-form");
    function err(id, show) { $("#" + id + "-err").hidden = !show; var i = $("#" + id); if (i) { if (show) i.setAttribute("aria-invalid", "true"); else i.removeAttribute("aria-invalid"); } }
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = function (id) { return $("#" + id).value.trim(); };
      var items = $$('input[name="bitems"]:checked').map(function (c) { return c.value; });
      var first = null;
      err("bk-name", !v("bk-name")); if (!v("bk-name")) first = first || $("#bk-name");
      err("bk-phone", !phoneOk(v("bk-phone"))); if (!phoneOk(v("bk-phone"))) first = first || $("#bk-phone");
      err("bk-email", !emailOk(v("bk-email"))); if (!emailOk(v("bk-email"))) first = first || $("#bk-email");
      $("#bk-items-err").hidden = items.length > 0; if (!items.length) first = first || $('input[name="bitems"]');
      err("bk-qty", !v("bk-qty")); if (!v("bk-qty")) first = first || $("#bk-qty");
      var dOk = v("bk-date") && v("bk-date") >= minD; err("bk-date", !dOk); if (!dOk) first = first || $("#bk-date");
      if (first) { first.focus(); first.scrollIntoView({ block: "center" }); return; }
      var rec = T.addEnquiry({ name: v("bk-name"), phone: T.digits(v("bk-phone")).slice(-10), email: v("bk-email"), org: v("bk-org"), kind: STR.en["k_" + v("bk-kind")],
        qty: v("bk-qty"), items: items.map(function (k) { return STR.en["i_" + k]; }), date: v("bk-date"), budget: v("bk-budget"), area: v("bk-area"), notes: v("bk-notes") });
      notify("New bulk enquiry", rec.name.split(/\s+/)[0] + ", " + rec.qty + ", for " + T.fmtDate(rec.date, "en", "short"));
      f.hidden = true;
      $("#bulk-done").innerHTML = '<div class="panel done-panel" tabindex="-1" id="bk-thanks"><div class="tick">' + IC.check + "</div><h2>" + t("bThanks", { name: esc(rec.name.split(/\s+/)[0]) }) + '</h2><p class="rc-id"><span>' + t("bRef") + "</span><strong>" + rec.id + "</strong></p><p>" + t("bNext", { phone: esc(T.fmtPhone(rec.phone)) }) + "</p>" +
        '<div class="demo-note" role="note">' + IC.info + "<span>" + t("demoEnq") + ' <a href="owner.html">' + t("seeOwner") + '</a></span></div><button type="button" class="btn btn-ghost" id="bk-again">' + t("bAgain") + "</button></div>";
      $("#bk-thanks").focus();
      $("#bk-again").addEventListener("click", function () { render(); });
    });
    return t("bulkTitle");
  }

  function aboutPage() {
    main.innerHTML = '<section class="sec page-top"><div class="wrap two-col"><div><h1>' + t("aboutTitle") + '</h1><p class="lede">' + t("aboutP1") + "</p><p>" + t("aboutP2") + "</p><p>" + t("aboutP3") + "</p></div>" +
      '<div class="about-photos"><img src="' + T.img("1588467850695-a898367ce465") + '" width="800" height="1000" alt="Flour, eggs and butter on a striped kitchen cloth with a rolling pin">' +
      '<img src="' + T.img("1499889808931-317a0255c0e9") + '" width="800" height="533" loading="lazy" alt="A tray of muffins coming out of the oven"></div></div></section>' +
      '<section class="sec band"><div class="wrap"><h2>' + t("aboutHow") + '</h2><ol class="how four">' + [1, 2, 3, 4].map(function (n) { return '<li><span class="how-n">' + n + "</span><p>" + t("ah" + n) + "</p></li>"; }).join("") + "</ol></div></section>" +
      '<section class="sec"><div class="wrap narrow"><h2>' + t("visitTitle") + "</h2>" + visitHTML() + "</div></section>";
    return t("nAbout");
  }
  function faqPage() {
    main.innerHTML = '<section class="sec page-top"><div class="wrap narrow"><h1>' + t("faqPageTitle") + "</h1>" + faqList([1, 2, 3, 4, 5, 6, 7, 8]) +
      '<p class="small"><a href="#/policies">' + t("nPolicies") + '</a> · <a href="#/delivery">' + t("nDelivery") + "</a></p></div></section>";
    return t("nFaq");
  }
  function policiesPage() {
    var s = T.settings();
    main.innerHTML = '<section class="sec page-top"><div class="wrap narrow"><h1>' + t("polTitle") + '</h1><p class="lede">' + t("polSub") + "</p>" +
      [1, 2, 3, 4, 5, 6].map(function (n) { return '<section class="policy"><h2 class="h-small">' + t("p" + n + "t") + "</h2><p>" + t("p" + n, { n: s.leadDays }) + "</p></section>"; }).join("") +
      "</div></section>";
    return t("polTitle");
  }
  function notFound() {
    main.innerHTML = '<section class="sec page-top"><div class="wrap narrow"><h1>' + t("notFoundTitle") + "</h1><p>" + t("notFoundText") + '</p><a class="btn btn-primary" href="#/">' + t("homeBtn") + "</a></div></section>";
    return t("notFoundTitle");
  }

  /* ---------- Router ---------- */
  var ROUTES = { "": home, menu: menuPage, item: itemPage, occasion: occasionPage, build: buildPage, cart: cartPage, checkout: checkoutPage,
    done: donePage, track: trackPage, delivery: deliveryPage, bulk: bulkPage, about: aboutPage, faq: faqPage, policies: policiesPage };
  function parseHash() {
    var h = location.hash.replace(/^#\/?/, ""), q = "", i = h.indexOf("?");
    if (i >= 0) { q = h.slice(i + 1); h = h.slice(0, i); }
    var parts = h.split("/").filter(Boolean).map(decodeURIComponent);
    return { name: parts[0] || "", args: parts.slice(1), q: new URLSearchParams(q) };
  }
  var first = true;
  function render(opts) {
    opts = opts || {};
    cleanups.splice(0).forEach(function (f) { try { f(); } catch (e) {} });
    setBar(null);
    var r = parseHash();
    var fn = Object.prototype.hasOwnProperty.call(ROUTES, r.name) ? ROUTES[r.name] : notFound;
    var y = window.scrollY;
    var fresh = main.cloneNode(false); main.parentNode.replaceChild(fresh, main); main = fresh; /* drop old listeners */
    document.body.setAttribute("data-route", r.name || "home");
    var title = fn(r);
    document.title = (title ? title + " | " : "") + "Thenmozhi's Oven (sample site)";
    $$("#site-nav [data-nav]").forEach(function (a) { if (a.dataset.nav === r.name) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    closeNav();
    if (opts.keepScroll) window.scrollTo(0, y);
    else {
      window.scrollTo(0, 0);
      if (!first) { var h = $("h1", main); if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); } }
    }
    first = false;
  }
  window.addEventListener("hashchange", function () { if (/^#\//.test(location.hash) || !location.hash) render(); });

  /* ---------- Header, language, nav ---------- */
  function applyStatic() {
    document.documentElement.lang = lang === "ta" ? "ta" : "en-IN";
    document.body.classList.toggle("lang-ta", lang === "ta");
    $$("[data-t]").forEach(function (el) { el.textContent = t(el.dataset.t); });
    var lb = $("#lang-btn");
    lb.textContent = t("langBtn");
    lb.setAttribute("lang", lang === "ta" ? "en" : "ta");
    lb.setAttribute("aria-label", t("langLabel"));
    $("#wa-btn").setAttribute("aria-label", t("waLabel"));
    $("#foot-hours").textContent = hoursText().replace(/<[^>]+>/g, "");
    updateBadge();
  }
  function closeNav() { var n = $("#site-nav"), b = $("#nav-toggle"); n.classList.remove("open"); b.setAttribute("aria-expanded", "false"); }
  $("#nav-toggle").addEventListener("click", function () {
    var n = $("#site-nav"), open = !n.classList.contains("open");
    n.classList.toggle("open", open); this.setAttribute("aria-expanded", String(open));
    if (open) { var a = $("a", n); if (a) a.focus(); }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && $("#site-nav").classList.contains("open")) { closeNav(); $("#nav-toggle").focus(); } });
  $("#lang-btn").addEventListener("click", function () {
    lang = lang === "ta" ? "en" : "ta";
    T.save(T.KEYS.lang, lang);
    applyStatic();
    render({ keepScroll: true });
    $("#lang-btn").focus();
  });
  $("#skip").addEventListener("click", function (e) { e.preventDefault(); main.focus(); });
  $("#wa-btn").addEventListener("click", function () { toast(t("waNote")); });
  window.addEventListener("storage", function (e) {
    if (e.key === T.KEYS.cart) updateBadge();
    if (e.key === T.KEYS.menu || e.key === T.KEYS.settings || e.key === T.KEYS.days) {
      var n = parseHash().name;
      if (n !== "checkout" && n !== "track" && n !== "bulk") render({ keepScroll: true });
    }
  });

  /* Keep the floating WhatsApp button off the demo kit's closing section. */
  function ctaCheck() {
    var cta = document.querySelector(".dk-cta");
    document.body.classList.toggle("cta-in", !!cta && cta.getBoundingClientRect().top < window.innerHeight - 40);
  }
  window.addEventListener("scroll", ctaCheck, { passive: true });
  window.addEventListener("resize", ctaCheck);

  applyStatic();
  render();
})();
