/* Thenmozhi's Oven (a fictional sample business): shared data and storage for the customer site and the owner app.
   Everything lives in localStorage under the "thenmozhi:" prefix, so a change in the owner app (price, sold out,
   closed day, order status) shows on the customer site in the same browser. */
(function () {
  "use strict";

  var P = "thenmozhi:";
  var KEYS = {
    orders: P + "orders", patches: P + "patches", menu: P + "menu", settings: P + "settings", days: P + "days",
    enquiries: P + "enquiries", cart: P + "cart", lang: P + "lang", prep: P + "prep", reminders: P + "reminders", seen: P + "seen"
  };
  function load(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function img(id, w) { return "https://images.unsplash.com/photo-" + id + "?w=" + (w || 800) + "&q=70"; }

  /* ---------- Dates (local, noon-anchored ISO yyyy-mm-dd) ---------- */
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function iso(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function fromIso(s) { var p = String(s).split("-"); return new Date(+p[0], +p[1] - 1, +p[2], 12); }
  function today() { return iso(new Date()); }
  function addDays(s, n) { var d = fromIso(s); d.setDate(d.getDate() + n); return iso(d); }
  function dayDiff(a, b) { return Math.round((fromIso(b) - fromIso(a)) / 864e5); } /* b - a in days */
  function epochDay(s) { var d = fromIso(s); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); }
  function weekStart(s) { var d = fromIso(s); var k = (d.getDay() + 6) % 7; return addDays(s, -k); } /* Monday */

  var MON = { en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    ta: ["ஜனவரி", "பிப்ரவரி", "மார்ச்", "ஏப்ரல்", "மே", "ஜூன்", "ஜூலை", "ஆகஸ்ட்", "செப்டம்பர்", "அக்டோபர்", "நவம்பர்", "டிசம்பர்"] };
  var DAY = { en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], ta: ["ஞாயிறு", "திங்கள்", "செவ்வாய்", "புதன்", "வியாழன்", "வெள்ளி", "சனி"] };
  var DAYLONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  /* style: "short" = "Sat 14 Dec", "long" = "Saturday 14 Dec", "day" = "14 Dec" */
  function fmtDate(s, lang, style) {
    var d = fromIso(s), L = lang === "ta" ? "ta" : "en";
    var dm = d.getDate() + " " + MON[L][d.getMonth()];
    if (style === "day") return dm;
    var wd = style === "long" && L === "en" ? DAYLONG[d.getDay()] : DAY[L][d.getDay()];
    return wd + " " + dm;
  }
  function rupees(n) { return "₹" + Math.round(n || 0).toLocaleString("en-IN"); }
  function kgLabel(kg) { return kg < 1 ? (kg * 1000) + " g" : kg + " kg"; }
  function digits(s) { return String(s || "").replace(/\D/g, ""); }
  function fmtPhone(s) {
    var d = digits(s);
    if (/x/i.test(String(s))) return String(s);
    if (d.length === 12 && d.indexOf("91") === 0) d = d.slice(2);
    return d.length === 10 ? d.slice(0, 5) + " " + d.slice(5) : String(s || "");
  }

  /* ---------- Business ---------- */
  var BIZ = {
    name: "Thenmozhi's Oven", owner: "Thenmozhi", area: "Saibaba Colony", city: "Coimbatore",
    address: "Saibaba Colony, Coimbatore 641011", phone: "98xxx 0xxxx"
  };

  var CATS = [
    { id: "cakes", en: "Cakes", ta: "கேக்குகள்" },
    { id: "cupcakes", en: "Cupcakes", ta: "கப்கேக்" },
    { id: "brownies", en: "Brownies", ta: "பிரவுனி" },
    { id: "truffles", en: "Truffles", ta: "ட்ரஃபிள்ஸ்" },
    { id: "hampers", en: "Hampers and gifts", ta: "ஹாம்பர் & கிஃப்ட்" }
  ];
  var OCCASIONS = [
    { id: "birthday", en: "Birthday", ta: "பிறந்தநாள்", img: "1578985545062-69928b1d9587" },
    { id: "anniversary", en: "Anniversary", ta: "திருமண நாள்", img: "1771129859451-26dd3fa2e757" },
    { id: "kids", en: "Kids theme", ta: "குழந்தைகள் தீம்", img: "1553710120-23dd1551da41" },
    { id: "festival", en: "Festival hampers", ta: "பண்டிகை ஹாம்பர்", img: "1608780720006-9e691b227f46" }
  ];
  /* Month-day windows; a festival item can be ordered only in its window. */
  var SEASONS = {
    christmas: { en: "Christmas and New Year", ta: "கிறிஸ்துமஸ் & புத்தாண்டு", from: "12-01", to: "01-01", opens: "1 Dec" },
    diwali: { en: "Diwali", ta: "தீபாவளி", from: "10-01", to: "11-15", opens: "1 Oct" }
  };
  function inSeason(key, s) {
    if (!key) return true;
    var z = SEASONS[key]; if (!z) return true;
    var md = (s || today()).slice(5);
    return z.from <= z.to ? md >= z.from && md <= z.to : md >= z.from || md <= z.to;
  }

  /* Designs for cakes: theme needs at least 1 kg. */
  var DESIGNS = [
    { id: "simple", en: "Simple finish", ta: "சிம்பிள் டிசைன்", note: "Clean cream finish with piping", flat: 0, perKg: 0 },
    { id: "photo", en: "Photo print", ta: "போட்டோ பிரிண்ட்", note: "Your photo printed on top, edible print", flat: 250, perKg: 0 },
    { id: "theme", en: "Theme design", ta: "தீம் டிசைன்", note: "Colours and toppers from your reference picture", flat: 0, perKg: 400, minKg: 1, lead: 1 }
  ];
  var EGGLESS_HALF_KG = 50; /* per half kg on cakes */

  /* Colours for the live SVG cake (frosting, sponge, accent, writing). */
  var LOOKS = {
    vanilla: { frost: "#fbf3e4", sponge: "#f1d39b", accent: "#b8321f", ink: "#84311f" },
    truffle: { frost: "#4a2a1c", sponge: "#5b3424", accent: "#2b160c", ink: "#fbe8d0" },
    cookies: { frost: "#f7f1e7", sponge: "#3a2418", accent: "#1f1510", ink: "#3a2418" },
    redvelvet: { frost: "#fbf5ee", sponge: "#9b2335", accent: "#9b2335", ink: "#9b2335" },
    pineapple: { frost: "#fffaf0", sponge: "#f4d77e", accent: "#e0a816", ink: "#7a5208" },
    butterscotch: { frost: "#e8a54b", sponge: "#f1cf8d", accent: "#8f5212", ink: "#4a2a08" },
    strawberry: { frost: "#f8d6dc", sponge: "#f5dfb3", accent: "#c0283e", ink: "#8a1c2c" },
    mocha: { frost: "#b98a68", sponge: "#8a5a3c", accent: "#4a2c1a", ink: "#2e1a0e" },
    plum: { frost: "#6e3f22", sponge: "#5a3018", accent: "#b8321f", ink: "#fbe8d0" }
  };

  var W4 = [0.5, 1, 1.5, 2];
  function kgOpts(prices, kgs) { return (kgs || W4).map(function (kg, i) { return { kg: kg, price: prices[i] }; }); }
  function boxOpts(n, prices) { return n.map(function (x, i) { return { n: x, price: prices[i] }; }); }

  /* kind: cake | box | hamper. egg: "kg" (+50 per half kg), a number (flat per unit), "none" (naturally eggless), false (contains egg).
     msg: "cake" (piped message), "note" (gift note card), false. base: flavours to choose from (kids, heart).
     cap: counts toward cakes per day. lead: extra days on top of the lead time. */
  var PRODUCTS = [
    { id: "truffle", cat: "cakes", kind: "cake", name: "Chocolate truffle", look: "truffle", feat: 1, egg: "kg", msg: "cake", design: true, cap: true,
      short: "Dark chocolate ganache all the way through", img: ["1578985545062-69928b1d9587", "1557925923-cd4648e211a0"],
      desc: "Moist chocolate sponge soaked in light syrup, layered and covered with dark chocolate ganache and finished with piped rosettes.",
      includes: ["3 layers of chocolate sponge", "Dark chocolate ganache", "Message on the cake", "Cake board and box", "Candles and a knife on request"],
      opts: kgOpts([550, 1000, 1450, 1900]), occ: ["birthday", "anniversary"] },
    { id: "cookies", cat: "cakes", kind: "cake", name: "Cookies and cream", look: "cookies", feat: 2, egg: "kg", msg: "cake", design: true, cap: true,
      short: "Chocolate sponge, cookie cream, cookie crumble", img: ["1557925923-cd4648e211a0", "1612203985729-70726954388c"],
      desc: "Chocolate sponge with a vanilla cream full of crushed chocolate cookies, a chocolate drip and whole cookies on top.",
      includes: ["Chocolate sponge", "Cookie cream filling", "Chocolate drip and cookies on top", "Message on the cake", "Cake board and box"],
      opts: kgOpts([600, 1100, 1600, 2100]), occ: ["birthday"] },
    { id: "redvelvet", cat: "cakes", kind: "cake", name: "Red velvet", look: "redvelvet", feat: 3, egg: "kg", msg: "cake", design: true, cap: true,
      short: "Soft cocoa sponge, cream cheese frosting", img: ["1586788680434-30d324b2d46f", "1771129859451-26dd3fa2e757"],
      desc: "A light cocoa sponge with a deep red crumb, layered with cream cheese frosting and finished with red velvet crumbs.",
      includes: ["Red velvet sponge", "Cream cheese frosting", "Message on the cake", "Cake board and box"],
      opts: kgOpts([600, 1100, 1600, 2100]), occ: ["birthday", "anniversary"] },
    { id: "pineapple", cat: "cakes", kind: "cake", name: "Pineapple fresh cream", look: "pineapple", feat: 4, egg: "kg", msg: "cake", design: true, cap: true,
      short: "Vanilla sponge, pineapple, whipped cream", img: ["1628505048571-327399c9324c"],
      desc: "Vanilla sponge soaked in pineapple syrup, layered with fresh cream and pineapple pieces. Light, not too sweet.",
      includes: ["Vanilla sponge", "Pineapple pieces and fresh cream", "Message on the cake", "Cake board and box"],
      opts: kgOpts([450, 850, 1250, 1650]), occ: ["birthday"] },
    { id: "butterscotch", cat: "cakes", kind: "cake", name: "Butterscotch crunch", look: "butterscotch", feat: 6, egg: "kg", msg: "cake", design: true, cap: true,
      short: "Caramel cream, praline crunch", img: ["1542826438-bd32f43d626f"],
      desc: "Vanilla sponge with butterscotch cream and crunchy cashew praline, topped with a glossy caramel glaze.",
      includes: ["Vanilla sponge", "Butterscotch cream and cashew praline", "Caramel glaze", "Message on the cake", "Cake board and box"],
      opts: kgOpts([500, 950, 1400, 1850]), occ: ["birthday", "anniversary"] },
    { id: "vanilla", cat: "cakes", kind: "cake", name: "Classic vanilla", look: "vanilla", feat: 8, egg: "kg", msg: "cake", design: true, cap: true,
      short: "Vanilla sponge, vanilla bean cream", img: ["1692640848099-325af9b3f75f"],
      desc: "A soft vanilla sponge with vanilla whipped cream, piped borders and cherries. A good base for photo prints and theme designs.",
      includes: ["Vanilla sponge", "Vanilla whipped cream", "Message on the cake", "Cake board and box"],
      opts: kgOpts([450, 850, 1250, 1650]), occ: ["birthday", "anniversary"] },
    { id: "strawberry", cat: "cakes", kind: "cake", name: "Fresh strawberry", look: "strawberry", feat: 7, egg: "kg", msg: "cake", design: true, cap: true,
      short: "Strawberry compote, whipped cream, fresh berries", img: ["1535141192574-5d4897c12636"],
      desc: "Vanilla sponge layered with strawberry compote and whipped cream, topped with fresh strawberries while they are in season.",
      includes: ["Vanilla sponge", "Strawberry compote and cream", "Fresh strawberries on top", "Message on the cake", "Cake board and box"],
      opts: kgOpts([600, 1100, 1600, 2100]), occ: ["birthday", "anniversary"] },
    { id: "mocha", cat: "cakes", kind: "cake", name: "Filter coffee mocha", look: "mocha", feat: 9, egg: "kg", msg: "cake", design: true, cap: true,
      short: "Filter coffee sponge, chocolate cream", img: ["1571115177098-24ec42ed204d"],
      desc: "Sponge soaked in strong filter coffee decoction, layered with chocolate cream and dusted with cocoa.",
      includes: ["Coffee-soaked sponge", "Chocolate cream", "Cocoa dusting", "Message on the cake", "Cake board and box"],
      opts: kgOpts([550, 1050, 1500, 1950]), occ: ["anniversary"] },
    { id: "kids", cat: "cakes", kind: "cake", name: "Kids theme cake", look: "vanilla", feat: 5, egg: "kg", msg: "cake", design: "theme", cap: true, lead: 2,
      base: ["vanilla", "truffle", "pineapple", "butterscotch"],
      short: "Your child's theme, colours and name, from 1 kg", img: ["1553710120-23dd1551da41", "1621303837174-89787a7d4729", "1464349095431-e9a21285b5f3", "1741969494234-7d4bcd1002ab"],
      desc: "Send us a reference picture of the theme (rainbow, jungle, space, cars, princess or anything your child loves). We match the colours and make the toppers by hand. Price includes the theme design.",
      includes: ["Theme design and handmade toppers", "Choice of vanilla, chocolate truffle, pineapple or butterscotch", "Child's name and age on the cake", "Cake board and box", "Candles on request"],
      opts: kgOpts([1450, 2050, 2650, 3900], [1, 1.5, 2, 3]), occ: ["kids", "birthday"] },
    { id: "heart", cat: "cakes", kind: "cake", name: "Heart cake", look: "redvelvet", feat: 10, egg: "kg", msg: "cake", design: false, cap: true,
      base: ["redvelvet", "truffle"],
      short: "Heart shaped, red velvet or chocolate truffle", img: ["1771129859451-26dd3fa2e757", "1765150399819-ed5b9e13ff1b"],
      desc: "A heart shaped cake with piped vintage borders, in red velvet or chocolate truffle. Made for anniversaries and proposals.",
      includes: ["Heart shaped sponge", "Vintage piped border", "Message on the cake", "Cake board and box"],
      opts: kgOpts([700, 1300], [0.5, 1]), occ: ["anniversary"] },
    { id: "plum", cat: "cakes", kind: "cake", name: "Christmas plum cake", look: "plum", feat: 11, egg: "kg", msg: false, design: false, cap: false, season: "christmas",
      short: "Rum-free fruit cake with soaked dry fruits", img: ["1608780720006-9e691b227f46", "1640589385958-dc2bb65d97bd"],
      desc: "A dark, rich fruit cake made with raisins, dates, orange peel and cashews soaked for weeks in grape juice and spice. No alcohol. Keeps for 10 days.",
      includes: ["Soaked dry fruits and cashews", "Caramel and spice", "No alcohol", "Gift wrap"],
      opts: kgOpts([450, 850], [0.5, 1]), occ: ["festival"] },
    { id: "cup-straw", cat: "cupcakes", kind: "box", name: "Strawberry cream cupcakes", feat: 12, egg: 40, msg: "note", cap: false,
      short: "Vanilla cupcakes, strawberry cream, fresh berry", img: ["1563729784474-d77dbb933a9e"],
      desc: "Vanilla cupcakes topped with a swirl of strawberry cream and a fresh strawberry. Packed in a window box.",
      includes: ["Vanilla cupcakes", "Strawberry cream swirl", "Window box", "Gift note on request"],
      opts: boxOpts([6, 12], [420, 800]), occ: ["birthday", "kids"] },
    { id: "cup-oreo", cat: "cupcakes", kind: "box", name: "Cookies and cream cupcakes", feat: 13, egg: 40, msg: "note", cap: false,
      short: "Chocolate cupcakes, cookie cream", img: ["1612203985729-70726954388c"],
      desc: "Chocolate cupcakes with a cookie cream swirl and a chocolate cookie on top.",
      includes: ["Chocolate cupcakes", "Cookie cream swirl", "Window box", "Gift note on request"],
      opts: boxOpts([6, 12], [480, 920]), occ: ["birthday", "kids"] },
    { id: "brw-fudge", cat: "brownies", kind: "box", name: "Fudge brownies", feat: 14, egg: 40, msg: "note", cap: false,
      short: "Dense, gooey centre, crackly top", img: ["1606313564200-e75d5e30476c"],
      desc: "Dark chocolate brownies with a gooey centre and a crackly top. Good for 3 days at room temperature.",
      includes: ["Dark chocolate brownies", "Butter paper and box", "Gift note on request"],
      opts: boxOpts([6, 12], [360, 680]), occ: ["birthday"] },
    { id: "brw-caramel", cat: "brownies", kind: "box", name: "Salted caramel brownies", feat: 15, egg: 40, msg: "note", cap: false,
      short: "Caramel swirl, a pinch of sea salt", img: ["1607920591413-4ec007e70023"],
      desc: "Fudge brownies swirled with home-made salted caramel.",
      includes: ["Fudge brownies with caramel swirl", "Butter paper and box", "Gift note on request"],
      opts: boxOpts([6, 12], [450, 860]), occ: ["anniversary"] },
    { id: "truffles", cat: "truffles", kind: "box", name: "Chocolate truffles", feat: 16, egg: "none", msg: "note", cap: false,
      short: "Hand-rolled dark chocolate truffles", img: ["1549007994-cb92caebd54b"],
      desc: "Hand-rolled truffles of dark chocolate ganache, dipped in chocolate. Naturally eggless. Keep in the fridge.",
      includes: ["Dark chocolate ganache truffles", "Gift box", "Gift note on request"],
      opts: boxOpts([12, 24], [480, 900]), occ: ["anniversary", "festival"] },
    { id: "jar-hamper", cat: "hampers", kind: "hamper", name: "Dessert jar hamper", feat: 17, egg: false, msg: "note", cap: false,
      short: "4 strawberry panna cotta jars, 4 brownies", img: ["1488477181946-6428a0291777"],
      desc: "Four strawberry panna cotta jars and four fudge brownies in a gift box with a hand-written note card.",
      includes: ["4 strawberry panna cotta jars", "4 fudge brownies", "Gift box and ribbon", "Hand-written note card"],
      opts: [{ price: 1200 }], occ: ["birthday", "anniversary"] },
    { id: "xmas-hamper", cat: "hampers", kind: "hamper", name: "Christmas hamper", feat: 18, egg: false, msg: "note", cap: false, season: "christmas",
      short: "Plum cake, cookies, truffles and brownies", img: ["1607877107150-de8a24f3900b", "1639610778379-2ee7856f422d"],
      desc: "Our Christmas box: a 500 g plum cake, a jar of gingerbread and butter cookies, six truffles and four brownies.",
      includes: ["500 g Christmas plum cake", "Gingerbread and butter cookies jar", "6 chocolate truffles", "4 fudge brownies", "Gift box and note card"],
      opts: [{ price: 1850 }], occ: ["festival"] },
    { id: "xmas-cookies", cat: "hampers", kind: "hamper", name: "Christmas cookie jar", feat: 19, egg: false, msg: "note", cap: false, season: "christmas",
      short: "Gingerbread and butter cookies, 300 g", img: ["1639610778379-2ee7856f422d"],
      desc: "Hand-iced gingerbread people and butter cookies in a gift jar. A small gift for neighbours, teachers and colleagues.",
      includes: ["300 g gingerbread and butter cookies", "Gift jar and ribbon"],
      opts: [{ price: 450 }], occ: ["festival"] },
    { id: "diwali-hamper", cat: "hampers", kind: "hamper", name: "Diwali hamper", feat: 20, egg: false, msg: "note", cap: false, season: "diwali",
      short: "Cookies, coconut ladoos, chocolate bark, mini fruit cake", img: ["1695568181363-af5c78f4d059"],
      desc: "Almond and pista cookies, coconut ladoos, dark chocolate bark with nuts and a mini fruit cake on a brass-finish tray.",
      includes: ["Almond and pista cookies", "Coconut ladoos", "Dark chocolate bark", "Mini fruit cake", "Brass-finish tray"],
      opts: [{ price: 1650 }], occ: ["festival"] }
  ];

  /* ---------- Settings (owner can change; customer site reads) ---------- */
  var DEFAULT_SETTINGS = {
    advancePct: 50, leadDays: 2, offDay: 1, cap: 6, open: "10 am", close: "8 pm",
    slots: [
      { id: "s1", label: "10 am to 12 pm", ta: "காலை 10 - 12", on: true },
      { id: "s2", label: "12 pm to 2 pm", ta: "மதியம் 12 - 2", on: true },
      { id: "s3", label: "4 pm to 6 pm", ta: "மாலை 4 - 6", on: true },
      { id: "s4", label: "6 pm to 8 pm", ta: "மாலை 6 - 8", on: true }
    ],
    /* far: evening slots only (one rider trip a day) */
    areas: [
      { id: "saibaba", name: "Saibaba Colony", ta: "சாய்பாபா காலனி", fee: 40, alias: ["saibaba", "sai baba", "nsr road"] },
      { id: "rspuram", name: "R.S. Puram", ta: "ஆர்.எஸ். புரம்", fee: 60, alias: ["rs puram", "r s puram", "rspuram"] },
      { id: "gandhipuram", name: "Gandhipuram", ta: "காந்திபுரம்", fee: 70, alias: ["gandhipuram", "cross cut"] },
      { id: "ganapathy", name: "Ganapathy", ta: "கணபதி", fee: 80, alias: ["ganapathy", "ganapathi"] },
      { id: "racecourse", name: "Race Course", ta: "ரேஸ் கோர்ஸ்", fee: 80, alias: ["race course", "racecourse"] },
      { id: "ramanathapuram", name: "Ramanathapuram", ta: "ராமநாதபுரம்", fee: 90, alias: ["ramanathapuram", "ramnagar"] },
      { id: "peelamedu", name: "Peelamedu", ta: "பீளமேடு", fee: 100, alias: ["peelamedu", "psg", "hope college"] },
      { id: "vadavalli", name: "Vadavalli", ta: "வடவள்ளி", fee: 100, alias: ["vadavalli"] },
      { id: "thudiyalur", name: "Thudiyalur", ta: "துடியலூர்", fee: 120, far: true, alias: ["thudiyalur"] },
      { id: "singanallur", name: "Singanallur", ta: "சிங்காநல்லூர்", fee: 130, far: true, alias: ["singanallur"] },
      { id: "kovaipudur", name: "Kovaipudur", ta: "கோவைப்புதூர்", fee: 140, far: true, alias: ["kovaipudur", "kovai pudur"] },
      { id: "saravanampatti", name: "Saravanampatti", ta: "சரவணம்பட்டி", fee: 150, far: true, alias: ["saravanampatti", "saravanampatty"] }
    ]
  };
  var RIDERS = ["Murugan", "Saravanan"];

  function settings() {
    var s = Object.assign(clone(DEFAULT_SETTINGS), load(KEYS.settings, {}));
    return s;
  }
  function saveSettings(s) { save(KEYS.settings, s); }
  function slotLabel(id, lang) {
    var sl = settings().slots.find(function (x) { return x.id === id; });
    return sl ? (lang === "ta" ? sl.ta || sl.label : sl.label) : id || "";
  }
  function area(id) { return settings().areas.find(function (a) { return a.id === id; }) || null; }
  function areaName(id, lang) { var a = area(id); return a ? (lang === "ta" && a.ta ? a.ta : a.name) : ""; }
  /* Slots open for an area (or for pickup when areaId is empty). */
  function slotsFor(areaId) {
    var a = areaId ? area(areaId) : null;
    return settings().slots.filter(function (s) { return s.on && (!a || !a.far || s.id === "s3" || s.id === "s4"); });
  }
  /* Match a typed area name: exact or alias first, then partial. Returns {match, suggestions}. */
  function findArea(q) {
    var n = String(q || "").toLowerCase().replace(/[.\s]+/g, " ").trim();
    if (!n) return { match: null, suggestions: [] };
    var squash = n.replace(/\s/g, "");
    var list = settings().areas;
    var hit = list.find(function (a) {
      var names = [a.name.toLowerCase(), (a.ta || "")].concat(a.alias || []);
      return names.some(function (x) { var y = x.replace(/[.\s]+/g, " ").trim(); return y === n || y.replace(/\s/g, "") === squash; });
    });
    if (hit) return { match: hit, suggestions: [] };
    var sug = list.filter(function (a) {
      var names = [a.name.toLowerCase().replace(/[.\s]+/g, ""), (a.ta || "")].concat((a.alias || []).map(function (x) { return x.replace(/\s/g, ""); }));
      return names.some(function (x) { return x && (x.indexOf(squash) >= 0 || (squash.length >= 4 && squash.indexOf(x.slice(0, 5)) >= 0)); });
    });
    return { match: sug.length === 1 && squash.length >= 4 ? sug[0] : null, suggestions: sug };
  }

  /* ---------- Menu with owner overrides ---------- */
  function menu() {
    var ov = load(KEYS.menu, {});
    return PRODUCTS.map(function (p) {
      var q = clone(p), o = ov[p.id];
      if (o) {
        if (o.prices) q.opts.forEach(function (x, i) { if (o.prices[i] != null) x.price = o.prices[i]; });
        q.soldOut = !!o.soldOut; q.hidden = !!o.hidden;
      }
      q.inSeason = inSeason(q.season);
      return q;
    });
  }
  function product(id) { return menu().find(function (p) { return p.id === id; }) || null; }
  function saveMenu(id, patch) {
    var ov = load(KEYS.menu, {});
    ov[id] = Object.assign(ov[id] || {}, patch);
    save(KEYS.menu, ov);
  }
  function optLabel(p, i, lang) {
    var o = p.opts[i]; if (!o) return "";
    if (o.kg) return kgLabel(o.kg);
    if (o.n) return lang === "ta" ? o.n + " பீஸ் பாக்ஸ்" : "Box of " + o.n;
    return lang === "ta" ? "ஒரு ஹாம்பர்" : "One hamper";
  }
  function serves(kg) { return Math.round(kg * 12); }

  /* line: {pid, opt, qty, eggless, design, message, base, note} */
  function unitPrice(p, line) {
    var o = p.opts[line.opt || 0]; if (!o) return 0;
    var price = o.price;
    if (line.eggless) {
      if (p.egg === "kg" && o.kg) price += EGGLESS_HALF_KG * (o.kg / 0.5);
      else if (typeof p.egg === "number") price += p.egg;
    }
    if (p.design === true && line.design) {
      var d = DESIGNS.find(function (x) { return x.id === line.design; });
      if (d) price += d.flat + d.perKg * (o.kg || 0);
    }
    return price;
  }
  function lineTotal(line, menuList) {
    var p = (menuList || menu()).find(function (x) { return x.id === line.pid; });
    return p ? unitPrice(p, line) * (line.qty || 1) : 0;
  }
  /* Extra lead days an item needs on top of settings.leadDays (boxes and hampers: next day). */
  function leadFor(p, line) {
    var s = settings();
    if (p.kind !== "cake") return 1;
    var l = s.leadDays + (p.lead || 0);
    if (p.design === true && line && line.design === "theme") l += 1;
    return l;
  }

  /* ---------- Days: capacity and closures ---------- */
  function daysMap() { return load(KEYS.days, {}); }
  function saveDay(d, patch) {
    var m = daysMap();
    m[d] = Object.assign(m[d] || {}, patch);
    save(KEYS.days, m);
  }
  function cakeCount(o) {
    return (o.items || []).reduce(function (t, it) {
      var p = PRODUCTS.find(function (x) { return x.id === it.pid; });
      return t + (p && p.cap ? (it.qty || 1) : 0);
    }, 0);
  }
  function bookedMap() {
    var m = {};
    orders().forEach(function (o) { if (o.status !== "cancelled") m[o.date] = (m[o.date] || 0) + cakeCount(o); });
    return m;
  }
  function dayInfo(d, booked) {
    var s = settings(), ov = daysMap()[d] || {};
    var b = booked || bookedMap();
    var off = fromIso(d).getDay() === +s.offDay && !ov.open;
    var cap = ov.cap != null ? +ov.cap : +s.cap;
    var n = b[d] || 0;
    return { date: d, cap: cap, booked: n, left: Math.max(0, cap - n), off: off, blocked: !!ov.blocked,
      closed: off || !!ov.blocked, full: n >= cap, opened: !!ov.open, note: ov.note || "" };
  }

  /* ---------- Orders ---------- */
  var FLOW = { delivery: ["confirmed", "baking", "decorating", "out", "delivered"], pickup: ["confirmed", "baking", "decorating", "ready", "delivered"] };
  var STATUS = {
    confirmed: { en: "Confirmed", ta: "உறுதியானது" },
    baking: { en: "Baking", ta: "பேக் ஆகிறது" },
    decorating: { en: "Decorating", ta: "அலங்காரம்" },
    out: { en: "Out for delivery", ta: "டெலிவரிக்கு கிளம்பியது" },
    ready: { en: "Ready for pickup", ta: "எடுத்துச் செல்ல தயார்" },
    delivered: { en: "Delivered", ta: "டெலிவரி ஆனது" },
    pickedup: { en: "Picked up", ta: "எடுத்துச் சென்றாச்சு" },
    cancelled: { en: "Cancelled", ta: "ரத்து" }
  };
  function statusLabel(o, lang, status) {
    var s = status || o.status;
    if (s === "delivered" && o.mode === "pickup") s = "pickedup";
    var x = STATUS[s]; return x ? (lang === "ta" ? x.ta : x.en) : s;
  }
  function flow(o) { return FLOW[o.mode === "pickup" ? "pickup" : "delivery"]; }

  /* Seeded demo orders: a fixed random seed per calendar date, so the same date shows the same orders. */
  function rng(seed) {
    var a = seed >>> 0;
    return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function ordinal(n) { return n + (n === 1 ? "st" : n === 2 ? "nd" : n === 3 ? "rd" : "th"); }
  function pick(r, arr) { return arr[Math.floor(r() * arr.length)]; }
  function wpick(r, pairs) { var t = 0, i; for (i = 0; i < pairs.length; i++) t += pairs[i][1]; var x = r() * t; for (i = 0; i < pairs.length; i++) { x -= pairs[i][1]; if (x < 0) return pairs[i][0]; } return pairs[0][0]; }

  /* name, phone (obviously fake), home area. The first 12 order more often. */
  var PEOPLE = [
    ["Priya Raman", "04512", "rspuram"], ["Karthik Subramanian", "07325", "peelamedu"], ["Meena Sundar", "03318", "saibaba"],
    ["Sowmya Krishnan", "06204", "saibaba"], ["Vignesh Kumar", "02871", "racecourse"], ["Divya Prakash", "05490", "vadavalli"],
    ["Harini Senthil", "01637", "vadavalli"], ["Lakshmi Narayanan", "08142", "singanallur"], ["Anitha Murugan", "09016", "saravanampatti"],
    ["Revathi Balu", "04408", "rspuram"], ["Kavya Natarajan", "02259", "saibaba"], ["Ramesh Palani", "07781", "racecourse"],
    ["Rahul Menon", "03945", "gandhipuram"], ["Gokul Ramasamy", "06630", "ganapathy"], ["Sanjay Venkat", "01188", "peelamedu"],
    ["Nandhini Arumugam", "05862", "rspuram"], ["Suresh Babu", "08427", "peelamedu"], ["Preethi Mohan", "02016", "saibaba"],
    ["Deepa Selvam", "06371", "vadavalli"], ["Arjun Shankar", "09254", "gandhipuram"], ["Janani Ravi", "03507", "ramanathapuram"],
    ["Aravind Kannan", "07093", "thudiyalur"], ["Swetha Iyer", "04166", "racecourse"], ["Madhan Kumar", "05728", "ganapathy"],
    ["Keerthana Siva", "01842", "kovaipudur"], ["Bharath Raj", "08605", "saravanampatti"], ["Gayathri Venu", "02793", "ramanathapuram"],
    ["Pooja Mani", "06058", "saibaba"], ["Dinesh Chandran", "03329", "singanallur"], ["Shalini Jose", "07731", "peelamedu"],
    ["Vasanth Rajan", "05174", "thudiyalur"], ["Asha Thomas", "09482", "racecourse"], ["Nithya Ganesh", "01295", "rspuram"],
    ["Saranya Vel", "04639", "gandhipuram"], ["Hari Prasad", "08816", "kovaipudur"], ["Jennifer Paul", "02548", "saibaba"],
    ["Farhana Basheer", "06917", "ramanathapuram"], ["Abdul Rahman", "03462", "ganapathy"]
  ];
  var KIDS = ["Aadhya", "Ishaan", "Nila", "Kavin", "Mithra", "Yazhini", "Aarav", "Dhruv", "Tara", "Vihaan", "Ananya", "Kayal"];
  var ELDERS = ["Amma", "Appa", "Thatha", "Paati", "Akka", "Anna", "Chithi", "Mama"];
  /* Birthdays coming up: a cake ordered for this person on about this date last year. [person index, who, days from today] */
  var REMIND = [[0, "Nila", 5], [3, "Kavin", 9], [6, "Appa", 13], [10, "Yazhini", 17], [1, "Amma", 22], [12, "Aarav", 27], [16, "Thatha", 34]];

  var FIRST = ["Ajay", "Bhavani", "Charan", "Dharani", "Elango", "Fathima", "Gowri", "Hemanth", "Indhu", "Jagan", "Kalai", "Logesh", "Malathi", "Naveen", "Oviya",
    "Pradeep", "Ramya", "Sathish", "Thamarai", "Uma", "Varun", "Yamuna", "Sneha", "Mohammed", "Christina", "Ranjith", "Kiruthika", "Balaji", "Sangeetha", "Prabhu"];
  var LAST = ["Kumar", "Raj", "Selvan", "Mani", "Krishnan", "Sekar", "Rajan", "Pandian", "Joseph", "Ahmed", "Chandran", "Durai", "Velu", "Ravi", "Shankar"];
  /* i >= 0: a known customer; i < 0: a one-time customer made from the random generator. */
  function person(i, r) {
    if (i >= 0) { var x = PEOPLE[i]; return { name: x[0], phone: "98xxx " + x[1], area: x[2] }; }
    return { name: pick(r, FIRST) + " " + pick(r, LAST), phone: "98xxx 0" + (1000 + Math.floor(r() * 9000)), area: pick(r, DEFAULT_SETTINGS.areas).id };
  }

  /* Cakes planned per day from today (offset: cakes). Past days: 2 to 6 cakes. */
  var NEAR = { 0: 5, 1: 6, 2: 6, 3: 4, 4: 6, 5: 2, 6: 3, 7: 1, 8: 2, 9: 1, 11: 1, 13: 1 };
  var CAKE_W = [["truffle", 22], ["pineapple", 16], ["butterscotch", 14], ["redvelvet", 12], ["cookies", 10], ["vanilla", 8], ["kids", 8], ["strawberry", 7], ["mocha", 5], ["heart", 4]];
  var BOX_W = [["cup-straw", 4], ["cup-oreo", 4], ["brw-fudge", 5], ["brw-caramel", 3], ["truffles", 4], ["jar-hamper", 3]];

  var seedCache = null, seedDay = null;
  function seedOrders() {
    var t0 = today();
    if (seedCache && seedDay === t0) return seedCache;
    var s = settings(), out = [];
    function makeOrder(r, d, idx, pi, items, occ) {
      var pp = person(pi, r);
      var delivery = r() < 0.7;
      var a = delivery ? (r() < 0.65 ? pp.area : pick(r, DEFAULT_SETTINGS.areas).id) : "";
      var ar = a ? DEFAULT_SETTINGS.areas.find(function (x) { return x.id === a; }) : null;
      var slots = ["s1", "s2", "s3", "s4"].filter(function (id) { return !ar || !ar.far || id === "s3" || id === "s4"; });
      var slot = pick(r, slots);
      var sub = items.reduce(function (t, it) { return t + unitPrice(PRODUCTS.find(function (x) { return x.id === it.pid; }), it) * it.qty; }, 0);
      var fee = ar ? ar.fee : 0, total = sub + fee;
      var full = r() < 0.55;
      var placed = addDays(d, -(2 + Math.floor(r() * 7)));
      var num = 1000 + (epochDay(d) % 800) * 10 + idx;
      return {
        id: "TO-" + num, src: "seed", placedAt: placed + "T" + pad(8 + Math.floor(r() * 13)) + ":" + pad(Math.floor(r() * 60)) + ":00",
        name: pp.name, phone: pp.phone, mode: delivery ? "delivery" : "pickup", area: a,
        address: delivery ? (1 + Math.floor(r() * 120)) + ", " + pick(r, ["2nd Street", "Main Road", "4th Cross", "West Street", "Nehru Street", "Bharathi Nagar", "Gandhi Road", "Kamarajar Road"]) + ", " + (ar ? ar.name : "") : "",
        date: d, slot: slot, items: items, subtotal: sub, fee: fee, total: total,
        payMode: full ? "full" : "advance", paid: full ? total : Math.ceil(total * s.advancePct / 100), method: r() < 0.8 ? "upi" : "card",
        note: r() < 0.15 ? pick(r, ["Less sweet please", "Please call before coming", "Add 2 candles", "Gate code is with the watchman", "Pack the knife separately"]) : "",
        occasion: occ || null, status: "confirmed", history: [], rider: "", balancePaid: full
      };
    }
    function cakeItem(r, forceKids, msgFor) {
      var pid = forceKids ? "kids" : wpick(r, CAKE_W);
      var p = PRODUCTS.find(function (x) { return x.id === pid; });
      var oi = p.opts.length === 2 ? (r() < 0.6 ? 1 : 0) : wpick(r, [[0, 3], [1, 6], [2, 2], [3, 1]]);
      var kg = p.opts[oi].kg;
      var design = p.design === true ? (kg >= 1 && r() < 0.15 ? "theme" : r() < 0.18 ? "photo" : "simple") : p.design === "theme" ? "theme" : "";
      var kid = pick(r, KIDS);
      var msg = msgFor ? "Happy Birthday " + msgFor :
        pid === "kids" ? "Happy " + ordinal(1 + Math.floor(r() * 9)) + " Birthday " + kid :
        pid === "heart" ? pick(r, ["Happy Anniversary", "Happy 10th Anniversary", "Love you always"]) :
        pick(r, ["Happy Birthday " + pick(r, ELDERS), "Happy Birthday " + kid, "Happy Anniversary", "Congratulations", "Happy Birthday", "Welcome Baby " + kid, "Best wishes", "Happy Retirement", ""]);
      return { pid: pid, opt: oi, qty: 1, eggless: r() < 0.4, design: design, message: msg.replace(/  +/g, " "), base: p.base ? pick(r, p.base) : "" };
    }
    function boxItem(r) { var pid = wpick(r, BOX_W); var p = PRODUCTS.find(function (x) { return x.id === pid; }); return { pid: pid, opt: p.opts.length > 1 && r() < 0.3 ? 1 : 0, qty: 1, eggless: p.egg !== false && p.egg !== "none" && r() < 0.3, design: "", message: "", base: "" }; }

    for (var off = -56; off <= 14; off++) {
      var d = addDays(t0, off);
      if (fromIso(d).getDay() === +DEFAULT_SETTINGS.offDay) continue;
      var r = rng(epochDay(d) * 7 + 13);
      var cakes = off < 0 ? 2 + Math.floor(r() * 5) : (NEAR[off] || 0);
      var idx = 0;
      for (var c = 0; c < cakes; c++) {
        var pi = r() < 0.4 ? Math.floor(r() * 12) : r() < 0.35 ? Math.floor(r() * PEOPLE.length) : -1;
        var items = [cakeItem(r)];
        if (r() < 0.3) items.push(boxItem(r));
        if (inSeason("christmas", d) && r() < 0.12) items.push({ pid: "plum", opt: r() < 0.5 ? 0 : 1, qty: 1, eggless: false, design: "", message: "", base: "" });
        out.push(makeOrder(r, d, idx++, pi, items));
      }
      var boxes = off < 0 ? (r() < 0.5 ? 1 : 0) : (off <= 6 && r() < 0.5 ? 1 : 0);
      for (var b = 0; b < boxes; b++) {
        var its = [boxItem(r)];
        if (inSeason("christmas", d) && r() < 0.5) its = [{ pid: r() < 0.6 ? "xmas-hamper" : "xmas-cookies", opt: 0, qty: 1 + (r() < 0.2 ? 1 : 0), eggless: false, design: "", message: "", base: "" }];
        out.push(makeOrder(r, d, idx++, r() < 0.5 ? Math.floor(r() * PEOPLE.length) : -1, its));
      }
    }
    /* Last year's birthday orders, for "birthdays coming up". */
    REMIND.forEach(function (x, i) {
      var d = addDays(t0, x[2] - 364);
      var r = rng(4000 + i);
      var o = makeOrder(r, d, 9, x[0], [cakeItem(r, KIDS.indexOf(x[1]) >= 0, x[1])], { kind: "birthday", who: x[1] });
      out.push(o);
    });

    /* Today: spread over the day, earliest slots furthest along. */
    var TODAY_SLOTS = ["s1", "s1", "s2", "s3", "s4", "s4", "s3", "s2"], TODAY_ST = ["delivered", "out", "decorating", "baking", "confirmed", "confirmed", "baking", "decorating"];
    out.filter(function (o) { return o.date === t0; }).forEach(function (o, i) {
      var ar = o.area ? DEFAULT_SETTINGS.areas.find(function (x) { return x.id === o.area; }) : null;
      o.slot = TODAY_SLOTS[i % 8];
      if (ar && ar.far && (o.slot === "s1" || o.slot === "s2")) { o.mode = "pickup"; o.area = ""; o.address = ""; o.total -= o.fee; o.fee = 0; if (o.payMode === "full") o.paid = o.total; else o.paid = Math.ceil(o.total * s.advancePct / 100); }
      o.todaySt = TODAY_ST[i % 8];
    });
    /* Make sure one delivery is on the road today, so tracking has a rider to show. */
    var todays = out.filter(function (o) { return o.date === t0; });
    if (!todays.some(function (o) { return o.mode === "delivery" && o.todaySt === "out"; })) {
      var c = todays.find(function (o) { return o.mode === "delivery" && (o.todaySt === "decorating" || o.todaySt === "baking"); });
      if (c) c.todaySt = "out";
    }
    /* Statuses and their times. */
    var slotHour = { s1: 10, s2: 12, s3: 16, s4: 18 };
    out.forEach(function (o) {
      var off = dayDiff(t0, o.date), st;
      if (off < 0) st = "delivered";
      else if (off > 0) st = "confirmed";
      else { st = o.todaySt; delete o.todaySt; if (o.mode === "pickup" && st === "out") st = "ready"; }
      if (off < 0 && rng(epochDay(o.date) + o.id.length + +o.id.slice(3))() < 0.025) st = "cancelled";
      var steps = st === "cancelled" ? ["confirmed", "cancelled"] : flow(o).slice(0, flow(o).indexOf(st) + 1);
      var h = slotHour[o.slot] || 10;
      var times = { confirmed: o.placedAt, baking: o.date + "T07:30:00", decorating: o.date + "T" + pad(Math.max(9, h - 2)) + ":15:00",
        out: o.date + "T" + pad(h) + ":05:00", ready: o.date + "T" + pad(h) + ":00:00", delivered: o.date + "T" + pad(h) + ":40:00", cancelled: addDays(o.date, -1) + "T18:20:00" };
      o.status = st;
      o.history = steps.map(function (k) { return { s: k, t: times[k] }; });
      if (st === "out" || st === "delivered") o.rider = o.mode === "delivery" ? RIDERS[(+o.id.slice(3)) % 2] : "";
      if (st === "delivered") o.balancePaid = true;
    });
    seedCache = out; seedDay = t0;
    return out;
  }

  function placedOrders() { return load(KEYS.orders, []); }
  function patches() { return load(KEYS.patches, {}); }
  function slotIndex(id) { return ["s1", "s2", "s3", "s4"].indexOf(id); }
  function orders() {
    var pt = patches();
    var list = seedOrders().map(clone).concat(placedOrders());
    list.forEach(function (o) { if (pt[o.id]) Object.assign(o, pt[o.id]); });
    return list.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : slotIndex(a.slot) - slotIndex(b.slot); });
  }
  function order(id) { var k = String(id || "").trim().toUpperCase(); return orders().find(function (o) { return o.id === k; }) || null; }
  /* Tracking lookup: order ID plus the last 4 digits of the phone. */
  function findOrder(id, phone) {
    var o = order(id); if (!o) return null;
    var a = digits(o.phone).slice(-4), b = digits(phone).slice(-4);
    return a && a === b ? o : null;
  }
  function placeOrder(o) {
    var list = placedOrders();
    var taken = {}; orders().forEach(function (x) { taken[x.id] = 1; });
    var id; do { id = "TO-" + (9000 + Math.floor(Math.random() * 1000)); } while (taken[id]);
    var now = new Date().toISOString();
    var rec = Object.assign({}, o, { id: id, src: "site", placedAt: now, status: "confirmed", history: [{ s: "confirmed", t: now }], rider: "", balancePaid: o.paid >= o.total });
    list.push(rec);
    if (!save(KEYS.orders, list)) { rec.items.forEach(function (it) { it.photo = ""; }); save(KEYS.orders, list); }
    return rec;
  }
  /* Owner changes. Status changes keep a history with times; moving back trims later steps. */
  function patchOrder(id, patch) {
    var o = order(id); if (!o) return null;
    var all = patches(), p = Object.assign({}, all[id] || {}, patch);
    if (patch.status && patch.status !== o.status) {
      var hist = (o.history || []).slice();
      var seq = patch.status === "cancelled" ? null : flow(o);
      if (seq) {
        var target = seq.indexOf(patch.status);
        hist = hist.filter(function (h) { return seq.indexOf(h.s) >= 0 && seq.indexOf(h.s) <= target; });
        for (var i = 0; i <= target; i++) if (!hist.some(function (h) { return h.s === seq[i]; })) hist.push({ s: seq[i], t: new Date().toISOString() });
      } else hist.push({ s: "cancelled", t: new Date().toISOString() });
      p.history = hist;
      if (patch.status === "delivered" && patch.balancePaid == null && o.payMode === "full") p.balancePaid = true;
    }
    all[id] = p; save(KEYS.patches, all);
    return order(id);
  }
  function nextStatus(o) { var f = flow(o), i = f.indexOf(o.status); return i >= 0 && i < f.length - 1 ? f[i + 1] : null; }

  /* ---------- Bulk enquiries ---------- */
  function seedEnquiries() {
    var t0 = today();
    return [
      { id: "EQ-104", src: "seed", at: addDays(t0, -1) + "T19:42:00", org: "IT office, Peelamedu (sample)", name: "Shalini Jose", phone: "98xxx 07731", email: "",
        kind: "Office party", qty: "150 cupcakes", items: ["Cupcakes", "Brownies"], date: addDays(t0, 9), budget: "₹60 to ₹80 a piece", notes: "Christmas party for the team. Individual boxes with our logo sticker if possible.", status: "new" },
      { id: "EQ-103", src: "seed", at: addDays(t0, -4) + "T11:05:00", org: "", name: "Abdul Rahman", phone: "98xxx 03462", email: "",
        kind: "Wedding return gifts", qty: "200 boxes", items: ["Brownies", "Truffles"], date: addDays(t0, 34), budget: "₹120 a box", notes: "Small box with 2 brownies and 2 truffles, name sticker of the couple.", status: "quoted" },
      { id: "EQ-101", src: "seed", at: addDays(t0, -12) + "T16:30:00", org: "School, R.S. Puram (sample)", name: "Swetha Iyer", phone: "98xxx 04166", email: "",
        kind: "School event", qty: "80 brownie boxes", items: ["Brownies"], date: addDays(t0, -3), budget: "₹50 a box", notes: "Annual day volunteers.", status: "won" }
    ];
  }
  function enquiries() {
    var pt = load(KEYS.enquiries, []);
    var site = pt.filter(function (e) { return e.src === "site"; });
    var st = {}; pt.forEach(function (e) { if (e.src === "patch") st[e.id] = e.status; });
    return site.concat(seedEnquiries()).map(function (e) { if (st[e.id]) e.status = st[e.id]; return e; })
      .sort(function (a, b) { return a.at < b.at ? 1 : -1; });
  }
  function addEnquiry(e) {
    var list = load(KEYS.enquiries, []);
    var rec = Object.assign({}, e, { id: "EQ-" + (200 + list.filter(function (x) { return x.src === "site"; }).length + Math.floor(Math.random() * 50)), src: "site", at: new Date().toISOString(), status: "new" });
    list.push(rec); save(KEYS.enquiries, list);
    return rec;
  }
  function setEnquiryStatus(id, status) {
    var list = load(KEYS.enquiries, []);
    var site = list.find(function (x) { return x.id === id && x.src === "site"; });
    if (site) site.status = status;
    else { list = list.filter(function (x) { return !(x.src === "patch" && x.id === id); }); list.push({ id: id, src: "patch", status: status }); }
    save(KEYS.enquiries, list);
  }

  /* ---------- Customers (grouped by phone) ---------- */
  function customers() {
    var t0 = today(), map = {};
    orders().forEach(function (o) {
      var k = digits(o.phone) || o.name;
      var c = map[k] || (map[k] = { key: k, name: o.name, phone: o.phone, area: o.area, orders: [], spent: 0, first: o.date, last: o.date, upcoming: [] });
      c.orders.push(o);
      if (o.status !== "cancelled") c.spent += o.total;
      if (o.date < c.first) c.first = o.date;
      if (o.date > c.last && o.date <= t0) c.last = o.date;
      if (o.area) c.area = o.area;
      if (o.occasion && o.occasion.who) {
        var thisYear = t0.slice(0, 4) + o.date.slice(4);
        if (thisYear < t0) thisYear = (+t0.slice(0, 4) + 1) + o.date.slice(4);
        var inDays = dayDiff(t0, thisYear);
        if (inDays >= 0 && inDays <= 45 && dayDiff(o.date, t0) > 300) c.upcoming.push({ who: o.occasion.who, kind: o.occasion.kind, date: thisYear, inDays: inDays, lastOrder: o.id });
      }
    });
    return Object.keys(map).map(function (k) { var c = map[k]; c.count = c.orders.filter(function (o) { return o.status !== "cancelled"; }).length; c.repeat = c.count >= 2; return c; })
      .sort(function (a, b) { return b.spent - a.spent; });
  }

  /* ---------- Cart (customer side) ---------- */
  function cart() { return load(KEYS.cart, []); }
  function saveCart(c) { return save(KEYS.cart, c); }

  function resetDemo() {
    try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf(P) === 0) localStorage.removeItem(k); }); } catch (e) {}
    seedCache = null;
  }

  window.TO = {
    KEYS: KEYS, BIZ: BIZ, CATS: CATS, OCCASIONS: OCCASIONS, SEASONS: SEASONS, DESIGNS: DESIGNS, LOOKS: LOOKS, PRODUCTS: PRODUCTS,
    RIDERS: RIDERS, STATUS: STATUS, FLOW: FLOW, DEFAULT_SETTINGS: DEFAULT_SETTINGS, EGGLESS_HALF_KG: EGGLESS_HALF_KG,
    load: load, save: save, img: img,
    iso: iso, fromIso: fromIso, today: today, addDays: addDays, dayDiff: dayDiff, weekStart: weekStart, fmtDate: fmtDate,
    rupees: rupees, kgLabel: kgLabel, digits: digits, fmtPhone: fmtPhone, serves: serves,
    inSeason: inSeason, settings: settings, saveSettings: saveSettings, slotLabel: slotLabel, slotsFor: slotsFor,
    area: area, areaName: areaName, findArea: findArea,
    menu: menu, product: product, saveMenu: saveMenu, optLabel: optLabel, unitPrice: unitPrice, lineTotal: lineTotal, leadFor: leadFor,
    daysMap: daysMap, saveDay: saveDay, dayInfo: dayInfo, bookedMap: bookedMap, cakeCount: cakeCount,
    orders: orders, order: order, findOrder: findOrder, placeOrder: placeOrder, patchOrder: patchOrder, nextStatus: nextStatus,
    statusLabel: statusLabel, flow: flow,
    enquiries: enquiries, addEnquiry: addEnquiry, setEnquiryStatus: setEnquiryStatus,
    customers: customers, cart: cart, saveCart: saveCart, resetDemo: resetDemo
  };
})();
