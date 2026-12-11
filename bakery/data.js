/* Shared demo data for Thenmozhi's Oven (fictional sample business). */
(function () {
  var IMG = function (id) {
    return "https://images.unsplash.com/photo-" + id + "?w=800&q=70";
  };

  var WEIGHTS = [0.5, 1, 1.5, 2];

  var FLAVOURS = [
    { id: "vanilla", name: "Classic vanilla", note: "Soft vanilla sponge, fresh cream", prices: [450, 850, 1250, 1650], img: IMG("1535141192574-5d4897c12636") },
    { id: "truffle", name: "Chocolate truffle", note: "Dark chocolate ganache, all the way through", prices: [550, 1000, 1450, 1900], img: IMG("1578985545062-69928b1d9587") },
    { id: "redvelvet", name: "Red velvet", note: "Cream cheese frosting", prices: [600, 1100, 1600, 2100], img: IMG("1586788680434-30d324b2d46f") },
    { id: "strawberry", name: "Fresh strawberry", note: "Strawberry compote, whipped cream", prices: [600, 1100, 1600, 2100], img: IMG("1565958011703-44f9829ba187") },
    { id: "mocha", name: "Coffee mocha", note: "Filter coffee sponge, chocolate cream", prices: [550, 1050, 1500, 1950], img: IMG("1571115177098-24ec42ed204d") }
  ];

  var EGGLESS_PER_HALF_KG = 50;

  var STYLES = [
    { id: "simple", name: "Simple finish", note: "Clean cream finish with piping", perKg: 0, flat: 0 },
    { id: "photo", name: "Photo print", note: "Your photo printed on top", perKg: 0, flat: 250 },
    { id: "theme", name: "Theme design", note: "Custom colours and toppers, from your reference", perKg: 400, flat: 0 }
  ];

  var EXTRAS = [
    { id: "cup6", group: "Cupcakes", name: "Cupcakes, box of 6", note: "Vanilla and chocolate, swirled buttercream", price: 420, img: IMG("1563729784474-d77dbb933a9e") },
    { id: "cup12", group: "Cupcakes", name: "Oreo cupcakes, box of 6", note: "Chocolate base, cookies and cream", price: 480, img: IMG("1612203985729-70726954388c") },
    { id: "brw6", group: "Brownies", name: "Fudge brownies, box of 6", note: "Dense, gooey centre", price: 360, img: IMG("1606313564200-e75d5e30476c") },
    { id: "brw6c", group: "Brownies", name: "Salted caramel brownies, box of 6", note: "Caramel swirl, sea salt", price: 450, img: IMG("1607920591413-4ec007e70023") },
    { id: "hamp-s", group: "Hampers", name: "Dessert jar hamper", note: "4 strawberry cream jars, 4 brownies, gift box", price: 1200, img: IMG("1488477181946-6428a0291777") },
    { id: "hamp-f", group: "Hampers", name: "Festive hamper", note: "Mini cake, brownies, cookies, truffles, gift box", price: 2200, img: IMG("1549007994-cb92caebd54b") }
  ];

  var AREAS = [
    { id: "saibaba", name: "Saibaba Colony", fee: 60 },
    { id: "rspuram", name: "R.S. Puram", fee: 60 },
    { id: "gandhipuram", name: "Gandhipuram", fee: 80 },
    { id: "racecourse", name: "Race Course", fee: 80 },
    { id: "peelamedu", name: "Peelamedu", fee: 100 },
    { id: "vadavalli", name: "Vadavalli", fee: 120 },
    { id: "singanallur", name: "Singanallur", fee: 130 },
    { id: "saravanampatti", name: "Saravanampatti", fee: 150 }
  ];

  var SLOTS = ["10 am to 12 pm", "12 pm to 2 pm", "4 pm to 6 pm", "6 pm to 8 pm"];

  var CAKES_PER_DAY = 6;
  var STORE_KEY = "thenmozhi-demo-orders";
  var STATUS_KEY = "thenmozhi-demo-status";

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function isoDay(offset) {
    var d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + offset);
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }
  function fromIso(s) {
    var p = s.split("-");
    return new Date(+p[0], +p[1] - 1, +p[2], 12);
  }
  function rupees(n) {
    return "₹" + Math.round(n).toLocaleString("en-IN");
  }
  function weightLabel(w) { return (w === 0.5 ? "Half" : w) + " kg"; }

  function cakePrice(flavourId, weight, eggless, styleId) {
    var f = FLAVOURS.find(function (x) { return x.id === flavourId; });
    var s = STYLES.find(function (x) { return x.id === styleId; }) || STYLES[0];
    var i = WEIGHTS.indexOf(weight);
    if (!f || i < 0) return 0;
    var p = f.prices[i];
    if (eggless) p += EGGLESS_PER_HALF_KG * (weight / 0.5);
    p += s.perKg * weight + s.flat;
    return p;
  }

  /* Seeded demo orders, dated relative to today so the demo always looks current.
     Day +1 and +2 are full (6 cakes each) to match "fully booked" on the customer site. */
  function seedOrders() {
    var rows = [
      [0, "Priya", "truffle", 1, true, "simple", "Happy Birthday Amma", "10 am to 12 pm", "delivery", "rspuram", "full", "baked"],
      [0, "Karthik", "redvelvet", 1.5, false, "theme", "Happy 6th Birthday Aadhya", "4 pm to 6 pm", "delivery", "peelamedu", "advance", "new"],
      [0, "Meena", "vanilla", 0.5, true, "photo", "Congrats Arun", "6 pm to 8 pm", "pickup", "", "advance", "new"],
      [1, "Sowmya", "strawberry", 1, true, "simple", "Happy Anniversary", "12 pm to 2 pm", "delivery", "saibaba", "full", "new"],
      [1, "Vignesh", "truffle", 2, false, "theme", "Happy Retirement Sir", "10 am to 12 pm", "delivery", "racecourse", "advance", "new"],
      [1, "Divya", "mocha", 1, true, "simple", "", "4 pm to 6 pm", "pickup", "", "full", "new"],
      [1, "Harini", "vanilla", 1, true, "photo", "Happy Birthday Nila", "6 pm to 8 pm", "delivery", "vadavalli", "advance", "new"],
      [1, "Rahul", "redvelvet", 0.5, false, "simple", "Sorry", "6 pm to 8 pm", "delivery", "gandhipuram", "full", "new"],
      [1, "Lakshmi", "truffle", 1.5, true, "simple", "Happy 60th Appa", "12 pm to 2 pm", "delivery", "singanallur", "advance", "new"],
      [2, "Anitha", "strawberry", 1.5, true, "theme", "Happy 1st Birthday Ishaan", "4 pm to 6 pm", "delivery", "saravanampatti", "advance", "new"],
      [2, "Gokul", "truffle", 1, false, "simple", "Well done Team", "10 am to 12 pm", "pickup", "", "full", "new"],
      [2, "Revathi", "vanilla", 1, true, "simple", "Happy Birthday", "12 pm to 2 pm", "delivery", "rspuram", "full", "new"],
      [2, "Sanjay", "mocha", 0.5, true, "simple", "", "6 pm to 8 pm", "delivery", "peelamedu", "advance", "new"],
      [2, "Kavya", "redvelvet", 1, true, "photo", "Happy Birthday Kavin", "4 pm to 6 pm", "delivery", "saibaba", "full", "new"],
      [2, "Ramesh", "truffle", 2, true, "theme", "Happy 25th Anniversary", "6 pm to 8 pm", "delivery", "racecourse", "advance", "new"],
      [4, "Nandhini", "truffle", 1, true, "simple", "Happy Birthday Ammu", "10 am to 12 pm", "delivery", "rspuram", "full", "new"],
      [4, "Suresh", "strawberry", 1, false, "photo", "Happy Birthday Thatha", "4 pm to 6 pm", "delivery", "peelamedu", "advance", "new"],
      [4, "Preethi", "redvelvet", 0.5, true, "simple", "", "6 pm to 8 pm", "pickup", "", "full", "new"],
      [4, "Deepa", "vanilla", 1, true, "simple", "Happy Birthday Mithra", "12 pm to 2 pm", "delivery", "vadavalli", "advance", "new"],
      [5, "Arjun", "truffle", 1, false, "photo", "Happy Birthday Bro", "6 pm to 8 pm", "pickup", "", "full", "new"]
    ];
    return rows.map(function (r, i) {
      var area = AREAS.find(function (a) { return a.id === r[9]; });
      var cake = cakePrice(r[2], r[3], r[4], r[5]);
      var fee = r[8] === "delivery" && area ? area.fee : 0;
      var total = cake + fee;
      return {
        id: "TO-" + (2400 + i * 7),
        seeded: true,
        date: isoDay(r[0]),
        name: r[1],
        flavour: r[2],
        weight: r[3],
        eggless: r[4],
        style: r[5],
        message: r[6],
        slot: r[7],
        mode: r[8],
        area: r[9],
        extras: [],
        photo: "",
        total: total,
        paid: r[10] === "full" ? total : Math.ceil(total / 2),
        payMethod: i % 3 === 0 ? "card" : "upi",
        status: r[11]
      };
    });
  }

  function loadPlaced() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || []; } catch (e) { return []; }
  }
  function savePlaced(list) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); return true; } catch (e) { return false; }
  }

  /* Keep page content clear of the fixed demo bar, whatever its height. */
  var bar = document.querySelector(".demo-bar");
  if (bar) {
    var setBar = function () { document.documentElement.style.setProperty("--bar-h", bar.offsetHeight + "px"); };
    setBar();
    if ("ResizeObserver" in window) new ResizeObserver(setBar).observe(bar);
    else window.addEventListener("resize", setBar);
  }

  window.TO = {
    WEIGHTS: WEIGHTS, FLAVOURS: FLAVOURS, STYLES: STYLES, EXTRAS: EXTRAS, AREAS: AREAS, SLOTS: SLOTS,
    EGGLESS_PER_HALF_KG: EGGLESS_PER_HALF_KG, CAKES_PER_DAY: CAKES_PER_DAY,
    STORE_KEY: STORE_KEY, STATUS_KEY: STATUS_KEY,
    isoDay: isoDay, fromIso: fromIso, rupees: rupees, weightLabel: weightLabel, cakePrice: cakePrice,
    seedOrders: seedOrders, loadPlaced: loadPlaced, savePlaced: savePlaced
  };
})();
