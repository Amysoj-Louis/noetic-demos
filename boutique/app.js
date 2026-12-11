/* Rangsaaz Atelier demo: customer site. Hash routes (#/page), no framework. Text goes through t() for the Hindi toggle. */
(function () {
  "use strict";
  const app = document.getElementById("app");
  const t = (s, v) => I18N.t(s, v);
  const inr = RS.inr;
  const CART = "rangsaaz_cart_v2", WISH = "rangsaaz_wish_v1", DRAFT = "rangsaaz_draft_v2", RDRAFT = "rangsaaz_rdraft_v2";
  const STATES = ["Andhra Pradesh", "Assam", "Bihar", "Chandigarh", "Chhattisgarh", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Odisha", "Punjab", "Rajasthan", "Tamil Nadu", "Telangana", "Uttar Pradesh", "Uttarakhand", "West Bengal"];
  const SLOTS = ["11:00 am", "1:00 pm", "4:00 pm", "6:00 pm"];

  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const getJ = (store, k, d) => { try { return JSON.parse(store.getItem(k)) || d; } catch (e) { return d; } };
  const setJ = (store, k, v) => { try { store.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } };
  const cart = () => getJ(localStorage, CART, []);
  const setCart = c => { setJ(localStorage, CART, c); counts(); };
  const wish = () => getJ(localStorage, WISH, []);
  const draft = () => getJ(sessionStorage, DRAFT, {});
  const setDraft = d => setJ(sessionStorage, DRAFT, d);
  const verified = {};

  /* ---------- Small helpers ---------- */
  const ICON = {
    heart: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 20s-7-4.4-9.2-8.6C1.2 8.2 3 4.8 6.4 4.6c2-.1 3.4 1 4.1 2.1h3c.7-1.1 2.1-2.2 4.1-2.1 3.4.2 5.2 3.6 3.6 6.8C19 15.6 12 20 12 20z"/></svg>',
    check: '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>'
  };
  function img(id, alt, w, h, o) {
    o = o || {};
    return '<img src="' + RS.img(id, w) + '" alt="' + esc(alt) + '" width="' + w + '" height="' + h + '"' + (o.eager ? ' fetchpriority="high"' : ' loading="lazy"') +
      ' decoding="async"' + (o.focus ? ' style="object-position:' + o.focus + '"' : "") + (o.cls ? ' class="' + o.cls + '"' : "") + '>';
  }
  function fmtD(s, o) {
    const d = typeof s === "string" ? (s.length === 10 ? RS.parse(s) : new Date(s)) : s;
    o = o || {};
    return (o.dow ? I18N.dow(d.getDay()) + ", " : "") + d.getDate() + " " + I18N.month(d.getMonth(), true) + (o.year ? " " + d.getFullYear() : "");
  }
  function fmtT(s) { const d = new Date(s), h = d.getHours(), m = d.getMinutes(); return ((h % 12) || 12) + ":" + RS.pad(m) + (h < 12 ? " am" : " pm"); }
  const plural = (n, one, many) => t(n === 1 ? one : many, { n: n });
  function toast(msg) { const el = document.getElementById("toast"); el.textContent = msg; el.classList.add("show"); clearTimeout(el._h); el._h = setTimeout(() => el.classList.remove("show"), 2600); }
  const demoNote = () => '<p class="demo-note" role="note">' + t("Demo: no payment is taken. On your own site this is a real UPI or card payment.") + '</p>';
  function counts() {
    const n = cart().reduce((a, l) => a + l.qty, 0), w = wish().length;
    const bc = document.getElementById("bagCount"), wc = document.getElementById("wishCount");
    bc.textContent = n; bc.hidden = !n; wc.textContent = w; wc.hidden = !w;
    document.getElementById("bagLink").setAttribute("aria-label", t("Bag") + ", " + plural(n, "{n} item", "{n} items"));
    document.getElementById("wishLink").setAttribute("aria-label", t("Wishlist") + ", " + plural(w, "{n} piece saved", "{n} pieces saved"));
  }
  function progress(steps, cur) {
    return '<ol class="progress" aria-label="' + t("Steps") + '">' + steps.map((s, i) =>
      '<li class="' + (i < cur ? "done" : i === cur ? "now" : "") + '"' + (i === cur ? ' aria-current="step"' : "") + '><span class="pn">' + (i + 1) + '</span><span class="pl">' + t(s) + '</span></li>').join("") + '</ol>';
  }
  const head = (eyebrow, title, sub) => '<div class="page-head">' + (eyebrow ? '<span class="eyebrow-dark">' + eyebrow + '</span>' : "") + '<h1 tabindex="-1">' + title + '</h1>' + (sub ? '<p class="lede">' + sub + '</p>' : "") + '</div>';
  const rule = '<div class="ornament" aria-hidden="true"></div>';
  const statusLabel = (type, s) => { const f = RS.STEPS[type].find(x => x[0] === s); return f ? t(f[1]) : s; };

  /* ---------- Cards ---------- */
  function heartBtn(id, name) {
    const on = wish().indexOf(id) > -1;
    return '<button type="button" class="heart" data-wish="' + id + '" aria-pressed="' + on + '" aria-label="' + esc(t("Save {x} to wishlist", { x: name })) + '">' + ICON.heart + '</button>';
  }
  function card(it) {
    if (!it) return "";
    if (it.kind === "rental") {
      return '<article class="card"><a class="card-link" href="#/r/' + it.id + '"><div class="ph">' + img(it.img, it.name, 480, 640, { focus: it.focus }) +
        '<span class="pill">' + t("For rent") + '</span></div><div class="tag">' + t("Rental") + ' &middot; ' + t(it.colour) + '</div><h3 class="nm">' + esc(it.name) + '</h3>' +
        '<div class="pr">' + inr(it.perDay) + ' <span class="per">/ ' + t("day") + '</span></div></a>' + heartBtn(it.id, it.name) + '</article>';
    }
    const few = !it.soldOut && it.sizes.length > 1 && it.inStock.length <= 2;
    return '<article class="card"><a class="card-link" href="#/p/' + it.id + '"><div class="ph">' + img(it.img, it.name, 480, 640, { focus: it.focus }) +
      (it.soldOut ? '<span class="pill dark">' + t("Sold out") + '</span>' : few ? '<span class="pill">' + t("Few sizes left") + '</span>' : "") + '</div>' +
      '<div class="tag">' + t(it.cat) + ' &middot; ' + t(it.colour) + '</div><h3 class="nm">' + esc(it.name) + '</h3>' +
      '<div class="pr">' + inr(it.price) + (it.mrp > it.price ? ' <s>' + inr(it.mrp) + '</s>' : "") + '</div></a>' + heartBtn(it.id, it.name) + '</article>';
  }
  const grid = list => '<div class="grid">' + list.map(card).join("") + '</div>';

  /* ---------- Home ---------- */
  function home() {
    const s = RS.settings();
    const feat = ["gulnar-kurta", "kesar-saree", "haldi-lehenga", "basant-kurta", "neelam-saree", "phool-coord"].map(id => RS.product(id)).filter(p => p && !p.hidden).slice(0, 4);
    const ways = [
      ["#/shop", "1745313452052-0e4e341f326c", "Buy ready to wear", "Kurta sets, sarees and lehengas. Pay online or cash on delivery."],
      ["#/rent", "1654764746225-e63f5e90facd", "Rent for your day", "Bridal and party lehengas. See free dates and book online."],
      ["#/custom", "1708534246055-d7b149acb731", "Stitched to measure", "Send your measurements and idea. We reply with a price."]
    ];
    return '<section class="hero" aria-labelledby="heroT">' + img("1746372283841-dbb3838f9935", t("Woman in a pink embroidered lehenga standing in a palace doorway"), 1200, 1500, { eager: true }) +
      '<div class="wrap"><div class="eyebrow">' + t("Jaipur") + ' &middot; <span class="deva">रंगसाज़</span></div>' +
      '<h1 id="heroT" tabindex="-1">' + t("Dressed for every celebration") + '</h1>' +
      '<p>' + t("Kurtis, sarees and lehengas made in our Jaipur workshop. Buy to keep, rent a bridal lehenga for your day, or get one stitched to your size.") + '</p>' +
      '<div class="paths"><a class="btn light" href="#/shop">' + t("Shop the collection") + '</a><a class="btn" href="#/rent">' + t("Rent for your event") + '</a></div></div></section>' +

      '<section class="section" aria-labelledby="waysT"><div class="wrap"><span class="eyebrow-dark">' + t("Three ways to wear Rangsaaz") + '</span><h2 id="waysT">' + t("Buy, rent or get it made") + '</h2>' + rule +
      '<div class="ways">' + ways.map(w => '<a class="way" href="' + w[0] + '"><div class="arch">' + img(w[1], "", 360, 480) + '</div><div><h3>' + t(w[2]) + '</h3><p class="muted small">' + t(w[3]) + '</p><span class="more">' + t("Open") + ' &rarr;</span></div></a>').join("") + '</div></div></section>' +

      '<section class="section how" aria-labelledby="howT"><div class="wrap"><span class="eyebrow-dark">' + t("No more \"DM for price\"") + '</span><h2 id="howT">' + t("How ordering works") + '</h2><ol>' +
      '<li><span class="n">1</span><div><b>' + t("See the price and your size") + '</b><span class="muted small">' + t("Every piece shows its price, the sizes in stock and a size guide.") + '</span></div></li>' +
      '<li><span class="n">2</span><div><b>' + t("Pay by UPI, card or cash on delivery") + '</b><span class="muted small">' + t("For rentals you pay an advance and a refundable deposit to block your date.") + '</span></div></li>' +
      '<li><span class="n">3</span><div><b>' + t("Track it with your phone number") + '</b><span class="muted small">' + t("See when it is stitched, packed and shipped, or when your lehenga is ready for pickup.") + '</span></div></li>' +
      '</ol></div></section>' +

      '<section class="section" aria-labelledby="newT"><div class="wrap"><div class="section-head"><div><span class="eyebrow-dark">' + t("Shop") + '</span><h2 id="newT">' + t("New in") + '</h2></div><a class="text-link" href="#/shop">' + t("View all") + '</a></div>' +
      grid(feat) + '</div></section>' +

      '<section class="section tint" aria-labelledby="colT"><div class="wrap"><div class="section-head"><div><span class="eyebrow-dark">' + t("Collections") + '</span><h2 id="colT">' + t("Shop by occasion") + '</h2></div><a class="text-link" href="#/collections">' + t("All collections") + '</a></div>' +
      '<div class="rail" role="list">' + RS.COLLECTIONS.map(c => '<a role="listitem" class="col-card" href="#/c/' + c.id + '"><div class="arch">' + img(c.img, "", 360, 480) + '</div><b>' + t(c.name) + '</b></a>').join("") + '</div>' +
      '<p class="small"><a class="text-link" href="#/lookbook">' + t("See the lookbook") + ' &rarr;</a></p></div></section>' +

      '<section class="section" aria-labelledby="rentT"><div class="wrap"><div class="section-head"><div><span class="eyebrow-dark">' + t("Rent") + '</span><h2 id="rentT">' + t("Bridal and party lehengas on rent") + '</h2></div><a class="text-link" href="#/rent">' + t("All rentals") + '</a></div>' +
      '<p class="muted">' + t("Pick your date, pay {a}% of the rent and a refundable deposit, then come for a trial fitting before your day.", { a: s.advPct }) + '</p>' +
      grid(RS.rentals().slice(0, 4)) + '</div></section>' +

      '<section class="section custom" aria-labelledby="customT"><div class="wrap narrow"><span class="eyebrow-dark gold-l">' + t("Made to measure") + ' &middot; <span class="deva">नाप से सिलाई</span></span>' +
      '<h2 id="customT">' + t("Stitched to your measurements") + '</h2><p>' + t("Blouses, lehengas, anarkalis and kurta sets made in our workshop. Tell us what you have in mind and we reply with fabric options, a price and a date.") + '</p>' +
      '<a class="btn light" href="#/custom">' + t("Send a stitching enquiry") + '</a></div></section>' +

      '<section class="section" aria-labelledby="visitT"><div class="wrap two"><div><span class="eyebrow-dark">' + t("Where we are") + '</span><h2 id="visitT">' + t("Visit the atelier") + '</h2>' + visitBlock() + '</div>' +
      '<div><span class="eyebrow-dark">' + t("Questions") + '</span><h2>' + t("Quick answers") + '</h2>' + faqList(4) + '<p><a class="text-link" href="#/faq">' + t("All questions") + ' &rarr;</a></p></div></div></section>';
  }

  function hoursText() {
    const s = RS.settings(), fmt = v => { const p = v.split(":"), h = +p[0]; return ((h % 12) || 12) + (p[1] !== "00" ? ":" + p[1] : "") + (h < 12 ? " am" : " pm"); };
    return t("Open {o} to {c}, closed on {d}", { o: fmt(s.open), c: fmt(s.close), d: t(s.off) });
  }
  function visitBlock() {
    return '<div class="visit"><p><b>Rangsaaz Atelier</b><br>' + t("Sample address") + ': C-Scheme, Jaipur, Rajasthan</p><p>' + hoursText() + ' ' + t("(sample hours)") + '</p>' +
      '<ul class="ticks"><li>' + t("Shipping across India from Jaipur") + '</li><li>' + t("Rental pickup at the store, or delivery anywhere in Jaipur") + '</li><li>' + t("Measurements and trial fittings at the store") + '</li></ul>' +
      '<button type="button" class="btn ghost" data-wa="visit">' + t("Ask on WhatsApp") + '</button></div>';
  }

  /* ---------- Shop ---------- */
  const shopState = { size: "All", price: "All", sort: "new" };
  function shop(cat) {
    cat = ["Kurtis", "Sarees", "Lehengas"].indexOf(cat) > -1 ? cat : "All";
    const sizes = ["All", "XS", "S", "M", "L", "XL", "XXL"];
    const bands = [["All", "Any price"], ["lo", "Under ₹5,000"], ["mid", "₹5,000 to ₹15,000"], ["hi", "Above ₹15,000"]];
    let list = RS.products().filter(p => (cat === "All" || p.cat === cat) &&
      (shopState.size === "All" || p.inStock.indexOf(shopState.size) > -1 || (p.inStock.indexOf("Free size") > -1)) &&
      (shopState.price === "All" || (shopState.price === "lo" ? p.price < 5000 : shopState.price === "mid" ? p.price >= 5000 && p.price <= 15000 : p.price > 15000)));
    if (shopState.sort === "low") list.sort((a, b) => a.price - b.price);
    else if (shopState.sort === "high") list.sort((a, b) => b.price - a.price);
    list.sort((a, b) => a.soldOut - b.soldOut);
    return '<section class="section"><div class="wrap">' + head(t("Shop"), t("The collection"), t("Made in our Jaipur workshop. Free shipping above {f}.", { f: inr(RS.settings().freeAbove) })) +
      '<div class="filters"><div role="group" aria-label="' + t("Category") + '" class="chips">' + ["All", "Kurtis", "Sarees", "Lehengas"].map(c =>
        '<a class="chip" href="#/shop' + (c === "All" ? "" : "/" + c) + '"' + (cat === c ? ' aria-current="page"' : "") + '>' + t(c) + '</a>').join("") + '</div>' +
      '<div class="selects"><div><label for="fSize">' + t("Size in stock") + '</label><select id="fSize" data-f="size">' + sizes.map(s => '<option value="' + s + '"' + (shopState.size === s ? " selected" : "") + '>' + (s === "All" ? t("Any size") : s) + '</option>').join("") + '</select></div>' +
      '<div><label for="fPrice">' + t("Price") + '</label><select id="fPrice" data-f="price">' + bands.map(b => '<option value="' + b[0] + '"' + (shopState.price === b[0] ? " selected" : "") + '>' + t(b[1]) + '</option>').join("") + '</select></div>' +
      '<div><label for="fSort">' + t("Sort") + '</label><select id="fSort" data-f="sort">' + [["new", "Newest"], ["low", "Price: low to high"], ["high", "Price: high to low"]].map(o => '<option value="' + o[0] + '"' + (shopState.sort === o[0] ? " selected" : "") + '>' + t(o[1]) + '</option>').join("") + '</select></div></div></div>' +
      '<p class="small muted" aria-live="polite">' + plural(list.length, "{n} piece", "{n} pieces") + '</p>' +
      (list.length ? grid(list) : '<p class="empty">' + t("Nothing in this size yet.") + ' <a href="#/custom">' + t("Get it stitched to measure") + '</a></p>') +
      '</div></section>';
  }

  function product(id) {
    const p = RS.product(id);
    if (!p || p.hidden) return notFound(t("This piece is not on the site right now."));
    const s = RS.settings(), single = p.sizes.length === 1;
    const related = RS.products().filter(x => x.id !== p.id && (x.cat === p.cat || x.occasion === p.occasion)).sort((a, b) => a.soldOut - b.soldOut).slice(0, 4);
    return '<div class="wrap"><nav class="crumbs" aria-label="' + t("Breadcrumb") + '"><a href="#/shop">' + t("Shop") + '</a> / <a href="#/shop/' + p.cat + '">' + t(p.cat) + '</a></nav><div class="pd">' +
      '<div class="gallery"><div class="ph main-ph" id="mainPh" style="--fx:' + p.focus + '">' + img(p.img, p.name, 800, 1000, { eager: true, focus: p.focus }) + '</div>' +
      '<div class="thumbs" role="group" aria-label="' + t("Photos") + '"><button type="button" class="thumb" data-view="front" aria-pressed="true">' + img(p.img, "", 120, 150, { focus: p.focus }) + '<span>' + t("Front") + '</span></button>' +
      '<button type="button" class="thumb zoomed" data-view="close" aria-pressed="false" style="--fx:' + p.focus + '">' + img(p.img, "", 120, 150, { focus: p.focus }) + '<span>' + t("Close-up") + '</span></button></div></div>' +
      '<div class="pd-info"><span class="eyebrow-dark">' + t(p.cat) + ' &middot; ' + t(p.occasion) + '</span><h1 tabindex="-1">' + esc(p.name) + '</h1>' +
      '<p class="price-lg">' + inr(p.price) + (p.mrp > p.price ? '<s>' + inr(p.mrp) + '</s>' : "") + '</p>' +
      '<p class="small muted">' + t("Inclusive of taxes.") + ' ' + (p.price >= s.freeAbove ? t("Free shipping across India.") : t("Shipping {a}, free above {f}.", { a: inr(s.shipFlat), f: inr(s.freeAbove) })) + '</p>' +
      '<p>' + esc(t(p.desc)) + '</p>' +
      (p.soldOut ? '<p class="soldout-box"><b>' + t("Sold out") + '</b><br>' + t("Message us and we will tell you when it is back, or have it stitched to your size.") + '</p>' : "") +
      '<fieldset class="sizes"><legend>' + t("Size") + ' <a class="text-link small" href="#/size-guide">' + t("Size guide") + '</a></legend><div class="chips" id="sizes">' + p.sizes.map(z => {
        const out = p.inStock.indexOf(z) === -1;
        return '<button type="button" class="chip size-chip' + (single && !out ? " on" : "") + '" data-size="' + z + '" aria-pressed="' + (single && !out) + '"' + (out ? ' disabled aria-label="' + z + ', ' + t("sold out") + '"' : "") + '>' + (z === "Free size" ? t("Free size") : z) + '</button>';
      }).join("") + '</div>' + (!p.soldOut && p.inStock.length < p.sizes.length ? '<p class="hint">' + t("Crossed out sizes are sold out.") + '</p>' : "") + '<p class="err" id="sizeErr" role="alert" hidden>' + t("Please choose a size.") + '</p></fieldset>' +
      '<div class="buy-row">' + (p.soldOut ? '<button type="button" class="btn block" data-wa="' + esc(p.name) + '">' + t("Ask on WhatsApp") + '</button>' : '<button type="button" class="btn block" id="addBtn" data-id="' + p.id + '">' + t("Add to bag") + '</button>') +
      '<button type="button" class="btn ghost icon-only heart-lg" data-wish="' + p.id + '" aria-pressed="' + (wish().indexOf(p.id) > -1) + '" aria-label="' + esc(t("Save {x} to wishlist", { x: p.name })) + '">' + ICON.heart + '</button></div>' +
      '<form class="pin-check" id="pinForm" novalidate><label for="pinIn">' + t("Check delivery to your PIN code") + '</label><div class="inline"><input id="pinIn" inputmode="numeric" maxlength="6" autocomplete="postal-code" pattern="[1-9][0-9]{5}"><button class="btn ghost">' + t("Check") + '</button></div><p id="pinOut" class="small" aria-live="polite"></p></form>' +
      '<details open><summary>' + t("What is included") + '</summary><p>' + esc(t(p.incl)) + dot() + '</p></details>' +
      '<details><summary>' + t("Fabric and care") + '</summary><p>' + esc(t(p.fabric)) + dot() + ' ' + esc(t(p.care)) + dot() + '</p></details>' +
      '<details><summary>' + t("Delivery, returns and exchange") + '</summary><p>' + t("Finished and dispatched from Jaipur in 3 to 5 days, delivered in 4 to 7 days. Exchange or return within 7 days of delivery if unworn with tags.") + ' <a href="#/policies">' + t("Policies") + '</a></p></details>' +
      '</div></div>' +
      (related.length ? '<section class="section" aria-labelledby="relT"><h2 id="relT">' + t("You may also like") + '</h2>' + grid(related) + '</section>' : "") + '</div>';
  }

  /* ---------- Collections, lookbook, wishlist ---------- */
  function collections() {
    return '<section class="section"><div class="wrap">' + head(t("Collections"), t("Shop by occasion"), t("Pieces grouped the way you shop: by the function you are dressing for.")) +
      '<div class="col-grid">' + RS.COLLECTIONS.map(c => '<a class="col-tile" href="#/c/' + c.id + '"><div class="arch">' + img(c.img, "", 480, 640) + '</div><h2>' + t(c.name) + '</h2><p class="muted small">' + t(c.blurb) + '</p></a>').join("") + '</div>' +
      '<p><a class="btn ghost" href="#/lookbook">' + t("See the lookbook") + '</a></p></div></section>';
  }
  function collection(id) {
    const c = RS.COLLECTIONS.find(x => x.id === id); if (!c) return notFound();
    const items = c.items.map(RS.item).filter(x => x && !x.hidden);
    return '<section class="section"><div class="wrap"><nav class="crumbs" aria-label="' + t("Breadcrumb") + '"><a href="#/collections">' + t("Collections") + '</a></nav>' +
      '<div class="col-head"><div class="arch sm">' + img(c.img, "", 320, 420, { eager: true }) + '</div><div>' + head(t("Collection"), t(c.name), t(c.blurb)) + '<p class="small muted">' + plural(items.length, "{n} piece", "{n} pieces") + '</p></div></div>' +
      rule + grid(items) + '</div></section>';
  }
  function lookbook() {
    return '<section class="section"><div class="wrap">' + head(t("Lookbook"), t("Ways to wear it"), t("A few looks put together in our workshop. Tap a piece to see its price and sizes.")) +
      RS.LOOKS.map((l, i) => {
        const items = l.items.map(RS.item).filter(x => x && !x.hidden);
        return '<article class="look' + (i % 2 ? " flip" : "") + '"><div class="arch tall">' + img(l.img, t(l.title), 640, 860, { eager: i === 0 }) + '</div><div class="look-txt"><span class="eyebrow-dark">' + t("Look") + ' ' + (i + 1) + '</span><h2>' + t(l.title) + '</h2><p>' + t(l.note) + '</p>' +
          '<h3 class="small caps">' + t("Shop this look") + '</h3><ul class="look-items">' + items.map(x => '<li><a href="#/' + (x.kind === "rental" ? "r" : "p") + '/' + x.id + '">' + img(x.img, "", 96, 120, { focus: x.focus }) + '<span><b>' + esc(x.name) + '</b><br>' + (x.kind === "rental" ? inr(x.perDay) + " / " + t("day") : inr(x.price)) + '</span></a></li>').join("") + '</ul></div></article>';
      }).join("") + '</div></section>';
  }
  function wishlist() {
    const items = wish().map(RS.item).filter(x => x && !x.hidden);
    return '<section class="section"><div class="wrap">' + head("", t("Your wishlist"), t("Saved on this phone. Share the link with family before you decide.")) +
      (items.length ? grid(items) : '<p class="empty">' + t("Nothing saved yet. Tap the heart on any piece to keep it here.") + '</p><p class="center"><a class="btn" href="#/shop">' + t("Go to shop") + '</a></p>') + '</div></section>';
  }

  /* ---------- Bag and checkout ---------- */
  function lines() {
    return cart().map(l => { const p = RS.product(l.id); return p ? Object.assign({}, l, { p: p, price: p.price, ok: !p.hidden && p.inStock.indexOf(l.size) > -1 }) : null; }).filter(Boolean);
  }
  function coupon(code, sub) {
    const s = RS.settings();
    if (!code) return { ok: false };
    if (code.trim().toUpperCase() !== String(s.couponCode).toUpperCase()) return { ok: false, msg: t("This code is not valid.") };
    if (!s.couponOn) return { ok: false, msg: t("This offer has ended.") };
    if (sub < s.couponMin) return { ok: false, msg: t("Add {n} more to use this code.", { n: inr(s.couponMin - sub) }) };
    return { ok: true, off: +s.couponOff };
  }
  function totals(ls, pay, code) {
    const s = RS.settings(), sub = ls.reduce((a, l) => a + l.price * l.qty, 0);
    const ship = sub === 0 || sub >= s.freeAbove ? 0 : +s.shipFlat, codFee = pay === "COD" && s.cod ? +s.codFee : 0, c = coupon(code, sub), disc = c.ok ? c.off : 0;
    return { sub: sub, ship: ship, codFee: codFee, disc: disc, total: sub + ship + codFee - disc, c: c };
  }
  function totalsHtml(tt) {
    return '<div class="totals"><div><span>' + t("Subtotal") + '</span><span>' + inr(tt.sub) + '</span></div>' +
      '<div><span>' + t("Shipping") + '</span><span>' + (tt.ship ? inr(tt.ship) : t("Free")) + '</span></div>' +
      (tt.codFee ? '<div><span>' + t("Cash on delivery fee") + '</span><span>' + inr(tt.codFee) + '</span></div>' : "") +
      (tt.disc ? '<div class="disc"><span>' + t("Offer code") + '</span><span>&minus;' + inr(tt.disc) + '</span></div>' : "") +
      '<div class="grand"><span>' + t("Total") + '</span><span>' + inr(tt.total) + '</span></div></div>';
  }
  const CO_STEPS = ["Bag", "Address", "Payment", "Review"];
  function summary(ls, tt, open) {
    return '<details class="sum"' + (open ? " open" : "") + '><summary><span>' + t("Order summary") + '</span><b>' + inr(tt.total) + '</b></summary>' +
      ls.map(l => '<div class="sum-line">' + img(l.p.img, "", 96, 120, { focus: l.p.focus }) + '<span>' + esc(l.p.name) + '<br><span class="muted small">' + t("Size") + ' ' + (l.size === "Free size" ? t("Free size") : l.size) + ' &times; ' + l.qty + '</span></span><b>' + inr(l.price * l.qty) + '</b></div>').join("") +
      totalsHtml(tt) + '</details>';
  }
  function bag() {
    const ls = lines();
    if (!ls.length) return '<section class="section"><div class="wrap narrow">' + head("", t("Your bag")) + '<p class="empty">' + t("Your bag is empty.") + '</p><p class="center"><a class="btn" href="#/shop">' + t("Go to shop") + '</a></p></div></section>';
    const tt = totals(ls, "UPI", draft().code), bad = ls.some(l => !l.ok);
    return '<section class="section"><div class="wrap narrow">' + progress(CO_STEPS, 0) + head("", t("Your bag")) +
      ls.map((l, i) => '<div class="line">' + img(l.p.img, l.p.name, 152, 192, { focus: l.p.focus }) + '<div><a href="#/p/' + l.id + '"><b>' + esc(l.p.name) + '</b></a><div class="small muted">' + t("Size") + ' ' + (l.size === "Free size" ? t("Free size") : l.size) + '</div>' +
        (l.ok ? "" : '<p class="err">' + t("This size just sold out. Please remove it.") + '</p>') +
        '<div class="qty" role="group" aria-label="' + esc(t("Quantity for {x}", { x: l.p.name })) + '"><button type="button" data-q="' + i + '" data-d="-1" aria-label="' + t("Decrease quantity") + '">&minus;</button><span aria-live="polite">' + l.qty + '</span><button type="button" data-q="' + i + '" data-d="1" aria-label="' + t("Increase quantity") + '">+</button></div></div>' +
        '<div class="right"><b>' + inr(l.price * l.qty) + '</b><br><button type="button" class="link-btn small" data-rm="' + i + '">' + t("Remove") + '</button></div></div>').join("") +
      totalsHtml(tt) + (tt.sub < RS.settings().freeAbove ? '<p class="small muted">' + t("Add {n} more for free shipping.", { n: inr(RS.settings().freeAbove - tt.sub) }) + '</p>' : "") +
      '<a class="btn block' + (bad ? " is-disabled" : "") + '" href="' + (bad ? "#/bag" : "#/checkout/address") + '"' + (bad ? ' aria-disabled="true"' : "") + '>' + t("Checkout") + '</a>' +
      '<p class="small muted center">' + t("UPI, card or cash on delivery. Exchange within 7 days.") + '</p></div></section>';
  }
  function field(id, label, attrs, val, hint) {
    return '<div class="field"><label for="' + id + '">' + t(label) + '</label><input id="' + id + '" ' + attrs + ' value="' + esc(val || "") + '">' + (hint ? '<div class="hint">' + t(hint) + '</div>' : "") + '</div>';
  }
  function coAddress() {
    const ls = lines(); if (!ls.length) return redirect("#/bag");
    const d = draft(), tt = totals(ls, d.pay, d.code);
    return '<section class="section"><div class="wrap co">' + progress(CO_STEPS, 1) + head("", t("Delivery address")) + summary(ls, tt) +
      '<form id="addrForm" class="co-form" novalidate>' +
      field("cName", "Full name", 'name="name" autocomplete="name" required', d.name) +
      field("cPhone", "Mobile number", 'name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="11" required', d.phone, "10 digits. Order updates come here.") +
      '<div class="field"><label for="cAddr">' + t("House, street, area") + '</label><textarea id="cAddr" autocomplete="street-address" required>' + esc(d.addr || "") + '</textarea></div>' +
      '<div class="row2">' + field("cCity", "City", 'autocomplete="address-level2" required', d.city) + field("cPin", "PIN code", 'inputmode="numeric" autocomplete="postal-code" maxlength="6" required', d.pin) + '</div>' +
      '<div class="field"><label for="cState">' + t("State") + '</label><select id="cState" autocomplete="address-level1" required><option value="">' + t("Choose state") + '</option>' + STATES.map(s => '<option' + (d.state === s ? " selected" : "") + '>' + s + '</option>').join("") + '</select></div>' +
      '<p class="err" id="coErr" role="alert" hidden></p>' +
      '<div class="co-nav"><a class="btn ghost" href="#/bag">' + t("Back") + '</a><button class="btn">' + t("Continue to payment") + '</button></div></form></div></section>';
  }
  function coPayment() {
    const ls = lines(), d = draft(); if (!ls.length) return redirect("#/bag"); if (!d.name) return redirect("#/checkout/address");
    const s = RS.settings(); if (d.pay === "COD" && !s.cod) d.pay = "UPI";
    const pay = d.pay || "UPI", tt = totals(ls, pay, d.code);
    const opt = (v, title, sub) => '<label class="pay-opt"><input type="radio" name="pay" value="' + v + '"' + (pay === v ? " checked" : "") + '><span>' + t(title) + '<small>' + sub + '</small></span></label>';
    return '<section class="section"><div class="wrap co">' + progress(CO_STEPS, 2) + head("", t("Payment")) + '<div id="sumBox">' + summary(ls, tt) + '</div>' +
      '<form id="payForm" class="co-form" novalidate><fieldset><legend>' + t("How would you like to pay?") + '</legend><div class="pay-opts">' +
      opt("UPI", "UPI", t("GPay, PhonePe, Paytm or any UPI app")) + opt("Card", "Debit or credit card", "Visa, Mastercard, RuPay") +
      (s.cod ? opt("COD", "Cash on delivery", t("{f} extra, pay the courier in cash or UPI", { f: inr(s.codFee) })) : "") + '</div>' +
      (s.cod ? "" : '<p class="hint">' + t("Cash on delivery is not available right now.") + '</p>') + '</fieldset>' +
      '<div class="field"><label for="code">' + t("Offer code") + '</label><div class="inline"><input id="code" autocomplete="off" autocapitalize="characters" value="' + esc(d.code || "") + '"><button type="button" class="btn ghost" id="applyCode">' + t("Apply") + '</button></div>' +
      '<p class="small" id="codeOut" aria-live="polite">' + (d.code ? (tt.c.ok ? '<span class="ok">' + t("Code applied: {n} off.", { n: inr(tt.disc) }) + '</span>' : '<span class="err">' + esc(tt.c.msg || "") + '</span>') : "") + '</p>' +
      '<p class="hint">' + t("Sample code to try: {c}. On your own site you create codes like this in your owner app, for a festival or a first order.", { c: esc(s.couponCode) }) + '</p></div>' +
      '<div class="co-nav"><a class="btn ghost" href="#/checkout/address">' + t("Back") + '</a><button class="btn">' + t("Review order") + '</button></div></form></div></section>';
  }
  function coReview() {
    const ls = lines(), d = draft(); if (!ls.length) return redirect("#/bag"); if (!d.name) return redirect("#/checkout/address"); if (!d.pay) return redirect("#/checkout/payment");
    const tt = totals(ls, d.pay, d.code), cod = d.pay === "COD";
    return '<section class="section"><div class="wrap co">' + progress(CO_STEPS, 3) + head("", t("Review and pay")) +
      '<div class="review"><div class="rv"><h2 class="h4">' + t("Delivering to") + '</h2><p>' + esc(d.name) + ', ' + RS.fmtPhone(d.phone) + '<br>' + esc(d.addr) + '<br>' + esc(d.city) + ' ' + esc(d.pin) + ', ' + esc(d.state) + '</p><a class="text-link small" href="#/checkout/address">' + t("Edit") + '</a></div>' +
      '<div class="rv"><h2 class="h4">' + t("Payment") + '</h2><p>' + (cod ? t("Cash on delivery") : d.pay === "Card" ? t("Debit or credit card") : "UPI") + (tt.disc ? '<br>' + t("Offer code") + ' ' + esc(d.code.toUpperCase()) : "") + '</p><a class="text-link small" href="#/checkout/payment">' + t("Edit") + '</a></div></div>' +
      summary(ls, tt, true) +
      '<p class="small muted">' + t("Expected delivery: {a} to {b}.", { a: fmtD(RS.addDays(RS.today(), 6)), b: fmtD(RS.addDays(RS.today(), 10)) }) + '</p>' +
      (cod ? "" : demoNote()) + '<p class="err" id="rvErr" role="alert" hidden></p>' +
      '<div class="co-nav"><a class="btn ghost" href="#/checkout/payment">' + t("Back") + '</a><button type="button" class="btn" id="placeBtn">' + (cod ? t("Place order") : t("Pay {n}", { n: inr(tt.total) })) + '</button></div></div></section>';
  }
  function placeOrder() {
    const ls = lines(), d = draft(), err = document.getElementById("rvErr");
    if (ls.some(l => !l.ok)) { err.textContent = t("A size in your bag just sold out. Please go back to your bag."); err.hidden = false; return; }
    const tt = totals(ls, d.pay, d.code);
    const o = { no: RS.newNo("RS"), type: "order", at: new Date().toISOString(), cust: d.name, phone: RS.digits(d.phone), addr: d.addr, city: d.city, state: d.state, pin: d.pin,
      items: ls.map(l => ({ id: l.id, name: l.p.name, size: l.size, qty: l.qty, price: l.price })), pay: d.pay, sub: tt.sub, ship: tt.ship, codFee: tt.codFee, disc: tt.disc, code: tt.disc ? d.code.toUpperCase() : "", total: tt.total };
    RS.addRecord(o); verified[o.no] = true;
    setCart([]); setDraft({ name: d.name, phone: d.phone, addr: d.addr, city: d.city, pin: d.pin, state: d.state });
    const n = o.items.reduce((a, l) => a + l.qty, 0);
    if (window.demoKit) window.demoKit.notifyOwner({ title: "New order " + o.no, body: d.name.split(" ")[0] + ", " + n + " item" + (n > 1 ? "s" : "") + ", " + inr(o.total) + (o.pay === "COD" ? " cash on delivery" : " paid by " + o.pay) });
    location.hash = "#/order/" + o.no;
  }
  function dot() { return I18N.lang() === "hi" ? "।" : "."; }
  function receiptRows(rows) { return rows.map(r => '<div class="rc-row' + (r[2] ? " " + r[2] : "") + '"><span>' + r[0] + '</span><span>' + r[1] + '</span></div>').join(""); }
  function orderDone(no) {
    const o = RS.record(no); if (!o || o.type !== "order") return notFound();
    const cod = o.pay === "COD";
    return '<section class="section confirm"><div class="wrap narrow"><div class="tick" aria-hidden="true">' + ICON.check + '</div>' +
      '<h1 tabindex="-1">' + t("Thank you, {n}", { n: esc(o.cust.split(" ")[0]) }) + '</h1><p>' + t("Your order is placed.") + '</p>' +
      '<div class="receipt"><div class="rc-head"><span>Rangsaaz Atelier</span><span>' + t("Order") + ' <b>' + o.no + '</b></span></div>' +
      '<p class="small muted">' + fmtD(o.at, { dow: true, year: true }) + ', ' + fmtT(o.at) + '</p>' +
      o.items.map(l => '<div class="rc-row"><span>' + esc(l.name) + '<br><span class="small muted">' + t("Size") + ' ' + (l.size === "Free size" ? t("Free size") : l.size) + ' &times; ' + l.qty + '</span></span><span>' + inr(l.price * l.qty) + '</span></div>').join("") +
      receiptRows([[t("Subtotal"), inr(o.sub)], [t("Shipping"), o.ship ? inr(o.ship) : t("Free")]].concat(o.codFee ? [[t("Cash on delivery fee"), inr(o.codFee)]] : []).concat(o.disc ? [[t("Offer code") + " " + esc(o.code), "&minus;" + inr(o.disc)]] : []).concat([[t("Total"), inr(o.total), "grand"],
        cod ? [t("To pay on delivery"), inr(o.total), "due"] : [t("Paid by {m}", { m: o.pay === "Card" ? t("card") : "UPI" }), inr(o.total), "paid"]])) +
      '<p class="small"><b>' + t("Shipping to") + ':</b> ' + esc(o.cust) + ', ' + esc(o.addr) + ', ' + esc(o.city) + ' ' + esc(o.pin) + '</p></div>' +
      '<h2 class="h4">' + t("What happens next") + '</h2><ol class="next">' +
      '<li>' + t("We finish and check your piece in our workshop (3 to 5 days).") + '</li><li>' + t("You get the courier number on WhatsApp when it ships.") + '</li><li>' + t("Delivery in 4 to 7 days after dispatch. Exchange within 7 days if the size is not right.") + '</li></ol>' +
      (cod ? "" : demoNote()) +
      '<div class="stack"><a class="btn" href="#/track/' + o.no + '">' + t("Track your order") + '</a><a class="btn ghost" href="#/shop">' + t("Continue shopping") + '</a></div></div></section>';
  }

  /* ---------- Rentals ---------- */
  const rentF = { date: "", size: "All" };
  function rentList() {
    const s = RS.settings(), minD = RS.iso(RS.addDays(RS.today(), 2));
    let list = RS.rentals();
    if (rentF.size !== "All") list = list.filter(r => r.sizes.indexOf(rentF.size) > -1);
    const dateOk = rentF.date && rentF.date >= minD;
    return '<section class="section"><div class="wrap">' + head(t("Rent for your event"), t("Bridal and party lehengas on rent"),
      t("Each lehenga shows its free dates. Pay {a}% of the rent as advance plus a refundable deposit ({d}% of the outfit value) to book. The rest is paid at pickup.", { a: s.advPct, d: s.depPct })) +
      '<div class="filters"><div class="selects"><div><label for="rDate">' + t("Free on my date") + '</label><input type="date" id="rDate" min="' + minD + '" value="' + esc(rentF.date) + '"></div>' +
      '<div><label for="rSize">' + t("My size") + '</label><select id="rSize">' + ["All", "XS", "S", "M", "L", "XL"].map(z => '<option value="' + z + '"' + (rentF.size === z ? " selected" : "") + '>' + (z === "All" ? t("Any size") : z) + '</option>').join("") + '</select></div></div></div>' +
      (rentF.date && !dateOk ? '<p class="err">' + t("Rentals can be booked from {d} onwards.", { d: fmtD(minD) }) + '</p>' : "") +
      '<p class="small muted" aria-live="polite">' + (dateOk ? t("{n} of {m} free on {d}", { n: list.filter(r => RS.rangeFree(r.id, rentF.date, 1)).length, m: list.length, d: fmtD(rentF.date) }) : plural(list.length, "{n} outfit", "{n} outfits")) + '</p>' +
      '<div class="grid">' + list.map(r => {
        const free = dateOk ? RS.rangeFree(r.id, rentF.date, 1) : null;
        return card(r).replace('<div class="tag">', (free === null ? "" : '<p class="avail ' + (free ? "yes" : "no") + '">' + (free ? t("Free on {d}", { d: fmtD(rentF.date) }) : t("Booked on {d}", { d: fmtD(rentF.date) })) + '</p>') + '<div class="tag">');
      }).join("") + '</div>' +
      rule + '<div class="rules"><h2 class="h4">' + t("How renting works") + '</h2><ol class="next"><li>' + t("Pick the outfit, your size and the day you need it.") + '</li><li>' + t("Choose a trial fitting slot 1 to 3 days before. Small alterations are free.") + '</li><li>' + t("Pick up on the day, or get it delivered in Jaipur.") + '</li><li>' + t("Return it by noon the day after. The deposit comes back within 3 days.") + '</li></ol><a class="text-link" href="#/policies">' + t("Rental deposit rules") + '</a></div></div></section>';
  }

  /* Rental booking draft (kept in sessionStorage so back and refresh work) */
  function rdraft(id) { const d = getJ(sessionStorage, RDRAFT, null); if (d && d.id === id) return d; const tt = RS.today(); return { id: id, size: null, start: rentF.date && rentF.date >= RS.iso(RS.addDays(tt, 2)) ? rentF.date : null, days: 1, y: tt.getFullYear(), m: tt.getMonth() }; }
  function setR(d) { setJ(sessionStorage, RDRAFT, d); }
  function rentCost(r, d) {
    const s = RS.settings(), rent = r.perDay * d.days, adv = Math.round(rent * s.advPct / 100), del = d.pickup === "delivery" ? +s.cityDel : 0;
    return { rent: rent, adv: adv, dep: r.dep, del: del, now: adv + r.dep, bal: rent - adv + del };
  }
  const R_STEPS = ["Outfit and date", "Trial and details", "Pay advance"];
  function calendar(r, d) {
    const map = RS.dayMap(r.id), tt = RS.today(), first = new Date(d.y, d.m, 1), n = new Date(d.y, d.m + 1, 0).getDate(), lead = (first.getDay() + 6) % 7;
    let cells = [1, 2, 3, 4, 5, 6, 0].map(i => '<span class="dow" aria-hidden="true">' + I18N.dow(i, true) + '</span>').join("");
    for (let i = 0; i < lead; i++) cells += '<span class="day blank" aria-hidden="true"></span>';
    const sel = {};
    if (d.start) for (let k = 0; k < d.days; k++) sel[RS.iso(RS.addDays(RS.parse(d.start), k))] = k;
    for (let day = 1; day <= n; day++) {
      const dt = new Date(d.y, d.m, day), key = RS.iso(dt), past = dt < RS.addDays(tt, 2), taken = !!map[key];
      const cls = "day" + (taken ? " booked" : "") + (past ? " past" : "") + (sel[key] === 0 ? " sel" : sel[key] > 0 ? " range" : "");
      const label = day + " " + I18N.month(d.m) + ", " + (taken ? t("already booked") : past ? t("not available") : sel[key] != null ? t("selected") : t("available"));
      cells += '<button type="button" class="' + cls + '" data-day="' + key + '"' + (taken || past ? " disabled" : "") + ' aria-label="' + label + '"' + (sel[key] != null ? ' aria-pressed="true"' : "") + '>' + day + '</button>';
    }
    const canPrev = d.y > tt.getFullYear() || d.m > tt.getMonth();
    return '<div class="cal"><div class="cal-head"><button type="button" id="calPrev" aria-label="' + t("Previous month") + '"' + (canPrev ? "" : " disabled") + '>&lsaquo;</button><b aria-live="polite">' + I18N.month(d.m) + ' ' + d.y + '</b><button type="button" id="calNext" aria-label="' + t("Next month") + '">&rsaquo;</button></div>' +
      '<div class="cal-grid">' + cells + '</div><div class="legend"><span><i class="lg-free"></i>' + t("Available") + '</span><span><i class="lg-booked"></i>' + t("Booked") + '</span><span><i class="lg-sel"></i>' + t("Your dates") + '</span></div></div>';
  }
  function rentSummary(r, d) {
    const c = rentCost(r, d), s = RS.settings();
    return '<div class="summary-box" aria-live="polite">' + (d.start ? receiptRows([[t("Pickup"), fmtD(d.start, { dow: true })], [t("Return by noon"), fmtD(RS.addDays(RS.parse(d.start), d.days), { dow: true })]]) : '<p class="small muted m0">' + t("Pick a free date on the calendar.") + '</p>') +
      receiptRows([[t(d.days > 1 ? "Rent, {n} days" : "Rent, {n} day", { n: d.days }), inr(c.rent)], [t("Advance now ({a}%)", { a: s.advPct }), inr(c.adv)], [t("Refundable deposit now"), inr(c.dep)], ["<b>" + t("Pay now") + "</b>", "<b>" + inr(c.now) + "</b>", "grand"], [t("Balance at pickup"), inr(c.bal), "muted"]]) + '</div>';
  }
  function rentHead(r, compact) {
    return '<span class="eyebrow-dark">' + t("For rent") + ' &middot; ' + t(r.colour) + '</span><h1 tabindex="-1">' + esc(r.name) + '</h1>' +
      '<p class="price-lg">' + inr(r.perDay) + ' <span class="per">/ ' + t("day") + '</span></p><p class="small muted">' + t("Refundable deposit {d}", { d: inr(r.dep) }) + '</p>' + (compact ? "" : '<p>' + esc(t(r.desc)) + '</p>');
  }
  function rentalStep1(id) {
    const r = RS.rental(id); if (!r || r.hidden) return notFound(t("This outfit is not on the site right now."));
    const d = rdraft(id); setR(d);
    const free = d.start ? RS.rangeFree(id, d.start, d.days) : true;
    return '<div class="wrap"><nav class="crumbs" aria-label="' + t("Breadcrumb") + '"><a href="#/rent">' + t("Rentals") + '</a></nav>' + progress(R_STEPS, 0) + '<div class="pd">' +
      '<div class="gallery"><div class="ph main-ph">' + img(r.img, r.name, 800, 1000, { eager: true, focus: r.focus }) + '</div></div><div class="pd-info" id="rentPanel">' + rentHead(r) +
      '<details><summary>' + t("What is included") + '</summary><p>' + esc(t(r.incl)) + dot() + ' ' + t("Trial fitting and small alterations included. Dry cleaning is on us.") + '</p></details>' +
      '<fieldset><legend>' + t("Your size") + ' <a class="text-link small" href="#/size-guide">' + t("Size guide") + '</a></legend><div class="chips">' + r.sizes.map(z => '<button type="button" class="chip size-chip" data-rsize="' + z + '" aria-pressed="' + (d.size === z) + '">' + z + '</button>').join("") + '</div></fieldset>' +
      '<fieldset><legend>' + t("Pickup date") + '</legend>' + calendar(r, d) + '</fieldset>' +
      '<fieldset><legend id="daysL">' + t("How many days?") + '</legend><div class="chips" role="group" aria-labelledby="daysL">' + [1, 2, 3].map(n => '<button type="button" class="chip" data-days="' + n + '" aria-pressed="' + (d.days === n) + '">' + plural(n, "{n} day", "{n} days") + '</button>').join("") + '</div></fieldset>' +
      rentSummary(r, d) +
      '<p class="err" id="rentErr" role="alert"' + (free ? " hidden" : "") + '>' + (free ? "" : t("Some of those days are already booked. Choose fewer days or another date.")) + '</p>' +
      '<button type="button" class="btn block" id="rentNext">' + t("Continue") + '</button></div></div></div>';
  }
  function trialOptions(d) {
    const tt = RS.today(), out = [];
    for (let k = 3; k >= 1; k--) { const x = RS.addDays(RS.parse(d.start), -k); if (x > tt || (x.getTime() === tt.getTime())) out.push(RS.iso(x)); }
    if (!out.length) out.push(RS.iso(RS.parse(d.start)));
    return out;
  }
  function rentalStep2(id) {
    const r = RS.rental(id), d = rdraft(id); if (!r) return notFound();
    if (!d.size || !d.start) return redirect("#/r/" + id);
    const opts = trialOptions(d), s = RS.settings();
    if (!d.trialDate || opts.indexOf(d.trialDate) === -1) d.trialDate = opts[opts.length - 1];
    setR(d);
    return '<div class="wrap narrow"><nav class="crumbs" aria-label="' + t("Breadcrumb") + '"><a href="#/rent">' + t("Rentals") + '</a> / <a href="#/r/' + id + '">' + esc(r.name) + '</a></nav>' + progress(R_STEPS, 1) +
      '<h1 tabindex="-1">' + t("Trial and your details") + '</h1><div class="note-box"><b>' + esc(r.name) + '</b>, ' + t("size") + ' ' + d.size + '<br>' + fmtD(d.start, { dow: true }) + ', ' + plural(d.days, "{n} day", "{n} days") + '</div>' +
      '<form id="rentForm" novalidate><fieldset><legend>' + t("Trial fitting day") + '</legend><div class="chips">' + opts.map(o => '<label class="chip radio-chip"><input type="radio" name="trialDate" value="' + o + '"' + (d.trialDate === o ? " checked" : "") + '>' + fmtD(o, { dow: true }) + '</label>').join("") + '</div></fieldset>' +
      '<fieldset><legend>' + t("Trial time") + '</legend><div class="chips">' + SLOTS.map(o => '<label class="chip radio-chip"><input type="radio" name="trialTime" value="' + o + '"' + (d.trialTime === o ? " checked" : "") + '>' + o + '</label>').join("") + '</div><p class="hint">' + t("At the store, about 30 minutes. We pin any alterations then.") + '</p></fieldset>' +
      '<fieldset><legend>' + t("Pickup") + '</legend><div class="pay-opts"><label class="pay-opt"><input type="radio" name="pickup" value="store"' + (d.pickup !== "delivery" ? " checked" : "") + '><span>' + t("Pick up at the store") + '<small>' + t("C-Scheme, Jaipur (sample address)") + '</small></span></label>' +
      '<label class="pay-opt"><input type="radio" name="pickup" value="delivery"' + (d.pickup === "delivery" ? " checked" : "") + '><span>' + t("Deliver in Jaipur") + '<small>' + t("{f}, paid with the balance", { f: inr(s.cityDel) }) + '</small></span></label></div></fieldset>' +
      '<div class="field" id="delWrap"' + (d.pickup === "delivery" ? "" : " hidden") + '><label for="rAddr">' + t("Delivery address in Jaipur") + '</label><textarea id="rAddr">' + esc(d.addr || "") + '</textarea></div>' +
      '<div class="field"><label for="rEvent">' + t("Occasion") + '</label><select id="rEvent">' + ["Wedding", "Sangeet", "Reception", "Engagement", "Other"].map(o => '<option value="' + o + '"' + (d.occasion === o ? " selected" : "") + '>' + t(o) + '</option>').join("") + '</select></div>' +
      field("rName", "Full name", 'autocomplete="name" required', d.name) + field("rPhone", "Mobile number", 'type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="11" required', d.phone, "10 digits. Pickup reminders come here.") +
      '<p class="err" id="rErr" role="alert" hidden></p><div class="co-nav"><a class="btn ghost" href="#/r/' + id + '">' + t("Back") + '</a><button class="btn">' + t("Continue to payment") + '</button></div></form></div>';
  }
  function rentalStep3(id) {
    const r = RS.rental(id), d = rdraft(id); if (!r) return notFound();
    if (!d.size || !d.start) return redirect("#/r/" + id);
    if (!d.name || !d.trialTime) return redirect("#/r/" + id + "/details");
    const c = rentCost(r, d), s = RS.settings();
    return '<div class="wrap narrow"><nav class="crumbs" aria-label="' + t("Breadcrumb") + '"><a href="#/rent">' + t("Rentals") + '</a> / <a href="#/r/' + id + '">' + esc(r.name) + '</a></nav>' + progress(R_STEPS, 2) +
      '<h1 tabindex="-1">' + t("Pay advance and deposit") + '</h1><div class="receipt">' +
      receiptRows([[t("Outfit"), esc(r.name) + ", " + d.size], [t("Trial fitting"), fmtD(d.trialDate, { dow: true }) + ", " + d.trialTime], [t("Pickup"), fmtD(d.start, { dow: true }) + (d.pickup === "delivery" ? ", " + t("delivered") : ", " + t("at the store"))],
        [t("Return by noon"), fmtD(RS.addDays(RS.parse(d.start), d.days), { dow: true })], [t(d.days > 1 ? "Rent, {n} days" : "Rent, {n} day", { n: d.days }), inr(c.rent)], [t("Advance now ({a}%)", { a: s.advPct }), inr(c.adv)], [t("Refundable deposit now"), inr(c.dep)],
        [t("Pay now"), inr(c.now), "grand"], [t("Balance at pickup") + (c.del ? " (" + t("incl. delivery") + ")" : ""), inr(c.bal), "muted"]]) + '</div>' +
      '<form id="rentPay" novalidate><fieldset><legend>' + t("How would you like to pay?") + '</legend><div class="pay-opts"><label class="pay-opt"><input type="radio" name="rpay" value="UPI" checked><span>UPI<small>' + t("GPay, PhonePe, Paytm or any UPI app") + '</small></span></label>' +
      '<label class="pay-opt"><input type="radio" name="rpay" value="Card"><span>' + t("Debit or credit card") + '<small>Visa, Mastercard, RuPay</small></span></label></div></fieldset>' +
      '<p class="small muted">' + t("The deposit comes back to the same account within 3 days of return, after a check for damage.") + ' <a href="#/policies">' + t("Rental deposit rules") + '</a></p>' + demoNote() +
      '<p class="err" id="rpErr" role="alert" hidden></p><div class="co-nav"><a class="btn ghost" href="#/r/' + id + '/details">' + t("Back") + '</a><button class="btn">' + t("Pay {n}", { n: inr(c.now) }) + '</button></div></form></div>';
  }
  function bookRental(id, form) {
    const r = RS.rental(id), d = rdraft(id), err = document.getElementById("rpErr");
    if (!RS.rangeFree(id, d.start, d.days)) { err.textContent = t("That date was just booked. Please pick another."); err.hidden = false; return; }
    const c = rentCost(r, d);
    const x = { no: RS.newNo("RN"), type: "rental", at: new Date().toISOString(), outfit: r.id, outfitName: r.name, size: d.size, date: d.start, days: d.days, trial: { date: d.trialDate, time: d.trialTime },
      cust: d.name, phone: RS.digits(d.phone), area: d.pickup === "delivery" ? d.addr : "", city: "Jaipur", occasion: d.occasion || "Wedding", pickup: d.pickup || "store",
      pay: form.querySelector('input[name="rpay"]:checked').value, rent: c.rent, adv: c.adv, dep: c.dep, delFee: c.del, bal: c.bal, paid: c.now };
    RS.addRecord(x); verified[x.no] = true; sessionStorage.removeItem(RDRAFT);
    if (window.demoKit) window.demoKit.notifyOwner({ title: "New rental booking " + x.no, body: d.name.split(" ")[0] + ", " + r.name + ", " + fmtD(d.start) + ", " + inr(c.now) + " advance + deposit paid" });
    location.hash = "#/booked/" + x.no;
  }
  function rentalDone(no) {
    const x = RS.record(no); if (!x || x.type !== "rental") return notFound();
    return '<section class="section confirm"><div class="wrap narrow"><div class="tick" aria-hidden="true">' + ICON.check + '</div><h1 tabindex="-1">' + t("Your date is booked") + '</h1><p>' + t("The outfit is now blocked for you on our calendar.") + '</p>' +
      '<div class="receipt"><div class="rc-head"><span>Rangsaaz Atelier</span><span>' + t("Booking") + ' <b>' + x.no + '</b></span></div><p class="small muted">' + fmtD(x.at, { dow: true, year: true }) + ', ' + fmtT(x.at) + '</p>' +
      receiptRows([[t("Outfit"), esc(x.outfitName) + ", " + x.size], [t("Trial fitting"), fmtD(x.trial.date, { dow: true }) + ", " + x.trial.time], [t("Pickup"), fmtD(x.date, { dow: true }) + ", " + (x.pickup === "delivery" ? t("delivered") : t("at the store"))],
        [t("Return by noon"), fmtD(RS.addDays(RS.parse(x.date), x.days), { dow: true })], [t("Rent amount"), inr(x.rent)], [t("Advance paid"), inr(x.adv), "paid"], [t("Deposit paid (refundable)"), inr(x.dep), "paid"], [t("Balance at pickup"), inr(x.bal), "due"]]) + '</div>' +
      '<h2 class="h4">' + t("What happens next") + '</h2><ol class="next"><li>' + t("Come for your trial on {d} at {t}. Bring the shoes you will wear.", { d: fmtD(x.trial.date), t: x.trial.time }) + '</li><li>' + t("We steam it and pin any alterations. It is ready the day before.") + '</li><li>' + t("Pay the balance at pickup. Return by noon the day after; the deposit comes back within 3 days.") + '</li></ol>' +
      demoNote() + '<div class="stack"><a class="btn" href="#/track/' + x.no + '">' + t("Track your booking") + '</a><a class="btn ghost" href="#/rent">' + t("See other lehengas") + '</a></div></div></section>';
  }

  /* ---------- Made to measure ---------- */
  const MEAS = ["Bust", "Waist", "Hip", "Shoulder", "Length", "Sleeve"];
  function custom() {
    const minBy = RS.iso(RS.addDays(RS.today(), 7));
    return '<section class="section"><div class="wrap narrow">' + head(t("Made to measure") + ' &middot; <span class="deva">नाप से सिलाई</span>', t("Stitched to your measurements"),
      t("Tell us what you have in mind. We reply on WhatsApp with fabric options, a price and a date. Most pieces take 2 to 3 weeks.")) +
      '<form id="customForm" novalidate><fieldset class="box"><legend>' + t("What should we stitch?") + '</legend>' +
      '<div class="row2"><div class="field"><label for="mType">' + t("Outfit") + '</label><select id="mType">' + ["Kurta set", "Lehenga", "Saree blouse", "Anarkali", "Sharara set", "Other"].map(o => '<option value="' + o + '">' + t(o) + '</option>').join("") + '</select></div>' +
      '<div class="field"><label for="mOcc">' + t("Occasion") + '</label><select id="mOcc">' + ["Wedding", "Sangeet", "Engagement", "Festival", "Family function", "Everyday"].map(o => '<option value="' + o + '">' + t(o) + '</option>').join("") + '</select></div></div>' +
      '<div class="row2"><div class="field"><label for="mDate">' + t("Needed by") + '</label><input id="mDate" type="date" min="' + minBy + '" required><p class="hint" id="rushHint">' + t("At least 7 days from today.") + '</p></div>' +
      '<div class="field"><label for="mBudget">' + t("Budget") + '</label><select id="mBudget">' + ["Under ₹5,000", "₹5,000 to ₹10,000", "₹10,000 to ₹25,000", "₹25,000 to ₹40,000", "Above ₹40,000"].map(o => '<option value="' + o + '">' + t(o) + '</option>').join("") + '</select></div></div>' +
      '<div class="field"><span class="lbl" id="fabL">' + t("Fabric") + '</span><div class="chips" role="radiogroup" aria-labelledby="fabL"><label class="chip radio-chip"><input type="radio" name="fabric" value="Your fabric" checked>' + t("Show me your fabrics") + '</label><label class="chip radio-chip"><input type="radio" name="fabric" value="My own fabric">' + t("I have my own fabric") + '</label></div></div></fieldset>' +
      '<fieldset class="box"><legend>' + t("Measurements") + '</legend><div class="pay-opts">' +
      '<label class="pay-opt"><input type="radio" name="measure" value="given" checked><span>' + t("I will enter them now") + '<small>' + t("In inches. See how to measure in the size guide.") + '</small></span></label>' +
      '<label class="pay-opt"><input type="radio" name="measure" value="store"><span>' + t("Measure me at the store") + '<small>' + t("We fix a time when we call you") + '</small></span></label></div>' +
      '<div id="measWrap"><div class="row3">' + MEAS.map(f => '<div class="field"><label for="m' + f + '">' + t(f) + '</label><input id="m' + f + '" inputmode="decimal" maxlength="4"></div>').join("") + '</div>' +
      '<p class="hint"><a href="#/size-guide">' + t("How to measure") + '</a>. ' + t("Leave any you are not sure of blank.") + '</p></div></fieldset>' +
      '<fieldset class="box"><legend>' + t("Your idea") + '</legend><div class="field"><label for="mNotes">' + t("Colour, neckline, sleeves, work") + '</label><textarea id="mNotes" placeholder="' + t("For example: mint green, boat neck, light gota work") + '"></textarea></div></fieldset>' +
      '<fieldset class="box"><legend>' + t("Your details") + '</legend>' + field("mName", "Full name", 'autocomplete="name" required') + field("mPhone", "Mobile number", 'type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="11" required', "", "We reply here on WhatsApp.") +
      field("mCity", "City", 'autocomplete="address-level2"', "Jaipur") + '</fieldset>' +
      '<p class="err" id="mErr" role="alert" hidden></p><button class="btn block">' + t("Send enquiry") + '</button><p class="small muted center">' + t("No payment now. You pay a 50% advance only after you agree to the price.") + '</p></form></div></section>';
  }
  function enquiryDone(no) {
    const q = RS.record(no); if (!q || q.type !== "stitch") return notFound();
    const m = MEAS.filter(k => q.m[k]).map(k => t(k) + " " + esc(q.m[k]) + '"').join(", ");
    return '<section class="section confirm"><div class="wrap narrow"><div class="tick" aria-hidden="true">' + ICON.check + '</div><h1 tabindex="-1">' + t("Enquiry sent") + '</h1><p>' + t("Thank you, {n}. We have your request.", { n: esc(q.cust.split(" ")[0]) }) + '</p>' +
      '<div class="receipt"><div class="rc-head"><span>Rangsaaz Atelier</span><span>' + t("Enquiry") + ' <b>' + q.no + '</b></span></div>' +
      receiptRows([[t("Outfit"), t(q.kind) + ", " + t(q.occasion)], [t("Needed by"), fmtD(q.by, { dow: true })], [t("Fabric"), q.fabric === "My own fabric" ? t("I have my own fabric") : t("Show me your fabrics")], [t("Budget"), t(q.budget)],
        [t("Measurements"), q.measure === "store" ? t("At the store") : (m || t("We will take them with you"))], [t("Paid now"), inr(0)]]) + (q.notes ? '<p class="small">' + esc(q.notes) + '</p>' : "") + '</div>' +
      '<h2 class="h4">' + t("What happens next") + '</h2><ol class="next"><li>' + t("We WhatsApp you within working hours with fabric photos and a price.") + '</li><li>' + t("Pay a 50% advance to start. We cut the fabric the same day.") + '</li><li>' + t("Trial fitting after about 10 days, then finishing.") + '</li><li>' + t("Pick it up, or we ship it to you.") + '</li></ol>' +
      '<div class="stack"><a class="btn" href="#/track/' + q.no + '">' + t("Track your enquiry") + '</a><a class="btn ghost" href="#/shop">' + t("Browse the shop") + '</a></div></div></section>';
  }

  /* ---------- Tracking ---------- */
  const SAMPLES = [["RS-24154", "98000 07718", "Shop order, shipped"], ["RN-5119", "98000 01749", "Rental, ready for pickup"]];
  function track(no) {
    let peek = ""; try { peek = sessionStorage.getItem("rangsaaz_peek") || ""; } catch (e) { /* ignore */ }
    const r = no ? RS.record(no) : null, ok = r && (r.mine || verified[r.no] || peek === r.no);
    const mine = RS.records().filter(x => x.mine).slice(0, 4);
    return '<section class="section"><div class="wrap narrow">' + head("", t("Track your order"), t("Enter your order or booking ID and the mobile number you used.")) +
      (ok ? trackResult(r) + '<p class="center"><a class="text-link" href="#/track">' + t("Track another") + '</a></p>' :
        '<form id="trackForm" class="box" novalidate>' + field("tId", "Order or booking ID", 'autocapitalize="characters" autocomplete="off" required placeholder="RS-24154"', no || "") +
        field("tPhone", "Mobile number", 'type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="11" required') +
        '<p class="err" id="tErr" role="alert" hidden></p><button class="btn block">' + t("Track") + '</button></form>' +
        '<div class="samples"><p class="small"><b>' + t("Try a sample") + '</b></p>' + SAMPLES.map(s => '<button type="button" class="sample" data-sample="' + s[0] + '|' + s[1] + '"><b>' + s[0] + '</b> &middot; ' + s[1] + '<br><span class="small muted">' + t(s[2]) + '</span></button>').join("") + '</div>' +
        (mine.length ? '<h2 class="h4">' + t("Placed on this phone") + '</h2><ul class="mine-list">' + mine.map(x => '<li><a href="#/track/' + x.no + '"><b>' + x.no + '</b> &middot; ' + t(RS.TYPE_LABEL[x.type]) + ' &middot; ' + statusLabel(x.type, x.status) + '</a></li>').join("") + '</ul>' : "")) +
      '</div></section>';
  }
  function trackResult(r) {
    const steps = RS.STEPS[r.type], cur = steps.findIndex(s => s[0] === r.status);
    const stepHtml = '<ol class="track-steps">' + steps.map((s, i) => {
      const when = RS.stepTime(r, s[0]);
      return '<li class="' + (i < cur ? "done" : i === cur ? "now" : "") + '"' + (i === cur ? ' aria-current="step"' : "") + '><span class="dot" aria-hidden="true"></span><div><b>' + t(s[1]) + '</b>' +
        (i <= cur && when ? '<span class="small muted">' + fmtD(when, { dow: true }) + ', ' + fmtT(when) + '</span>' : '') + extraFor(r, s[0], i, cur) + '</div></li>';
    }).join("") + '</ol>';
    let info = "";
    if (r.type === "order") info = r.items.map(l => '<div class="rc-row"><span>' + esc(l.name) + ', ' + (l.size === "Free size" ? t("Free size") : l.size) + ' &times; ' + l.qty + '</span><span>' + inr(l.price * l.qty) + '</span></div>').join("") +
      receiptRows([[t("Total"), inr(r.total), "grand"], [r.pay === "COD" ? t("Cash on delivery") : t("Paid by {m}", { m: r.pay === "Card" ? t("card") : "UPI" }), r.pay === "COD" && r.status !== "delivered" ? t("Pay on delivery") : t("Paid")], [t("Shipping to"), esc(r.city) + " " + esc(r.pin || "")]]);
    else if (r.type === "rental") info = receiptRows([[t("Outfit"), esc(r.outfitName) + ", " + r.size], [t("Trial fitting"), fmtD(r.trial.date, { dow: true }) + ", " + r.trial.time], [t("Pickup"), fmtD(r.date, { dow: true })],
      [t("Return by noon"), fmtD(RS.addDays(RS.parse(r.date), r.days), { dow: true })], [t("Paid"), inr(r.paid)], [t("Balance at pickup"), r.status === "picked" || r.status === "returned" ? t("Paid") : inr(r.bal)],
      [t("Deposit"), r.status === "returned" ? t("Refunded {n}", { n: inr(r.dep) }) : t("Held {n}, refundable", { n: inr(r.dep) })]]);
    else if (r.type === "stitch") info = receiptRows([[t("Outfit"), t(r.kind)], [t("Needed by"), fmtD(r.by, { dow: true })], [t("Price"), r.quote ? inr(r.quote) : t("We will send it soon")]].concat(r.quote ? [[t("Advance (50%)"), inr(Math.round(r.quote / 2)), ["confirmed", "stitching", "ready"].indexOf(r.status) > -1 ? "paid" : "due"]] : []));
    else info = receiptRows([[t("Order"), r.order], [t("Item"), esc(r.item.name) + ", " + r.item.size], [t("You asked for"), r.want === "exchange" ? t("Exchange for size {s}", { s: r.size }) : t("Refund")]]);
    const delivered = r.type === "order" && r.status === "delivered";
    return '<article class="track-card"><div class="rc-head"><span>' + t(RS.TYPE_LABEL[r.type]) + '</span><span><b>' + r.no + '</b></span></div><p class="small muted">' + t("Placed on {d}", { d: fmtD(r.at, { dow: true, year: true }) }) + ' &middot; ' + esc(r.cust) + '</p>' +
      '<p class="now-status">' + statusLabel(r.type, r.status) + '</p>' + stepHtml + '<div class="receipt flat">' + info + '</div>' +
      (delivered ? '<p><a class="btn ghost block" href="#/returns/' + r.no + '">' + t("Request a return or exchange") + '</a></p>' : "") +
      '<p class="small muted">' + t("The shop updates this from its owner app. You also get each update on WhatsApp.") + '</p><button type="button" class="btn ghost block" data-wa="' + r.no + '">' + t("Ask about this on WhatsApp") + '</button></article>';
  }
  function extraFor(r, s, i, cur) {
    if (r.type === "order" && s === "shipped" && i <= cur) return '<span class="small">' + t("Courier (sample)") + ': AWB ' + RS.awb(r.no) + '</span>' + (r.status === "shipped" ? '<span class="small">' + t("Expected by {d}", { d: fmtD(RS.addDays(new Date(RS.stepTime(r, "shipped") || r.at), 4)) }) + '</span>' : "");
    if (r.type === "rental" && s === "ready" && i > cur) return '<span class="small muted">' + t("Trial on {d}, {t}", { d: fmtD(r.trial.date), t: r.trial.time }) + '</span>';
    if (r.type === "rental" && s === "returned" && i > cur) return '<span class="small muted">' + t("Return by noon on {d}", { d: fmtD(RS.addDays(RS.parse(r.date), r.days)) }) + '</span>';
    return "";
  }

  /* ---------- Returns ---------- */
  function returns(no) {
    const r = no ? RS.record(no) : null, ok = r && (r.mine || verified[r.no]);
    return '<section class="section"><div class="wrap narrow">' + head("", t("Return or exchange"), t("For shop orders, within 7 days of delivery, unworn with tags. Made to measure pieces and rentals cannot be returned.")) +
      (ok && r.type === "order" ? returnForm(r) :
        '<form id="retFind" class="box" novalidate>' + field("rtId", "Order ID", 'autocapitalize="characters" autocomplete="off" required placeholder="RS-24141"', no || "") + field("rtPhone", "Mobile number", 'type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="11" required') +
        '<p class="err" id="rtErr" role="alert" hidden></p><button class="btn block">' + t("Find my order") + '</button></form>' +
        '<div class="samples"><p class="small"><b>' + t("Try a sample") + '</b></p><button type="button" class="sample" data-rsample="RS-24141|98000 01187"><b>RS-24141</b> &middot; 98000 01187<br><span class="small muted">' + t("Delivered 3 days ago") + '</span></button></div>') +
      '<p class="small"><a href="#/policies">' + t("Read the returns policy") + '</a></p></div></section>';
  }
  function returnForm(o) {
    const delivered = RS.stepTime(o, "delivered"), done = RS.records().filter(x => x.type === "return" && x.order === o.no);
    if (o.status !== "delivered") return '<div class="note-box">' + t("Order {n} is not delivered yet. You can ask for a return once it arrives. Want a different size before it ships? Message us on WhatsApp.", { n: o.no }) + '</div><p><a class="btn ghost" href="#/track/' + o.no + '">' + t("Track this order") + '</a></p>';
    const days = Math.floor((Date.now() - new Date(delivered).getTime()) / 86400000);
    if (days > 7) return '<div class="note-box">' + t("Order {n} was delivered {d} days ago, so it is outside the 7-day window. Message us and we will see what we can do.", { n: o.no, d: days }) + '</div>';
    const open = o.items.filter(l => !done.some(x => x.item.id === l.id && x.item.size === l.size));
    if (!open.length) return '<div class="note-box">' + t("A request for this order is already with us.") + ' <a href="#/track/' + done[0].no + '">' + t("Track it") + '</a></div>';
    return '<div class="note-box"><b>' + t("Order") + ' ' + o.no + '</b> &middot; ' + t("Delivered on {d}", { d: fmtD(delivered, { dow: true }) }) + '</div>' +
      '<form id="retForm" data-no="' + o.no + '" novalidate><fieldset><legend>' + t("Which piece?") + '</legend><div class="pay-opts">' + open.map((l, i) => '<label class="pay-opt"><input type="radio" name="item" value="' + i + '" data-sizes="' + ((RS.product(l.id) || {}).sizes || [l.size]).join(",") + '" data-cur="' + l.size + '"' + (i === 0 ? " checked" : "") + '><span>' + esc(l.name) + '<small>' + t("Size") + ' ' + l.size + ' &middot; ' + inr(l.price) + '</small></span></label>').join("") + '</div></fieldset>' +
      '<div class="field"><label for="rtReason">' + t("Reason") + '</label><select id="rtReason">' + ["Too tight", "Too loose", "Length is not right", "Colour is not what I expected", "Changed my mind", "Damaged or faulty"].map(o2 => '<option value="' + o2 + '">' + t(o2) + '</option>').join("") + '</select></div>' +
      '<fieldset><legend>' + t("What would you like?") + '</legend><div class="pay-opts"><label class="pay-opt"><input type="radio" name="want" value="exchange" checked><span>' + t("Exchange for another size") + '<small>' + t("Free pickup and re-delivery") + '</small></span></label>' +
      '<label class="pay-opt"><input type="radio" name="want" value="refund"><span>' + t("Refund") + '<small>' + t("To the same UPI or card in 5 to 7 days after we receive it") + '</small></span></label></div><p class="hint" id="freeNote" hidden>' + t("Free size pieces have no other size, so they can be returned for a refund.") + '</p></fieldset>' +
      '<div class="field" id="exWrap"><label for="rtSize">' + t("New size") + '</label><select id="rtSize"></select></div>' +
      '<div class="field"><label for="rtNotes">' + t("Anything else? (optional)") + '</label><textarea id="rtNotes"></textarea></div>' +
      '<p class="err" id="rtErr2" role="alert" hidden></p><button class="btn block">' + t("Send request") + '</button></form>';
  }
  function syncRet() {
    const it = document.querySelector('#retForm input[name="item"]:checked'); if (!it) return;
    const sizes = it.dataset.sizes.split(",").filter(z => z !== it.dataset.cur);
    const ex = document.querySelector('#retForm input[value="exchange"]'), rf = document.querySelector('#retForm input[value="refund"]'), free = !sizes.length || it.dataset.cur === "Free size";
    ex.disabled = free; if (free) rf.checked = true; else if (!rf.checked) ex.checked = true;
    document.getElementById("freeNote").hidden = !free;
    document.getElementById("rtSize").innerHTML = sizes.map(z => '<option>' + z + '</option>').join("");
    document.getElementById("exWrap").hidden = !ex.checked;
  }
  function returnDone(no) {
    const x = RS.record(no); if (!x || x.type !== "return") return notFound();
    return '<section class="section confirm"><div class="wrap narrow"><div class="tick" aria-hidden="true">' + ICON.check + '</div><h1 tabindex="-1">' + t("Request sent") + '</h1>' +
      '<div class="receipt"><div class="rc-head"><span>Rangsaaz Atelier</span><span>' + t("Request") + ' <b>' + x.no + '</b></span></div>' +
      receiptRows([[t("Order"), x.order], [t("Item"), esc(x.item.name) + ", " + x.item.size], [t("Reason"), t(x.reason)], [t("You asked for"), x.want === "exchange" ? t("Exchange for size {s}", { s: x.size }) : t("Refund")]]) + '</div>' +
      '<h2 class="h4">' + t("What happens next") + '</h2><ol class="next"><li>' + t("We confirm on WhatsApp and arrange a courier pickup in 1 to 2 days.") + '</li><li>' + t("Keep the tags on and pack it in the same cover.") + '</li><li>' + (x.want === "exchange" ? t("We send the new size as soon as it reaches us.") : t("The refund goes to the same UPI or card in 5 to 7 days after we receive it.")) + '</li></ol>' +
      '<div class="stack"><a class="btn" href="#/track/' + x.no + '">' + t("Track this request") + '</a></div></div></section>';
  }

  /* ---------- Info pages ---------- */
  function sizeGuide() {
    const cm = sizeGuide.cm;
    const v = n => cm ? Math.round(n * 2.54) : n;
    return '<section class="section"><div class="wrap narrow">' + head(t("Fit"), t("Size guide"), t("Body measurements, not garment measurements. Our pieces have about 2 inches of ease built in.")) +
      '<div class="chips" role="group" aria-label="' + t("Units") + '"><button type="button" class="chip" data-unit="in" aria-pressed="' + !cm + '">' + t("Inches") + '</button><button type="button" class="chip" data-unit="cm" aria-pressed="' + !!cm + '">' + t("Centimetres") + '</button></div>' +
      '<div class="table-wrap"><table><caption class="sr">' + t("Body measurements") + '</caption><thead><tr><th scope="col">' + t("Size") + '</th><th scope="col">' + t("Bust") + '</th><th scope="col">' + t("Waist") + '</th><th scope="col">' + t("Hip") + '</th><th scope="col">' + t("Shoulder") + '</th></tr></thead><tbody>' +
      RS.SIZE_CHART.map(r => '<tr><th scope="row">' + r[0] + '</th><td>' + v(r[1]) + '</td><td>' + v(r[2]) + '</td><td>' + v(r[3]) + '</td><td>' + v(r[4]) + '</td></tr>').join("") + '</tbody></table></div>' +
      '<p class="small muted">' + t("Sarees are free size. Lehengas have 2 inches of margin at the waist seam.") + '</p>' + rule +
      '<h2>' + t("How to measure") + '</h2><div class="measure"><svg viewBox="0 0 160 300" width="160" height="300" role="img" aria-label="' + t("Where to measure bust, waist, hip and shoulder") + '"><path d="M80 20c12 0 20 9 20 21s-8 21-20 21-20-9-20-21 8-21 20-21zM58 70h44l18 12-6 60-12-4v28l10 70c-14 6-30 8-32 8s-18-2-32-8l10-70v-28l-12 4-6-60z" fill="#f1e7d8" stroke="#6e5b55" stroke-width="1.5"/>' +
      '<g stroke="#7d1d2c" stroke-width="2" stroke-dasharray="4 3"><path d="M50 100h60"/><path d="M58 140h44"/><path d="M50 180h60"/><path d="M58 72h44"/></g><g font-size="11" fill="#2b1619" font-family="Manrope, sans-serif"><text x="114" y="104">1</text><text x="106" y="144">2</text><text x="114" y="184">3</text><text x="106" y="68">4</text></g></svg>' +
      '<ol class="next"><li><b>' + t("Bust") + '</b>: ' + t("around the fullest part, tape flat under the arms.") + '</li><li><b>' + t("Waist") + '</b>: ' + t("around the narrowest part, where you tie a salwar.") + '</li><li><b>' + t("Hip") + '</b>: ' + t("around the fullest part, feet together.") + '</li><li><b>' + t("Shoulder") + '</b>: ' + t("from one shoulder tip to the other across the back.") + '</li>' +
      '<li><b>' + t("Length") + '</b>: ' + t("from the shoulder, over the bust, to where you want it to end.") + '</li><li><b>' + t("Sleeve") + '</b>: ' + t("from the shoulder tip to where the sleeve should end.") + '</li></ol></div>' +
      '<div class="note-box">' + t("Between two sizes? Pick the larger one: we can take it in for free at the store. Or get it made to your measurements.") + ' <a href="#/custom">' + t("Made to measure") + '</a></div></div></section>';
  }
  function about() {
    return '<section class="section"><div class="wrap narrow">' + head(t("About us"), t("A small atelier in C-Scheme"), t("We design, dye and stitch in our own Jaipur workshop: block print from Sanganer, leheriya and gota from the old city, and bridal work done by hand.")) +
      '<div class="arch wide">' + img("1767955694884-d4bf352c23c2", t("Marigold gota patti lehenga from the workshop"), 800, 600, { focus: "50% 40%" }) + '</div>' +
      '<h2>' + t("How it works") + '</h2><div class="how-cards">' +
      '<div><h3>' + t("Buy") + '</h3><p>' + t("Choose your size, pay online or cash on delivery. We finish and dispatch in 3 to 5 days, with a courier number on WhatsApp.") + '</p></div>' +
      '<div><h3>' + t("Rent") + '</h3><p>' + t("Pick a free date, pay an advance and a refundable deposit, come for a trial, pick it up, return it the day after.") + '</p></div>' +
      '<div><h3>' + t("Made to measure") + '</h3><p>' + t("Send your idea and measurements. We send fabric photos and a price; a 50% advance starts the work.") + '</p></div></div>' +
      rule + '<h2>' + t("Visit the atelier") + '</h2>' + visitBlock() + '</div></section>';
  }
  const FAQ = [
    ["Do you ship outside Jaipur?", "Yes, across India by courier. Dispatch in 3 to 5 days, delivery in 4 to 7 days after that."],
    ["Is cash on delivery available?", "Yes, for shop orders, with a small fee. Rentals need an online advance to block the date."],
    ["How do I know my size?", "Use the size guide. If you are between sizes, pick the larger one: we take it in for free at the store."],
    ["Can I try a rental lehenga before my day?", "Yes. Every booking includes a trial fitting 1 to 3 days before, with small alterations."],
    ["When do I get my rental deposit back?", "Within 3 days of return, to the same account, after a check for damage."],
    ["Can I return or exchange?", "Shop orders within 7 days of delivery, unworn with tags. Made to measure pieces and rentals cannot be returned."],
    ["Do you stitch blouses for my own saree?", "Yes. Choose \"I have my own fabric\" in the stitching enquiry."],
    ["Can I change my rental date?", "Yes, once, up to 7 days before pickup, if the new date is free."]
  ];
  function faqList(n) { return '<div class="faq">' + FAQ.slice(0, n || FAQ.length).map(f => '<details><summary>' + t(f[0]) + '</summary><p>' + t(f[1]) + '</p></details>').join("") + '</div>'; }
  function faq() { return '<section class="section"><div class="wrap narrow">' + head(t("Help"), t("Questions we get asked")) + faqList() + '<p class="center"><button type="button" class="btn ghost" data-wa="faq">' + t("Ask on WhatsApp") + '</button></p></div></section>'; }
  function policies() {
    const s = RS.settings();
    const sec = (id, title, items) => '<section id="' + id + '" class="policy"><h2>' + t(title) + '</h2><ul>' + items.map(i => '<li>' + i + '</li>').join("") + '</ul></section>';
    return '<section class="section"><div class="wrap narrow">' + head(t("Policies"), t("Shipping, returns and rentals"), t("Plain rules, so you know before you pay.")) +
      '<nav class="toc" aria-label="' + t("On this page") + '"><a href="#/policies" data-jump="pShip">' + t("Shipping") + '</a><a href="#/policies" data-jump="pRet">' + t("Returns") + '</a><a href="#/policies" data-jump="pRent">' + t("Rental deposit") + '</a><a href="#/policies" data-jump="pMtm">' + t("Made to measure") + '</a></nav>' +
      sec("pShip", "Shipping", [t("Shipping is {a} per order, free above {f}.", { a: inr(s.shipFlat), f: inr(s.freeAbove) }), s.cod ? t("Cash on delivery costs {f} extra.", { f: inr(s.codFee) }) : t("Cash on delivery is not available right now."), t("Dispatch from Jaipur in 3 to 5 days. Delivery in 4 to 7 days after dispatch."), t("You get the courier number on WhatsApp the day it ships.")]) +
      sec("pRet", "Returns and exchange", [t("Within 7 days of delivery, unworn, with tags and in the original cover."), t("Exchange for another size is free: we pick up and re-deliver."), t("Refunds go to the same UPI or card in 5 to 7 days after we receive the piece. For cash on delivery, to a UPI ID you give us."), t("Made to measure pieces, altered pieces and rentals cannot be returned.")]) +
      sec("pRent", "Rental deposit rules", [t("To book, pay {a}% of the rent plus a refundable deposit of {d}% of the outfit value.", { a: s.advPct, d: s.depPct }), t("Pay the balance at pickup. Delivery in Jaipur costs {f}.", { f: inr(s.cityDel) }), t("Return by noon the day after your last day. Late returns cost one extra day of rent."),
        t("The deposit comes back within 3 days of return. Small stains are on us; tears, burns or missing pieces are taken from the deposit at repair cost."), t("Change your date once, free, up to 7 days before pickup. Cancel 15 or more days before: advance refunded minus {f}. Later: the advance is kept, the deposit is refunded.", { f: inr(500) })]) +
      sec("pMtm", "Made to measure", [t("A 50% advance starts the work. The balance is paid at the final fitting."), t("One trial and alterations for 30 days are free."), t("If you cancel after the fabric is cut, the advance is kept.")]) +
      '</div></section>';
  }
  function notFound(msg) { return '<section class="section"><div class="wrap narrow">' + head("", t("Not found"), msg || t("This page does not exist.")) + '<a class="btn" href="#/">' + t("Go home") + '</a></div></section>'; }
  function redirect(h) { setTimeout(() => { location.replace(h); }, 0); return ""; }

  /* ---------- Router ---------- */
  const TITLES = { "": "Home", shop: "Shop", p: "Shop", collections: "Collections", c: "Collections", lookbook: "Lookbook", wishlist: "Wishlist", bag: "Your bag", checkout: "Checkout", order: "Order placed",
    rent: "Rent a lehenga", r: "Rent a lehenga", booked: "Booking confirmed", custom: "Made to measure", enquiry: "Enquiry sent", track: "Track your order", returns: "Return or exchange", "return": "Request sent",
    "size-guide": "Size guide", about: "About us", faq: "FAQ", policies: "Policies" };
  let first = true;
  function render() {
    const h = decodeURIComponent(location.hash.replace(/^#\/?/, "")), p = h.split("/");
    let html;
    switch (p[0]) {
      case "": html = home(); break;
      case "shop": html = shop(p[1]); break;
      case "p": html = product(p[1]); break;
      case "collections": html = collections(); break;
      case "c": html = collection(p[1]); break;
      case "lookbook": html = lookbook(); break;
      case "wishlist": html = wishlist(); break;
      case "bag": html = bag(); break;
      case "checkout": html = p[1] === "payment" ? coPayment() : p[1] === "review" ? coReview() : coAddress(); break;
      case "order": html = orderDone(p[1]); break;
      case "rent": html = rentList(); break;
      case "r": html = p[2] === "details" ? rentalStep2(p[1]) : p[2] === "pay" ? rentalStep3(p[1]) : rentalStep1(p[1]); break;
      case "booked": html = rentalDone(p[1]); break;
      case "custom": html = custom(); break;
      case "enquiry": html = enquiryDone(p[1]); break;
      case "track": html = track(p[1]); break;
      case "returns": html = returns(p[1]); break;
      case "return": html = returnDone(p[1]); break;
      case "size-guide": html = sizeGuide(); break;
      case "about": html = about(); break;
      case "faq": html = faq(); break;
      case "policies": html = policies(); break;
      default: html = notFound();
    }
    if (html === "") return;
    app.innerHTML = html;
    document.title = t(TITLES[p[0]] || "Rangsaaz Atelier") + " | Rangsaaz Atelier, Jaipur";
    const tab = { shop: "shop", p: "shop", collections: "shop", c: "shop", lookbook: "shop", rent: "rent", r: "rent", booked: "rent", custom: "custom", enquiry: "custom", track: "track", returns: "track" }[p[0]] || "";
    document.querySelectorAll("[data-tab]").forEach(a => { if (a.dataset.tab === tab) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    if (!first) { window.scrollTo(0, 0); const h1 = app.querySelector("h1"); if (h1) h1.focus({ preventScroll: true }); }
    first = false;
    if (p[0] === "custom") toggleMeas();
    if (document.getElementById("retForm")) syncRet();
  }

  /* ---------- Validation ---------- */
  function check(spec, errEl) {
    let bad = null, msg = "";
    spec.forEach(s => {
      const el = document.getElementById(s[0]); if (!el) return;
      const v = el.value.trim(), ok = s[1] ? s[1](v) : v !== "";
      el.setAttribute("aria-invalid", ok ? "false" : "true");
      if (!ok && !bad) { bad = el; msg = s[2] || t("Please fill in: {f}.", { f: document.querySelector('label[for="' + s[0] + '"]').textContent }); }
    });
    if (bad) { errEl.textContent = msg; errEl.hidden = false; bad.focus(); return false; }
    errEl.hidden = true; return true;
  }
  const phoneRule = id => [id, RS.phoneOk, t("Please enter a 10-digit mobile number.")];
  const val = id => { const el = document.getElementById(id); return el ? el.value.trim() : ""; };

  /* ---------- Events ---------- */
  function toggleMeas() {
    const g = document.querySelector('input[name="measure"]:checked'), w = document.getElementById("measWrap");
    if (g && w) w.hidden = g.value !== "given";
  }
  app.addEventListener("click", e => {
    const b = e.target.closest("button, a[data-jump]"); if (!b) return;
    const ds = b.dataset;
    if (ds.jump) { e.preventDefault(); const el = document.getElementById(ds.jump); if (el) { el.scrollIntoView(); el.querySelector("h2").setAttribute("tabindex", "-1"); el.querySelector("h2").focus({ preventScroll: true }); } return; }
    if (ds.wish) {
      const w = wish(), i = w.indexOf(ds.wish);
      if (i > -1) w.splice(i, 1); else w.unshift(ds.wish);
      setJ(localStorage, WISH, w); counts();
      document.querySelectorAll('[data-wish="' + ds.wish + '"]').forEach(x => x.setAttribute("aria-pressed", i === -1));
      toast(i > -1 ? t("Removed from wishlist.") : t("Saved to your wishlist."));
      if (location.hash === "#/wishlist" && i > -1) render();
      return;
    }
    if (ds.wa) { openWa(ds.wa); return; }
    if (ds.view) {
      document.querySelectorAll(".thumb").forEach(x => x.setAttribute("aria-pressed", x === b));
      const m = document.getElementById("mainPh"); m.classList.toggle("zoom", ds.view === "close");
      return;
    }
    if (ds.size) {
      document.querySelectorAll("#sizes .chip").forEach(x => { x.setAttribute("aria-pressed", x === b); x.classList.toggle("on", x === b); });
      document.getElementById("sizeErr").hidden = true; return;
    }
    if (b.id === "addBtn") {
      const sel = document.querySelector('#sizes .chip[aria-pressed="true"]');
      if (!sel) { const er = document.getElementById("sizeErr"); er.hidden = false; document.querySelector("#sizes .chip:not([disabled])").focus(); return; }
      const c = cart(), id = ds.id, size = sel.dataset.size, line = c.find(l => l.id === id && l.size === size);
      if (line) line.qty = Math.min(5, line.qty + 1); else c.push({ id: id, size: size, qty: 1 });
      setCart(c); toast(t("Added to bag. Size {s}.", { s: size === "Free size" ? t("Free size") : size }));
      const a = document.createElement("a"); a.className = "btn block"; a.href = "#/bag"; a.textContent = t("Added. View bag");
      b.replaceWith(a); a.focus(); return;
    }
    if (ds.q != null) { const c = cart(), l = c[+ds.q]; l.qty = Math.max(1, Math.min(5, l.qty + +ds.d)); setCart(c); render(); const nb = app.querySelector('[data-q="' + ds.q + '"][data-d="' + ds.d + '"]'); if (nb) nb.focus(); return; }
    if (ds.rm != null) { const c = cart(); c.splice(+ds.rm, 1); setCart(c); render(); return; }
    if (b.id === "applyCode") { applyCode(); return; }
    if (b.id === "placeBtn") { placeOrder(); return; }
    if (ds.unit) { sizeGuide.cm = ds.unit === "cm"; render(); app.querySelector('[data-unit="' + ds.unit + '"]').focus(); return; }
    if (ds.sample || ds.rsample) {
      const s = (ds.sample || ds.rsample).split("|"), pre = ds.sample ? "t" : "rt", f = document.getElementById(pre + "Id").form;
      document.getElementById(pre + "Id").value = s[0]; document.getElementById(pre + "Phone").value = s[1];
      f.querySelectorAll("[aria-invalid]").forEach(x => x.setAttribute("aria-invalid", "false"));
      f.requestSubmit(); return;
    }

    /* Rental step 1 */
    const id = (location.hash.match(/^#\/r\/([^/]+)/) || [])[1];
    if (!id) return;
    const d = rdraft(id), r = RS.rental(id);
    const again = (sel) => { render(); const n = app.querySelector(sel); if (n) n.focus({ preventScroll: true }); };
    const keepScroll = fn => { const y = window.scrollY; fn(); window.scrollTo(0, y); };
    if (ds.rsize) { d.size = ds.rsize; setR(d); keepScroll(() => again('[data-rsize="' + d.size + '"]')); return; }
    if (ds.days) { d.days = +ds.days; setR(d); keepScroll(() => again('[data-days="' + d.days + '"]')); return; }
    if (ds.day) { d.start = ds.day; setR(d); keepScroll(() => again('[data-day="' + d.start + '"]')); return; }
    if (b.id === "calPrev" || b.id === "calNext") { const nd = new Date(d.y, d.m + (b.id === "calNext" ? 1 : -1), 1); d.y = nd.getFullYear(); d.m = nd.getMonth(); setR(d); keepScroll(() => again("#" + b.id)); return; }
    if (b.id === "rentNext") {
      const err = document.getElementById("rentErr"); let msg = "";
      if (!d.size) msg = t("Please choose your size.");
      else if (!d.start) msg = t("Please pick a free date on the calendar.");
      else if (!RS.rangeFree(r.id, d.start, d.days)) msg = t("Some of those days are already booked. Choose fewer days or another date.");
      if (msg) { err.textContent = msg; err.hidden = false; err.scrollIntoView({ block: "center" }); return; }
      location.hash = "#/r/" + id + "/details";
    }
  });
  app.addEventListener("change", e => {
    const el = e.target;
    if (el.dataset.f) { shopState[el.dataset.f] = el.value; const y = window.scrollY; render(); window.scrollTo(0, y); document.getElementById(el.id).focus({ preventScroll: true }); return; }
    if (el.id === "rDate" || el.id === "rSize") { if (el.id === "rDate") rentF.date = el.value; else rentF.size = el.value; const y = window.scrollY; render(); window.scrollTo(0, y); document.getElementById(el.id).focus({ preventScroll: true }); return; }
    if (el.name === "pay") { const d = draft(); d.pay = el.value; setDraft(d); document.getElementById("sumBox").innerHTML = summary(lines(), totals(lines(), d.pay, d.code)); return; }
    if (el.name === "pickup") { document.getElementById("delWrap").hidden = el.value !== "delivery"; return; }
    if (el.name === "measure") { toggleMeas(); return; }
    if (el.name === "want") { document.getElementById("exWrap").hidden = el.value !== "exchange"; return; }
    if (el.name === "item") { syncRet(); return; }
    if (el.id === "mDate") { const days = (RS.parse(el.value) - RS.today()) / 86400000; document.getElementById("rushHint").textContent = days < 14 ? t("Under 2 weeks is a rush order: we will tell you if it is possible.") : t("At least 7 days from today."); }
  });
  function applyCode() {
    const d = draft(), code = val("code"), ls = lines(), out = document.getElementById("codeOut");
    const c = coupon(code, ls.reduce((a, l) => a + l.price * l.qty, 0));
    if (!code) { d.code = ""; setDraft(d); out.innerHTML = ""; }
    else if (c.ok) { d.code = code.toUpperCase(); setDraft(d); out.innerHTML = '<span class="ok">' + t("Code applied: {n} off.", { n: inr(c.off) }) + '</span>'; }
    else { d.code = ""; setDraft(d); out.innerHTML = '<span class="err">' + esc(c.msg) + '</span>'; }
    document.getElementById("sumBox").innerHTML = summary(ls, totals(ls, d.pay || "UPI", d.code));
  }
  app.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.id === "code") { e.preventDefault(); applyCode(); } });
  app.addEventListener("submit", e => {
    e.preventDefault();
    const f = e.target;
    if (f.id === "pinForm") {
      const pin = val("pinIn"), out = document.getElementById("pinOut");
      if (!/^[1-9]\d{5}$/.test(pin)) { out.innerHTML = '<span class="err">' + t("Please enter a 6-digit PIN code.") + '</span>'; return; }
      const local = /^30[23]/.test(pin), days = local ? 4 : /^(1[1-4]|3[0-4])/.test(pin) ? 6 : 8;
      out.innerHTML = '<span class="ok">' + (local ? t("Jaipur: delivery by {d}, or pick it up at the store.", { d: fmtD(RS.addDays(RS.today(), days), { dow: true }) }) : t("Delivery to {p} by {d}.", { p: pin, d: fmtD(RS.addDays(RS.today(), days), { dow: true }) })) + (RS.settings().cod ? " " + t("Cash on delivery available.") : "") + '</span>';
      return;
    }
    if (f.id === "addrForm") {
      if (!check([["cName"], phoneRule("cPhone"), ["cAddr"], ["cCity"], ["cPin", v => /^[1-9]\d{5}$/.test(v), t("Please enter a 6-digit PIN code.")], ["cState"]], document.getElementById("coErr"))) return;
      const d = draft(); Object.assign(d, { name: val("cName"), phone: val("cPhone"), addr: val("cAddr"), city: val("cCity"), pin: val("cPin"), state: val("cState") }); setDraft(d);
      location.hash = "#/checkout/payment"; return;
    }
    if (f.id === "payForm") { const d = draft(); d.pay = f.querySelector('input[name="pay"]:checked').value; setDraft(d); location.hash = "#/checkout/review"; return; }
    if (f.id === "rentForm") {
      const id = location.hash.split("/")[2], d = rdraft(id), err = document.getElementById("rErr");
      const tt = f.querySelector('input[name="trialTime"]:checked'), pick = f.querySelector('input[name="pickup"]:checked').value;
      if (!tt) { err.textContent = t("Please choose a trial time."); err.hidden = false; f.querySelector('input[name="trialTime"]').focus(); return; }
      if (!check([["rName"], phoneRule("rPhone")].concat(pick === "delivery" ? [["rAddr"]] : []), err)) return;
      Object.assign(d, { trialDate: f.querySelector('input[name="trialDate"]:checked').value, trialTime: tt.value, pickup: pick, addr: val("rAddr"), occasion: val("rEvent"), name: val("rName"), phone: val("rPhone") });
      setR(d); location.hash = "#/r/" + id + "/pay"; return;
    }
    if (f.id === "rentPay") { bookRental(location.hash.split("/")[2], f); return; }
    if (f.id === "customForm") {
      const err = document.getElementById("mErr"), minBy = RS.iso(RS.addDays(RS.today(), 7));
      if (!check([["mDate", v => v && v >= minBy, t("Please choose a date at least 7 days from today.")], ["mName"], phoneRule("mPhone")], err)) return;
      const given = f.querySelector('input[name="measure"]:checked').value === "given", m = {};
      for (const k of MEAS) {
        const v = val("m" + k);
        if (given && v && !/^\d{1,2}(\.\d)?$/.test(v)) { err.textContent = t("Please enter measurements as numbers, for example 34 or 34.5."); err.hidden = false; document.getElementById("m" + k).focus(); return; }
        m[k] = given ? v : "";
      }
      const q = { no: RS.newNo("MM"), type: "stitch", at: new Date().toISOString(), cust: val("mName"), phone: RS.digits(val("mPhone")), city: val("mCity") || "Jaipur", kind: val("mType"), occasion: val("mOcc"),
        by: val("mDate"), fabric: f.querySelector('input[name="fabric"]:checked').value, budget: val("mBudget"), measure: given ? "given" : "store", m: m, notes: val("mNotes") };
      RS.addRecord(q); verified[q.no] = true;
      if (window.demoKit) window.demoKit.notifyOwner({ title: "New stitching enquiry " + q.no, body: q.cust.split(" ")[0] + ", " + q.kind + " for " + q.occasion.toLowerCase() + ", needed by " + fmtD(q.by) });
      location.hash = "#/enquiry/" + q.no; return;
    }
    if (f.id === "trackForm" || f.id === "retFind") {
      const tr = f.id === "trackForm", idF = tr ? "tId" : "rtId", phF = tr ? "tPhone" : "rtPhone", err = document.getElementById(tr ? "tErr" : "rtErr");
      if (!check([[idF], phoneRule(phF)], err)) return;
      const r = RS.record(val(idF));
      if (!r || RS.digits(r.phone) !== RS.digits(val(phF))) { err.textContent = t("We could not find that ID with this mobile number. Check both and try again."); err.hidden = false; document.getElementById(idF).focus(); return; }
      if (!tr && r.type !== "order") { err.textContent = t("Returns are only for shop orders (IDs starting RS-)."); err.hidden = false; return; }
      verified[r.no] = true;
      const target = (tr ? "#/track/" : "#/returns/") + r.no;
      if (location.hash === target) render(); else location.hash = target;
      return;
    }
    if (f.id === "retForm") {
      const o = RS.record(f.dataset.no), done = RS.records().filter(x => x.type === "return" && x.order === o.no);
      const open = o.items.filter(l => !done.some(x => x.item.id === l.id && x.item.size === l.size)), l = open[+f.querySelector('input[name="item"]:checked').value];
      const want = f.querySelector('input[name="want"]:checked').value;
      if (want === "exchange" && val("rtSize") === l.size) { const er = document.getElementById("rtErr2"); er.textContent = t("Please choose a size different from the one you have."); er.hidden = false; document.getElementById("rtSize").focus(); return; }
      const x = { no: RS.newNo("RT"), type: "return", at: new Date().toISOString(), order: o.no, cust: o.cust, phone: o.phone, city: o.city, item: { id: l.id, name: l.name, size: l.size, price: l.price }, reason: val("rtReason"), want: want, size: want === "exchange" ? val("rtSize") : "", notes: val("rtNotes") };
      RS.addRecord(x); verified[x.no] = true;
      if (window.demoKit) window.demoKit.notifyOwner({ title: "Return request " + x.no, body: o.cust.split(" ")[0] + ", " + l.name + ", " + (want === "exchange" ? "exchange for size " + x.size : "refund") });
      location.hash = "#/return/" + x.no;
    }
  });

  /* ---------- Shell: menu, language, WhatsApp ---------- */
  const menu = document.getElementById("menu"), waDlg = document.getElementById("waDialog");
  document.getElementById("menuBtn").addEventListener("click", () => { menu.showModal(); });
  menu.addEventListener("click", e => { if (e.target === menu || e.target.closest("a") || e.target.closest("[data-close]")) menu.close(); });
  function openWa(what) {
    const msg = document.getElementById("waMsg");
    msg.textContent = what && what.length > 4 && !/^(visit|faq)$/.test(what) ? t("Hi, I have a question about {x}", { x: what }) : t("Hi, I have a question about an order");
    if (waDlg.showModal) waDlg.showModal();
  }
  document.getElementById("waBtn").addEventListener("click", () => openWa(""));
  function applyLang() {
    const hi = I18N.lang() === "hi";
    document.documentElement.lang = hi ? "hi" : "en";
    document.querySelectorAll("[data-t]").forEach(el => { el.textContent = t(el.dataset.t); });
    document.querySelectorAll("[data-t-label]").forEach(el => { el.setAttribute("aria-label", t(el.dataset.tLabel)); });
    const lb = document.getElementById("langBtn");
    lb.textContent = hi ? "EN" : "हिंदी";
    lb.setAttribute("aria-label", hi ? "View in English" : "हिंदी में देखें");
    lb.setAttribute("lang", hi ? "en" : "hi");
    document.getElementById("hoursLine").textContent = hoursText() + " " + t("(sample hours)");
    counts();
  }
  document.getElementById("langBtn").addEventListener("click", () => {
    I18N.set(I18N.lang() === "hi" ? "en" : "hi"); applyLang();
    const y = window.scrollY; first = true; render(); window.scrollTo(0, y);
    toast(I18N.lang() === "hi" ? "अब हिंदी में" : "Now in English");
  });

  window.addEventListener("hashchange", render);
  window.addEventListener("storage", e => { if (e.key === RS.KEY || e.key === CART || e.key === WISH) { counts(); const y = window.scrollY; first = true; render(); window.scrollTo(0, y); } });
  applyLang(); render();
})();
