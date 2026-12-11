/* Maap Kitchens & Interiors demo: shared data, store and drawings for the customer site and the owner app.
   Everything lives in localStorage under "maap-db-v1" (seeded on first visit, relative to today's date). */
(function () {
  "use strict";
  var KEY = "maap-db-v1";
  var M = {};

  /* ---------- small helpers ---------- */
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function iso(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function parse(s) { return new Date(s + "T00:00:00"); }
  function addDays(s, n) { var d = s ? parse(s) : new Date(); d.setDate(d.getDate() + n); return iso(d); }
  function D(n) { return addDays(null, n); }
  function W(n) { var s = D(n); return parse(s).getDay() === 0 ? addDays(s, 1) : s; } /* working day: never a Sunday */
  var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  M.iso = iso; M.parse = parse; M.addDays = addDays; M.D = D;
  M.today = function () { return D(0); };
  M.MON = MON; M.MONTHS = MONTHS; M.DOW = DOW; M.DAYS = DAYS;
  M.fmtDate = function (s, dow) { if (!s) return ""; var d = parse(s); return (dow ? DOW[d.getDay()] + " " : "") + d.getDate() + " " + MON[d.getMonth()]; };
  M.fmtLong = function (s) { var d = parse(s); return DAYS[d.getDay()] + ", " + d.getDate() + " " + MONTHS[d.getMonth()]; };
  M.esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  M.inr = function (n) { return "₹" + Math.round(n || 0).toLocaleString("en-IN"); };
  M.lakh = function (n) {
    if (n >= 100000) { var v = Math.round(n / 1000) / 100; return "₹" + v.toFixed(2).replace(/\.?0+$/, "") + " lakh"; }
    return M.inr(n);
  };
  M.range = function (lo, hi) {
    if (lo >= 100000 && hi >= 100000) return "₹" + (Math.round(lo / 1000) / 100).toFixed(2) + " – " + (Math.round(hi / 1000) / 100).toFixed(2) + " lakh";
    return M.inr(lo) + " – " + M.lakh(hi);
  };
  M.ft = function (n) { n = +n || 0; var f = Math.floor(n), i = Math.round((n - f) * 12); if (i === 12) { f++; i = 0; } return f + "′-" + i + "″"; };
  M.img = function (id, w) { return "https://images.unsplash.com/photo-" + id + "?w=" + (w || 800) + "&q=70"; };

  /* ---------- fixed catalogue ---------- */
  M.AREAS = ["Mansarovar", "Vaishali Nagar", "Malviya Nagar", "C-Scheme", "Jagatpura", "Raja Park", "Tonk Road", "Ajmer Road", "Sodala", "Bani Park", "Shyam Nagar", "Pratap Nagar", "Durgapura", "Jhotwara", "Civil Lines", "Sanganer", "Gopalpura", "Vidhyadhar Nagar", "Muhana", "Sitapura"];
  M.SLOTS = [{ id: "10-12", t: "10:00 – 12:00" }, { id: "12-2", t: "12:00 – 2:00" }, { id: "3-5", t: "3:00 – 5:00" }, { id: "5-7", t: "5:00 – 7:00" }];
  M.slotText = function (id) { for (var i = 0; i < M.SLOTS.length; i++) if (M.SLOTS[i].id === id) return M.SLOTS[i].t; return id || ""; };
  M.STEPS = ["Measurement", "Design shared", "Design approved", "Production", "Installation", "Handover"];
  M.STAGES = [{ id: "new", t: "New" }, { id: "visit", t: "Visit booked" }, { id: "measured", t: "Measured" }, { id: "quoted", t: "Quoted" }, { id: "won", t: "Won" }, { id: "lost", t: "Lost" }];
  M.stageText = function (id) { for (var i = 0; i < M.STAGES.length; i++) if (M.STAGES[i].id === id) return M.STAGES[i].t; return id; };
  M.WANTS = { kitchen: "Kitchen", wardrobe: "Wardrobes", tv: "TV unit", full: "Full home" };
  M.MILES = ["Booking", "Production", "Handover"];
  M.MILE_AT = [3, 3, 5]; /* step from which each milestone falls due */
  M.SRC = { site: "Website", instagram: "Instagram", referral: "Referral", walkin: "Walk-in" };

  M.FINISHES = [
    { id: "lam", name: "Laminate", hi: "लैमिनेट", kind: "Shutter finish", img: "1558997519-83ea9252edf8",
      line: "Hard-wearing sheet in matte, suede, gloss or wood grain. The everyday choice.",
      about: "A 1 mm decorative laminate pressed onto 18 mm BWP ply, with matching 2 mm edge tape. It takes heat, scratches and daily cleaning well, and comes in hundreds of shades and wood grains.",
      good: ["Busy family kitchens", "Wardrobes and lofts", "Best value per foot"], watch: ["Gloss laminate shows fingerprints", "Edges are taped, not seamless"],
      care: "Wipe with a damp cloth and mild soap. Avoid steel wool.",
      layers: [["Decor laminate", 1], ["BWP ply", 18], ["Balancing laminate", 0.8]],
      colours: [["Ivory matte", "#E9E2D3"], ["Dove grey", "#B9B4AC"], ["Sage suede", "#9CA38C"], ["Charcoal matte", "#3B3936"], ["Light oak", "#C8A77D"], ["Teak grain", "#8B5A35"]] },
    { id: "acr", name: "Acrylic", hi: "एक्रेलिक", kind: "Shutter finish", img: "1588854337236-6889d631faa8",
      line: "Deep, mirror-like gloss that stays bright for years.",
      about: "A 1.5 mm acrylic sheet on 18 mm BWP ply with a laser-matched edge band, so each shutter reads as one glossy surface. Colours stay even and do not yellow.",
      good: ["High-gloss modern kitchens", "Small kitchens that need light", "Easy to wipe"], watch: ["Can show fine scratches", "Costs more than laminate"],
      care: "Use a soft microfibre cloth. No abrasive cleaners.",
      layers: [["Acrylic sheet", 1.5], ["BWP ply", 18], ["Balancing laminate", 0.8]],
      colours: [["Pearl white", "#F2F0EA"], ["Cashmere", "#D8CBB8"], ["Graphite", "#4A4A4C"], ["Midnight blue", "#1F2A44"], ["Bottle green", "#234035"], ["Terracotta", "#A5502F"]] },
    { id: "pu", name: "PU paint", hi: "PU पेंट", kind: "Shutter finish", img: "1565538810643-b5bdb714032a",
      line: "Painted, seamless finish in any shade, also for shaker and profiled shutters.",
      about: "Polyurethane paint sprayed in layers in our factory booth on MDF shutters, then sanded and lacquered. Edges are painted too, so there is no tape line, and any colour can be matched.",
      good: ["Shaker and classic shutters", "Exact colour matching", "Seamless edges"], watch: ["Highest cost of the three", "A deep chip needs a touch-up"],
      care: "Wipe with a soft damp cloth. A touch-up kit is given at handover.",
      layers: [["PU paint + lacquer", 0.5], ["MDF shutter", 18], ["Sealer coat", 0.2]],
      colours: [["Warm white", "#EFEAE0"], ["Putty", "#CFC6B8"], ["Clay", "#B87A5B"], ["Olive", "#6E6F4E"], ["Navy", "#26324A"], ["Black", "#222222"]] },
    { id: "bwp", name: "BWP ply", hi: "BWP प्लाई", kind: "Carcass (the cabinet box)", img: "1595428774223-ef52624120d2", carcass: true,
      line: "Boiling-water-proof plywood for every cabinet box, including under the sink.",
      about: "IS 710 grade boiling-water-proof plywood: 18 mm for sides, bottoms and shelves, 9 mm for backs, every exposed edge taped. We use BWP across the whole kitchen, not only the sink unit, because water reaches every counter.",
      good: ["Sink and dishwasher units", "Every kitchen cabinet", "Bathroom vanities"], watch: ["Heavier than particle board, which is the point"],
      care: "Wipe spills inside cabinets and keep the sink trap leak-free.",
      layers: [["Inner laminate", 0.8], ["BWP ply core", 18], ["Inner laminate", 0.8]],
      colours: [["Ply core", "#C9A878"], ["Off-white inner", "#EEE9DF"], ["Light grey inner", "#C9C7C2"]] }
  ];
  M.finish = function (id) { for (var i = 0; i < M.FINISHES.length; i++) if (M.FINISHES[i].id === id) return M.FINISHES[i]; return M.FINISHES[0]; };
  M.HW = [
    { id: "std", name: "Standard", hi: "स्टैंडर्ड", line: "Auto-close hinges, telescopic drawer channels" },
    { id: "soft", name: "Soft-close", hi: "सॉफ़्ट-क्लोज़", line: "Soft-close hinges and drawer channels" },
    { id: "prem", name: "Premium", hi: "प्रीमियम", line: "Soft-close tandem drawers, lift-up wall units, corner carousel" }
  ];
  M.hw = function (id) { for (var i = 0; i < M.HW.length; i++) if (M.HW[i].id === id) return M.HW[i]; return M.HW[0]; };
  M.LAYOUTS = [{ id: "straight", t: "Straight", n: 1 }, { id: "l", t: "L-shape", n: 2 }, { id: "u", t: "U-shape", n: 3 }, { id: "parallel", t: "Parallel", n: 2 }];
  M.WTYPES = [{ id: "hinged", t: "Hinged doors" }, { id: "sliding", t: "Sliding doors" }, { id: "open", t: "Open / walk-in" }];

  /* Projects gallery (photos verified on Unsplash). dims: kitchens = wall lengths, others = [width, height] of the main piece. */
  M.PROJECTS = [
    { id: "vaishali-blue-acrylic", room: "kitchen", style: "contemporary", t: "Midnight blue acrylic kitchen", area: "Vaishali Nagar", home: "3BHK flat", img: "1588854337236-6889d631faa8", alt: "Kitchen with glossy blue cabinets, steel appliances and a marble counter", layout: "parallel", dims: [9, 9], fin: "acr", col: "Midnight blue", hw: "prem", add: ["tall"], val: 235000, days: 30, inc: ["Parallel kitchen, 9 ft + 9 ft", "Tall unit for oven and microwave", "Tandem drawers on both runs", "Under-cabinet strip lights"] },
    { id: "mansarovar-grey-l", room: "kitchen", style: "contemporary", t: "Grey L-kitchen for a 3BHK flat", area: "Mansarovar", home: "3BHK flat", img: "1600489000022-c2086d79f9d4", alt: "L-shaped kitchen with grey lower cabinets, white counter and open shelves", layout: "l", dims: [10, 8], fin: "lam", col: "Dove grey", hw: "soft", add: ["loft"], val: 162000, days: 26, inc: ["L-kitchen, 10 ft + 8 ft", "Loft above wall units", "Open oak shelves by the window", "Soft-close hinges and channels"] },
    { id: "jagatpura-charcoal", room: "kitchen", style: "minimal", t: "Charcoal matte straight kitchen", area: "Jagatpura", home: "Villa", img: "1564540586988-aa4e53c3d799", alt: "Straight kitchen with matte black cabinets and a mosaic backsplash", layout: "straight", dims: [11], fin: "lam", col: "Charcoal matte", hw: "soft", add: ["chimney"], val: 98000, days: 21, inc: ["Straight kitchen, 11 ft", "Handle-free profile shutters", "60 cm auto-clean chimney", "Cutlery and thali drawers"] },
    { id: "cscheme-white-island", room: "kitchen", style: "minimal", t: "White kitchen with an oak island", area: "C-Scheme", home: "Independent house", img: "1600585152220-90363fe7e115", alt: "White kitchen with an island counter, oak stools and pendant lights", layout: "u", dims: [9, 12, 9], fin: "pu", col: "Warm white", hw: "prem", add: ["tall", "loft"], val: 460000, days: 38, inc: ["U-kitchen, 9 ft + 12 ft + 9 ft", "Island with breakfast counter", "Two tall units", "Lift-up wall units"] },
    { id: "malviya-walnut-black", room: "kitchen", style: "warm", t: "Walnut and black kitchen with a glass tall unit", area: "Malviya Nagar", home: "Penthouse", img: "1622372738946-62e02505feb3", alt: "Dark kitchen with walnut wall panel, glass tall unit and island", layout: "parallel", dims: [10, 8], fin: "pu", col: "Black", hw: "prem", add: ["tall"], val: 310000, days: 34, inc: ["Parallel kitchen, 10 ft + 8 ft", "Fluted glass tall unit", "Walnut laminate wall panel", "Island with storage"] },
    { id: "civil-lines-shaker", room: "kitchen", style: "classic", t: "Shaker kitchen in putty grey", area: "Civil Lines", home: "Bungalow", img: "1565538810643-b5bdb714032a", alt: "Grey shaker-style kitchen cabinets with a brass tap and herbs", layout: "l", dims: [12, 7], fin: "pu", col: "Putty", hw: "soft", add: ["loft"], val: 270000, days: 35, inc: ["L-kitchen, 12 ft + 7 ft", "Shaker shutters, painted", "Brass handles", "Loft with lift-up shutters"] },
    { id: "rajapark-sage", room: "kitchen", style: "minimal", t: "Sage kitchen by the window", area: "Raja Park", home: "2BHK flat", img: "1617228069096-4638a7ffc906", alt: "Light sage kitchen with a window over the counter", layout: "l", dims: [9, 7], fin: "lam", col: "Sage suede", hw: "std", add: [], val: 118000, days: 22, inc: ["L-kitchen, 9 ft + 7 ft", "Suede laminate shutters", "Corner unit with shelves", "Standard hardware"] },
    { id: "pratap-teak-wardrobe", room: "wardrobe", style: "warm", t: "Teak two-door wardrobe", area: "Pratap Nagar", home: "2BHK flat", img: "1558997519-83ea9252edf8", alt: "Tall two-door wardrobe in teak wood finish", wtype: "hinged", dims: [4, 7], fin: "lam", col: "Teak grain", hw: "soft", add: ["loft"], val: 46000, days: 14, inc: ["Hinged wardrobe, 4 ft x 7 ft", "Loft above", "Two drawers and hanging space", "Soft-close hinges"] },
    { id: "jhotwara-open-white", room: "wardrobe", style: "minimal", t: "Open white wardrobe with shelves", area: "Jhotwara", home: "Independent house", img: "1614631446501-abcf76949eca", alt: "White open wardrobe with shelves, hanging clothes and bags", wtype: "open", dims: [8, 8], fin: "lam", col: "Ivory matte", hw: "std", add: ["lights"], val: 72000, days: 16, inc: ["Open wardrobe, 8 ft x 8 ft", "Adjustable shelves", "Profile lights", "Shoe rack at the base"] },
    { id: "banipark-walkin", room: "wardrobe", style: "warm", t: "Walk-in dressing, master bedroom", area: "Bani Park", home: "Villa", img: "1567401893414-76b7b1e5a7a5", alt: "Walk-in wardrobe with wooden shelves and hanging clothes", wtype: "open", dims: [10, 8], fin: "lam", col: "Light oak", hw: "soft", add: ["lights", "drawers"], val: 145000, days: 24, inc: ["Walk-in, 10 ft x 8 ft", "Double hanging rails", "Drawer island", "Profile lights"] },
    { id: "sodala-oak-tall", room: "wardrobe", style: "contemporary", t: "Oak tall unit with open niches", area: "Sodala", home: "2BHK flat", img: "1595428774223-ef52624120d2", alt: "Tall light oak unit with open shelves holding towels", wtype: "open", dims: [2, 8], fin: "lam", col: "Light oak", hw: "std", add: [], val: 28000, days: 10, inc: ["Tall unit, 2 ft x 8 ft", "Open niches", "Fits beside a wardrobe", "Edge-taped BWP ply"] },
    { id: "durgapura-arched-living", room: "living", style: "classic", t: "Living room with arched windows", area: "Durgapura", home: "Villa", img: "1600210491892-03d54c0aaf87", alt: "White living room with arched windows and a wall unit", dims: [16, 11], fin: "pu", col: "Warm white", val: 340000, days: 32, inc: ["Wall panelling", "TV and media wall", "Shoe cabinet at the entry", "False ceiling lights"] },
    { id: "gopalpura-sage-console", room: "living", style: "warm", t: "Sage wall with an oak console", area: "Gopalpura", home: "3BHK flat", img: "1616046229478-9901c5536a45", alt: "Sage green wall with a round mirror and an oak console", dims: [9, 10], fin: "lam", col: "Light oak", val: 85000, days: 15, inc: ["Oak laminate console, 6 ft", "Paint and mirror styling", "Hidden wiring", "Wall lights"] },
    { id: "vaishali-panel-bedroom", room: "bedroom", style: "contemporary", t: "Bedroom with a panelled headboard wall", area: "Vaishali Nagar", home: "3BHK flat", img: "1631049307264-da0ec9d70304", alt: "Bedroom with a grey panelled headboard wall and bedside tables", dims: [12, 10], fin: "lam", col: "Dove grey", val: 190000, days: 25, inc: ["Panelled headboard wall", "Bed with hydraulic storage", "Bedside units", "Sliding wardrobe, 7 ft"] },
    { id: "malviya-guest-bedroom", room: "bedroom", style: "classic", t: "Guest bedroom with an upholstered bed", area: "Malviya Nagar", home: "Independent house", img: "1505693416388-ac5ce068fe85", alt: "Bedroom with a tufted upholstered bed and black bedside chests", dims: [12, 9], fin: "pu", col: "Warm white", val: 120000, days: 20, inc: ["Upholstered bed", "Bedside chests", "Curtain pelmet", "Hinged wardrobe, 6 ft"] },
    { id: "mansarovar-grey-bedroom", room: "bedroom", style: "contemporary", t: "Master bedroom in grey and white", area: "Mansarovar", home: "Duplex", img: "1617098900591-3f90928e8c54", alt: "Bedroom with a grey wall, artwork, white bed and side tables", dims: [13, 9], fin: "lam", col: "Charcoal matte", val: 155000, days: 22, inc: ["Fabric headboard panel", "Study corner", "Loft storage", "Bedside units"] }
  ];
  M.project = function (id) { for (var i = 0; i < M.PROJECTS.length; i++) if (M.PROJECTS[i].id === id) return M.PROJECTS[i]; return null; };
  M.ROOMS = { kitchen: "Kitchen", wardrobe: "Wardrobe", living: "Living", bedroom: "Bedroom" };
  M.STYLES = { contemporary: "Contemporary", minimal: "Minimal", classic: "Classic", warm: "Warm wood" };

  /* ---------- defaults + seed ---------- */
  function defaults() {
    return {
      rates: {
        k: { lam: 3400, acr: 4600, pu: 6200 },          /* per running foot, base + wall units, BWP ply carcass, installed */
        w: { lam: 1250, acr: 1750, pu: 2300 },          /* per sq ft of wardrobe front */
        off: { lam: false, acr: false, pu: false },     /* finish not offered right now */
        hwK: { std: 0, soft: 450, prem: 1100 },         /* extra per running foot */
        hwW: { std: 0, soft: 90, prem: 220 },           /* extra per sq ft */
        add: { tall: 32000, loft: 900, chimney: 18500, wloft: 1100, mirror: 6500, drawers: 5200, lights: 3800 },
        slide: 15                                       /* % extra for sliding doors */
      },
      settings: {
        hours: { wk: "10:00 am – 7:30 pm", sun: "11:00 am – 5:00 pm" },
        slots: { "10-12": true, "12-2": true, "3-5": true, "5-7": true },
        cap: 2, sunday: false,
        areas: M.AREAS.slice(),
        miles: [10, 50, 40],
        team: ["Imran", "Sunil", "Ramesh"],
        blocked: [{ d: W(9), why: "Team at the factory for a big install" }]
      }
    };
  }

  function seed() {
    var db = defaults();
    var R = [];
    function rec(o) {
      var r = {
        id: o.id, name: o.name, phone: o.phone, area: o.area, addr: o.addr || "", want: o.want, spec: o.spec || "",
        est: o.est || null, visit: o.visit || "site", date: o.date || "", slot: o.slot || "", who: o.who || "",
        stage: o.stage, step: o.step || 0, done: o.done || [], value: o.value || 0,
        design: o.design || { s: "none", v: 0, note: "", at: "" }, pays: o.pays || [null, null, null],
        created: o.created, src: o.src || "instagram", mine: false, files: [], cnote: o.cnote || "", notes: o.notes || "",
        install: o.install || "", prop: o.prop || "ready", why: o.why || "", kw: o.kw || 0
      };
      R.push(r);
    }
    function C(n, t) { return D(n) + "T" + (t || "11:20"); }
    function P(n, m) { return { d: D(n), m: m || "UPI" }; }
    function done6(c) { /* completed job: dates from created offset c */
      return [W(c + 4), W(c + 10), W(c + 14), W(c + 36), W(c + 41), W(c + 44)];
    }
    var ap = { s: "approved", v: 1, note: "", at: "" };

    /* handed over */
    [["MK-2352", "Kavita Joshi", "98290 01352", "Bani Park", ["kitchen"], "L-kitchen 11′ + 8′, laminate, soft-close", 142000, -230, "instagram"],
     ["MK-2371", "Tarun Agarwal", "98110 02371", "Mansarovar", ["wardrobe"], "2 sliding wardrobes 7′ × 8′, acrylic", 88000, -160, "site"],
     ["MK-2385", "Nidhi Sharma", "98450 02385", "Vaishali Nagar", ["kitchen"], "U-kitchen 8′ + 10′ + 8′, PU, premium", 198000, -130, "referral"],
     ["MK-2390", "Kunal Mehta", "98760 02390", "Malviya Nagar", ["tv", "wardrobe"], "TV unit + 2 hinged wardrobes, laminate", 124000, -112, "instagram"],
     ["MK-2398", "Rohit Khandelwal", "98100 02398", "Malviya Nagar", ["kitchen", "wardrobe"], "Parallel kitchen 9′ + 9′, acrylic + 2 wardrobes", 312000, -98, "referral"],
     ["MK-2403", "Neha Jain", "98290 02403", "Vaishali Nagar", ["kitchen"], "L-kitchen 10′ + 8′, acrylic, soft-close", 186000, -84, "site"]
    ].forEach(function (a) {
      var d = done6(a[7]);
      rec({ id: a[0], name: a[1], phone: a[2], area: a[3], want: a[4], spec: a[5], value: a[6], created: C(a[7]), src: a[8],
        stage: "won", step: 6, done: d, date: d[0], slot: "10-12", who: "Imran", design: ap,
        pays: [{ d: d[2], m: "UPI" }, { d: W(a[7] + 18), m: "Bank transfer" }, { d: d[5], m: "UPI" }], install: d[4] });
    });

    /* in progress */
    rec({ id: "MK-2407", name: "Vikram Singh Rathore", phone: "98110 02407", area: "C-Scheme", want: ["kitchen"], spec: "U-kitchen with island, PU warm white, premium", value: 468000, created: C(-72), src: "referral",
      stage: "won", step: 5, done: [W(-66), W(-58), W(-52), W(-8), W(-3)], date: W(-66), slot: "12-2", who: "Sunil", design: { s: "approved", v: 2, note: "", at: W(-52) },
      pays: [P(-52), P(-40, "Bank transfer"), null], install: W(-4) });
    rec({ id: "MK-2411", name: "Sunita Meena", phone: "98450 02411", area: "Jagatpura", want: ["wardrobe"], spec: "2 sliding wardrobes 8′ × 8′ with lofts, laminate", value: 138000, created: C(-55), src: "instagram",
      stage: "won", step: 4, done: [W(-50), W(-44), W(-38), W(-1)], date: W(-50), slot: "3-5", who: "Ramesh", design: ap,
      pays: [P(-38), P(-26), null], install: W(2) });
    rec({ id: "MK-2415", name: "Manish Gupta", phone: "98760 02415", area: "Mansarovar", want: ["kitchen"], spec: "L-kitchen 10′ + 7′, laminate dove grey, soft-close", value: 154000, created: C(-44), src: "site",
      stage: "won", step: 3, done: [W(-38), W(-27), W(-21)], date: W(-38), slot: "10-12", who: "Imran", design: ap,
      pays: [P(-21), P(-14), null], install: W(9) });
    rec({ id: "MK-2419", name: "Deepak Choudhary", phone: "98100 02419", area: "Sodala", want: ["full"], spec: "3BHK: kitchen, 3 wardrobes, TV unit", value: 645000, created: C(-40), src: "walkin",
      stage: "won", step: 3, done: [W(-36), W(-29), W(-24)], date: W(-36), slot: "12-2", who: "Sunil", design: { s: "approved", v: 3, note: "", at: W(-24) },
      pays: [P(-24, "Bank transfer"), P(0, "Bank transfer"), null], install: W(5) });
    rec({ id: "MK-2417", name: "Ritu Saini", phone: "98290 02417", area: "Raja Park", want: ["kitchen", "wardrobe"], spec: "Straight kitchen 11′ + 1 hinged wardrobe, laminate", value: 236000, created: C(-30), src: "instagram",
      stage: "won", step: 3, done: [W(-25), W(-12), W(-6)], date: W(-25), slot: "5-7", who: "Ramesh", design: ap,
      pays: [P(-6), null, null], install: W(24) });

    /* quoted, design shared */
    rec({ id: "MK-2421", name: "Kavita Joshi", phone: "98290 01352", area: "Bani Park", want: ["wardrobe"], spec: "2 hinged wardrobes 6′ × 8′, laminate teak", value: 96000, created: C(-22), src: "instagram",
      stage: "quoted", step: 2, done: [W(-16), W(-4)], date: W(-16), slot: "10-12", who: "Sunil", design: { s: "shared", v: 1, note: "", at: W(-4) } });
    rec({ id: "MK-2424", name: "Arjun Shekhawat", phone: "98110 02424", area: "Civil Lines", want: ["kitchen"], spec: "L-kitchen 12′ + 7′, PU putty, shaker", value: 284000, created: C(-20), src: "site", kw: 12,
      stage: "quoted", step: 2, done: [W(-14), W(-7)], date: W(-14), slot: "3-5", who: "Imran",
      design: { s: "change", v: 1, note: "Can the tall unit move to the left of the fridge, and the loft be open shelves?", at: W(-7), cd: D(-1) } });
    rec({ id: "MK-2426", name: "Rakesh Goyal", phone: "98450 02426", area: "Shyam Nagar", want: ["kitchen"], spec: "Straight kitchen 12′, laminate", value: 132000, created: C(-18), src: "instagram", kw: 12,
      stage: "quoted", step: 2, done: [W(-13), W(-6)], date: W(-13), slot: "12-2", who: "Ramesh", design: { s: "shared", v: 1, note: "", at: W(-6) } });
    rec({ id: "MK-2427", name: "Pankaj Saini", phone: "98760 02427", area: "Sanganer", want: ["kitchen"], spec: "Straight kitchen 9′", created: C(-14), src: "instagram",
      stage: "lost", step: 0, why: "Budget below ₹80,000", date: W(-11), slot: "5-7" });
    rec({ id: "MK-2428", name: "Priya Mathur", phone: "98100 01001", area: "Vaishali Nagar", addr: "Flat 602, sample residency", want: ["kitchen"], spec: "L-kitchen 10′ + 8′, acrylic midnight blue, soft-close, loft, chimney", value: 172000, kw: 10,
      est: [158000, 192000], created: C(-12), src: "site", stage: "quoted", step: 2, done: [W(-8), W(-2)], date: W(-8), slot: "10-12", who: "Imran",
      design: { s: "shared", v: 1, note: "", at: W(-2) }, prop: "new" });

    /* measured */
    rec({ id: "MK-2429", name: "Swati Vijayvargiya", phone: "98760 02429", area: "Pratap Nagar", want: ["kitchen"], spec: "L-kitchen 9′ + 8′, laminate", est: [118000, 144000], created: C(-10), src: "site",
      stage: "measured", step: 1, done: [W(-3)], date: W(-3), slot: "12-2", who: "Sunil" });
    rec({ id: "MK-2430", name: "Nitin Bansal", phone: "98290 02430", area: "Jhotwara", want: ["wardrobe"], spec: "2 wardrobes, sliding", created: C(-9), src: "instagram",
      stage: "measured", step: 1, done: [W(-2)], date: W(-2), slot: "3-5", who: "Imran" });
    rec({ id: "MK-2432", name: "Megha Kumawat", phone: "98110 02432", area: "Gopalpura", want: ["kitchen"], spec: "Parallel kitchen", created: C(-7), src: "referral",
      stage: "measured", step: 1, done: [W(-1)], date: W(-1), slot: "10-12", who: "Ramesh" });

    /* visit booked */
    rec({ id: "MK-2434", name: "Saurabh Mittal", phone: "98450 02434", area: "Durgapura", want: ["kitchen"], spec: "L-kitchen 10′ + 9′, acrylic", est: [171000, 208000], created: C(-5), src: "site", stage: "visit", date: W(0), slot: "10-12", who: "Imran", prop: "new" });
    rec({ id: "MK-2435", name: "Anjali Sharma", phone: "98760 02435", area: "Ajmer Road", want: ["wardrobe"], spec: "Master bedroom wardrobe", created: C(-4), src: "instagram", stage: "visit", date: W(0), slot: "3-5", who: "Sunil" });
    rec({ id: "MK-2436", name: "Harsh Vardhan Singh", phone: "98100 02436", area: "Malviya Nagar", want: ["full"], spec: "Full 4BHK villa, wants to see finishes", created: C(-3), src: "instagram", stage: "visit", visit: "showroom", date: D(0), slot: "5-7", prop: "new" });
    rec({ id: "MK-2437", name: "Rohit Khandelwal", phone: "98100 02398", area: "Malviya Nagar", want: ["wardrobe"], spec: "Kids room wardrobe", created: C(-3), src: "referral", stage: "visit", date: W(1), slot: "12-2", who: "Imran", cnote: "Same house as our kitchen last time." });
    rec({ id: "MK-2438", name: "Shalini Agrawal", phone: "98290 02438", area: "Mansarovar", want: ["kitchen"], spec: "U-kitchen 8′ + 10′ + 8′, laminate", est: [104000, 127000], created: C(-2), src: "site", stage: "visit", date: W(2), slot: "10-12", who: "Sunil" });
    rec({ id: "MK-2439", name: "Gaurav Tak", phone: "98110 02439", area: "Sanganer", want: ["kitchen"], spec: "Straight kitchen, renovation", created: C(-2), src: "instagram", stage: "visit", date: W(3), slot: "3-5", who: "Ramesh", prop: "reno" });
    rec({ id: "MK-2440", name: "Ruchi Maheshwari", phone: "98450 02440", area: "C-Scheme", want: ["kitchen", "wardrobe"], spec: "Kitchen + 2 wardrobes", created: C(-1), src: "site", stage: "visit", visit: "showroom", date: D(4), slot: "12-2" });
    rec({ id: "MK-2441", name: "Amit Pareek", phone: "98760 02441", area: "Vidhyadhar Nagar", want: ["kitchen"], spec: "Parallel kitchen", created: C(-1, "16:05"), src: "referral", stage: "visit", date: W(6), slot: "10-12", who: "Imran" });

    /* new, not yet confirmed by a call */
    rec({ id: "MK-2442", name: "Sneha Bhardwaj", phone: "98100 02442", area: "Jagatpura", want: ["kitchen"], spec: "L-kitchen 9′ + 7′, laminate, soft-close", est: [101000, 123000], created: C(-1, "18:40"), src: "site", stage: "new", date: W(5), slot: "5-7", prop: "new" });
    rec({ id: "MK-2443", name: "Yogesh Yadav", phone: "98290 02443", area: "Tonk Road", want: ["wardrobe"], spec: "Sliding wardrobe 7′ × 8′, laminate", est: [70000, 85000], created: C(0, "09:15"), src: "site", stage: "new", date: W(3), slot: "12-2" });

    /* lost */
    rec({ id: "MK-2412", name: "Lokesh Jangid", phone: "98110 02412", area: "Jhotwara", want: ["kitchen"], spec: "L-kitchen 9′ + 6′", value: 118000, created: C(-50), src: "instagram",
      stage: "lost", step: 2, done: [W(-45), W(-40)], design: { s: "shared", v: 1, note: "", at: W(-40) }, why: "Went with a local carpenter", date: W(-45), slot: "10-12", who: "Sunil" });
    rec({ id: "MK-2420", name: "Divya Rawat", phone: "98450 02420", area: "Raja Park", want: ["wardrobe"], spec: "Hinged wardrobe 6′", created: C(-26), src: "site",
      stage: "lost", step: 1, done: [W(-21)], why: "Postponed to next year", date: W(-21), slot: "3-5", who: "Ramesh" });

    db.recs = R;
    db.v = 1;
    db.seeded = M.today();
    return db;
  }

  /* ---------- store ---------- */
  M.load = function () {
    var db = null;
    try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e) { db = null; }
    if (!db || db.v !== 1 || !db.recs) { db = seed(); M.save(db); }
    return db;
  };
  M.save = function (db) {
    try { localStorage.setItem(KEY, JSON.stringify(db)); return true; } catch (e) { return false; }
  };
  /* back to the seed: drop test bookings, the visitor's own booking pointer and drafts, keep the language choice */
  M.reset = function () {
    try { ["maap-est", "maap-mine", KEY].forEach(function (k) { localStorage.removeItem(k); }); ["maap-bk", "maap-ok"].forEach(function (k) { sessionStorage.removeItem(k); }); } catch (e) {}
    return M.load();
  };
  M.rec = function (db, id) { id = String(id || "").trim().toUpperCase(); for (var i = 0; i < db.recs.length; i++) if (db.recs[i].id === id) return db.recs[i]; return null; };
  M.nextId = function (db) { var max = 0; db.recs.forEach(function (r) { var n = parseInt(r.id.slice(3), 10); if (n > max) max = n; }); return "MK-" + (max + 1); };
  M.digits = function (p) { return String(p || "").replace(/\D/g, "").slice(-10); };
  M.wantText = function (r) { return (r.want || []).map(function (w) { return M.WANTS[w] || w; }).join(" + "); };

  /* money */
  M.mileAmt = function (db, r, i) { return Math.round((r.value || 0) * db.settings.miles[i] / 100); };
  M.paid = function (db, r) { var s = 0; for (var i = 0; i < 3; i++) if (r.pays[i]) s += M.mileAmt(db, r, i); return s; };
  M.dueIdx = function (r) { /* first unpaid milestone whose step has been reached, or -1 */
    if (r.stage === "lost" || !r.value) return -1;
    for (var i = 0; i < 3; i++) { if (!r.pays[i]) return r.step >= M.MILE_AT[i] ? i : -1; }
    return -1;
  };

  /* estimators */
  function r1000(n) { return Math.round(n / 1000) * 1000; }
  M.kitchenEst = function (rates, o) {
    var lay = null; M.LAYOUTS.forEach(function (l) { if (l.id === o.layout) lay = l; });
    var rft = 0; for (var i = 0; i < lay.n; i++) rft += Math.max(0, +o.walls[i] || 0);
    var f = M.finish(o.fin), lines = [];
    lines.push([rft + " running ft × " + M.inr(rates.k[o.fin]) + " (" + f.name + ")", rft * rates.k[o.fin]]);
    if (rates.hwK[o.hw]) lines.push([M.hw(o.hw).name + " hardware, " + rft + " ft", rft * rates.hwK[o.hw]]);
    if (o.add.tall) lines.push(["Tall unit (oven, microwave, pantry)", rates.add.tall]);
    if (o.add.loft) lines.push(["Loft above wall units, " + rft + " ft", rft * rates.add.loft]);
    if (o.add.chimney) lines.push(["Chimney, 60 cm auto-clean", rates.add.chimney]);
    var total = lines.reduce(function (s, l) { return s + l[1]; }, 0);
    return { rft: rft, lines: lines, total: total, lo: r1000(total * 0.92), hi: r1000(total * 1.12) };
  };
  M.wardEst = function (rates, o) {
    var w = Math.max(0, +o.w || 0), h = Math.max(0, +o.h || 0), area = Math.round(w * h * 10) / 10;
    var mult = o.type === "sliding" ? 1 + rates.slide / 100 : o.type === "open" ? 0.8 : 1;
    var f = M.finish(o.fin), lines = [], tName = o.type === "sliding" ? "sliding" : o.type === "open" ? "open" : "hinged";
    lines.push([area + " sq ft × " + M.inr(rates.w[o.fin] * mult) + " (" + f.name + ", " + tName + ")", area * rates.w[o.fin] * mult]);
    if (rates.hwW[o.hw]) lines.push([M.hw(o.hw).name + " hardware", area * rates.hwW[o.hw]]);
    if (o.add.loft) lines.push(["Loft above, " + w + " ft wide", w * rates.add.wloft]);
    if (o.add.mirror) lines.push(["Full-length mirror on one shutter", rates.add.mirror]);
    if (o.add.drawers) lines.push(["Inner drawer set (2 drawers)", rates.add.drawers]);
    if (o.add.lights) lines.push(["Profile lights with sensor", rates.add.lights]);
    var total = lines.reduce(function (s, l) { return s + l[1]; }, 0);
    return { area: area, lines: lines, total: total, lo: r1000(total * 0.92), hi: r1000(total * 1.12) };
  };

  /* availability for visits */
  M.isBlocked = function (db, date) { return db.settings.blocked.some(function (b) { return b.d === date; }); };
  M.slotsFor = function (db, date, kind) {
    var s = db.settings, dow = parse(date).getDay(), blocked = M.isBlocked(db, date);
    return M.SLOTS.map(function (sl) {
      var why = "";
      if (!s.slots[sl.id]) why = "closed";
      else if (kind === "site" && (blocked || (dow === 0 && !s.sunday))) why = "closed";
      else if (kind === "showroom" && dow === 0 && (sl.id === "10-12" || sl.id === "5-7")) why = "closed";
      else {
        var used = db.recs.filter(function (r) { return r.stage !== "lost" && r.step === 0 && (r.visit || "site") === kind && r.date === date && r.slot === sl.id; }).length;
        if (used >= (kind === "site" ? s.cap : 3)) why = "full";
      }
      return { id: sl.id, t: sl.t, ok: !why, why: why };
    });
  };
  M.nextFree = function (db, kind) {
    for (var i = 1; i < 40; i++) { var d = D(i), sl = M.slotsFor(db, d, kind || "site"); for (var j = 0; j < sl.length; j++) if (sl[j].ok) return { date: d, slot: sl[j].id }; }
    return null;
  };

  /* ---------- drawings (SVG strings; styled by .sv-* classes in each page's CSS) ---------- */
  function L(x1, y1, x2, y2, c) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" class="' + c + '"/>'; }
  function T(x, y, s, c, rot) { return '<text x="' + x + '" y="' + y + '" class="' + c + '"' + (rot ? ' transform="rotate(-90 ' + x + " " + y + ')"' : "") + ">" + s + "</text>"; }
  function Rr(x, y, w, h, c) { return '<rect x="' + x + '" y="' + y + '" width="' + Math.max(0, w) + '" height="' + Math.max(0, h) + '" class="' + c + '"/>'; }
  /* dimension line: horizontal at y between x1..x2; ext = edge of the object for extension lines */
  function dimH(x1, x2, y, label, ext) {
    var s = "", up = ext == null ? 0 : (ext > y ? 1 : -1);
    if (ext != null) { s += L(x1, ext - up * 3, x1, y - up * 6, "sv-ext") + L(x2, ext - up * 3, x2, y - up * 6, "sv-ext"); }
    s += L(x1, y, x2, y, "sv-dim") + L(x1 - 4, y + 4, x1 + 4, y - 4, "sv-tick") + L(x2 - 4, y + 4, x2 + 4, y - 4, "sv-tick");
    s += T((x1 + x2) / 2, y - 5, label, "sv-dt");
    return s;
  }
  function dimV(y1, y2, x, label, ext) {
    var s = "", dir = ext == null ? 0 : (ext > x ? 1 : -1);
    if (ext != null) { s += L(ext - dir * 3, y1, x - dir * 6, y1, "sv-ext") + L(ext - dir * 3, y2, x - dir * 6, y2, "sv-ext"); }
    s += L(x, y1, x, y2, "sv-dim") + L(x - 4, y1 + 4, x + 4, y1 - 4, "sv-tick") + L(x - 4, y2 + 4, x + 4, y2 - 4, "sv-tick");
    s += T(x - 5, (y1 + y2) / 2, label, "sv-dt", true);
    return s;
  }
  M.dimH = dimH; M.dimV = dimV;
  function svg(w, h, body, label) {
    return '<svg class="sv" viewBox="0 0 ' + Math.round(w) + " " + Math.round(h) + '" role="img" aria-label="' + M.esc(label) + '" preserveAspectRatio="xMidYMid meet">' + body + "</svg>";
  }
  function grid(x, y, w, h, step) {
    var s = "";
    for (var gx = x; gx <= x + w + 0.1; gx += step) s += L(gx, y, gx, y + h, "sv-grid");
    for (var gy = y; gy <= y + h + 0.1; gy += step) s += L(x, gy, x + w, gy, "sv-grid");
    return s;
  }

  /* kitchen plan (top view) with live dimension lines */
  M.planSVG = function (layout, walls, opt) {
    opt = opt || {};
    var S = 17, Dp = 2, P = 48, gap = 4;
    var A = Math.min(24, Math.max(3, +walls[0] || 3)), B = Math.min(24, Math.max(3, +walls[1] || 3)), Cc = Math.min(24, Math.max(3, +walls[2] || 3));
    var rects = [], wl = [], dims = [], fx = [], Wf, Hf;
    if (layout === "straight") { Wf = A; Hf = Dp; rects.push([0, 0, A, Dp]); wl.push([0, 0, A, 0]); dims.push(["h", 0, A, 0, "A · " + M.ft(A)]); fx.push(["hob", A * 0.3, 0], ["sink", A * 0.72, 0]); }
    if (layout === "l") { Wf = A; Hf = Math.max(B, Dp); rects.push([0, 0, A, Dp], [0, Dp, Dp, B - Dp]); wl.push([0, 0, A, 0], [0, 0, 0, B]); dims.push(["h", 0, A, 0, "A · " + M.ft(A)], ["v", 0, B, 0, "B · " + M.ft(B)]); fx.push(["hob", A * 0.55, 0], ["sinkv", 0, Math.max(Dp + 1.2, B * 0.62)]); }
    if (layout === "u") { Wf = B; Hf = Math.max(A, Cc, Dp); rects.push([0, 0, B, Dp], [0, Dp, Dp, A - Dp], [B - Dp, Dp, Dp, Cc - Dp]); wl.push([0, 0, B, 0], [0, 0, 0, A], [B, 0, B, Cc]); dims.push(["v", 0, A, 0, "A · " + M.ft(A)], ["h", 0, B, 0, "B · " + M.ft(B)], ["v", 0, Cc, B, "C · " + M.ft(Cc), true]); fx.push(["hob", B * 0.5, 0], ["sinkv", 0, Math.max(Dp + 1.2, A * 0.62)]); }
    if (layout === "parallel") { Wf = Math.max(A, B); Hf = Dp * 2 + gap; rects.push([0, 0, A, Dp], [0, Dp + gap, B, Dp]); wl.push([0, 0, A, 0], [0, Hf, B, Hf]); dims.push(["h", 0, A, 0, "A · " + M.ft(A)], ["h", 0, B, Hf, "B · " + M.ft(B), true]); fx.push(["hob", A * 0.4, 0], ["sinkb", B * 0.55, Dp + gap]); }
    var w = Wf * S + P * 2, h = Hf * S + P * 2, ox = P, oy = P, b = "";
    b += grid(ox - S, oy - S, Wf * S + 2 * S, Hf * S + 2 * S, S);
    rects.forEach(function (r) { b += Rr(ox + r[0] * S, oy + r[1] * S, r[2] * S, r[3] * S, "sv-ctr"); });
    if (opt.tall) { b += Rr(ox + (layout === "u" ? B - Dp : A - 2) * S, oy, 2 * S, Dp * S, "sv-tall"); b += T(ox + ((layout === "u" ? B - Dp : A - 2) + 1) * S, oy + Dp * S / 2 + 4, "Tall", "sv-lt"); }
    fx.forEach(function (f) {
      var x = ox + f[1] * S, y = oy + f[2] * S;
      if (f[0] === "hob") { b += '<g class="sv-fx">' + '<circle cx="' + (x - 7) + '" cy="' + (y + 10) + '" r="4.5"/><circle cx="' + (x + 7) + '" cy="' + (y + 10) + '" r="4.5"/><circle cx="' + (x - 7) + '" cy="' + (y + 24) + '" r="4.5"/><circle cx="' + (x + 7) + '" cy="' + (y + 24) + '" r="4.5"/></g>'; if (opt.chimney) b += Rr(x - 16, y + 2, 32, 30, "sv-chim"); }
      if (f[0] === "sink") b += Rr(x - 14, y + 7, 28, 20, "sv-sink");
      if (f[0] === "sinkb") b += Rr(x - 14, y + 7, 28, 20, "sv-sink");
      if (f[0] === "sinkv") b += Rr(x + 7, y - 14, 20, 28, "sv-sink");
    });
    wl.forEach(function (l) { b += L(ox + l[0] * S, oy + l[1] * S, ox + l[2] * S, oy + l[3] * S, "sv-wall"); });
    dims.forEach(function (d) {
      if (d[0] === "h") { var yy = d[5] ? oy + d[3] * S + 26 : oy + d[3] * S - 26; b += dimH(ox + d[1] * S, ox + d[2] * S, yy, d[4], oy + d[3] * S); }
      else { var xx = d[5] ? ox + d[3] * S + 26 : ox + d[3] * S - 26; b += dimV(oy + d[1] * S, oy + d[2] * S, xx, d[4], ox + d[3] * S); }
    });
    if (layout === "parallel") b += T(ox + Wf * S / 2, oy + (Dp + gap / 2) * S + 4, "walkway " + M.ft(gap), "sv-lt");
    if (opt.loft) b += T(ox + Wf * S / 2, oy + Dp * S + (layout === "parallel" ? 14 : 16), "+ loft above", "sv-lt");
    return svg(w, h, b, "Plan drawing of a " + layout + " kitchen");
  };

  /* wardrobe elevation */
  M.wardSVG = function (type, wi, he, opt) {
    opt = opt || {};
    var w = Math.min(14, Math.max(2, +wi || 2)), hh = Math.min(10, Math.max(5, +he || 5)), lf = opt.loft ? 2 : 0;
    var S = 24, P = 48, W0 = w * S, H0 = (hh + lf) * S, ox = P, oy = P - 6, b = "";
    b += grid(ox - S, oy - S / 2, W0 + 2 * S, H0 + S, S);
    b += Rr(ox, oy, W0, H0, "sv-ctr");
    var n = type === "sliding" ? (w <= 6 ? 2 : 3) : type === "open" ? Math.max(1, Math.round(w / 2)) : Math.max(1, Math.round(w / 1.5));
    var sw = W0 / n, top = oy + lf * S;
    if (lf) { b += L(ox, top, ox + W0, top, "sv-line"); for (var j = 1; j < n; j++) b += L(ox + j * sw, oy, ox + j * sw, top, "sv-line"); b += T(ox + W0 / 2, oy + lf * S / 2 + 4, "Loft", "sv-lt"); }
    for (var i = 0; i < n; i++) {
      var x = ox + i * sw;
      if (i) b += L(x, top, x, oy + H0, type === "sliding" ? "sv-line2" : "sv-line");
      if (type === "open") {
        b += L(x + 6, top + 18, x + sw - 6, top + 18, "sv-rod");
        for (var k = 1; k <= 3; k++) b += L(x, oy + H0 - k * (hh * S / 7), x + sw, oy + H0 - k * (hh * S / 7), "sv-line2");
      } else {
        var hx = type === "sliding" ? x + (i % 2 ? 8 : sw - 8) : x + (i % 2 ? 6 : sw - 6);
        b += L(hx, top + hh * S * 0.42, hx, top + hh * S * 0.58, "sv-handle");
      }
      if (opt.mirror && i === 0 && type !== "open") { b += Rr(x + 5, top + 8, sw - 10, hh * S - 16, "sv-mirror") + L(x + 12, top + 40, x + sw - 20, top + 16, "sv-ext") + L(x + 12, top + 64, x + sw - 14, top + 34, "sv-ext"); }
    }
    if (opt.lights) b += L(ox + 4, top + 4, ox + W0 - 4, top + 4, "sv-light");
    b += L(ox - S, oy + H0, ox + W0 + S, oy + H0, "sv-wall");
    b += dimH(ox, ox + W0, oy + H0 + 26, "Width · " + M.ft(w), oy + H0);
    b += dimV(top, oy + H0, ox + W0 + 28, "Height · " + M.ft(hh), ox + W0);
    if (lf) b += dimV(oy, top, ox + W0 + 28, M.ft(lf), ox + W0);
    return svg(W0 + P * 2 + 6, H0 + P * 2, b, "Elevation drawing of a " + w + " by " + hh + " foot wardrobe");
  };

  /* board layers section for the materials library */
  M.layersSVG = function (layers) {
    var x = 30, y = 26, w = 210, b = "", ys = y;
    var hs = layers.map(function (l) { return Math.max(10, Math.min(70, l[1] * 3.6)); });
    layers.forEach(function (l, i) {
      b += Rr(x, ys, w, hs[i], i === 1 ? "sv-core" : "sv-skin");
      b += L(x + w + 8, ys, x + w + 30, ys, "sv-ext");
      b += T(x + w + 40, ys + hs[i] / 2 + 4, M.esc(l[0]) + " · " + l[1] + " mm", "sv-lt sv-left");
      ys += hs[i];
    });
    b += L(x + w + 8, ys, x + w + 30, ys, "sv-ext");
    b += dimV(y, ys, x + w + 22, "", null);
    b += dimH(x, x + w, ys + 22, "Shutter section", ys);
    return svg(470, ys + 40, b, "Section drawing of the board layers");
  };

  /* 2D design sheet shared with the customer for approval */
  M.designSVG = function (r) {
    var isK = (r.want || []).indexOf("kitchen") >= 0 || (r.want || []).indexOf("full") >= 0;
    var b = "", Wt = 520;
    if (isK) {
      var A = r.kw || 10, S = Math.min(32, 400 / A), ox = 60, floor = 330, Wd = A * S;
      var ht = function (f) { return floor - f * S; };
      b += grid(ox - S, ht(9.6), Wd + 2 * S, 9.6 * S, S);
      var n = Math.max(3, Math.round(A / 2)), mw = Wd / n;
      /* base run */
      b += Rr(ox, ht(2.83), Wd, (2.83 - 0.33) * S, "sv-ctr") + Rr(ox, ht(0.33), Wd, 0.33 * S, "sv-skin") + Rr(ox - 4, ht(2.96), Wd + 8, 0.13 * S, "sv-core");
      for (var i = 0; i < n; i++) {
        var x = ox + i * mw;
        if (i) b += L(x, ht(2.83), x, ht(0.33), "sv-line");
        if (i % 3 === 0) { b += L(x, ht(1.9), x + mw, ht(1.9), "sv-line2") + L(x, ht(1.05), x + mw, ht(1.05), "sv-line2"); b += L(x + mw / 2 - 10, ht(2.5), x + mw / 2 + 10, ht(2.5), "sv-handle") + L(x + mw / 2 - 10, ht(1.6), x + mw / 2 + 10, ht(1.6), "sv-handle") + L(x + mw / 2 - 10, ht(0.75), x + mw / 2 + 10, ht(0.75), "sv-handle"); }
        else b += L(x + mw - 7, ht(2.6), x + mw - 7, ht(1.9), "sv-handle");
      }
      /* wall units with a chimney gap */
      var hob = Math.floor(n / 2);
      for (var j = 0; j < n; j++) {
        var xw = ox + j * mw;
        if (j === hob) { b += '<path class="sv-ctr" d="M' + (xw + 6) + " " + ht(5.1) + " L" + (xw + mw - 6) + " " + ht(5.1) + " L" + (xw + mw / 2 + 9) + " " + ht(6.6) + " L" + (xw + mw / 2 + 9) + " " + ht(7) + " L" + (xw + mw / 2 - 9) + " " + ht(7) + " L" + (xw + mw / 2 - 9) + " " + ht(6.6) + ' Z"/>' + T(xw + mw / 2, ht(5.5), "Chimney", "sv-lt"); b += T(xw + mw / 2, ht(3.25), "Hob", "sv-lt"); continue; }
        b += Rr(xw, ht(7), mw, 2 * S, "sv-ctr") + L(xw + (j % 2 ? 7 : mw - 7), ht(5.3), xw + (j % 2 ? 7 : mw - 7), ht(5.9), "sv-handle");
      }
      b += T(ox + (n - 1) * mw + mw / 2, ht(3.25), "Sink", "sv-lt");
      /* loft */
      b += Rr(ox, ht(9), Wd, 2 * S, "sv-skin");
      for (var k = 1; k < n; k++) b += L(ox + k * mw, ht(9), ox + k * mw, ht(7), "sv-line");
      b += T(ox + Wd / 2, ht(8) + 4, "Loft", "sv-lt");
      b += L(ox - 30, floor, ox + Wd + 30, floor, "sv-wall");
      b += dimH(ox, ox + Wd, floor + 26, "Wall A · " + M.ft(A), floor);
      var dx = ox + Wd + 30;
      b += dimV(ht(2.96), floor, dx, M.ft(2.96), ox + Wd) + dimV(ht(5), ht(2.96), dx, M.ft(2.04), ox + Wd) + dimV(ht(7), ht(5), dx, M.ft(2), ox + Wd) + dimV(ht(9), ht(7), dx, M.ft(2), ox + Wd);
    } else {
      var inner = M.wardSVG("hinged", r.ww || 6, 8, { loft: true }).replace(/^<svg[^>]*>|<\/svg>$/g, "");
      b += '<g transform="translate(70 10) scale(1.15)">' + inner + "</g>";
    }
    /* title block */
    var ty = 372;
    b += Rr(10, ty, Wt - 20, 76, "sv-tb") + L(10, ty + 38, Wt - 10, ty + 38, "sv-line") + L(300, ty, 300, ty + 76, "sv-line") + L(420, ty, 420, ty + 76, "sv-line");
    b += T(20, ty + 16, "MAAP KITCHENS &amp; INTERIORS", "sv-tt sv-left") + T(20, ty + 31, "Jaipur · sample drawing", "sv-ts sv-left");
    b += T(20, ty + 55, M.esc((isK ? "Wall A elevation · " : "Wardrobe elevation · ") + r.id), "sv-tt sv-left") + T(20, ty + 69, M.esc(r.name), "sv-ts sv-left");
    b += T(310, ty + 16, "Scale", "sv-ts sv-left") + T(310, ty + 31, "1 : 25", "sv-tt sv-left");
    b += T(310, ty + 55, "Revision", "sv-ts sv-left") + T(310, ty + 69, "R" + (r.design && r.design.v || 1), "sv-tt sv-left");
    b += T(430, ty + 16, "Date", "sv-ts sv-left") + T(430, ty + 31, M.esc(M.fmtDate(r.design && r.design.at || M.today())), "sv-tt sv-left");
    b += T(430, ty + 55, "Status", "sv-ts sv-left") + T(430, ty + 69, r.design && r.design.s === "approved" ? "Approved" : "For approval", "sv-tt sv-left");
    return svg(Wt, ty + 86, b, "2D design drawing for " + r.id);
  };

  window.MAAP = M;
})();
