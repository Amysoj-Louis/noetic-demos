/* FullBar Mobiles demo: customer site (hash routes, catalogue, product, cart, checkout, tracking, repairs, exchange). */
(function () {
  "use strict";
  var F = window.FB, D = window.FB_I18N;
  var LANG_KEY = "fullbar_lang", CART_KEY = "fullbar_cart_v1", CO_KEY = "fullbar_co", RP_KEY = "fullbar_rp", FIL_KEY = "fullbar_filters", EXS_KEY = "fullbar_exs", LAST_KEY = "fullbar_last";
  var lang = "en";
  try { lang = localStorage.getItem(LANG_KEY) === "ta" ? "ta" : "en"; } catch (e) {}
  var app = document.getElementById("app");
  var esc = F.esc, money = F.money, IMG = F.IMG, PH = F.PH;
  var waContext = "";
  var pv = {};
  var coErr = {}, rpErr = {}, trErr = "", xpErr = {};
  var xs = loadS(EXS_KEY) || { brand: "", model: "", storage: "128GB", cond: "good", intent: "exchange", name: "", phone: "", sent: "" };
  var co = loadS(CO_KEY) || { mode: "pickup", day: "", slot: "", pin: "", name: "", phone: "", line: "", area: "", city: "", landmark: "", pay: "booking", method: "UPI" };
  var rp = loadS(RP_KEY) || { brand: "", model: "", tier: 1, other: false, otherText: "", issues: [], note: "", mode: "walkin", day: "", slot: "", pin: "", line: "", name: "", phone: "" };
  var fil = loadS(FIL_KEY) || { brands: [], price: "any", storage: [], g5: false, sort: "pop", cat: "all" };

  /* ---------- small helpers ---------- */
  function t(k, v) {
    var s = (D[lang] && D[lang][k]) || D.en[k] || k;
    if (v) for (var n in v) s = s.split("{" + n + "}").join(v[n]);
    return s;
  }
  function loadS(k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } }
  function saveS(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function itemsN(n) { return n === 1 ? t("items_1") : t("items_n", { n: n }); }
  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  function nowHM() { var d = new Date(); return F.pad(d.getHours()) + ":" + F.pad(d.getMinutes()); }
  function nowMin() { var d = new Date(); return d.getHours() * 60 + d.getMinutes(); }
  function toMin(hm) { var p = hm.split(":"); return +p[0] * 60 + (+p[1] || 0); }
  function fmtPhone(p) { var d = F.digits(p); return d.length === 10 ? d.slice(0, 5) + " " + d.slice(5) : p; }
  function validPhone(p) { var d = String(p || "").replace(/\D/g, ""); if (d.length === 12 && d.indexOf("91") === 0) d = d.slice(2); return /^[6-9]\d{9}$/.test(d); }
  function isCbe(pin) { return /^6410([0-4]\d|50)$/.test(pin) && pin !== "641000"; }
  function isTn(pin) { return /^6[0-4]\d{4}$/.test(pin); }
  function dayLabel(iso) { var n = F.diffDays(iso); return n === 0 ? t("today") : n === 1 ? t("tomorrow") : F.fmtDay(iso, false); }
  function slotLabel(s) { return lang === "ta" ? F.fmtSlot(s).replace(" to ", " \u2013 ") : F.fmtSlot(s); }
  function toast(msg) {
    var el = document.getElementById("toast"); el.innerHTML = msg; el.classList.add("show");
    clearTimeout(toast.tm); toast.tm = setTimeout(function () { el.classList.remove("show"); }, 2600);
  }
  function setLang(l) {
    lang = l; try { localStorage.setItem(LANG_KEY, l); } catch (e) {}
    applyStatic(); route(true);
  }
  function applyStatic() {
    document.documentElement.lang = lang;
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n]"), function (el) { el.textContent = t(el.getAttribute("data-i18n")); });
    var b = document.getElementById("langBtn");
    b.textContent = t("lang_btn"); b.setAttribute("aria-label", t("lang_label")); b.setAttribute("lang", lang === "en" ? "ta" : "en");
    var s = F.settings();
    document.getElementById("footHours").textContent = t("hours") + ": " + t("mon_sat") + " " + F.fmtTime(s.open) + " - " + F.fmtTime(s.close) + ", " + t("sunday") + " " + F.fmtTime(s.sunOpen) + " - " + F.fmtTime(s.sunClose);
    updateCount();
  }

  /* ---------- cart ---------- */
  function getCart() { try { var c = JSON.parse(localStorage.getItem(CART_KEY)); if (c && c.items) return c; } catch (e) {} return { items: [], ex: null }; }
  function setCart(c) { try { localStorage.setItem(CART_KEY, JSON.stringify(c)); } catch (e) {} updateCount(); }
  function updateCount() {
    var n = sum(getCart().items.map(function (i) { return i.qty; }));
    var el = document.getElementById("cartCount"); el.textContent = n; el.setAttribute("data-n", n);
    document.getElementById("cartBtn").setAttribute("aria-label", t("cart") + ", " + n);
  }
  function cartLines() {
    var cat = F.catalog(true), out = [];
    getCart().items.forEach(function (it) {
      var p = cat.filter(function (x) { return x.id === it.pid; })[0]; if (!p) return;
      var v = p.variants.filter(function (x) { return x.key === it.vk; })[0]; if (!v) return;
      out.push({ p: p, v: v, qty: it.qty, price: v.price, out: p.hidden || v.qty <= 0 });
    });
    return out;
  }
  function totals(mode) {
    var s = F.settings();
    var lines = cartLines().filter(function (l) { return !l.out; }).map(function (l) { if (l.qty > l.v.qty) l.qty = l.v.qty; l.line = l.price * l.qty; return l; });
    var sub = sum(lines.map(function (l) { return l.line; }));
    var phones = sum(lines.filter(function (l) { return l.p.type !== "acc"; }).map(function (l) { return l.qty; }));
    var fee = mode === "ship" ? s.tnFee : mode === "delivery" ? (sub >= s.freeAbove ? 0 : s.cbeFee) : 0;
    var total = sub + fee;
    return { lines: lines, sub: sub, phones: phones, fee: fee, total: total, canBook: phones > 0 && mode !== "ship", booking: Math.min(total, s.booking * phones), s: s };
  }
  function addToCart(pid, vk, max) {
    var c = getCart(), ex = c.items.filter(function (i) { return i.pid === pid && i.vk === vk; })[0];
    if (ex) ex.qty = Math.min(max, ex.qty + 1); else c.items.push({ pid: pid, vk: vk, qty: 1 });
    setCart(c);
  }

  /* ---------- shared pieces ---------- */
  function chroma(hex) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; return Math.max(r, g, b) - Math.min(r, g, b); }
  function firstHex(p) {
    var pool = p.variants.filter(function (x) { return x.qty > 0; }); if (!pool.length) pool = p.variants;
    return pool.reduce(function (best, v) { return chroma(v.hex) > chroma(best.hex) ? v : best; }, pool[0]).hex;
  }
  function tileArt(p, hex, w) {
    if (p.type === "acc") return '<img src="' + IMG(PH[p.photo], w || 400) + '" alt="' + esc(p.name) + '" width="400" height="400" loading="lazy">';
    return F.phoneSVG(p, hex || firstHex(p));
  }
  function priceFrom(p) {
    var prices = uniq(p.variants.map(function (v) { return v.price; }));
    return prices.length > 1 ? t("from_price", { p: "<b>" + money(p.minPrice) + "</b>" }) : "<b>" + money(p.minPrice) + "</b>";
  }
  function card(p) {
    var used = p.type === "used", acc = p.type === "acc";
    var tag = used ? '<span class="tag">' + esc(t("tag_used")) + ' <b>' + p.grade + '</b></span>' : acc ? "" : '<span class="tag">' + esc(t("tag_new")) + '</span>';
    var out = p.soldOut ? '<span class="soldchip">' + esc(used && p.ustatus === "reserved" ? t("reserved") : t("sold_out")) + '</span>' : "";
    var chips = [];
    if (used) chips.push(p.variants[0].storage);
    else if (!acc) p.st.slice(0, 2).forEach(function (s) { chips.push(s[0]); });
    else chips.push(t("acc_" + p.cat));
    if (!acc) chips.push(p.g5 ? "5G" : "4G");
    return '<a class="card' + (p.soldOut ? " is-out" : "") + '" href="#/p/' + p.id + '">' +
      '<div class="card__tile' + (acc ? " card__tile--photo" : "") + '">' + tileArt(p) + tag + out + '</div>' +
      '<div class="card__body">' + (p.brand ? '<span class="card__brand">' + esc(p.brand) + '</span>' : "") +
      '<h3 class="card__name">' + esc(p.name) + '</h3>' +
      '<div class="chips">' + chips.map(function (c) { return "<span>" + esc(c) + "</span>"; }).join("") + '</div>' +
      (used ? F.batt(p.batt, true) : "") +
      '<div class="card__price">' + priceFrom(p) + '</div></div></a>';
  }
  var ICON = {
    store: '<svg viewBox="0 0 44 44" aria-hidden="true"><rect x="1" y="1" width="42" height="42" rx="11" fill="#c6f432"/><path d="M11 18.5 13.5 12h17l2.5 6.5M12 18.5h20V32H12zM19.5 32v-7h5v7" fill="none" stroke="#0b0b0b" stroke-width="2.2" stroke-linejoin="round"/></svg>',
    bike: '<svg viewBox="0 0 44 44" aria-hidden="true"><rect x="1" y="1" width="42" height="42" rx="11" fill="#0b0b0b"/><circle cx="14" cy="28" r="4.5" fill="none" stroke="#c6f432" stroke-width="2.2"/><circle cx="31" cy="28" r="4.5" fill="none" stroke="#c6f432" stroke-width="2.2"/><path d="M14 28h9l4-9h4M23 28l-3-8h-5" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    truck: '<svg viewBox="0 0 44 44" aria-hidden="true"><rect x="1" y="1" width="42" height="42" rx="11" fill="#f0f0ee" stroke="#0b0b0b" stroke-width="2"/><path d="M9 14h17v14H9zM26 19h5l4 4.5V28h-9" fill="none" stroke="#0b0b0b" stroke-width="2.2" stroke-linejoin="round"/><circle cx="15" cy="30" r="2.8" fill="#c6f432" stroke="#0b0b0b" stroke-width="2"/><circle cx="30" cy="30" r="2.8" fill="#c6f432" stroke="#0b0b0b" stroke-width="2"/></svg>',
    wrench: '<svg class="cat__ico" viewBox="0 0 44 44" aria-hidden="true"><rect x="1" y="1" width="42" height="42" rx="11" fill="#c6f432"/><path d="M27.5 12.5a6 6 0 0 0-7.6 7.6l-8.4 8.4a2.4 2.4 0 0 0 3.4 3.4l8.4-8.4a6 6 0 0 0 7.6-7.6l-3.6 3.6-3.2-.6-.6-3.2z" fill="none" stroke="#0b0b0b" stroke-width="2.2" stroke-linejoin="round"/></svg>',
    tick: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#0b0b0b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    tickW: '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  function waysHTML(s) {
    return '<ul class="ways">' +
      '<li>' + ICON.store + '<div><b>' + esc(t("mode_pickup")) + '</b><span>' + esc(t("mode_pickup_p")) + '</span></div></li>' +
      '<li>' + ICON.bike + '<div><b>' + esc(t("mode_delivery")) + '</b><span>' + esc(t("mode_delivery_p", { fee: money(s.cbeFee), free: money(s.freeAbove) })) + '</span></div></li>' +
      '<li>' + ICON.truck + '<div><b>' + esc(t("mode_ship")) + '</b><span>' + esc(t("mode_ship_p", { fee: money(s.tnFee) })) + '</span></div></li></ul>';
  }
  function faqHTML(n) {
    var out = '<div class="faq">';
    for (var i = 1; i <= n; i++) out += '<details><summary>' + esc(t("faq" + i + "_q")) + '</summary><p>' + esc(t("faq" + i + "_a")) + '</p></details>';
    return out + '</div>';
  }
  function hoursTable(s) {
    return '<table class="hours"><tbody><tr><td>' + esc(t("mon_sat")) + '</td><td>' + F.fmtTime(s.open) + ' - ' + F.fmtTime(s.close) + '</td></tr>' +
      '<tr><td>' + esc(t("sunday")) + '</td><td>' + F.fmtTime(s.sunOpen) + ' - ' + F.fmtTime(s.sunClose) + '</td></tr></tbody></table>';
  }

  /* ---------- home ---------- */
  function home() {
    var s = F.settings(), cat = F.catalog();
    var nw = cat.filter(function (p) { return p.type === "new"; }), used = cat.filter(function (p) { return p.type === "used"; }), acc = cat.filter(function (p) { return p.type === "acc"; });
    function minOf(l) { return l.length ? money(Math.min.apply(null, l.map(function (p) { return p.minPrice; }))) : ""; }
    var picks = nw.filter(function (p) { return !p.soldOut; }).sort(function (a, b) { return b.pop - a.pop; }).slice(0, 4)
      .concat(used.filter(function (p) { return !p.soldOut; }).sort(function (a, b) { return b.fresh - a.fresh; }).slice(0, 2));
    var demoUsed = used.filter(function (p) { return p.id === "u2409"; })[0] || used[0];
    var a56 = nw.filter(function (p) { return p.id === "a56"; })[0] || nw[0];
    var ip = used.filter(function (p) { return p.brand === "Apple"; })[0] || used[0];
    var exChips = [["iPhone 13", "128GB"], ["Galaxy S23", "128GB"], ["Redmi Note 12", "128GB"]].map(function (m) {
      return '<span>' + esc(m[0]) + ': ' + esc(t("up_to", { p: money(F.exEstimate(m[0], m[1], "likenew").hi) })) + '</span>';
    }).join("");
    var R = F.ISSUES.reduce(function (o, i) { o[i[0]] = i[1]; return o; }, {});
    app.innerHTML =
      '<section class="hero" aria-labelledby="heroH"><div class="wrap hero__grid"><div>' +
      '<span class="kicker">' + esc(t("hero_kicker")) + '</span>' +
      '<h1 id="heroH">' + esc(t("hero_h1")) + '</h1>' +
      '<p>' + esc(t("hero_p")) + '</p>' +
      '<div class="hero__cta"><a class="btn btn--primary" href="#/shop/new">' + esc(t("hero_cta1")) + '</a><a class="btn btn--light" href="#/repair/1">' + esc(t("hero_cta2")) + '</a></div>' +
      '<ul class="hero__feat"><li>' + esc(t("hero_f1")) + '</li><li>' + esc(t("hero_f2")) + '</li><li>' + esc(t("hero_f3")) + '</li></ul></div>' +
      '<div class="hero__photo"><img src="' + IMG(PH.hero, 900) + '" alt="" width="900" height="1125" fetchpriority="high">' +
      '<div class="hero__badge"><b>' + esc(t("hero_badge_b")) + '</b><span>' + esc(t("hero_badge")) + '</span></div></div></div></section>' +

      '<section class="sec" aria-labelledby="catH"><div class="wrap"><div class="sec__head"><h2 id="catH">' + esc(t("sec_cats")) + '</h2></div><div class="cats">' +
      '<a class="cat cat--lime" href="#/shop/new">' + (a56 ? F.phoneSVG(a56, a56.colours[2][1]) : "") + '<h3>' + esc(t("cat_new")) + '</h3><span>' + t("from_price", { p: minOf(nw) }) + '</span></a>' +
      '<a class="cat" href="#/shop/used">' + (ip ? F.phoneSVG(ip, ip.colour[1]) : "") + '<h3>' + esc(t("cat_used")) + '</h3><span>' + t("from_price", { p: minOf(used) }) + '</span></a>' +
      '<a class="cat" href="#/shop/acc"><img class="cat__ico" src="' + IMG(PH.budsW, 200) + '" alt="" width="44" height="44" loading="lazy" style="border-radius:10px;object-fit:cover"><h3>' + esc(t("cat_acc")) + '</h3><span>' + t("from_price", { p: minOf(acc) }) + '</span></a>' +
      '<a class="cat cat--dark" href="#/repair/1">' + ICON.wrench + '<h3>' + esc(t("cat_repair")) + '</h3><span>' + t("repair_from", { p: money(R.port[0]) }) + '</span></a>' +
      '</div></div></section>' +

      '<section class="sec sec--tile" aria-labelledby="gradeH"><div class="wrap"><h2 id="gradeH">' + esc(t("sec_grade")) + '</h2><p class="sec__lead">' + esc(t("grade_p")) + '</p>' +
      '<div class="grades" style="margin-top:16px">' + ["A", "B", "C"].map(function (g) {
        return '<div class="grade"><span class="grade__l" aria-hidden="true">' + g + '</span><div><h3>' + esc(t("grade_word")) + ' ' + g + '</h3><p>' + esc(F.GRADES[g][lang]) + '</p></div></div>';
      }).join("") + '</div>' +
      (demoUsed ? '<div class="battdemo"><h3>' + esc(t("batt_title")) + '</h3>' + F.batt(demoUsed.batt, false, t("batt_title"), t("bl_" + F.battLvl(demoUsed.batt))) +
        '<p class="small muted" style="margin:12px 0 0">' + esc(t("batt_example")) + '</p>' +
        '<ul class="batt-legend"><li><i style="background:#c6f432"></i>' + esc(t("batt_hi")) + '</li><li><i style="background:#e6e6e2"></i>' + esc(t("batt_mid")) + '</li><li><i style="background:#0b0b0b"></i>' + esc(t("batt_lo")) + '</li></ul></div>' : "") +
      '<p style="margin:16px 0 0"><a class="btn btn--dark" href="#/shop/used">' + esc(t("cat_used")) + '</a></p></div></section>' +

      '<section class="sec" aria-labelledby="pickH"><div class="wrap"><div class="sec__head"><h2 id="pickH">' + esc(t("sec_picks")) + '</h2><a class="link" href="#/shop">' + esc(t("see_all")) + '</a></div>' +
      '<div class="rail">' + picks.map(card).join("") + '</div></div></section>' +

      '<section class="sec" aria-labelledby="howH" style="padding-top:8px"><div class="wrap"><h2 id="howH" style="margin-bottom:14px">' + esc(t("sec_how")) + '</h2><ol class="how">' +
      '<li><div><h3>' + esc(t("how1_t")) + '</h3><p>' + esc(t("how1_p")) + '</p></div></li>' +
      '<li><div><h3>' + esc(t("how2_t")) + '</h3><p>' + esc(t("how2_p", { b: money(s.booking) })) + '</p></div></li>' +
      '<li><div><h3>' + esc(t("how3_t")) + '</h3><p>' + esc(t("how3_p")) + '</p></div></li></ol></div></section>' +

      '<section class="sec" style="padding-top:4px" aria-labelledby="exH"><div class="wrap"><div class="lime-block"><h2 id="exH">' + esc(t("sec_exchange")) + '</h2><p>' + esc(t("exchange_p")) + '</p>' +
      '<div class="ex-strip">' + exChips + '</div><a class="btn btn--dark" href="#/exchange">' + esc(t("exchange_cta")) + '</a></div></div></section>' +

      '<section class="sec" style="padding-top:4px" aria-labelledby="rpH"><div class="wrap"><div class="repair-block dark"><img src="' + IMG(PH.repair, 800) + '" alt="" width="800" height="533" loading="lazy">' +
      '<div><h2 id="rpH">' + esc(t("sec_repair")) + '</h2><p style="margin-top:8px">' + esc(t("repair_p")) + '</p><ul class="price-list">' +
      [["screen", 0], ["battery", 0], ["port", 0], ["battery", 3]].map(function (r) {
        return '<li><span>' + esc(t("iss_" + r[0])) + (r[1] === 3 ? " (iPhone)" : "") + '</span><b>' + esc(t("repair_from", { p: money(R[r[0]][r[1]]) })) + '</b></li>';
      }).join("") + '</ul><a class="btn btn--primary" href="#/repair/1">' + esc(t("hero_cta2")) + '</a></div></div></div></section>' +

      '<section class="sec" aria-labelledby="areaH"><div class="wrap"><h2 id="areaH" style="margin-bottom:14px">' + esc(t("sec_area")) + '</h2><div class="areas">' +
      '<div class="area">' + ICON.store + '<div><h3>' + esc(t("area_pick_t")) + '</h3><p>' + esc(t("area_pick_p")) + '</p></div></div>' +
      '<div class="area">' + ICON.bike + '<div><h3>' + esc(t("area_cbe_t")) + '</h3><p>' + esc(t("area_cbe_p", { fee: money(s.cbeFee), free: money(s.freeAbove) })) + '</p><p class="small" style="margin-top:6px">RS Puram, Peelamedu, Saibaba Colony, Saravanampatti, Singanallur, Vadavalli, Ganapathy, Podanur</p></div></div>' +
      '<div class="area">' + ICON.truck + '<div><h3>' + esc(t("area_tn_t")) + '</h3><p>' + esc(t("area_tn_p", { fee: money(s.tnFee) })) + '</p><p class="small" style="margin-top:6px">Tiruppur, Erode, Salem, Pollachi, Madurai, Chennai</p></div></div>' +
      '</div></div></section>' +

      '<section class="sec sec--tile" aria-labelledby="visitH"><div class="wrap"><h2 id="visitH" style="margin-bottom:14px">' + esc(t("sec_visit")) + '</h2><div class="visit">' +
      '<div class="visit__card"><h3>FullBar Mobiles</h3><p>' + esc(t("sample_addr")) + '</p><p class="small muted">' + esc(t("directions")) + '</p></div>' +
      '<div class="visit__card"><h3>' + esc(t("hours")) + '</h3>' + hoursTable(s) + '</div>' +
      '<div class="visit__photo"><img src="' + IMG(PH.counter, 800) + '" alt="" width="800" height="500" loading="lazy"></div></div></div></section>' +

      '<section class="sec" aria-labelledby="faqH"><div class="wrap"><h2 id="faqH" style="margin-bottom:14px">' + esc(t("sec_faq")) + '</h2>' + faqHTML(4) +
      '<p style="margin-top:12px"><a class="link" href="#/help">' + esc(t("all_faq")) + '</a></p></div></section>';
    waContext = t("wa_default");
  }

  /* ---------- shop ---------- */
  var PRICES = [["any", 0, 1e9], ["u15", 0, 15000], ["15-25", 15000, 25000], ["25-40", 25000, 40000], ["40-70", 40000, 70000], ["70+", 70000, 1e9]];
  function priceLabel(k) {
    var r = PRICES.filter(function (x) { return x[0] === k; })[0];
    if (!r || k === "any") return t("price_any");
    if (r[1] === 0) return t("price_u", { a: money(r[2]) });
    if (r[2] === 1e9) return t("price_o", { a: money(r[1]) });
    return t("price_r", { a: money(r[1]), b: money(r[2]) });
  }
  function shopItems(type, f) {
    var cat = F.catalog();
    var list = cat.filter(function (p) {
      if (type === "acc") return p.type === "acc" && (f.cat === "all" || p.cat === f.cat);
      if (type === "new" && p.type !== "new") return false;
      if (type === "used" && p.type !== "used") return false;
      if (!type && p.type === "acc") return false;
      if (f.brands.length && f.brands.indexOf(p.brand) < 0) return false;
      var pr = PRICES.filter(function (x) { return x[0] === f.price; })[0] || PRICES[0];
      if (p.minPrice < pr[1] || p.minPrice >= pr[2]) return false;
      if (f.storage.length && !p.storages.some(function (g) { return f.storage.indexOf(g) >= 0; })) return false;
      if (f.g5 && !p.g5) return false;
      return true;
    });
    var s = f.sort;
    list.sort(function (a, b) {
      if (a.soldOut !== b.soldOut) return a.soldOut ? 1 : -1;
      if (s === "low") return a.minPrice - b.minPrice;
      if (s === "high") return b.minPrice - a.minPrice;
      if (s === "new") return (b.fresh || 0) - (a.fresh || 0);
      if (s === "batt") return (b.batt || 0) - (a.batt || 0);
      return (b.pop || b.fresh || 0) - (a.pop || a.fresh || 0);
    });
    return list;
  }
  function activeCount(f) { return f.brands.length + f.storage.length + (f.price !== "any" ? 1 : 0) + (f.g5 ? 1 : 0); }
  function shop(type) {
    if (type && ["new", "used", "acc"].indexOf(type) < 0) type = "";
    var list = shopItems(type, fil);
    var title = type === "new" ? t("shop_new") : type === "used" ? t("shop_used") : type === "acc" ? t("shop_acc") : t("shop_all");
    var sorts = [["pop", "sort_pop"], ["low", "sort_low"], ["high", "sort_high"], ["new", "sort_new"]];
    if (type === "used") sorts.push(["batt", "sort_batt"]);
    if (fil.sort === "batt" && type !== "used") fil.sort = "pop";
    var seg;
    if (type === "acc") {
      seg = '<div class="seg" role="group" aria-label="' + esc(t("shop_acc")) + '">' + ["all", "Protection", "Charging", "Audio"].map(function (c) {
        return '<button type="button" data-act="acccat" data-c="' + c + '" aria-pressed="' + (fil.cat === c) + '">' + esc(t(c === "all" ? "acc_all" : "acc_" + c)) + '</button>';
      }).join("") + '</div>';
    } else {
      seg = '<nav class="seg" aria-label="' + esc(t("f_kind")) + '">' + [["", "kind_all"], ["new", "kind_new"], ["used", "kind_used"]].map(function (k) {
        return '<a href="#/shop' + (k[0] ? "/" + k[0] : "") + '"' + ((type || "") === k[0] ? ' aria-current="page"' : "") + '>' + esc(t(k[1])) + '</a>';
      }).join("") + '</nav>';
    }
    var chips = "";
    if (type !== "acc") {
      fil.brands.forEach(function (b) { chips += '<button type="button" data-act="unf" data-k="brands" data-v="' + esc(b) + '" aria-label="' + esc(b) + ', ' + esc(t("remove")) + '">' + esc(b) + '</button>'; });
      if (fil.price !== "any") chips += '<button type="button" data-act="unf" data-k="price" aria-label="' + esc(priceLabel(fil.price)) + ', ' + esc(t("remove")) + '">' + esc(priceLabel(fil.price)) + '</button>';
      fil.storage.forEach(function (g) { chips += '<button type="button" data-act="unf" data-k="storage" data-v="' + g + '" aria-label="' + g + 'GB, ' + esc(t("remove")) + '">' + g + 'GB</button>'; });
      if (fil.g5) chips += '<button type="button" data-act="unf" data-k="g5" aria-label="' + esc(t("f_5g")) + ', ' + esc(t("remove")) + '">' + esc(t("f_5g")) + '</button>';
    }
    var n = activeCount(fil);
    app.innerHTML = '<div class="wrap"><div class="pagehead"><h1>' + esc(title) + '</h1>' + seg + '</div>' +
      '<div class="toolbar"><span class="count" aria-live="polite">' + esc(list.length === 1 ? t(type === "acc" ? "results_acc1" : "results1") : t(type === "acc" ? "results_acc" : "results", { n: list.length })) + '</span>' +
      '<label class="vh" for="sortSel">' + esc(t("sort")) + '</label><select class="sortsel" id="sortSel" data-act="sort">' + sorts.map(function (s) {
        return '<option value="' + s[0] + '"' + (fil.sort === s[0] ? " selected" : "") + '>' + esc(t(s[1])) + '</option>';
      }).join("") + '</select>' +
      (type !== "acc" ? '<button class="filterbtn" type="button" data-act="openf" aria-haspopup="dialog">' + esc(t("filters")) + (n ? ' <i>' + n + '</i>' : "") + '</button>' : "") + '</div>' +
      (chips ? '<div class="active-filters">' + chips + '</div>' : "") +
      '<div class="results">' + (list.length ? '<div class="cards">' + list.map(card).join("") + '</div>' :
        '<div class="empty"><p>' + esc(t("no_results")) + '</p><button class="btn btn--line" type="button" data-act="clearf">' + esc(t("f_clear")) + '</button></div>') + '</div></div>';
    app.setAttribute("data-type", type || "");
    waContext = t("wa_default");
  }
  function filterDialog(type) {
    var dlg = document.getElementById("filterDialog");
    var tmp = JSON.parse(JSON.stringify(fil));
    var base = F.catalog().filter(function (p) { return p.type !== "acc" && (!type || p.type === type); });
    var brands = uniq(base.map(function (p) { return p.brand; })).sort();
    var stor = uniq([].concat.apply([], base.map(function (p) { return p.storages; }))).sort(function (a, b) { return a - b; });
    function draw() {
      var cnt = shopItems(type, tmp).length;
      dlg.innerHTML = '<div class="fsheet"><div class="fsheet__head"><h2 id="filterTitle">' + esc(t("filters")) + '</h2><button class="iconbtn" type="button" data-f="close" aria-label="' + esc(t("f_close")) + '">&times;</button></div>' +
        '<div class="fsheet__body">' +
        '<fieldset class="fgroup"><legend>' + esc(t("f_brand")) + '</legend><div class="chipset">' + brands.map(function (b) {
          var on = tmp.brands.indexOf(b) >= 0;
          return '<label class="' + (on ? "is-on" : "") + '"><input type="checkbox" data-f="brand" value="' + esc(b) + '"' + (on ? " checked" : "") + '>' + esc(b) + '</label>';
        }).join("") + '</div></fieldset>' +
        '<fieldset class="fgroup"><legend>' + esc(t("f_price")) + '</legend><div class="chipset">' + PRICES.map(function (r) {
          var on = tmp.price === r[0];
          return '<label class="' + (on ? "is-on" : "") + '"><input type="radio" name="fprice" data-f="price" value="' + r[0] + '"' + (on ? " checked" : "") + '>' + esc(priceLabel(r[0])) + '</label>';
        }).join("") + '</div></fieldset>' +
        '<fieldset class="fgroup"><legend>' + esc(t("f_storage")) + '</legend><div class="chipset">' + stor.map(function (g) {
          var on = tmp.storage.indexOf(g) >= 0;
          return '<label class="' + (on ? "is-on" : "") + '"><input type="checkbox" data-f="storage" value="' + g + '"' + (on ? " checked" : "") + '>' + (g >= 1000 ? g / 1000 + "TB" : g + "GB") + '</label>';
        }).join("") + '</div></fieldset>' +
        '<label class="switch fgroup"><span>' + esc(t("f_5g")) + '</span><input type="checkbox" data-f="g5"' + (tmp.g5 ? " checked" : "") + '></label>' +
        '</div><div class="fsheet__foot"><button class="btn btn--line" type="button" data-f="clear">' + esc(t("f_clear")) + '</button>' +
        '<button class="btn btn--primary" type="button" data-f="apply">' + esc(t("f_apply", { n: cnt })) + '</button></div></div>';
    }
    draw();
    dlg.onchange = function (e) {
      var el = e.target, k = el.getAttribute("data-f"); if (!k) return;
      if (k === "brand") { tmp.brands = el.checked ? tmp.brands.concat(el.value) : tmp.brands.filter(function (b) { return b !== el.value; }); }
      if (k === "storage") { var g = +el.value; tmp.storage = el.checked ? tmp.storage.concat(g) : tmp.storage.filter(function (x) { return x !== g; }); }
      if (k === "price") tmp.price = el.value;
      if (k === "g5") tmp.g5 = el.checked;
      var id = el.type === "radio" ? null : el.value;
      draw();
      var again = dlg.querySelector('[data-f="' + k + '"]' + (k === "price" ? '[value="' + tmp.price + '"]' : id && k !== "g5" ? '[value="' + id + '"]' : ""));
      if (again) again.focus();
    };
    dlg.onclick = function (e) {
      var b = e.target.closest("[data-f]"); if (!b || b.tagName === "INPUT") return;
      var k = b.getAttribute("data-f");
      if (k === "close") dlg.close();
      if (k === "clear") { tmp.brands = []; tmp.storage = []; tmp.price = "any"; tmp.g5 = false; draw(); }
      if (k === "apply") { fil = tmp; saveS(FIL_KEY, fil); dlg.close(); route(true); }
    };
    dlg.showModal();
  }

  /* ---------- product ---------- */
  function relatedFor(p) {
    var cat = F.catalog().filter(function (x) { return x.id !== p.id && !x.soldOut; });
    var same = cat.filter(function (x) { return x.type === p.type; });
    same.sort(function (a, b) {
      var sa = (a.brand === p.brand ? 0 : 1) * 1e6 + Math.abs(a.minPrice - p.minPrice);
      var sb = (b.brand === p.brand ? 0 : 1) * 1e6 + Math.abs(b.minPrice - p.minPrice);
      return sa - sb;
    });
    var out = same.slice(0, 3);
    if (p.type !== "acc") out.push(cat.filter(function (x) { return x.id === "acc-glass" || x.id === "acc-case"; })[0]);
    return out.filter(Boolean).slice(0, 4);
  }
  function emiHTML(price) {
    var n = pv.emiN || 6, d = pv.down || 0;
    var down = Math.round(price * d / 100), P = price - down, m = F.emi(P, n), r = F.EMI_RATES[n];
    return '<div class="segbtns" role="group" aria-label="' + esc(t("emi_title")) + '">' + [3, 6, 9, 12].map(function (k) {
      return '<button type="button" data-act="emi" data-n="' + k + '" aria-pressed="' + (k === n) + '">' + esc(t("emi_months", { n: k })) + '</button>';
    }).join("") + '</div>' +
      '<div class="fgroup" style="padding-top:12px"><span class="lbl" id="downL" style="font-weight:700;font-size:14.5px">' + esc(t("emi_down")) + '</span>' +
      '<div class="chipset" role="group" aria-labelledby="downL" style="margin-top:8px">' + [0, 10, 20].map(function (k) {
        return '<button type="button" class="chipbtn" data-act="down" data-d="' + k + '" aria-pressed="' + (k === d) + '">' + (k ? k + "% (" + money(Math.round(price * k / 100)) + ")" : esc(t("emi_none"))) + '</button>';
      }).join("") + '</div></div>' +
      '<div class="emi__out" aria-live="polite"><b>' + money(m) + '</b><span>' + esc(t("emi_per")) + ' &times; ' + n + '</span></div>' +
      '<div class="emi__rows"><div><span>' + esc(t("emi_loan")) + '</span><span class="num">' + money(P) + '</span></div>' +
      '<div><span>' + esc(r ? t("emi_interest", { r: r }) : t("emi_nocost")) + '</span><span class="num">' + (r ? money(m * n - P) : money(0)) + '</span></div>' +
      '<div><strong>' + esc(t("emi_total")) + '</strong><strong class="num">' + money((r ? m * n : P) + down) + '</strong></div></div>' +
      '<p class="disclaimer">' + esc(t("emi_note")) + '</p><p class="small muted" style="margin:10px 0 0">' + esc(t("emi_how")) + '</p>';
  }
  function exHTML(withAdd) {
    var brands = uniq(F.EXCH.map(function (x) { return x[1]; }));
    var models = F.EXCH.filter(function (x) { return !xs.brand || x[1] === xs.brand; });
    var est = xs.model ? F.exEstimate(xs.model, xs.storage, xs.cond) : null;
    return '<div class="two"><div class="field"><label for="exBrand">' + esc(t("ex_brand")) + '</label><select id="exBrand" data-x="brand"><option value="">' + esc(t("choose")) + '</option>' +
      brands.map(function (b) { return '<option' + (xs.brand === b ? " selected" : "") + '>' + esc(b) + '</option>'; }).join("") + '</select></div>' +
      '<div class="field"><label for="exStorage">' + esc(t("ex_storage")) + '</label><select id="exStorage" data-x="storage">' +
      ["64GB", "128GB", "256GB", "512GB"].map(function (g) { return '<option' + (xs.storage === g ? " selected" : "") + '>' + g + '</option>'; }).join("") + '</select></div></div>' +
      '<div class="field"><label for="exModel">' + esc(t("ex_model")) + '</label><select id="exModel" data-x="model"><option value="">' + esc(t("choose")) + '</option>' +
      models.map(function (m) { return '<option' + (xs.model === m[0] ? " selected" : "") + '>' + esc(m[0]) + '</option>'; }).join("") + '</select></div>' +
      '<fieldset class="fgroup" style="padding-top:12px"><legend style="font-size:14.5px">' + esc(t("ex_cond")) + '</legend><div class="chipset">' + F.COND.map(function (c) {
        var on = xs.cond === c[0];
        return '<label class="' + (on ? "is-on" : "") + '"><input type="radio" name="exCond" data-x="cond" value="' + c[0] + '"' + (on ? " checked" : "") + '>' + esc(t("cond_" + c[0])) + '</label>';
      }).join("") + '</div></fieldset>' +
      (est ? '<div class="estimate" aria-live="polite"><span>' + esc(t("ex_est")) + '</span><b>' + esc(t("price_r", { a: money(est.lo), b: money(est.hi) })) + '</b><p>' + esc(t("ex_note")) + '</p></div>' +
        (withAdd ? '<button class="btn btn--dark btn--block" type="button" data-act="exadd" style="margin-top:10px">' + esc(t("ex_add")) + '</button>' : "")
        : '<div class="estimate estimate--empty" aria-live="polite"><b>' + esc(t("ex_pick")) + '</b></div>');
  }
  function productPage(id) {
    var p = F.product(id);
    if (!p || p.hidden) {
      app.innerHTML = '<div class="wrap pp"><a class="back" href="#/shop">&larr; ' + esc(t("back_shop")) + '</a><div class="empty" style="margin-top:12px"><p>' + esc(t("not_available")) + '</p></div></div>';
      return;
    }
    if (pv.id !== id) { var hx = firstHex(p), f0 = p.variants.filter(function (v) { return v.qty > 0 && v.hex === hx; })[0] || p.variants.filter(function (v) { return v.qty > 0; })[0] || p.variants[0]; pv = { id: id, ci: f0.ci, si: f0.si, emiN: 6, down: 0 }; }
    var v = p.variants.filter(function (x) { return x.ci === pv.ci && x.si === pv.si; })[0] || p.variants[0];
    var s = F.settings(), used = p.type === "used", acc = p.type === "acc";
    var label = F.variantLabel(p, v);
    waContext = t("wa_product", { p: p.name + " (" + label + ")" });
    var slides = acc ? [{ img: PH[p.photo] }] : [{ render: true }].concat((p.photos || []).map(function (k) { return { img: PH[k] }; }));
    var gal = '<div class="gal" aria-roledescription="carousel" aria-label="' + esc(p.name) + '"><div class="gal__track" id="galTrack">' + slides.map(function (sl, i) {
      if (sl.render) return '<div class="gal__slide" role="group" aria-label="' + (i + 1) + ' / ' + slides.length + '">' + F.phoneSVG(p, v.hex) + '<span class="gal__cap">' + esc(t("colour_view", { c: v.colour })) + '</span></div>';
      return '<div class="gal__slide" role="group" aria-label="' + (i + 1) + ' / ' + slides.length + '"><img src="' + IMG(sl.img, 800) + '" alt="' + esc(acc ? p.name : t("sample_photo") + ": " + p.name) + '" width="800" height="800"' + (i ? ' loading="lazy"' : "") + '>' + (acc ? "" : '<span class="gal__cap">' + esc(t("sample_photo")) + '</span>') + '</div>';
    }).join("") + '</div>' + (slides.length > 1 ? '<div class="gal__dots">' + slides.map(function (sl, i) {
      return '<button type="button" data-act="gal" data-i="' + i + '" aria-label="' + (i + 1) + ' / ' + slides.length + '"' + (i === 0 ? ' aria-current="true"' : "") + '></button>';
    }).join("") + '</div>' : "") + '</div>';

    var stock = v.qty <= 0 ? '<p class="stockline is-out">' + esc(used ? (p.ustatus === "reserved" ? t("reserved") : t("sold_out")) : t("sold_out_opt")) + '</p>'
      : v.qty <= s.lowAt && !used ? '<p class="stockline is-low">' + esc(t("only_left", { n: v.qty })) + '</p>' : '<p class="stockline">' + esc(t("in_stock")) + '</p>';

    var opts = "";
    if (!used && p.colours.length > 1) {
      opts += '<fieldset class="opt"><legend>' + esc(t("p_colour")) + ': <span>' + esc(v.colour) + '</span></legend><div class="swatches">' + p.colours.map(function (c, ci) {
        var any = p.variants.some(function (x) { return x.ci === ci && x.qty > 0; });
        return '<label class="' + (ci === pv.ci ? "is-on " : "") + (any ? "" : "is-empty") + '" title="' + esc(c[0]) + '"><input type="radio" name="pcol" id="pcol' + ci + '" data-act="col" value="' + ci + '"' + (ci === pv.ci ? " checked" : "") + ' aria-label="' + esc(c[0] + (any ? "" : ", " + t("sold_out"))) + '"><i style="background:' + c[1] + '"></i></label>';
      }).join("") + '</div></fieldset>';
    }
    if (!used && p.st.length > 1) {
      opts += '<fieldset class="opt"><legend>' + esc(t("p_storage")) + '</legend><div class="storages">' + p.st.map(function (st, si) {
        var vv = p.variants.filter(function (x) { return x.ci === pv.ci && x.si === si; })[0];
        var note = vv.qty <= 0 ? t("sold_out") : vv.qty <= s.lowAt ? t("only_left", { n: vv.qty }) : money(vv.price);
        return '<label class="' + (si === pv.si ? "is-on " : "") + (vv.qty <= 0 ? "is-empty" : "") + '"><input type="radio" name="pst" id="pst' + si + '" data-act="st" value="' + si + '"' + (si === pv.si ? " checked" : "") + '><b>' + esc(st[0]) + '</b><span>' + esc(vv.qty > 0 && vv.qty <= s.lowAt ? money(vv.price) + " · " + note : note) + '</span></label>';
      }).join("") + '</div></fieldset>';
    }
    var specs = '<ul class="specs" aria-label="' + esc(t("p_specs")) + '">' + (p.specs || []).concat(acc ? [] : [p.g5 ? "5G" : "4G"]).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + '</ul>';

    var usedBlock = used ? '<section class="block" aria-labelledby="condH"><h2 id="condH">' + esc(t("p_grade_t", { g: p.grade })) + '</h2>' +
      '<div class="panel"><div class="gradecard"><span class="grade__l" aria-hidden="true">' + p.grade + '</span><div><h3>' + esc(t("grade_word")) + ' ' + p.grade + '</h3><p>' + esc(F.GRADES[p.grade][lang]) + '</p></div></div></div>' +
      '<div class="panel panel--line" style="margin-top:10px"><h3 style="font-size:16px;margin-bottom:18px">' + esc(t("batt_title")) + '</h3>' + F.batt(p.batt, false, t("batt_title"), t("bl_" + F.battLvl(p.batt))) + '</div>' +
      '<div class="panel" style="margin-top:10px"><h3 style="font-size:16px">' + esc(t("p_checked")) + '</h3><ul class="checks">' + (D[lang].checks || F.CHECKS).map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + '</ul></div>' +
      '<div class="panel" style="margin-top:10px"><h3 style="font-size:16px;margin-bottom:6px">' + esc(t("p_unit_note")) + ' <span class="muted small">(' + esc(t("p_unit")) + ' ' + esc(p.unit) + ')</span></h3><p style="margin:0">' + esc(p.notes || "") + '</p><p class="small muted" style="margin:8px 0 0">' + esc(t("p_photos_note")) + '</p></div></section>' : "";
    var warranty = '<section class="block" aria-labelledby="wH"><h2 id="wH">' + esc(t("p_box")) + '</h2><p class="panel" style="margin:0">' + esc(used ? t("p_used_warranty") : acc ? t("p_acc_warranty") : t("p_new_warranty")) + '</p></section>';
    var emi = !acc && v.price >= 5000 ? '<section class="block" id="emi" aria-labelledby="emiH"><h2 id="emiH">' + esc(t("emi_title")) + '</h2><div class="panel" id="emiBox">' + emiHTML(v.price) + '</div></section>' : "";
    var exch = !acc ? '<section class="block" aria-labelledby="exH2"><h2 id="exH2">' + esc(t("ex_title")) + '</h2><div class="panel" id="exBox">' + exHTML(true) + '</div></section>' : "";
    var rel = relatedFor(p);

    app.innerHTML = '<div class="wrap pp"><a class="back" href="#/shop' + (p.type === "new" ? "/new" : p.type === "used" ? "/used" : "/acc") + '">&larr; ' + esc(t("back")) + '</a>' +
      '<div class="pp__grid">' + gal + '<div>' +
      (p.brand ? '<span class="pp__brand">' + esc(p.brand) + '</span>' : "") + '<h1>' + esc(p.name) + (used ? " " + esc(p.variants[0].storage) : "") + '</h1>' +
      '<div class="badges">' + (used ? '<span class="badge badge--ink">' + esc(t("tag_used")) + ' &middot; ' + esc(t("grade_word")) + ' ' + p.grade + '</span>' + F.batt(p.batt, true) : acc ? '<span class="badge">' + esc(t("acc_" + p.cat)) + '</span>' : '<span class="badge badge--ink">' + esc(t("tag_new")) + '</span>') +
      (!acc ? '<span class="badge badge--lime">' + (p.g5 ? "5G" : "4G") + '</span>' : "") + '</div>' +
      '<div class="pp__price" id="ppPrice">' + money(v.price) + '</div>' +
      (!acc && v.price >= 5000 ? '<a class="pp__emi" href="#emi" data-act="toemi">' + esc(t("p_emi_from", { p: money(F.emi(v.price, 12)) })) + '</a>' : "") +
      stock + opts +
      '<div class="block" style="margin-top:18px">' + specs + '</div>' +
      usedBlock + warranty + emi + exch +
      '<section class="block" aria-labelledby="getH"><h2 id="getH">' + esc(t("get_title")) + '</h2>' + waysHTML(s) + '</section>' +
      '</div></div>' +
      (rel.length ? '<section class="block" aria-labelledby="relH" style="margin-top:30px"><h2 id="relH">' + esc(t("related")) + '</h2><div class="rail">' + rel.map(card).join("") + '</div></section>' : "") +
      '</div>';

    var inCart = getCart().items.filter(function (i) { return i.pid === p.id && i.vk === v.key; })[0];
    var bar = document.createElement("div");
    bar.className = "buybar"; bar.id = "buybar";
    var can = v.qty > 0 && (!inCart || inCart.qty < v.qty);
    bar.innerHTML = '<div class="buybar__in"><div class="buybar__p"><b>' + money(v.price) + '</b><span>' + esc(label) + '</span></div>' +
      '<button class="buybar__wa" type="button" data-act="wa" aria-label="' + esc(t("wa_btn")) + '">' + document.getElementById("waBtn").innerHTML + '</button>' +
      (v.qty <= 0 ? '<button class="btn" type="button" disabled>' + esc(t("sold_out")) + '</button>' :
        inCart && !can ? '<a class="btn btn--dark" href="#/cart">' + esc(t("go_cart")) + '</a>' :
        '<button class="btn btn--primary" type="button" id="addBtn" data-pid="' + p.id + '" data-vk="' + v.key + '" data-max="' + v.qty + '">' + esc(inCart ? t("add_cart") + " (" + inCart.qty + ")" : t("add_cart")) + '</button>' +
        (inCart ? '<a class="btn btn--dark" href="#/cart" style="flex:0 0 auto">' + esc(t("cart")) + '</a>' : "")) + '</div>';
    document.body.appendChild(bar); document.body.classList.add("has-bar");
    var track = document.getElementById("galTrack");
    if (track) track.addEventListener("scroll", function () {
      var i = Math.round(track.scrollLeft / track.clientWidth);
      Array.prototype.forEach.call(app.querySelectorAll(".gal__dots button"), function (b, k) { if (k === i) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
    }, { passive: true });
  }

  /* ---------- cart page ---------- */
  function cartPage() {
    var lines = cartLines(), c = getCart(), tt = totals("");
    if (!lines.length) {
      app.innerHTML = '<div class="wrap"><div class="pagehead"><h1>' + esc(t("cart_title")) + '</h1></div><div class="empty" style="margin:14px 0 34px"><p>' + esc(t("cart_empty")) + '</p><a class="btn btn--primary" href="#/shop">' + esc(t("hero_cta1")) + '</a></div></div>';
      waContext = t("wa_default"); return;
    }
    var hasPhone = lines.some(function (l) { return l.p.type !== "acc"; }), hasGlass = lines.some(function (l) { return l.p.id === "acc-glass"; });
    var glass = F.product("acc-glass");
    app.innerHTML = '<div class="wrap" style="padding-bottom:30px"><div class="pagehead"><h1>' + esc(t("cart_title")) + '</h1></div><div class="co"><div>' +
      '<ul class="cartlist">' + lines.map(function (l, i) {
        var max = l.p.type === "used" ? 1 : l.v.qty;
        return '<li class="citem"><a class="citem__tile" href="#/p/' + l.p.id + '" tabindex="-1" aria-hidden="true">' + tileArt(l.p, l.v.hex, 200) + '</a><div>' +
          '<h3><a href="#/p/' + l.p.id + '" style="text-decoration:none">' + esc(l.p.name) + '</a></h3><div class="citem__v">' + esc(F.variantLabel(l.p, l.v)) + '</div>' +
          (l.out ? '<p class="err" style="margin:6px 0 0">' + esc(t("sold_out")) + '</p>' : l.qty > l.v.qty ? '<p class="err" style="margin:6px 0 0">' + esc(t("only_left", { n: l.v.qty })) + '</p>' : "") +
          '<div class="citem__row">' + (l.p.type === "used" || l.out ? "" :
            '<div class="stepper" role="group" aria-label="' + esc(t("qty")) + '"><button type="button" data-act="qty" data-i="' + i + '" data-d="-1" aria-label="-1"' + (l.qty <= 1 ? " disabled" : "") + '>&minus;</button><output aria-live="polite">' + l.qty + '</output><button type="button" data-act="qty" data-i="' + i + '" data-d="1" aria-label="+1"' + (l.qty >= max ? " disabled" : "") + '>+</button></div>') +
          '<button class="rm" type="button" data-act="rm" data-i="' + i + '">' + esc(t("remove")) + '</button><b>' + money(l.price * Math.min(l.qty, Math.max(l.v.qty, 0))) + '</b></div></div></li>';
      }).join("") + '</ul>' +
      (hasPhone && !hasGlass && glass && !glass.soldOut && !glass.hidden ? '<div class="upsell"><p>' + esc(t("upsell_glass")) + ' <span class="num">' + money(glass.minPrice) + '</span></p><button class="btn btn--line btn--sm" type="button" data-act="addglass">' + esc(t("add")) + '</button></div>' : "") +
      (c.ex ? '<div class="exbox"><p><b>' + esc(t("ex_in_cart", { m: c.ex.model + " " + c.ex.storage })) + '</b><br>' + esc(t("ex_in_cart_p", { r: t("price_r", { a: money(c.ex.lo), b: money(c.ex.hi) }) })) + '</p><button class="rm" type="button" data-act="rmex" style="color:#0b0b0b">' + esc(t("remove")) + '</button></div>' : "") +
      '</div><aside class="sum" aria-label="' + esc(t("summary")) + '"><h2>' + esc(t("summary")) + '</h2>' +
      '<div class="sum__row"><span>' + esc(t("subtotal")) + ' (' + esc(itemsN(sum(tt.lines.map(function (l) { return l.qty; })))) + ')</span><span>' + money(tt.sub) + '</span></div>' +
      '<div class="sum__row"><span>' + esc(t("delivery")) + '</span><span class="small muted">' + esc(t("at_next")) + '</span></div>' +
      '<div class="sum__row sum__row--total"><span>' + esc(t("total")) + '</span><span>' + money(tt.sub) + '</span></div>' +
      '<a class="btn btn--primary btn--block' + (tt.lines.length ? "" : "") + '" href="#/checkout/1" style="margin-top:12px"' + (tt.lines.length ? "" : ' aria-disabled="true"') + '>' + esc(t("checkout")) + '</a></aside></div></div>';
    waContext = t("wa_default");
  }

  /* ---------- checkout ---------- */
  function slotsFor(iso) {
    var s = F.settings(), d = F.parseIso(iso), sun = d.getDay() === 0;
    var open = toMin(sun ? s.sunOpen : s.open), close = toMin(sun ? s.sunClose : s.close), today = F.diffDays(iso) === 0, now = nowMin();
    return s.slots.filter(function (sl) { return !s.slotsOff[sl]; }).map(function (sl) {
      var a = toMin(sl.split("-")[0]), b = toMin(sl.split("-")[1]);
      return { v: sl, ok: a >= open && b <= close && (!today || a >= now + 60) };
    }).filter(function (x) { return toMin(x.v.split("-")[0]) >= open && toMin(x.v.split("-")[1]) <= close; });
  }
  function windowsFor(iso) {
    var s = F.settings(), today = F.diffDays(iso) === 0, now = nowMin();
    return s.windows.map(function (w) { var b = toMin(w.split("-")[1]); return { v: w, ok: !today || (now < s.cutoff * 60 && b - now >= 180) }; });
  }
  function coDays(mode) {
    var t0 = F.iso(F.day(0)), t1 = F.iso(F.day(1));
    if (mode === "pickup") return slotsFor(t0).some(function (x) { return x.ok; }) ? [t0, t1] : [t1];
    if (mode === "delivery") return windowsFor(t0).some(function (x) { return x.ok; }) ? [t0, t1] : [t1];
    return [];
  }
  function fixCo() {
    var days = coDays(co.mode);
    if (co.mode !== "ship") {
      if (days.indexOf(co.day) < 0) { co.day = days[0]; co.slot = ""; }
      var list = co.mode === "pickup" ? slotsFor(co.day) : windowsFor(co.day);
      if (!list.some(function (x) { return x.v === co.slot && x.ok; })) co.slot = "";
    }
    var tt = totals(co.mode);
    if (!tt.canBook) co.pay = "full";
    saveS(CO_KEY, co);
  }
  function errs1() {
    var e = {};
    if (co.mode !== "ship" && !co.slot) e.slot = t("err_slot");
    if (co.mode === "delivery") { if (!/^\d{6}$/.test(co.pin)) e.pin = t("pin_bad"); else if (!isCbe(co.pin)) e.pin = t("pin_cbe_err"); }
    if (co.mode === "ship") { if (!/^\d{6}$/.test(co.pin)) e.pin = t("pin_bad"); else if (isCbe(co.pin)) e.pin = t("pin_is_cbe"); else if (!isTn(co.pin)) e.pin = t("pin_tn_err"); }
    return e;
  }
  function errs2() {
    var e = {};
    if (String(co.name).trim().length < 2) e.name = t("err_name");
    if (!validPhone(co.phone)) e.phone = t("err_phone");
    if (co.mode !== "pickup") { if (String(co.line).trim().length < 4) e.line = t("err_addr"); if (String(co.area).trim().length < 2) e.area = t("err_area"); }
    return e;
  }
  function progress(step, keys) {
    return '<p class="small muted" style="margin:8px 0 0">' + esc(t("step_of", { a: step, b: keys.length })) + '</p><ol class="progress" style="--n:' + keys.length + '">' + keys.map(function (k, i) {
      var n = i + 1; return '<li class="' + (n < step ? "is-done" : n === step ? "is-now" : "") + '"' + (n === step ? ' aria-current="step"' : "") + '>' + esc(t(k)) + '</li>';
    }).join("") + '</ol>';
  }
  function sumHTML(tt, showPay) {
    var c = getCart(), nItems = sum(tt.lines.map(function (l) { return l.qty; }));
    var pay = showPay ? (co.pay === "booking" && tt.canBook ? tt.booking : tt.total) : 0;
    return '<aside class="sum" aria-label="' + esc(t("summary")) + '"><h2>' + esc(t("summary")) + '</h2>' +
      '<details><summary>' + esc(itemsN(nItems)) + '</summary><ul class="ritems">' + tt.lines.map(function (l) {
        return '<li><span>' + esc(l.p.name) + (l.qty > 1 ? " &times; " + l.qty : "") + '<small>' + esc(F.variantLabel(l.p, l.v)) + '</small></span><b>' + money(l.line) + '</b></li>';
      }).join("") + '</ul></details>' +
      '<div class="sum__row"><span>' + esc(t("subtotal")) + '</span><span>' + money(tt.sub) + '</span></div>' +
      '<div class="sum__row"><span>' + esc(t("delivery")) + '</span><span>' + (tt.fee ? money(tt.fee) : esc(t("free"))) + '</span></div>' +
      (c.ex ? '<div class="sum__row"><span>' + esc(t("exchange_l")) + '</span><span>' + esc(t("price_r", { a: money(c.ex.lo), b: money(c.ex.hi) })) + '</span></div>' : "") +
      '<div class="sum__row sum__row--total"><span>' + esc(t("total")) + '</span><span>' + money(tt.total) + '</span></div>' +
      (showPay ? '<div class="sum__row sum__row--now"><span>' + esc(t("pay_now_l")) + '</span><span>' + money(pay) + '</span></div>' +
        (tt.total - pay > 0 ? '<div class="sum__row"><span>' + esc(t("balance")) + '</span><span>' + money(tt.total - pay) + '</span></div>' : "") : "") +
      '</aside>';
  }
  function fieldHTML(id, key, val, err, attrs, hint) {
    return '<div class="field"><label for="' + id + '">' + esc(t(key)) + '</label><input id="' + id + '" data-co="' + id.replace(/^co/, "").toLowerCase() + '" value="' + esc(val || "") + '" ' + (attrs || "") +
      (err ? ' aria-invalid="true" aria-describedby="' + id + 'E"' : hint ? ' aria-describedby="' + id + 'H"' : "") + '>' +
      (hint ? '<span class="hint" id="' + id + 'H">' + esc(hint) + '</span>' : "") + '<span class="err" id="' + id + 'E">' + esc(err || "") + '</span></div>';
  }
  function checkout(step) {
    var tt0 = totals(co.mode);
    if (!tt0.lines.length) { location.replace("#/cart"); return; }
    fixCo();
    if (step >= 2 && Object.keys(errs1()).length) { location.replace("#/checkout/1"); return; }
    if (step >= 3 && Object.keys(errs2()).length) { location.replace("#/checkout/2"); return; }
    var tt = totals(co.mode), s = tt.s, body = "";
    var head = '<div class="pagehead"><h1>' + esc(step === 1 ? t("co_h1") : step === 2 ? t("co_h2") : t("co_h3")) + '</h1>' + progress(step, ["step_get", "step_details", "step_pay"]) + '</div>';
    if (step === 1) {
      var modes = [["pickup", t("mode_pickup"), t("mode_pickup_p"), t("free")],
        ["delivery", t("mode_delivery"), t("mode_delivery_p", { fee: money(s.cbeFee), free: money(s.freeAbove) }), tt.sub >= s.freeAbove ? t("free") : money(s.cbeFee)],
        ["ship", t("mode_ship"), t("mode_ship_p", { fee: money(s.tnFee) }), money(s.tnFee)]];
      body += '<fieldset class="opt" style="margin-top:6px"><legend class="vh">' + esc(t("co_h1")) + '</legend><div class="cardradio">' + modes.map(function (m) {
        var on = co.mode === m[0];
        return '<label class="' + (on ? "is-on" : "") + '"><input type="radio" name="comode" data-act="mode" value="' + m[0] + '"' + (on ? " checked" : "") + '><div><b>' + esc(m[1]) + '</b><span>' + esc(m[2]) + '</span></div><em>' + esc(m[3]) + '</em></label>';
      }).join("") + '</div></fieldset><div class="subpanel">';
      if (co.mode === "delivery" || co.mode === "ship") body += fieldHTML("coPin", "pincode", co.pin, coErr.pin, 'inputmode="numeric" maxlength="6" autocomplete="postal-code"') +
        (coErr.pin && co.mode === "ship" && isCbe(co.pin) ? '<button class="btn btn--line btn--sm" type="button" data-act="toDelivery" style="margin-top:8px">' + esc(t("mode_delivery")) + '</button>' : "");
      if (co.mode !== "ship") {
        var days = coDays(co.mode), list = co.mode === "pickup" ? slotsFor(co.day) : windowsFor(co.day);
        body += '<fieldset class="fgroup"><legend>' + esc(t("pick_day")) + '</legend><div class="chipset">' + days.map(function (d) {
          var on = co.day === d; return '<label class="' + (on ? "is-on" : "") + '"><input type="radio" name="coday" data-act="day" value="' + d + '"' + (on ? " checked" : "") + '>' + esc(dayLabel(d)) + ' <small>' + esc(F.fmtDay(d, false)) + '</small></label>';
        }).join("") + '</div>' + (days.length === 1 ? '<p class="hint" style="margin:8px 0 0">' + esc(co.mode === "pickup" ? t("no_slots_today") : t("cutoff_note")) + '</p>' : "") + '</fieldset>' +
          '<fieldset class="fgroup"' + (coErr.slot ? ' aria-describedby="slotE"' : "") + '><legend>' + esc(co.mode === "pickup" ? t("pick_slot") : t("del_window")) + '</legend><div class="chipset">' + list.map(function (x) {
            var on = co.slot === x.v;
            return '<label class="' + (on ? "is-on " : "") + (x.ok ? "" : "is-off") + '"><input type="radio" name="coslot" data-act="slot" value="' + x.v + '"' + (on ? " checked" : "") + (x.ok ? "" : " disabled") + '>' + esc(slotLabel(x.v)) + '</label>';
          }).join("") + '</div><p class="err" id="slotE" style="margin:8px 0 0">' + esc(coErr.slot || "") + '</p></fieldset>';
      } else body += '<p class="hint" style="margin-top:10px">' + esc(t("ship_note")) + '</p>';
      body += '</div><div class="navbtns"><a class="btn btn--line" href="#/cart">' + esc(t("back")) + '</a><button class="btn btn--primary" type="button" data-act="co1">' + esc(t("continue")) + '</button></div>';
    } else if (step === 2) {
      body += fieldHTML("coName", "name", co.name, coErr.name, 'autocomplete="name"') +
        fieldHTML("coPhone", "phone", co.phone, coErr.phone, 'type="tel" inputmode="tel" autocomplete="tel-national" maxlength="14"', t("phone_hint"));
      if (co.mode !== "pickup") {
        body += fieldHTML("coLine", "addr", co.line, coErr.line, 'autocomplete="address-line1"') +
          '<div class="two">' + fieldHTML("coArea", "area", co.area, coErr.area, 'autocomplete="address-level3"') +
          fieldHTML("coCity", "city", co.city || (co.mode === "delivery" ? "Coimbatore" : ""), "", 'autocomplete="address-level2"' + (co.mode === "delivery" ? " readonly" : "")) + '</div>' +
          fieldHTML("coLandmark", "landmark", co.landmark, "", "");
      }
      body += '<div class="navbtns"><a class="btn btn--line" href="#/checkout/1">' + esc(t("back")) + '</a><button class="btn btn--primary" type="button" data-act="co2">' + esc(t("continue")) + '</button></div>';
    } else {
      var bal = tt.total - tt.booking;
      var reason = tt.phones === 0 ? t("pay_booking_acc") : co.mode === "ship" ? t("pay_booking_ship") : "";
      body += '<fieldset class="opt" style="margin-top:6px"><legend class="vh">' + esc(t("co_h3")) + '</legend><div class="cardradio">' +
        '<label class="' + (co.pay === "full" ? "is-on" : "") + '"><input type="radio" name="copay" data-act="pay" value="full"' + (co.pay === "full" ? " checked" : "") + '><div><b>' + esc(t("pay_full")) + '</b><span>' + esc(t("pay_full_p")) + '</span></div><em>' + money(tt.total) + '</em></label>' +
        '<label class="' + (co.pay === "booking" && tt.canBook ? "is-on" : "") + (tt.canBook ? "" : " is-off") + '"><input type="radio" name="copay" data-act="pay" value="booking"' + (co.pay === "booking" && tt.canBook ? " checked" : "") + (tt.canBook ? "" : " disabled") + '><div><b>' + esc(t("pay_booking")) + '</b><span>' +
        esc(tt.canBook ? t("pay_booking_p", { b: money(tt.booking), r: money(bal) }) : reason) + '</span></div><em>' + (tt.canBook ? money(tt.booking) : "") + '</em></label></div></fieldset>' +
        '<fieldset class="opt"><legend>' + esc(t("method")) + '</legend><div class="cardradio">' + [["UPI", "upi"], ["Card", "card"], ["Net banking", "netbanking"]].map(function (m) {
          var on = co.method === m[0]; return '<label class="' + (on ? "is-on" : "") + '"><input type="radio" name="comethod" data-act="method" value="' + m[0] + '"' + (on ? " checked" : "") + '><div><b>' + esc(t(m[1])) + '</b></div><em></em></label>';
        }).join("") + '</div></fieldset>' +
        '<p class="demo-note"><i>Demo</i><span>' + esc(t("demo_pay")) + '</span></p>' +
        '<div class="navbtns"><a class="btn btn--line" href="#/checkout/2">' + esc(t("back")) + '</a><button class="btn btn--primary" type="button" data-act="pay" id="payBtn">' + esc(t("pay_now", { p: money(co.pay === "booking" && tt.canBook ? tt.booking : tt.total) })) + '</button></div>';
    }
    app.innerHTML = '<div class="wrap" style="padding-bottom:34px">' + head + '<div class="co"><div>' + body + '</div>' + sumHTML(tt, step === 3) + '</div></div>';
    waContext = t("wa_default");
  }
  function placeOrder() {
    var tt = totals(co.mode), c = getCart(), now = new Date();
    var payMode = co.pay === "booking" && tt.canBook ? "booking" : "full";
    var paid = payMode === "booking" ? tt.booking : tt.total;
    var o = {
      at: F.iso(now) + "T" + nowHM(), name: String(co.name).trim(), phone: fmtPhone(co.phone), area: co.mode === "pickup" ? "" : String(co.area).trim(), pin: co.mode === "pickup" ? "" : co.pin,
      addr: co.mode === "pickup" ? null : { line: co.line, area: co.area, city: co.city || "Coimbatore", landmark: co.landmark },
      mode: co.mode, slotDay: co.mode === "ship" ? F.iso(F.day(now.getHours() < 16 ? 0 : 1)) : co.day, slot: co.mode === "ship" ? "" : co.slot,
      items: tt.lines.map(function (l) { return { pid: l.p.id, vk: l.v.key, name: l.p.name + (l.p.type === "used" ? " " + l.v.storage : ""), vlabel: F.variantLabel(l.p, l.v), price: l.price, qty: l.qty, type: l.p.type }; }),
      exchange: c.ex || null, sub: tt.sub, fee: tt.fee, total: tt.total, payMode: payMode, paid: paid, method: co.method, lang: lang
    };
    o = F.placeOrder(o);
    setCart({ items: [], ex: null });
    saveS(LAST_KEY, { id: o.id, phone: o.phone });
    var first = o.items[0], more = o.items.length > 1 ? " +" + (o.items.length - 1) : "";
    var when = o.mode === "ship" ? "ship to " + (o.area || o.pin) : (o.mode === "pickup" ? "pickup " : "delivery ") + F.fmtDay(o.slotDay).toLowerCase() + " " + F.fmtSlot(o.slot);
    if (window.demoKit) window.demoKit.notifyOwner({ title: "New order " + o.id, body: o.name.split(" ")[0] + ", " + first.name + " " + first.vlabel + more + ", " + when + ", " + money(o.paid) + (payMode === "booking" ? " booking paid" : " paid in full") });
    location.hash = "#/done/" + o.id;
  }

  /* ---------- confirmation ---------- */
  function stLabel(o, st) {
    var m = { confirmed: "st_confirmed", ready: o.items ? "st_ready" : "st_rready", out: "st_out", shipped: "st_shipped", delivered: o.mode === "pickup" ? "st_picked" : "st_delivered",
      cancelled: "st_cancelled", booked: "st_booked", received: "st_received", repairing: "st_repairing", collected: "st_collected", "new": "st_new", called: "st_called", accepted: "st_accepted", declined: "st_declined" };
    return t(m[st] || st);
  }
  function modeLine(o) {
    if (o.mode === "pickup") return t("rc_pickup") + ": " + dayLabel(o.slotDay) + ", " + slotLabel(o.slot);
    if (o.mode === "delivery") return t("rc_delivery") + ": " + dayLabel(o.slotDay) + ", " + slotLabel(o.slot);
    return t("rc_ship");
  }
  function done(id) {
    var o = F.find(id);
    if (!o || !o.items) { app.innerHTML = '<div class="wrap"><div class="empty" style="margin:20px 0"><p>' + esc(t("track_err")) + '</p><a class="btn btn--primary" href="#/track">' + esc(t("track_go")) + '</a></div></div>'; return; }
    var bal = o.total - o.paid;
    var nexts = o.mode === "pickup" ? ["next_pickup1", "next_pickup2", "next_pickup3"] : o.mode === "delivery" ? ["next_del1", "next_del2"] : ["next_ship1", "next_ship2"];
    if (o.exchange) nexts.push("next_ex");
    var at = o.at.split("T");
    app.innerHTML = '<div class="wrap" style="max-width:640px;padding-bottom:34px"><div class="receipt"><div class="receipt__top"><span class="receipt__tick">' + ICON.tick + '</span><div><h1 tabindex="-1" id="doneH">' + esc(t("done_h")) + '</h1><p>' + esc(t("done_p")) + '</p></div></div>' +
      '<div class="receipt__body"><div class="receipt__id"><span class="muted">' + esc(t("order_id")) + '</span><b>' + esc(o.id) + '</b></div>' +
      '<div class="rrow"><span>' + esc(t("placed")) + '</span><span>' + esc(F.fmtDay(at[0], false) + ", " + F.fmtTime(at[1])) + '</span></div>' +
      '<div class="rrow"><span>' + esc(t("name")) + '</span><span>' + esc(o.name) + ', ' + esc(o.phone) + '</span></div><hr>' +
      '<ul class="ritems">' + o.items.map(function (it) { return '<li><span>' + esc(it.name) + (it.qty > 1 ? " &times; " + it.qty : "") + '<small>' + esc(it.vlabel) + '</small></span><b>' + money(it.price * it.qty) + '</b></li>'; }).join("") + '</ul>' +
      (o.exchange ? '<div class="rrow"><span>' + esc(t("exchange_l")) + '</span><span>' + esc(o.exchange.model + " " + o.exchange.storage) + '<br><small class="muted">' + esc(t("price_r", { a: money(o.exchange.lo), b: money(o.exchange.hi) })) + '</small></span></div>' : "") + '<hr>' +
      '<div class="rrow"><span>' + esc(t("get_it")) + '</span><span>' + esc(modeLine(o)) + '</span></div>' +
      (o.addr ? '<div class="rrow"><span>' + esc(t("addr")) + '</span><span>' + esc([o.addr.line, o.addr.area, o.addr.city, o.pin].filter(Boolean).join(", ")) + '</span></div>' : "") + '<hr>' +
      '<div class="rrow"><span>' + esc(t("subtotal")) + '</span><span class="num">' + money(o.sub) + '</span></div>' +
      '<div class="rrow"><span>' + esc(t("delivery")) + '</span><span class="num">' + (o.fee ? money(o.fee) : esc(t("free"))) + '</span></div>' +
      '<div class="rrow rrow--big"><span>' + esc(t("total")) + '</span><span>' + money(o.total) + '</span></div>' +
      '<div class="rrow"><span>' + esc(t("paid")) + ' (' + esc(o.method) + ')</span><span class="num">' + money(o.paid) + '</span></div>' +
      '<div class="rrow rrow--big"><span>' + esc(t("bal_due")) + '</span><span>' + money(bal) + '</span></div><hr>' +
      '<h2 style="font-size:17px">' + esc(t("next")) + '</h2><ul class="nextlist">' + nexts.map(function (k) { return "<li>" + esc(t(k)) + "</li>"; }).join("") + '</ul>' +
      '<div class="btnrow"><a class="btn btn--primary" href="#/track/' + o.id + '">' + esc(t("track_btn")) + '</a><button class="btn btn--line" type="button" data-act="wa">' + esc(t("wa_btn")) + '</button><a class="btn btn--line" href="#/shop">' + esc(t("shop_more")) + '</a></div>' +
      '</div></div></div>';
    waContext = t("wa_order", { id: o.id });
  }

  /* ---------- tracking ---------- */
  function track(id) {
    var last = loadS(LAST_KEY) || {};
    var o = id ? F.find(id) : null;
    var form = '<form class="panel" id="trackForm" novalidate style="margin-top:12px">' +
      '<div class="field" style="margin-top:0"><label for="trId">' + esc(t("track_id")) + '</label><input id="trId" name="id" autocomplete="off" autocapitalize="characters" value="' + esc(id || last.id || "") + '" placeholder="FB-24201"></div>' +
      '<div class="field"><label for="trPh">' + esc(t("phone")) + '</label><input id="trPh" name="ph" type="tel" inputmode="tel" value="' + esc(last.phone || "") + '"' + (trErr ? ' aria-invalid="true" aria-describedby="trE"' : "") + '></div>' +
      '<p class="err" id="trE" role="alert" style="margin:8px 0 0">' + esc(trErr) + '</p>' +
      '<button class="btn btn--dark btn--block" type="submit" style="margin-top:12px">' + esc(t("track_go")) + '</button>' +
      '<p class="small muted" style="margin:10px 0 0">' + esc(t("track_tip", { id: "FB-24126", ph: "98940 00185" })) + '</p></form>';
    var res = "";
    if (o) {
      var isOrder = !!o.items, isEx = o.id.indexOf("EX-") === 0;
      var steps = isEx ? ["new", "called", o.status === "declined" ? "declined" : "accepted"] : F.stepsFor(isOrder ? o.mode : "repair");
      var idx = steps.indexOf(o.status);
      var cancelled = o.status === "cancelled";
      res = '<section class="panel panel--line" style="margin-top:16px" aria-labelledby="trH"><div class="receipt__id"><h2 id="trH" style="font-size:22px" tabindex="-1">' + esc(o.id) + '</h2><span class="tstatus' + (cancelled ? " tstatus--x" : "") + '">' + esc(stLabel(o, o.status)) + '</span></div>' +
        (isOrder ? '<p class="small muted" style="margin:6px 0 0">' + esc(o.items.map(function (i) { return i.name + " (" + i.vlabel + ")"; }).join(", ")) + '</p><p class="small" style="margin:4px 0 0">' + esc(modeLine(o)) + '</p>' :
          isEx ? '<p class="small muted" style="margin:6px 0 0">' + esc(o.model + " " + o.storage + ", " + t("cond_" + o.cond)) + '</p>' :
          '<p class="small muted" style="margin:6px 0 0">' + esc(o.model + ": " + o.issues.map(function (k) { return t("iss_" + k); }).join(", ")) + '</p><p class="small" style="margin:4px 0 0">' + esc((o.mode === "pickup" ? t("rp_pickup") : t("rp_walkin")) + ": " + dayLabel(o.slotDay) + ", " + slotLabel(o.slot)) + '</p>') +
        (cancelled ? "" : '<ol class="tsteps">' + steps.map(function (st, i) {
          var cls = i < idx ? "is-done" : i === idx ? (i === steps.length - 1 ? "is-done" : "is-now") : "";
          return '<li class="' + cls + '"' + (i === idx ? ' aria-current="step"' : "") + '><span class="tdot">' + (i < idx || (i === idx && i === steps.length - 1) ? ICON.tickW : "") + '</span><div><b>' + esc(stLabel(o, st)) + '</b>' +
            (i === idx && isOrder && o.paid < o.total && o.status !== "delivered" ? '<span>' + esc(t("bal_due")) + ': ' + money(o.total - o.paid) + '</span>' : "") +
            (i === idx && !isOrder && !isEx ? '<span>' + esc(o.final ? money(o.final) : t("rp_quote") + ": " + t("repair_from", { p: money(o.quote) })) + '</span>' : "") + '</div></li>';
        }).join("") + '</ol>') + '<p class="small muted" style="margin:0">' + esc(t("track_upd")) + '</p></section>';
    } else if (id) res = '<p class="err" style="margin-top:12px">' + esc(t("track_err")) + '</p>';
    app.innerHTML = '<div class="wrap" style="max-width:640px;padding-bottom:34px"><div class="pagehead"><h1>' + esc(t("track_h")) + '</h1><p class="muted" style="margin-top:6px">' + esc(t("track_p")) + '</p></div>' + res + form + '</div>';
    waContext = o ? t("wa_order", { id: o.id }) : t("wa_default");
  }

  /* ---------- repairs ---------- */
  function rpDays() { var out = []; for (var i = 0; i < 6; i++) out.push(F.iso(F.day(i))); return out.filter(function (d) { return rp.mode === "pickup" ? windowsFor(d).some(function (x) { return x.ok; }) : slotsFor(d).some(function (x) { return x.ok; }); }); }
  function rpTier() { if (rp.other || rp.brand === "Other") return 1; var m = (F.RMODELS[rp.brand] || []).filter(function (x) { return x[0] === rp.model; })[0]; return m ? m[1] : 1; }
  function rpErrs(step) {
    var e = {};
    if (step >= 1) { if (!rp.brand) e.brand = t("err_model"); else if ((rp.other || rp.brand === "Other") ? String(rp.otherText).trim().length < 2 : !rp.model) e.model = t("err_model"); }
    if (step >= 2 && !rp.issues.length) e.issues = t("err_issue");
    if (step >= 3) {
      if (!rp.slot) e.slot = t("err_slot");
      if (rp.mode === "pickup") { if (!/^\d{6}$/.test(rp.pin)) e.pin = t("pin_bad"); else if (!isCbe(rp.pin)) e.pin = t("pin_cbe_err").split(".")[0] + "."; if (String(rp.line).trim().length < 4) e.line = t("err_addr"); }
    }
    if (step >= 4) { if (String(rp.name).trim().length < 2) e.name = t("err_name"); if (!validPhone(rp.phone)) e.phone = t("err_phone"); }
    return e;
  }
  function rpField(id, key, val, err, attrs) {
    return '<div class="field"><label for="' + id + '">' + esc(t(key)) + '</label><input id="' + id + '" data-rp="' + id.slice(2).toLowerCase() + '" value="' + esc(val || "") + '" ' + (attrs || "") + (err ? ' aria-invalid="true" aria-describedby="' + id + 'E"' : "") + '><span class="err" id="' + id + 'E">' + esc(err || "") + '</span></div>';
  }
  function repair(step) {
    step = Math.max(1, Math.min(4, step || 1));
    for (var k = 1; k < step; k++) if (Object.keys(rpErrs(k)).length) { location.replace("#/repair/" + k); return; }
    var s = F.settings(), tier = rpTier(), body = "";
    rp.tier = tier;
    if (step === 1) {
      var brands = Object.keys(F.RMODELS).concat(["Other"]);
      body += '<fieldset class="fgroup"><legend>' + esc(t("rp_brand")) + '</legend><div class="brandgrid">' + brands.map(function (b) {
        var on = rp.brand === b; return '<label class="' + (on ? "is-on" : "") + '"><input type="radio" name="rpb" data-act="rpbrand" value="' + b + '"' + (on ? " checked" : "") + '>' + esc(b === "Other" ? t("rp_other_brand") : b) + '</label>';
      }).join("") + '</div><p class="err" style="margin:8px 0 0">' + esc(rpErr.brand || "") + '</p></fieldset>';
      if (rp.brand && rp.brand !== "Other") {
        body += '<div class="field"><label for="rpModel">' + esc(t("rp_model")) + '</label><select id="rpModel" data-act="rpmodel"' + (rpErr.model && !rp.other ? ' aria-invalid="true" aria-describedby="rpModelE"' : "") + (rp.other ? " disabled" : "") + '><option value="">' + esc(t("choose")) + '</option>' +
          F.RMODELS[rp.brand].map(function (m) { return '<option' + (rp.model === m[0] ? " selected" : "") + '>' + esc(m[0]) + '</option>'; }).join("") + '</select><span class="err" id="rpModelE">' + esc(!rp.other ? rpErr.model || "" : "") + '</span></div>' +
          '<label class="checkline"><input type="checkbox" data-act="rpother"' + (rp.other ? " checked" : "") + '>' + esc(t("rp_other")) + '</label>';
      }
      if (rp.brand === "Other" || rp.other) body += rpField("rpOtherText", "rp_other_l", rp.otherText, rpErr.model, 'autocomplete="off"');
    } else if (step === 2) {
      body += '<fieldset class="fgroup"><legend>' + esc(t("rp_issue_h")) + '</legend><div class="issues">' + F.ISSUES.map(function (i) {
        var on = rp.issues.indexOf(i[0]) >= 0;
        return '<label class="' + (on ? "is-on" : "") + '"><input type="checkbox" data-act="rpissue" value="' + i[0] + '"' + (on ? " checked" : "") + '>' + esc(t("iss_" + i[0])) + '<span>' + esc(t("repair_from", { p: money(i[1][tier]) })) + '</span></label>';
      }).join("") + '</div><p class="err" style="margin:8px 0 0">' + esc(rpErr.issues || "") + '</p></fieldset>' +
        '<div class="quote" aria-live="polite"><span>' + esc(t("rp_quote")) + '</span><b>' + (rp.issues.length ? esc(t("repair_from", { p: money(F.repairQuote(tier, rp.issues)) })) : "&ndash;") + '</b><p>' + esc(t("rp_quote_note")) + '</p></div>' +
        '<div class="field"><label for="rpNote">' + esc(t("rp_note")) + '</label><textarea id="rpNote" data-rp="note">' + esc(rp.note) + '</textarea></div>';
    } else if (step === 3) {
      var days = rpDays(); if (days.indexOf(rp.day) < 0) { rp.day = days[0]; rp.slot = ""; }
      var list = rp.mode === "pickup" ? windowsFor(rp.day) : slotsFor(rp.day);
      if (!list.some(function (x) { return x.v === rp.slot && x.ok; })) rp.slot = "";
      body += '<fieldset class="opt" style="margin-top:6px"><legend class="vh">' + esc(t("rp_when_h")) + '</legend><div class="cardradio">' +
        [["walkin", t("rp_walkin"), t("rp_walkin_p"), t("free")], ["pickup", t("rp_pickup"), t("rp_pickup_p", { fee: money(s.pickupFee) }), money(s.pickupFee)]].map(function (m) {
          var on = rp.mode === m[0]; return '<label class="' + (on ? "is-on" : "") + '"><input type="radio" name="rpmode" data-act="rpmode" value="' + m[0] + '"' + (on ? " checked" : "") + '><div><b>' + esc(m[1]) + '</b><span>' + esc(m[2]) + '</span></div><em>' + esc(m[3]) + '</em></label>';
        }).join("") + '</div></fieldset>' +
        (rp.mode === "pickup" ? rpField("rpPin", "pincode", rp.pin, rpErr.pin, 'inputmode="numeric" maxlength="6"') + rpField("rpLine", "addr", rp.line, rpErr.line, 'autocomplete="street-address"') : "") +
        '<fieldset class="fgroup"><legend>' + esc(t("pick_day")) + '</legend><div class="chipset">' + days.map(function (d) {
          var on = rp.day === d; return '<label class="' + (on ? "is-on" : "") + '"><input type="radio" name="rpday" data-act="rpday" value="' + d + '"' + (on ? " checked" : "") + '>' + esc(dayLabel(d)) + (F.diffDays(d) < 2 ? ' <small>' + esc(F.fmtDay(d, false)) + '</small>' : "") + '</label>';
        }).join("") + '</div></fieldset>' +
        '<fieldset class="fgroup"><legend>' + esc(t("rp_slot")) + '</legend><div class="chipset">' + list.map(function (x) {
          var on = rp.slot === x.v; return '<label class="' + (on ? "is-on " : "") + (x.ok ? "" : "is-off") + '"><input type="radio" name="rpslot" data-act="rpslot" value="' + x.v + '"' + (on ? " checked" : "") + (x.ok ? "" : " disabled") + '>' + esc(slotLabel(x.v)) + '</label>';
        }).join("") + '</div><p class="err" style="margin:8px 0 0">' + esc(rpErr.slot || "") + '</p></fieldset>';
    } else {
      body += rpField("rpName", "name", rp.name, rpErr.name, 'autocomplete="name"') + rpField("rpPhone", "phone", rp.phone, rpErr.phone, 'type="tel" inputmode="tel" autocomplete="tel-national"') +
        '<div class="sum"><div class="sum__row"><span>' + esc(t("rp_s1")) + '</span><span>' + esc(rp.other || rp.brand === "Other" ? rp.otherText : rp.model) + '</span></div>' +
        '<div class="sum__row"><span>' + esc(t("rp_s2")) + '</span><span>' + esc(rp.issues.map(function (k) { return t("iss_" + k); }).join(", ")) + '</span></div>' +
        '<div class="sum__row"><span>' + esc(t("rp_s3")) + '</span><span>' + esc((rp.mode === "pickup" ? t("rp_pickup") : t("rp_walkin")) + ", " + dayLabel(rp.day) + ", " + slotLabel(rp.slot)) + '</span></div>' +
        '<div class="sum__row sum__row--total"><span>' + esc(t("rp_quote")) + '</span><span>' + esc(t("repair_from", { p: money(F.repairQuote(tier, rp.issues) + (rp.mode === "pickup" ? s.pickupFee : 0)) })) + '</span></div></div>' +
        '<p class="demo-note"><i>Info</i><span>' + esc(t("rp_pay_later")) + '</span></p>';
    }
    saveS(RP_KEY, rp);
    app.innerHTML = '<div class="wrap" style="max-width:720px;padding-bottom:34px"><div class="pagehead"><h1>' + esc(t("rp_h")) + '</h1>' + progress(step, ["rp_s1", "rp_s2", "rp_s3", "rp_s4"]) + '</div>' + body +
      '<div class="navbtns">' + (step > 1 ? '<a class="btn btn--line" href="#/repair/' + (step - 1) + '">' + esc(t("back")) + '</a>' : "") +
      '<button class="btn btn--primary" type="button" data-act="rpnext" data-step="' + step + '">' + esc(step === 4 ? t("rp_book") : t("continue")) + '</button></div></div>';
    waContext = t("wa_repair");
  }
  function bookRepair() {
    var s = F.settings(), tier = rpTier(), now = new Date();
    var r = { at: F.iso(now) + "T" + nowHM(), name: String(rp.name).trim(), phone: fmtPhone(rp.phone), area: "", brand: rp.brand === "Other" ? "Other" : rp.brand,
      model: rp.other || rp.brand === "Other" ? String(rp.otherText).trim() : rp.model, tier: tier, issues: rp.issues.slice(), quote: F.repairQuote(tier, rp.issues) + (rp.mode === "pickup" ? s.pickupFee : 0),
      mode: rp.mode, slotDay: rp.day, slot: rp.slot, pin: rp.mode === "pickup" ? rp.pin : "", line: rp.mode === "pickup" ? rp.line : "", note: rp.note, final: null };
    r = F.placeRepair(r);
    saveS(LAST_KEY, { id: r.id, phone: r.phone });
    if (window.demoKit) window.demoKit.notifyOwner({ title: "New repair booking " + r.id, body: r.name.split(" ")[0] + ", " + r.model + ", " + r.issues.map(function (k) { return D.en["iss_" + k]; }).join(" + ").toLowerCase() + ", " + (r.mode === "pickup" ? "home pickup " : "walk-in ") + F.fmtDay(r.slotDay).toLowerCase() + " " + F.fmtSlot(r.slot) });
    rp = { brand: "", model: "", tier: 1, other: false, otherText: "", issues: [], note: "", mode: "walkin", day: "", slot: "", pin: "", line: "", name: rp.name, phone: rp.phone };
    saveS(RP_KEY, rp);
    location.hash = "#/repair/done/" + r.id;
  }
  function repairDone(id) {
    var r = F.find(id);
    if (!r || r.items) { location.replace("#/track"); return; }
    app.innerHTML = '<div class="wrap" style="max-width:640px;padding-bottom:34px"><div class="receipt"><div class="receipt__top"><span class="receipt__tick">' + ICON.tick + '</span><div><h1 tabindex="-1">' + esc(t("rp_done_h")) + '</h1><p>' + esc(t("rp_pay_later")) + '</p></div></div>' +
      '<div class="receipt__body"><div class="receipt__id"><span class="muted">ID</span><b>' + esc(r.id) + '</b></div>' +
      '<div class="rrow"><span>' + esc(t("name")) + '</span><span>' + esc(r.name + ", " + r.phone) + '</span></div><hr>' +
      '<div class="rrow"><span>' + esc(t("rp_s1")) + '</span><span>' + esc(r.model) + '</span></div>' +
      '<div class="rrow"><span>' + esc(t("rp_s2")) + '</span><span>' + esc(r.issues.map(function (k) { return t("iss_" + k); }).join(", ")) + '</span></div>' +
      '<div class="rrow"><span>' + esc(t("rp_s3")) + '</span><span>' + esc((r.mode === "pickup" ? t("rp_pickup") : t("rp_walkin")) + ", " + dayLabel(r.slotDay) + ", " + slotLabel(r.slot)) + '</span></div>' +
      '<div class="rrow rrow--big"><span>' + esc(t("rp_quote")) + '</span><span>' + esc(t("repair_from", { p: money(r.quote) })) + '</span></div><p class="small muted" style="margin:6px 0 0">' + esc(t("rp_quote_note")) + '</p><hr>' +
      '<h2 style="font-size:17px">' + esc(t("next")) + '</h2><ul class="nextlist"><li>' + esc(t("rp_next1")) + '</li><li>' + esc(t("rp_next2")) + '</li><li>' + esc(t("rp_next3")) + '</li></ul>' +
      '<div class="btnrow"><a class="btn btn--primary" href="#/track/' + r.id + '">' + esc(t("track_repair")) + '</a><button class="btn btn--line" type="button" data-act="wa">' + esc(t("wa_btn")) + '</button></div></div></div></div>';
    waContext = t("wa_order", { id: r.id });
  }

  /* ---------- exchange page ---------- */
  function exchangePage() {
    var sent = xs.sent ? F.find(xs.sent) : null;
    app.innerHTML = '<div class="wrap" style="max-width:720px;padding-bottom:34px"><div class="pagehead"><h1>' + esc(t("xp_h")) + '</h1><p class="muted" style="margin-top:6px">' + esc(t("xp_p")) + '</p></div>' +
      '<div class="panel" id="exBox" style="margin-top:12px">' + exHTML(false) + '</div>' +
      (sent ? '<div class="exbox" role="status" style="margin-top:14px"><p><b>' + esc(t("xp_done", { id: sent.id })) + '</b></p></div>' : "") +
      '<form id="xpForm" novalidate class="block"><fieldset class="opt" style="margin-top:0"><legend>' + esc(t("xp_intent")) + '</legend><div class="chipset">' +
      [["exchange", "xp_exchange"], ["sell", "xp_sell"]].map(function (k) { var on = xs.intent === k[0]; return '<label class="' + (on ? "is-on" : "") + '"><input type="radio" name="xpi" data-x="intent" value="' + k[0] + '"' + (on ? " checked" : "") + '>' + esc(t(k[1])) + '</label>'; }).join("") + '</div></fieldset>' +
      '<div class="field"><label for="xpName">' + esc(t("name")) + '</label><input id="xpName" data-x="name" value="' + esc(xs.name) + '" autocomplete="name"' + (xpErr.name ? ' aria-invalid="true" aria-describedby="xpNameE"' : "") + '><span class="err" id="xpNameE">' + esc(xpErr.name || "") + '</span></div>' +
      '<div class="field"><label for="xpPhone">' + esc(t("phone")) + '</label><input id="xpPhone" data-x="phone" type="tel" inputmode="tel" value="' + esc(xs.phone) + '" autocomplete="tel-national"' + (xpErr.phone ? ' aria-invalid="true" aria-describedby="xpPhoneE"' : "") + '><span class="err" id="xpPhoneE">' + esc(xpErr.phone || "") + '</span></div>' +
      '<p class="err" style="margin:10px 0 0">' + esc(xpErr.model || "") + '</p>' +
      '<button class="btn btn--primary btn--block" type="submit" style="margin-top:14px">' + esc(t("xp_send")) + '</button></form></div>';
    waContext = t("wa_default");
  }

  /* ---------- about / help ---------- */
  function about() {
    var s = F.settings();
    app.innerHTML = '<div class="wrap prose" style="max-width:760px;padding-bottom:34px"><div class="pagehead"><h1>' + esc(t("about_h")) + '</h1></div>' +
      '<p>FullBar Mobiles is a multi-brand phone shop on 100 Feet Road, Gandhipuram (sample address). We sell new phones from Samsung, Apple, OnePlus, Vivo, Oppo, Redmi, Nothing, Motorola, iQOO and realme, certified used phones, accessories, and we repair phones at the counter.</p>' +
      '<p>This site does what we used to do on DM: you see the real price and stock for each colour and storage, check EMI and your exchange value, and reserve the phone yourself.</p>' +
      '<h2>' + esc(t("sec_how")) + '</h2><ol class="how" style="margin-top:12px">' +
      '<li><div><h3>' + esc(t("how1_t")) + '</h3><p>' + esc(t("how1_p")) + '</p></div></li><li><div><h3>' + esc(t("how2_t")) + '</h3><p>' + esc(t("how2_p", { b: money(s.booking) })) + '</p></div></li><li><div><h3>' + esc(t("how3_t")) + '</h3><p>' + esc(t("how3_p")) + '</p></div></li></ol>' +
      '<h2>' + esc(t("sec_grade")) + '</h2><p>' + esc(t("grade_p")) + '</p><ul class="checks" style="margin-bottom:12px">' + (D[lang].checks || F.CHECKS).map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + '</ul>' +
      ["A", "B", "C"].map(function (g) { return '<p><strong>' + esc(t("grade_word")) + ' ' + g + ':</strong> ' + esc(F.GRADES[g][lang]) + '</p>'; }).join("") +
      '<h2>' + esc(t("cat_repair")) + '</h2><p>Walk in with a slot or book a pickup from home in Coimbatore. We check the phone, confirm the price before we start, and tell you when it is ready. Parts we fit carry a 3 month warranty.</p>' +
      '<p><a class="btn btn--primary" href="#/repair/1">' + esc(t("hero_cta2")) + '</a></p>' +
      '<h2>' + esc(t("sec_visit")) + '</h2><p>' + esc(t("sample_addr")) + '</p>' + hoursTable(s) + '</div>';
    waContext = t("wa_default");
  }
  function help() {
    var s = F.settings();
    var pols = [
      ["pol_cancel", "Cancel a reserved order any time before pickup, delivery or dispatch: WhatsApp or call us with the order ID. A reserved phone is held until closing time on your pickup day; after that we call you before we release it."],
      ["pol_refund", "Booking amounts and full payments for cancelled orders go back to the same UPI account or card in 3 to 5 working days. If you sell us your phone, we pay by UPI or cash at the counter after checking it."],
      ["pol_delivery", "Coimbatore city (pincodes 641001 to 641050): same day if you order by 4 pm, " + money(s.cbeFee) + ", free above " + money(s.freeAbove) + ". Tamil Nadu: insured courier, 2 to 4 working days, " + money(s.tnFee) + ", full payment online. Please open the box in front of the delivery person."],
      ["pol_warranty", "New phones carry the brand's warranty, serviced at the brand service centre; we help with any claim. Certified used phones: 6 months shop warranty (3 months on battery) and a 7-day replacement if we missed a fault. Accessories: replacement within 7 days if faulty."],
      ["pol_repair", "We confirm the price before we start and call you before any extra work. Parts we fit carry a 3 month warranty, not covering new physical or water damage. Please collect your phone within 30 days of our ready message."],
      ["pol_privacy", "We use your name, number and address only for your order, repair or exchange and the updates about it."]
    ];
    app.innerHTML = '<div class="wrap prose" style="max-width:760px;padding-bottom:34px"><div class="pagehead"><h1>' + esc(t("help_h")) + '</h1></div>' +
      '<h2 style="margin-top:14px">' + esc(t("sec_faq")) + '</h2>' + faqHTML(6) +
      '<h2>' + esc(t("nav_help")) + '</h2>' + pols.map(function (p) { return '<div class="policy"><h3>' + esc(t(p[0])) + '</h3><p>' + esc(p[1]) + '</p></div>'; }).join("") + '</div>';
    waContext = t("wa_default");
  }

  /* ---------- router ---------- */
  var lastRoute = "";
  function route(keep) {
    var h = location.hash.replace(/^#\/?/, ""), parts = h.split("/"), r = parts[0] || "";
    var y = window.scrollY, act = document.activeElement && document.activeElement.id;
    var bar = document.getElementById("buybar"); if (bar) bar.remove();
    document.body.classList.remove("has-bar");
    if (r === "") home();
    else if (r === "shop") shop(parts[1]);
    else if (r === "p") productPage(parts[1]);
    else if (r === "cart") cartPage();
    else if (r === "checkout") checkout(+parts[1] || 1);
    else if (r === "done") done(parts[1]);
    else if (r === "track") track(parts[1] ? decodeURIComponent(parts[1]) : "");
    else if (r === "repair") { if (parts[1] === "done") repairDone(parts[2]); else repair(+parts[1] || 1); }
    else if (r === "exchange") exchangePage();
    else if (r === "about") about();
    else if (r === "help") help();
    else home();
    var nav = r === "shop" ? (parts[1] || "new") : r === "p" ? (F.product(parts[1]) || {}).type : r;
    Array.prototype.forEach.call(document.querySelectorAll("#mainNav a"), function (a) {
      if (a.getAttribute("data-nav") === nav) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    if (keep) {
      window.scrollTo(0, y);
      if (act) { var el = document.getElementById(act); if (el) el.focus({ preventScroll: true }); }
    } else {
      window.scrollTo(0, 0);
      var h1 = app.querySelector("h1");
      if (h1 && h !== lastRoute) { h1.setAttribute("tabindex", "-1"); h1.focus({ preventScroll: true }); }
    }
    lastRoute = h;
  }
  function rerender() { route(true); }

  /* ---------- events ---------- */
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-act], #addBtn, #waBtn, #langBtn");
    if (!a) return;
    if (a.id === "langBtn") { setLang(lang === "en" ? "ta" : "en"); return; }
    if (a.id === "waBtn" || a.getAttribute("data-act") === "wa") {
      document.getElementById("waText").textContent = waContext || t("wa_default");
      document.getElementById("waDialog").showModal(); return;
    }
    if (a.id === "addBtn") {
      addToCart(a.getAttribute("data-pid"), a.getAttribute("data-vk"), +a.getAttribute("data-max"));
      toast(esc(t("added")) + " &middot; <b>" + esc(F.product(a.getAttribute("data-pid")).name) + "</b>");
      rerender(); var nb = document.querySelector('#buybar a[href="#/cart"]') || document.getElementById("addBtn"); if (nb) nb.focus({ preventScroll: true });
      return;
    }
    var k = a.getAttribute("data-act"), c;
    if (k === "openf") { filterDialog(app.getAttribute("data-type") || ""); }
    else if (k === "unf") {
      var key = a.getAttribute("data-k"), v = a.getAttribute("data-v");
      if (key === "brands") fil.brands = fil.brands.filter(function (b) { return b !== v; });
      if (key === "storage") fil.storage = fil.storage.filter(function (g) { return String(g) !== v; });
      if (key === "price") fil.price = "any";
      if (key === "g5") fil.g5 = false;
      saveS(FIL_KEY, fil); rerender();
    }
    else if (k === "clearf") { fil.brands = []; fil.storage = []; fil.price = "any"; fil.g5 = false; saveS(FIL_KEY, fil); rerender(); }
    else if (k === "acccat") { fil.cat = a.getAttribute("data-c"); saveS(FIL_KEY, fil); rerender(); }
    else if (k === "gal") { var tr = document.getElementById("galTrack"); tr.scrollTo({ left: tr.clientWidth * +a.getAttribute("data-i"), behavior: "smooth" }); }
    else if (k === "toemi") { e.preventDefault(); var em = document.getElementById("emi"); if (em) { em.scrollIntoView({ behavior: "smooth" }); var b0 = em.querySelector("button"); if (b0) b0.focus({ preventScroll: true }); } }
    else if (k === "emi" || k === "down") {
      if (k === "emi") pv.emiN = +a.getAttribute("data-n"); else pv.down = +a.getAttribute("data-d");
      var p = F.product(pv.id), vv = p.variants.filter(function (x) { return x.ci === pv.ci && x.si === pv.si; })[0];
      document.getElementById("emiBox").innerHTML = emiHTML(vv.price);
      var sel = document.querySelector('#emiBox [data-act="' + k + '"][aria-pressed="true"]'); if (sel) sel.focus();
    }
    else if (k === "exadd") {
      var est = F.exEstimate(xs.model, xs.storage, xs.cond);
      c = getCart(); c.ex = { model: xs.model, storage: xs.storage, cond: xs.cond, lo: est.lo, hi: est.hi }; setCart(c);
      toast(esc(t("ex_added")));
    }
    else if (k === "qty" || k === "rm") {
      c = getCart(); var lines = cartLines(), l = lines[+a.getAttribute("data-i")]; if (!l) return;
      var idx = c.items.findIndex(function (i) { return i.pid === l.p.id && i.vk === l.v.key; });
      if (k === "rm") c.items.splice(idx, 1);
      else c.items[idx].qty = Math.max(1, Math.min(l.v.qty, c.items[idx].qty + +a.getAttribute("data-d")));
      setCart(c); rerender();
    }
    else if (k === "rmex") { c = getCart(); c.ex = null; setCart(c); rerender(); }
    else if (k === "addglass") { var g = F.product("acc-glass"); addToCart("acc-glass", "0-0", g.variants[0].qty); rerender(); }
    else if (k === "toDelivery") { co.mode = "delivery"; coErr = {}; saveS(CO_KEY, co); rerender(); }
    else if (k === "co1") {
      coErr = errs1(); saveS(CO_KEY, co);
      if (Object.keys(coErr).length) {
        rerender();
        var f1 = app.querySelector('[aria-invalid="true"]') || app.querySelector(".err:not(:empty)");
        if (f1) { if (f1.tagName !== "INPUT") f1.setAttribute("tabindex", "-1"); f1.focus(); }
        return;
      }
      location.hash = "#/checkout/2";
    }
    else if (k === "co2") {
      coErr = errs2(); saveS(CO_KEY, co);
      if (Object.keys(coErr).length) { rerender(); var f2 = app.querySelector('[aria-invalid="true"]'); if (f2) f2.focus(); return; }
      location.hash = "#/checkout/3";
    }
    else if (k === "pay" && a.tagName === "BUTTON") {
      a.disabled = true; a.textContent = t("paying");
      setTimeout(placeOrder, 1100);
    }
    else if (k === "rpnext") {
      var st = +a.getAttribute("data-step");
      rpErr = rpErrs(st); saveS(RP_KEY, rp);
      if (Object.keys(rpErr).length) { rerender(); var f3 = app.querySelector('[aria-invalid="true"]') || app.querySelector(".err:not(:empty)"); if (f3) { if (f3.tagName !== "INPUT" && f3.tagName !== "SELECT") f3.setAttribute("tabindex", "-1"); f3.focus(); } return; }
      if (st === 4) bookRepair(); else location.hash = "#/repair/" + (st + 1);
    }
  });

  document.addEventListener("change", function (e) {
    var el = e.target, k = el.getAttribute("data-act");
    if (k === "sort") { fil.sort = el.value; saveS(FIL_KEY, fil); rerender(); return; }
    if (k === "col" || k === "st") {
      var p = F.product(pv.id);
      if (k === "col") {
        pv.ci = +el.value;
        var same = p.variants.filter(function (x) { return x.ci === pv.ci && x.si === pv.si; })[0];
        if (!same || same.qty <= 0) { var alt = p.variants.filter(function (x) { return x.ci === pv.ci && x.qty > 0; })[0]; if (alt) pv.si = alt.si; }
      } else pv.si = +el.value;
      rerender(); var f = document.getElementById(k === "col" ? "pcol" + pv.ci : "pst" + pv.si); if (f) f.focus({ preventScroll: true });
      return;
    }
    if (k === "mode") { co.mode = el.value; coErr = {}; fixCo(); rerender(); focusSel('[data-act="mode"]:checked'); return; }
    if (k === "day") { co.day = el.value; co.slot = ""; saveS(CO_KEY, co); rerender(); focusSel('[data-act="day"]:checked'); return; }
    if (k === "slot") { co.slot = el.value; delete coErr.slot; saveS(CO_KEY, co); rerender(); focusSel('[data-act="slot"]:checked'); return; }
    if (k === "pay") { co.pay = el.value; saveS(CO_KEY, co); rerender(); focusSel('[data-act="pay"]:checked'); return; }
    if (k === "method") { co.method = el.value; saveS(CO_KEY, co); rerender(); focusSel('[data-act="method"]:checked'); return; }
    if (k === "rpbrand") { rp.brand = el.value; rp.model = ""; rp.other = el.value === "Other"; rpErr = {}; rerender(); focusSel('[data-act="rpbrand"]:checked'); return; }
    if (k === "rpmodel") { rp.model = el.value; delete rpErr.model; saveS(RP_KEY, rp); return; }
    if (k === "rpother") { rp.other = el.checked; rerender(); focusSel('[data-act="rpother"]'); return; }
    if (k === "rpissue") { rp.issues = el.checked ? uniq(rp.issues.concat(el.value)) : rp.issues.filter(function (x) { return x !== el.value; }); delete rpErr.issues; rerender(); focusSel('[data-act="rpissue"][value="' + el.value + '"]'); return; }
    if (k === "rpmode") { rp.mode = el.value; rp.slot = ""; rpErr = {}; rerender(); focusSel('[data-act="rpmode"]:checked'); return; }
    if (k === "rpday") { rp.day = el.value; rp.slot = ""; rerender(); focusSel('[data-act="rpday"]:checked'); return; }
    if (k === "rpslot") { rp.slot = el.value; delete rpErr.slot; rerender(); focusSel('[data-act="rpslot"]:checked'); return; }
    var x = el.getAttribute("data-x");
    if (x) {
      xs[x] = el.value;
      if (x === "brand") { var m = F.EXCH.filter(function (r) { return r[0] === xs.model; })[0]; if (m && xs.brand && m[1] !== xs.brand) xs.model = ""; }
      if (x === "model" && xs.model) { var mm = F.EXCH.filter(function (r) { return r[0] === xs.model; })[0]; if (mm) xs.brand = mm[1]; }
      saveS(EXS_KEY, xs);
      if (x === "name" || x === "phone") return;
      if (x === "intent") { rerender(); focusSel('[data-x="intent"]:checked'); return; }
      var box = document.getElementById("exBox"); if (box) { box.innerHTML = exHTML(!!document.getElementById("emiBox") || location.hash.indexOf("#/p/") === 0); }
      focusSel(el.type === "radio" ? '[data-x="cond"]:checked' : "#" + el.id);
    }
  });
  function focusSel(s) { var el = app.querySelector(s); if (el) el.focus({ preventScroll: true }); }

  document.addEventListener("input", function (e) {
    var el = e.target, k = el.getAttribute("data-co"), r = el.getAttribute("data-rp"), x = el.getAttribute("data-x");
    if (k) { if (k === "pin") el.value = el.value.replace(/\D/g, "").slice(0, 6); co[k] = el.value; saveS(CO_KEY, co); }
    if (r) { if (r === "pin") el.value = el.value.replace(/\D/g, "").slice(0, 6); rp[r === "othertext" ? "otherText" : r] = el.value; saveS(RP_KEY, rp); }
    if (x === "name" || x === "phone") { xs[x] = el.value; saveS(EXS_KEY, xs); }
  });

  document.addEventListener("submit", function (e) {
    var f = e.target;
    if (f.id === "trackForm") {
      e.preventDefault();
      var id = f.querySelector("#trId").value.trim().toUpperCase(), ph = f.querySelector("#trPh").value;
      var o = F.find(id);
      if (!o || F.digits(o.phone) !== F.digits(ph) || F.digits(ph).length !== 10) { trErr = t("track_err"); rerender(); var ti = document.getElementById("trPh"); if (ti) ti.focus(); return; }
      trErr = ""; saveS(LAST_KEY, { id: o.id, phone: o.phone });
      if (location.hash === "#/track/" + o.id) rerender(); else location.hash = "#/track/" + o.id;
    }
    if (f.id === "xpForm") {
      e.preventDefault();
      xpErr = {};
      if (!xs.model) xpErr.model = t("ex_pick");
      if (String(xs.name).trim().length < 2) xpErr.name = t("err_name");
      if (!validPhone(xs.phone)) xpErr.phone = t("err_phone");
      if (Object.keys(xpErr).length) { rerender(); var fe = app.querySelector('[aria-invalid="true"]') || document.getElementById("exModel"); if (fe) fe.focus(); return; }
      var est = F.exEstimate(xs.model, xs.storage, xs.cond), now = new Date();
      var ex = F.placeExchange({ at: F.iso(now) + "T" + nowHM(), name: String(xs.name).trim(), phone: fmtPhone(xs.phone), area: "", model: xs.model, storage: xs.storage, cond: xs.cond, lo: est.lo, hi: est.hi, forOrder: "", intent: xs.intent });
      xs.sent = ex.id; saveS(EXS_KEY, xs);
      if (window.demoKit) window.demoKit.notifyOwner({ title: "Exchange request " + ex.id, body: ex.name.split(" ")[0] + ", " + ex.model + " " + ex.storage + ", " + D.en["cond_" + ex.cond].toLowerCase() + ", estimate " + money(ex.lo) + " to " + money(ex.hi) });
      rerender(); var st = app.querySelector('[role="status"]'); if (st) { st.setAttribute("tabindex", "-1"); st.focus(); }
    }
  });

  window.addEventListener("hashchange", function () {
    if (location.hash.indexOf("#/") !== 0 && location.hash !== "" && location.hash !== "#") return; /* in-page anchors */
    trErr = ""; coErr = {}; rpErr = {}; xpErr = {};
    if (location.hash.indexOf("#/exchange") !== 0) { xs.sent = ""; saveS(EXS_KEY, xs); }
    route(false);
  });
  window.addEventListener("storage", function (e) {
    if (e.key !== F.KEY) return;
    var r = (location.hash.replace(/^#\/?/, "").split("/")[0]) || "";
    if (["", "shop", "p", "track", "cart"].indexOf(r) >= 0) rerender();
  });

  /* skip link without touching the hash router */
  document.querySelector(".skip").addEventListener("click", function (e) { e.preventDefault(); app.focus(); });
  /* hide the floating WhatsApp button while the closing call to action is on screen */
  window.addEventListener("load", function () {
    var cta = document.querySelector(".dk-cta"), wa = document.getElementById("waBtn");
    if (!cta || !("IntersectionObserver" in window)) return;
    new IntersectionObserver(function (en) { wa.style.display = en[0].isIntersecting ? "none" : ""; }).observe(cta);
  });

  applyStatic();
  route(false);
})();
