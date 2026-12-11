/* Shared demo chrome for every Noetic demo site.
   Use on every page of a demo, before </body>:
     <link rel="stylesheet" href="../_shared/demo-kit.css">
     <script src="../_shared/demo-kit.js" defer
       data-business="Ilavam Bridal Studio"   (the sample business name)
       data-trade="bridal studios"            (plural trade, for the closing line)
       data-view="customer"                   ("customer" or "owner": which page this is)
       data-customer="index.html" data-owner="owner.html"
       data-try="Book a package and pay the advance"></script>  (the one thing to try as a customer)
   API for the site's own scripts:
     window.demoKit.notifyOwner({title: "New booking", body: "Priya, 14 Dec, ₹7,200 advance paid"})
       shows the alert the owner's phone would get, with a link to the owner's view. */
(function () {
  var s = document.currentScript || document.querySelector('script[src*="demo-kit.js"]');
  var d = (s && s.dataset) || {};
  var biz = d.business || "This business";
  var view = d.view === "owner" ? "owner" : "customer";
  var cust = d.customer || "index.html";
  var own = d.owner || "owner.html";
  var trade = d.trade || "small businesses";
  var tryText = d.try || "Place an order as a customer";
  var IG = "https://www.instagram.com/i.mtheoneuthink/";
  var HUB = "../";

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function init() {
    document.body.classList.add("dk-on");
    var bar = el("div", "dk-bar");
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", "About this demo");
    bar.innerHTML =
      '<div class="dk-bar__label"><b>Demo website</b><span>' + esc(biz) + ' is a sample business</span></div>' +
      '<nav class="dk-switch" aria-label="Switch view">' +
      '<a href="' + esc(cust) + '"' + (view === "customer" ? ' aria-current="page"' : "") + '>Customer</a>' +
      '<a href="' + esc(own) + '"' + (view === "owner" ? ' aria-current="page"' : "") + '>Owner</a></nav>';
    document.body.insertBefore(bar, document.body.firstChild);

    var key = "dk-hint-" + location.pathname.replace(/[^a-z0-9]/gi, "");
    var seen = false;
    try { seen = sessionStorage.getItem(key) === "1"; } catch (e) {}
    if (!seen) {
      var hint = el("div", "dk-hint");
      hint.setAttribute("role", "note");
      hint.innerHTML = view === "customer"
        ? '<div><strong>Try it like a customer.</strong><ol><li>' + esc(tryText) + '.</li><li>Tap <strong>Owner</strong> at the top to see it arrive.</li></ol></div>'
        : '<div><strong>This is what the owner sees.</strong><ol><li>Every order or booking from the site lands here, already paid.</li><li>Tap <strong>Customer</strong> to place one and watch it appear.</li></ol></div>';
      var x = el("button", null, "&times;");
      x.type = "button";
      x.setAttribute("aria-label", "Close tip");
      x.addEventListener("click", function () { hint.remove(); try { sessionStorage.setItem(key, "1"); } catch (e) {} });
      hint.appendChild(x);
      document.body.appendChild(hint);
      setTimeout(function () { if (hint.isConnected) { hint.remove(); try { sessionStorage.setItem(key, "1"); } catch (e) {} } }, 12000);
    }

    var cta = el("section", "dk-cta");
    cta.setAttribute("aria-label", "Get a site like this");
    cta.innerHTML =
      '<h2>Want a site like this for your business?</h2>' +
      '<p>We build websites for ' + esc(trade) + ' and other small businesses, around your own products and the way you take orders. ' +
      'Websites start at &#8377;5,000 plus the domain, and go live in about 7 days.</p>' +
      '<a href="' + IG + '" target="_blank" rel="noopener">Message Louis on Instagram</a>' +
      '<a class="dk-more" href="' + HUB + '">See demos for other businesses</a>' +
      '<small>Demo by Noetic Laboratories, Chennai. ' + esc(biz) + ' is a sample business: no real orders or payments are taken.</small>';
    document.body.appendChild(cta);
  }

  var toast, timer;
  function notifyOwner(o) {
    o = o || {};
    if (!toast) {
      toast = el("div", "dk-toast");
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }
    toast.innerHTML =
      '<div class="dk-toast__app">Alert on the owner\'s phone</div>' +
      '<div class="dk-toast__title">' + esc(o.title || "New order") + '</div>' +
      '<div class="dk-toast__body">' + esc(o.body || "") + '</div>' +
      (view === "customer" ? '<a href="' + esc(own) + '">See it in the owner\'s view &rarr;</a>' : "");
    requestAnimationFrame(function () { toast.classList.add("dk-show"); });
    clearTimeout(timer);
    timer = setTimeout(function () { toast.classList.remove("dk-show"); }, 9000);
  }

  window.demoKit = { notifyOwner: notifyOwner };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
