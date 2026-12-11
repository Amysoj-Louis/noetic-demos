/* Rangsaaz Atelier demo: customer site. Hash routes, no framework. */
(function () {
  var app = document.getElementById("app");
  var inr = RS.inr;
  var SHIP_FREE = 2999, SHIP = 149, COD_FEE = 49;
  var CART_KEY = "rangsaaz_cart_v1";
  var STATES = ["Andhra Pradesh", "Assam", "Bihar", "Chandigarh", "Chhattisgarh", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Odisha", "Punjab", "Rajasthan", "Tamil Nadu", "Telangana", "Uttar Pradesh", "Uttarakhand", "West Bengal"];
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function img(id, alt, w, h, eager) {
    return '<img src="' + RS.img(id, w) + '" alt="' + esc(alt) + '" width="' + w + '" height="' + h + '"' + (eager ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async">';
  }
  function cart() { try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) { return []; } }
  function setCart(c) { localStorage.setItem(CART_KEY, JSON.stringify(c)); updateCount(); }
  function updateCount() { document.getElementById("cartCount").textContent = cart().reduce(function (a, l) { return a + l.qty; }, 0); }
  function toast(msg) { var t = document.getElementById("toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove("show"); }, 2200); }
  function fmtDate(isoStr) { var d = new Date(isoStr + "T00:00:00"); return d.getDate() + " " + MONTHS[d.getMonth()].slice(0, 3) + " " + d.getFullYear(); }
  var demoNote = '<p class="demo-note" role="note">Demo: no payment is taken. On your own site this is a real payment.</p>';
  var tick = '<div class="tick" aria-hidden="true"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3"><path d="M5 12l5 5 9-10"/></svg></div>';

  /* ---------- Views ---------- */
  function productCard(p) {
    return '<a class="card" href="#p/' + p.id + '">' +
      '<div class="ph">' + img(p.img, p.name, 480, 640) + '</div>' +
      '<div class="tag">' + p.cat + '</div><div class="nm">' + p.name + '</div>' +
      '<div class="pr">' + inr(p.price) + (p.mrp ? '<s>' + inr(p.mrp) + '</s>' : '') + '</div></a>';
  }
  function rentalCard(r) {
    return '<a class="card" href="#r/' + r.id + '">' +
      '<div class="ph">' + img(r.img, r.name, 480, 640) + '</div>' +
      '<div class="tag">For rent</div><div class="nm">' + r.name + '</div>' +
      '<div class="pr">' + inr(r.perDay) + ' / day</div><div class="small muted">Deposit ' + inr(r.deposit) + ', refundable</div></a>';
  }

  function home() {
    var feat = ["gulnar-kurta", "kesar-saree", "haldi-lehenga", "basant-kurta"].map(RS.find);
    return '' +
      '<section class="hero" aria-labelledby="heroTitle">' + img("1746372283841-dbb3838f9935", "Woman in a pink embroidered lehenga standing in a palace doorway", 1200, 1500, true) +
      '<div class="wrap"><div class="eyebrow">Jaipur &middot; <span class="deva">रंगसाज़</span></div>' +
      '<h1 id="heroTitle">Dressed for every celebration</h1>' +
      '<p>Kurtis, sarees and lehengas made in our Jaipur workshop. Buy to keep, or rent a bridal lehenga for your day.</p>' +
      '<div class="paths"><a class="btn light" href="#shop">Shop</a><a class="btn" href="#rent">Rent for your event</a></div></div></section>' +

      '<section class="section how" aria-labelledby="howT"><div class="wrap"><span class="eyebrow-dark">No more "DM for price"</span>' +
      '<h2 id="howT">Everything is on the page</h2><ol>' +
      '<li><span class="n">1</span><div><b>See the price and your size</b><span class="muted small">Every piece shows its price, sizes in stock and a size chart.</span></div></li>' +
      '<li><span class="n">2</span><div><b>Check rental dates yourself</b><span class="muted small">Each lehenga shows which dates are free. Pick yours and book it.</span></div></li>' +
      '<li><span class="n">3</span><div><b>Pay by UPI, card or cash on delivery</b><span class="muted small">Shipping across India. Rentals can be picked up in Jaipur.</span></div></li>' +
      '</ol></div></section>' +

      '<section class="section" aria-labelledby="newT"><div class="wrap"><div class="section-head"><div><span class="eyebrow-dark">Shop</span><h2 id="newT">New in</h2></div><a href="#shop">View all</a></div>' +
      '<div class="grid">' + feat.map(productCard).join("") + '</div></div></section>' +

      '<section class="section" style="background:var(--sand)" aria-labelledby="rentT"><div class="wrap"><div class="section-head"><div><span class="eyebrow-dark">Rent</span><h2 id="rentT">Bridal and party lehengas</h2></div><a href="#rent">All rentals</a></div>' +
      '<p class="muted">Wear a lehenga made for a bride, without buying one. Pick your date, pay an advance and a refundable deposit, and collect it fitted.</p>' +
      '<div class="grid">' + RS.rentals.slice(0, 4).map(rentalCard).join("") + '</div></div></section>' +
      customSection();
  }

  var shopState = { cat: "All", size: "All" };
  function shop() {
    var cats = ["All", "Kurtis", "Sarees", "Lehengas"], sizes = ["All", "XS", "S", "M", "L", "XL", "XXL", "Free size"];
    var list = RS.products.filter(function (p) {
      return (shopState.cat === "All" || p.cat === shopState.cat) &&
        (shopState.size === "All" || (p.sizes.indexOf(shopState.size) > -1 && p.out.indexOf(shopState.size) === -1));
    });
    return '<section class="section"><div class="wrap"><span class="eyebrow-dark">Shop</span><h1>The collection</h1>' +
      '<div class="filters"><div role="group" aria-label="Category" class="chips">' + cats.map(function (c) {
        return '<button class="chip" data-cat="' + c + '" aria-pressed="' + (shopState.cat === c) + '">' + c + '</button>';
      }).join("") + '</div>' +
      '<div><label for="sizeFilter">Size in stock</label><select id="sizeFilter" style="max-width:220px">' + sizes.map(function (s) {
        return '<option' + (shopState.size === s ? " selected" : "") + '>' + s + '</option>';
      }).join("") + '</select></div></div>' +
      '<p class="small muted" aria-live="polite">' + list.length + ' piece' + (list.length === 1 ? "" : "s") + '</p>' +
      (list.length ? '<div class="grid">' + list.map(productCard).join("") + '</div>' : '<p class="empty">Nothing in this size yet. Try another size or <a href="#custom">order it made to measure</a>.</p>') +
      '</div></section>';
  }

  function sizeTable() {
    return '<details><summary>Size chart (inches)</summary><table><caption class="sr">Body measurements in inches</caption><thead><tr><th scope="col">Size</th><th scope="col">Bust</th><th scope="col">Waist</th><th scope="col">Hip</th></tr></thead><tbody>' +
      RS.sizeChart.map(function (r) { return '<tr><th scope="row">' + r[0] + '</th><td>' + r[1] + '</td><td>' + r[2] + '</td><td>' + r[3] + '</td></tr>'; }).join("") +
      '</tbody></table><p class="small muted" style="margin-top:8px">Between sizes? Pick the larger one, or <a href="#custom">send us your measurements</a>.</p></details>';
  }

  function product(id) {
    var p = RS.find(id); if (!p) return notFound();
    var single = p.sizes.length === 1;
    return '<div class="wrap"><a class="back" href="#shop">&larr; Back to shop</a><div class="pd">' +
      '<div class="ph">' + img(p.img, p.name, 800, 1000, true) + '</div><div>' +
      '<span class="eyebrow-dark">' + p.cat + '</span><h1 style="font-size:2.2rem">' + p.name + '</h1>' +
      '<p class="price-lg">' + inr(p.price) + (p.mrp ? '<s>' + inr(p.mrp) + '</s>' : '') + '</p>' +
      '<p class="small muted">Inclusive of taxes. ' + (p.price >= SHIP_FREE ? "Free shipping across India." : "Shipping " + inr(SHIP) + ", free above " + inr(SHIP_FREE) + ".") + '</p>' +
      '<p>' + p.desc + '</p><p class="small"><b>Fabric:</b> ' + p.fabric + '</p>' +
      '<fieldset><legend>Size</legend><div class="chips" id="sizes">' + p.sizes.map(function (s) {
        var out = p.out.indexOf(s) > -1;
        return '<button type="button" class="chip size-chip' + (single ? " on" : "") + '" data-size="' + s + '" aria-pressed="' + single + '"' + (out ? ' disabled aria-label="' + s + ', sold out"' : '') + '>' + s + '</button>';
      }).join("") + '</div><p class="err" id="sizeErr" hidden>Please choose a size.</p></fieldset>' +
      '<button class="btn block" id="addBtn" data-id="' + p.id + '">Add to bag</button>' +
      '<p class="note-box" style="margin-top:14px">Dispatched from Jaipur in 2 to 3 days. Delivery in 4 to 7 days across India. Want a different length or sleeve? <a href="#custom">Ask for made to measure</a>.</p>' +
      sizeTable() + '</div></div></div>';
  }

  function totalsFor(c, method) {
    var sub = c.reduce(function (a, l) { return a + RS.find(l.id).price * l.qty; }, 0);
    var ship = sub >= SHIP_FREE || sub === 0 ? 0 : SHIP;
    var cod = method === "COD" ? COD_FEE : 0;
    return { sub: sub, ship: ship, cod: cod, total: sub + ship + cod };
  }
  function totalsHtml(t) {
    return '<div class="totals"><div><span>Subtotal</span><span>' + inr(t.sub) + '</span></div>' +
      '<div><span>Shipping</span><span>' + (t.ship ? inr(t.ship) : "Free") + '</span></div>' +
      (t.cod ? '<div><span>Cash on delivery fee</span><span>' + inr(t.cod) + '</span></div>' : '') +
      '<div class="grand"><span>Total</span><span>' + inr(t.total) + '</span></div></div>';
  }

  function cartView() {
    var c = cart();
    if (!c.length) return '<section class="section"><div class="wrap"><h1>Your bag</h1><p class="empty">Your bag is empty.</p><a class="btn" href="#shop">Go to shop</a></div></section>';
    return '<section class="section"><div class="wrap" style="max-width:620px"><h1>Your bag</h1>' +
      c.map(function (l, i) {
        var p = RS.find(l.id);
        return '<div class="line">' + img(p.img, p.name, 152, 192) + '<div><b>' + p.name + '</b><div class="small muted">Size ' + l.size + '</div>' +
          '<div class="qty" role="group" aria-label="Quantity for ' + p.name + '"><button data-q="' + i + '" data-d="-1" aria-label="Decrease quantity">&minus;</button><span>' + l.qty + '</span><button data-q="' + i + '" data-d="1" aria-label="Increase quantity">+</button></div></div>' +
          '<div style="text-align:right"><b>' + inr(p.price * l.qty) + '</b><br><button class="link-btn small" data-rm="' + i + '">Remove</button></div></div>';
      }).join("") + totalsHtml(totalsFor(c)) +
      '<a class="btn block" href="#checkout">Checkout</a></div></section>';
  }

  function checkout() {
    var c = cart(); if (!c.length) { location.hash = "#cart"; return ""; }
    return '<section class="section"><div class="wrap" style="max-width:620px"><h1>Checkout</h1>' +
      '<form id="checkoutForm" novalidate>' +
      '<h3>Delivery address</h3>' +
      '<div class="field"><label for="cName">Full name</label><input id="cName" name="name" autocomplete="name" required></div>' +
      '<div class="field"><label for="cPhone">Mobile number</label><input id="cPhone" name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" pattern="[6-9][0-9]{9}" maxlength="10" required><div class="hint">10 digits. We send order updates here.</div></div>' +
      '<div class="field"><label for="cAddr">House, street, area</label><textarea id="cAddr" name="addr" autocomplete="street-address" required></textarea></div>' +
      '<div class="row2"><div class="field"><label for="cCity">City</label><input id="cCity" name="city" autocomplete="address-level2" required></div>' +
      '<div class="field"><label for="cPin">PIN code</label><input id="cPin" name="pin" inputmode="numeric" autocomplete="postal-code" pattern="[1-9][0-9]{5}" maxlength="6" required></div></div>' +
      '<div class="field"><label for="cState">State</label><select id="cState" name="state" autocomplete="address-level1" required><option value="">Choose state</option>' + STATES.map(function (s) { return '<option>' + s + '</option>'; }).join("") + '</select></div>' +
      '<fieldset><legend>Payment</legend><div class="pay-opts">' +
      '<label class="pay-opt"><input type="radio" name="pay" value="UPI" checked><span>UPI<small>GPay, PhonePe, Paytm or any UPI app</small></span></label>' +
      '<label class="pay-opt"><input type="radio" name="pay" value="Card"><span>Debit or credit card<small>Visa, Mastercard, RuPay</small></span></label>' +
      '<label class="pay-opt"><input type="radio" name="pay" value="COD"><span>Cash on delivery<small>' + inr(COD_FEE) + ' extra</small></span></label>' +
      '</div></fieldset>' +
      '<div id="coTotals">' + totalsHtml(totalsFor(c, "UPI")) + '</div>' + demoNote +
      '<p class="err" id="coErr" role="alert" hidden></p>' +
      '<button class="btn block" style="margin-top:14px" id="placeBtn">Place order</button></form></div></section>';
  }

  function orderDone(no) {
    var o = RS.load().orders.filter(function (x) { return x.no === no; })[0]; if (!o) return notFound();
    return '<section class="confirm"><div class="wrap" style="max-width:560px">' + tick +
      '<h1 style="font-size:2.2rem">Thank you, ' + esc(o.name.split(" ")[0]) + '</h1><p>Your order is placed.</p><p class="ord">Order ' + o.no + '</p>' +
      '<div class="summary-box">' + o.items.map(function (l) { return '<div class="pay-row"><span>' + esc(l.name) + ' &middot; ' + esc(l.size) + ' &times; ' + l.qty + '</span><b>' + inr(l.price * l.qty) + '</b></div>'; }).join("") +
      '<div class="pay-row"><span>Total</span><b>' + inr(o.total) + '</b></div><p class="small muted" style="margin:10px 0 0">' + (o.pay === "COD" ? "Pay in cash on delivery" : "Paid by " + o.pay) + '. Shipping to ' + esc(o.city) + ', ' + esc(o.state) + '. Expected in 4 to 7 days.</p></div>' +
      demoNote + '<p class="small muted" style="margin-top:14px">This order now shows in the <a href="owner.html">owner\'s view</a>.</p>' +
      '<a class="btn ghost" href="#shop">Continue shopping</a></div></section>';
  }

  function rentList() {
    return '<section class="section"><div class="wrap"><span class="eyebrow-dark">Rent for your event</span><h1>Bridal and party lehengas on rent</h1>' +
      '<p class="muted" style="max-width:60ch">Each lehenga shows its free dates. Pay 50% of the rent as advance plus a refundable deposit to book. The rest is paid at pickup. The deposit comes back within 3 days of return.</p>' +
      '<div class="grid">' + RS.rentals.map(rentalCard).join("") + '</div></div></section>';
  }

  /* Rental booking state */
  var rs = null;
  function rental(id) {
    var r = RS.findRental(id); if (!r) return notFound();
    if (!rs || rs.id !== id) { var t = RS.today(); rs = { id: id, size: null, start: null, days: 1, y: t.getFullYear(), m: t.getMonth(), step: 1 }; }
    return '<div class="wrap"><a class="back" href="#rent">&larr; All rentals</a><div class="pd">' +
      '<div class="ph">' + img(r.img, r.name, 800, 1000, true) + '</div><div id="rentPanel">' + rentPanel(r) + '</div></div></div>';
  }
  function rentCost(r) {
    var rent = r.perDay * rs.days, adv = Math.round(rent / 2);
    return { rent: rent, adv: adv, bal: rent - adv, dep: r.deposit, now: adv + r.deposit };
  }
  function rangeFree(r, start, days) {
    var b = RS.bookedDates(r), s = new Date(start + "T00:00:00");
    for (var i = 0; i < days; i++) if (b[RS.iso(RS.addDays(s, i))]) return false;
    return true;
  }
  function calendar(r) {
    var b = RS.bookedDates(r), t = RS.today(), first = new Date(rs.y, rs.m, 1), n = new Date(rs.y, rs.m + 1, 0).getDate();
    var lead = (first.getDay() + 6) % 7, cells = "";
    ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].forEach(function (d) { cells += '<span class="dow" aria-hidden="true">' + d + '</span>'; });
    for (var i = 0; i < lead; i++) cells += '<span class="day blank"></span>';
    var selSet = {};
    if (rs.start) for (var k = 0; k < rs.days; k++) selSet[RS.iso(RS.addDays(new Date(rs.start + "T00:00:00"), k))] = k;
    for (var d = 1; d <= n; d++) {
      var dt = new Date(rs.y, rs.m, d), key = RS.iso(dt), past = dt < RS.addDays(t, 2), booked = !!b[key];
      var cls = "day" + (booked ? " booked" : "") + (past ? " past" : "") + (selSet[key] === 0 ? " sel" : selSet[key] > 0 ? " range" : "");
      var label = d + " " + MONTHS[rs.m] + (booked ? ", already booked" : past ? ", not available" : selSet[key] != null ? ", selected" : ", free");
      cells += '<button type="button" class="' + cls + '" data-day="' + key + '"' + (booked || past ? " disabled" : "") + ' aria-label="' + label + '">' + d + '</button>';
    }
    var canPrev = rs.y > t.getFullYear() || rs.m > t.getMonth();
    return '<div class="cal"><div class="cal-head"><button type="button" id="calPrev" aria-label="Previous month"' + (canPrev ? "" : " disabled") + '>&lsaquo;</button><b aria-live="polite">' + MONTHS[rs.m] + ' ' + rs.y + '</b><button type="button" id="calNext" aria-label="Next month">&rsaquo;</button></div>' +
      '<div class="cal-grid">' + cells + '</div>' +
      '<div class="legend"><span><i style="background:var(--ivory);border:1px solid var(--line)"></i>Free</span><span><i style="background:#f0dede"></i>Already booked</span><span><i style="background:var(--maroon)"></i>Your date</span></div></div>';
  }
  function rentPanel(r) {
    var c = rentCost(r);
    var head = '<span class="eyebrow-dark">For rent</span><h1 style="font-size:2.2rem">' + r.name + '</h1>' +
      '<p class="price-lg">' + inr(r.perDay) + ' <span class="small muted" style="font-weight:600">per day</span></p>' +
      '<p class="small muted">Refundable deposit ' + inr(r.deposit) + '</p><p>' + r.desc + '</p>';
    if (rs.step === 1) {
      return head +
        '<fieldset><legend>Your size</legend><div class="chips">' + r.sizes.map(function (s) {
          return '<button type="button" class="chip size-chip" data-rsize="' + s + '" aria-pressed="' + (rs.size === s) + '">' + s + '</button>';
        }).join("") + '</div><div class="hint">Fitting and small alterations are included at pickup.</div></fieldset>' +
        '<fieldset><legend>Event date (pickup day)</legend>' + calendar(r) + '</fieldset>' +
        '<fieldset><legend id="daysL">How many days?</legend><div class="chips" role="group" aria-labelledby="daysL">' + [1, 2, 3].map(function (d) {
          return '<button type="button" class="chip" data-days="' + d + '" aria-pressed="' + (rs.days === d) + '">' + d + ' day' + (d > 1 ? "s" : "") + '</button>';
        }).join("") + '</div></fieldset>' +
        '<div class="summary-box" aria-live="polite">' + (rs.start ? '<div class="pay-row"><span>Dates</span><b>' + fmtDate(rs.start) + (rs.days > 1 ? ' to ' + fmtDate(RS.iso(RS.addDays(new Date(rs.start + "T00:00:00"), rs.days - 1))) : '') + '</b></div>' : '<p class="small muted" style="margin:0">Pick a free date above.</p>') +
        '<div class="pay-row"><span>Rent, ' + rs.days + ' day' + (rs.days > 1 ? "s" : "") + '</span><span>' + inr(c.rent) + '</span></div>' +
        '<div class="pay-row"><span>Pay now: 50% advance</span><span>' + inr(c.adv) + '</span></div>' +
        '<div class="pay-row"><span>Pay now: refundable deposit</span><span>' + inr(c.dep) + '</span></div>' +
        '<div class="pay-row"><b>Pay now</b><b>' + inr(c.now) + '</b></div>' +
        '<div class="pay-row" style="border:0"><span class="muted">Balance at pickup</span><span class="muted">' + inr(c.bal) + '</span></div></div>' +
        (rs.start && !rangeFree(r, rs.start, rs.days)
          ? '<p class="err" id="rentErr" role="alert">Some of those days are already booked. Choose fewer days or another date.</p>'
          : '<p class="err" id="rentErr" role="alert" hidden></p>') +
        '<button class="btn block" id="rentNext">Continue to book</button>';
    }
    return head + '<div class="steps"><span>Date</span> &rsaquo; <b>Details and payment</b></div>' +
      '<div class="note-box" style="margin-bottom:16px"><b>' + r.name + '</b>, size ' + rs.size + '<br>' + fmtDate(rs.start) + ', ' + rs.days + ' day' + (rs.days > 1 ? "s" : "") + ' <button type="button" class="link-btn" id="rentBack">Change</button></div>' +
      '<form id="rentForm" novalidate>' +
      '<div class="field"><label for="rName">Full name</label><input id="rName" autocomplete="name" required></div>' +
      '<div class="field"><label for="rPhone">Mobile number</label><input id="rPhone" type="tel" inputmode="numeric" autocomplete="tel-national" pattern="[6-9][0-9]{9}" maxlength="10" required></div>' +
      '<div class="field"><label for="rEvent">Occasion</label><select id="rEvent"><option>Wedding</option><option>Sangeet</option><option>Reception</option><option>Engagement</option><option>Other</option></select></div>' +
      '<fieldset><legend>Pickup</legend><div class="pay-opts">' +
      '<label class="pay-opt"><input type="radio" name="pick" value="Store pickup" checked><span>Pick up at the store<small>Fitting done on the spot</small></span></label>' +
      '<label class="pay-opt"><input type="radio" name="pick" value="Delivery in Jaipur"><span>Deliver in Jaipur<small>' + inr(300) + ', paid at delivery</small></span></label></div></fieldset>' +
      '<fieldset><legend>Pay advance and deposit</legend><div class="pay-opts">' +
      '<label class="pay-opt"><input type="radio" name="rpay" value="UPI" checked><span>UPI</span></label>' +
      '<label class="pay-opt"><input type="radio" name="rpay" value="Card"><span>Debit or credit card</span></label></div></fieldset>' +
      '<div class="summary-box"><div class="pay-row"><span>50% advance</span><span>' + inr(c.adv) + '</span></div><div class="pay-row"><span>Refundable deposit</span><span>' + inr(c.dep) + '</span></div><div class="pay-row"><b>Pay now</b><b>' + inr(c.now) + '</b></div></div>' +
      demoNote + '<p class="err" id="rErr" role="alert" hidden></p>' +
      '<button class="btn block" style="margin-top:14px">Pay ' + inr(c.now) + ' and book</button></form>';
  }

  function rentalDone(no) {
    var x = RS.load().rentals.filter(function (y) { return y.no === no; })[0]; if (!x) return notFound();
    return '<section class="confirm"><div class="wrap" style="max-width:560px">' + tick +
      '<h1 style="font-size:2.2rem">Your date is booked</h1><p class="ord">Booking ' + x.no + '</p>' +
      '<div class="summary-box"><div class="pay-row"><span>Outfit</span><b>' + esc(x.name) + ', ' + esc(x.size) + '</b></div>' +
      '<div class="pay-row"><span>Pickup</span><b>' + fmtDate(x.date) + ', ' + x.days + ' day' + (x.days > 1 ? "s" : "") + '</b></div>' +
      '<div class="pay-row"><span>Paid now (advance + deposit)</span><b>' + inr(x.paid) + '</b></div>' +
      '<div class="pay-row"><span>Balance at pickup</span><b>' + inr(x.balance) + '</b></div>' +
      '<p class="small muted" style="margin:10px 0 0">' + esc(x.pickup) + '. The deposit of ' + inr(x.deposit) + ' comes back within 3 days of return.</p></div>' +
      demoNote + '<p class="small muted" style="margin-top:14px">This date is now blocked on the calendar and shows in the <a href="owner.html">owner\'s view</a>.</p>' +
      '<a class="btn ghost" href="#rent">See other lehengas</a></div></section>';
  }

  function customSection() {
    return '<section class="section custom" id="customSec" aria-labelledby="customT"><div class="wrap" style="max-width:720px">' +
      '<span class="eyebrow-dark" style="color:var(--gold-l)">Made to measure &middot; <span class="deva">नाप से सिलाई</span></span><h2 id="customT">Stitched to your measurements</h2>' +
      '<p>Send your measurements and what you have in mind. We reply with fabric options, a price and a date. Most pieces take 2 to 3 weeks.</p>' +
      '<form id="customForm" novalidate>' +
      '<div class="row2"><div class="field"><label for="mName">Name</label><input id="mName" autocomplete="name" required></div>' +
      '<div class="field"><label for="mPhone">Mobile</label><input id="mPhone" type="tel" inputmode="numeric" autocomplete="tel-national" pattern="[6-9][0-9]{9}" maxlength="10" required></div></div>' +
      '<div class="row2"><div class="field"><label for="mType">Outfit</label><select id="mType"><option>Kurta set</option><option>Lehenga</option><option>Saree blouse</option><option>Anarkali</option><option>Other</option></select></div>' +
      '<div class="field"><label for="mDate">Needed by</label><input id="mDate" type="date"></div></div>' +
      '<p class="small" style="margin-bottom:8px"><b>Measurements in inches</b></p>' +
      '<div class="row3">' + [["Bust", "mBust"], ["Waist", "mWaist"], ["Hip", "mHip"], ["Shoulder", "mShoulder"], ["Length", "mLength"], ["Sleeve", "mSleeve"]].map(function (f) {
        return '<div class="field"><label for="' + f[1] + '">' + f[0] + '</label><input id="' + f[1] + '" inputmode="decimal" pattern="[0-9]+(\\.[0-9])?" maxlength="4"></div>';
      }).join("") + '</div>' +
      '<div class="hint" style="margin:-6px 0 14px">Not sure how to measure? Leave them blank and we will call to take them with you.</div>' +
      '<div class="field"><label for="mNotes">What would you like?</label><textarea id="mNotes" placeholder="Colour, neckline, sleeve, budget, a reference photo you liked"></textarea></div>' +
      '<p class="err" id="mErr" role="alert" hidden></p>' +
      '<button class="btn light block">Send enquiry</button></form><div id="customDone" aria-live="polite"></div></div></section>';
  }

  function notFound() { return '<section class="section"><div class="wrap"><h1>Not found</h1><a href="#">Go home</a></div></section>'; }

  /* ---------- Router ---------- */
  function render() {
    var h = decodeURIComponent(location.hash.slice(1)), parts = h.split("/"), html, tab = "";
    switch (parts[0]) {
      case "": html = home(); break;
      case "shop": html = shop(); tab = "shop"; break;
      case "p": html = product(parts[1]); tab = "shop"; break;
      case "cart": html = cartView(); break;
      case "checkout": html = checkout(); break;
      case "order": html = orderDone(parts[1]); break;
      case "rent": html = rentList(); tab = "rent"; break;
      case "r": html = rental(parts[1]); tab = "rent"; break;
      case "booked": html = rentalDone(parts[1]); tab = "rent"; break;
      case "custom": html = customSection(); tab = "custom"; break;
      default: html = notFound();
    }
    if (html === "") return;
    app.innerHTML = html;
    document.querySelectorAll(".tabs-mobile a").forEach(function (a) { if (a.dataset.tab === tab) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    window.scrollTo(0, 0);
    if (parts[0] !== "") app.focus({ preventScroll: true });
  }
  function rerenderRent() {
    var r = RS.findRental(rs.id), panel = document.getElementById("rentPanel");
    if (panel) panel.innerHTML = rentPanel(r);
  }

  /* ---------- Events (delegated) ---------- */
  app.addEventListener("click", function (e) {
    var t = e.target.closest("button"); if (!t) return;
    if (t.dataset.cat) { shopState.cat = t.dataset.cat; app.innerHTML = shop(); return; }
    if (t.dataset.size) {
      document.querySelectorAll("#sizes .chip").forEach(function (b) { b.setAttribute("aria-pressed", b === t); b.classList.toggle("on", b === t); });
      document.getElementById("sizeErr").hidden = true; return;
    }
    if (t.id === "addBtn") {
      var sel = document.querySelector('#sizes .chip[aria-pressed="true"]');
      if (!sel) { document.getElementById("sizeErr").hidden = false; return; }
      var c = cart(), id = t.dataset.id, size = sel.dataset.size, line = c.filter(function (l) { return l.id === id && l.size === size; })[0];
      if (line) line.qty++; else c.push({ id: id, size: size, qty: 1 });
      setCart(c); toast("Added to bag. Size " + size + ".");
      t.outerHTML = '<a class="btn block" href="#cart">Added. View bag</a>';
      return;
    }
    if (t.dataset.q != null) { var c2 = cart(), l2 = c2[+t.dataset.q]; l2.qty = Math.max(1, Math.min(5, l2.qty + +t.dataset.d)); setCart(c2); render(); return; }
    if (t.dataset.rm != null) { var c3 = cart(); c3.splice(+t.dataset.rm, 1); setCart(c3); render(); return; }
    if (t.dataset.rsize) { rs.size = t.dataset.rsize; rerenderRent(); return; }
    if (t.dataset.days) { rs.days = +t.dataset.days; rerenderRent(); var f = document.querySelector('[data-days="' + rs.days + '"]'); if (f) f.focus(); return; }
    if (t.dataset.day) {
      var r = RS.findRental(rs.id);
      rs.start = t.dataset.day; rerenderRent();
      if (!rangeFree(r, rs.start, rs.days)) { var er = document.getElementById("rentErr"); er.textContent = "Some of those days are already booked. Choose fewer days or another date."; er.hidden = false; }
      var again = document.querySelector('[data-day="' + rs.start + '"]'); if (again) again.focus();
      return;
    }
    if (t.id === "calPrev" || t.id === "calNext") {
      var d = new Date(rs.y, rs.m + (t.id === "calNext" ? 1 : -1), 1); rs.y = d.getFullYear(); rs.m = d.getMonth(); rerenderRent();
      var nb = document.getElementById(t.id); if (nb && !nb.disabled) nb.focus(); return;
    }
    if (t.id === "rentNext") {
      var r2 = RS.findRental(rs.id), err = document.getElementById("rentErr"), msg = "";
      if (!rs.size) msg = "Please choose your size.";
      else if (!rs.start) msg = "Please pick a free date on the calendar.";
      else if (!rangeFree(r2, rs.start, rs.days)) msg = "Some of those days are already booked. Choose fewer days or another date.";
      if (msg) { err.textContent = msg; err.hidden = false; return; }
      rs.step = 2; rerenderRent(); document.getElementById("rentPanel").scrollIntoView(); var fn = document.getElementById("rName"); if (fn) fn.focus({ preventScroll: true }); return;
    }
    if (t.id === "rentBack") { rs.step = 1; rerenderRent(); return; }
  });
  app.addEventListener("change", function (e) {
    if (e.target.id === "sizeFilter") { shopState.size = e.target.value; app.innerHTML = shop(); document.getElementById("sizeFilter").focus(); }
    if (e.target.name === "pay") document.getElementById("coTotals").innerHTML = totalsHtml(totalsFor(cart(), e.target.value));
  });

  function check(ids, errEl) {
    var bad = null;
    ids.forEach(function (id) { var el = document.getElementById(id); var ok = el.value.trim() !== "" && el.checkValidity(); el.setAttribute("aria-invalid", !ok); if (!ok && !bad) bad = el; });
    if (bad) { errEl.textContent = "Please check: " + document.querySelector('label[for="' + bad.id + '"]').textContent + "."; errEl.hidden = false; bad.focus(); return false; }
    errEl.hidden = true; return true;
  }

  function val(id) { return document.getElementById(id).value.trim(); }

  app.addEventListener("submit", function (e) {
    e.preventDefault();
    var f = e.target;
    if (f.id === "checkoutForm") {
      if (!check(["cName", "cPhone", "cAddr", "cCity", "cPin", "cState"], document.getElementById("coErr"))) return;
      var c = cart(), pay = f.querySelector('input[name="pay"]:checked').value, t = totalsFor(c, pay), d = RS.load();
      var o = { no: RS.orderNo("RS"), at: new Date().toISOString(), name: val("cName"), phone: val("cPhone"), city: val("cCity"), state: val("cState"), pin: val("cPin"),
        items: c.map(function (l) { var p = RS.find(l.id); return { id: l.id, name: p.name, size: l.size, qty: l.qty, price: p.price }; }), pay: pay, total: t.total, status: "new", demo: true };
      d.orders.unshift(o); RS.save(d); setCart([]); location.hash = "#order/" + o.no; return;
    }
    if (f.id === "rentForm") {
      if (!check(["rName", "rPhone"], document.getElementById("rErr"))) return;
      var r = RS.findRental(rs.id);
      if (!rangeFree(r, rs.start, rs.days)) { var er = document.getElementById("rErr"); er.textContent = "That date was just booked. Please pick another."; er.hidden = false; return; }
      var cst = rentCost(r), d2 = RS.load();
      var x = { no: RS.orderNo("RN"), at: new Date().toISOString(), outfit: r.id, name: r.name, size: rs.size, date: rs.start, days: rs.days,
        customer: document.getElementById("rName").value.trim(), phone: document.getElementById("rPhone").value.trim(), occasion: document.getElementById("rEvent").value,
        pickup: f.querySelector('input[name="pick"]:checked').value, pay: f.querySelector('input[name="rpay"]:checked').value,
        rent: cst.rent, paid: cst.now, advance: cst.adv, deposit: cst.dep, balance: cst.bal, demo: true };
      d2.rentals.unshift(x); RS.save(d2); rs = null; location.hash = "#booked/" + x.no; return;
    }
    if (f.id === "customForm") {
      if (!check(["mName", "mPhone"], document.getElementById("mErr"))) return;
      var nums = ["mBust", "mWaist", "mHip", "mShoulder", "mLength", "mSleeve"];
      for (var i = 0; i < nums.length; i++) { var el = document.getElementById(nums[i]); if (el.value && !el.checkValidity()) { var me = document.getElementById("mErr"); me.textContent = "Please enter measurements as numbers, for example 34 or 34.5."; me.hidden = false; el.focus(); return; } }
      var d3 = RS.load(), q = { no: RS.orderNo("MM"), at: new Date().toISOString(), name: document.getElementById("mName").value.trim(), phone: document.getElementById("mPhone").value.trim(), type: document.getElementById("mType").value, by: document.getElementById("mDate").value, notes: document.getElementById("mNotes").value.trim(), m: {} };
      nums.forEach(function (n) { q.m[n.slice(1)] = document.getElementById(n).value; });
      d3.enquiries.unshift(q); RS.save(d3);
      f.hidden = true;
      var done = document.getElementById("customDone");
      done.innerHTML = '<div class="note-box"><b>Enquiry ' + q.no + ' sent.</b> We will reply on your mobile with fabric options, a price and a date. On your own site this also reaches your phone at once.</div>';
      done.querySelector(".note-box").setAttribute("tabindex", "-1"); done.querySelector(".note-box").focus();
    }
  });

  /* WhatsApp demo */
  var dlg = document.getElementById("waDialog");
  document.getElementById("waBtn").addEventListener("click", function () { if (dlg.showModal) dlg.showModal(); else toast("On your own site this opens your WhatsApp."); });

  window.addEventListener("hashchange", render);
  updateCount(); render();
})();
