/* FullBar Mobiles demo: catalogue, seed data and the shared store used by the customer site and the owner's view. */
(function () {
  "use strict";
  var KEY = "fullbar_demo_v1";

  function IMG(id, w) { return "https://images.unsplash.com/photo-" + id + "?w=" + (w || 800) + "&q=70&auto=format&fit=crop"; }
  var PH = {
    a: "1511707171634-5f897ff02aa9", b: "1592899677977-9c10ca588bbd", c: "1598327105666-5b89351aff97",
    d: "1512054502232-10a0a035d672", e: "1567581935884-3349723552ca", f: "1580910051074-3eb694886505",
    g: "1605236453806-6ff36851218e", h: "1546054454-aa26e2b734c7", i: "1585060544812-6b45742d762f",
    j: "1523206489230-c012c64b2b48", k: "1530319067432-f2a729c03db5", l: "1586953208448-b95a79798f07",
    m: "1596558450268-9c27524ba856", n: "1512499617640-c74ae3a79d37", o: "1565849904461-04a58ad377e0",
    p: "1510557880182-3d4d3cba35a5", q: "1601972599720-36938d4ecd31", r: "1598965402089-897ce52e8355",
    s: "1600087626014-e652e18bbff2",
    hero: "1605236453806-6ff36851218e", repair: "1576613109753-27804de2cba8", counter: "1556742049-0cfed4f6a45d",
    hpW: "1583394838336-acd977736f90", hpY: "1505740420928-5e560c06d30e", budsW: "1600294037681-c80b4cb5b434",
    budsK: "1606220588913-b3aacb4d2f46", cables: "1603539444875-76e7684265f6"
  };

  /* New phones. st = storage options [label, price]; q = stock rows per colour, one number per storage. */
  var NEW = [
    { id: "s25", brand: "Samsung", name: "Galaxy S25", g5: true, cam: "stack", lenses: 3, pop: 9, fresh: 8,
      colours: [["Navy", "#28324a"], ["Icy Blue", "#b8cde0"], ["Silver Shadow", "#c8c8c4"]],
      st: [["12/128", 64999], ["12/256", 70999]], q: [[2, 1], [1, 0], [3, 2]],
      specs: ["6.2\" AMOLED 120Hz", "Snapdragon 8 Elite", "50MP triple", "4000 mAh", "25W"], photos: ["a", "o"] },
    { id: "a56", brand: "Samsung", name: "Galaxy A56 5G", g5: true, cam: "stack", lenses: 3, pop: 10, fresh: 7,
      colours: [["Awesome Graphite", "#3a3a3d"], ["Awesome Lightgray", "#d5d5d1"], ["Awesome Olive", "#9aa27b"]],
      st: [["8/128", 41999], ["8/256", 44999]], q: [[4, 3], [2, 2], [1, 0]],
      specs: ["6.7\" AMOLED 120Hz", "Exynos 1580", "50MP triple", "5000 mAh", "45W"], photos: ["c", "p"] },
    { id: "m36", brand: "Samsung", name: "Galaxy M36 5G", g5: true, cam: "stack", lenses: 3, pop: 8, fresh: 6,
      colours: [["Velvet Black", "#202124"], ["Serene Green", "#a9c4b4"], ["Orange Haze", "#e59a6b"]],
      st: [["6/128", 17499], ["8/128", 18999], ["8/256", 21999]], q: [[5, 4, 2], [3, 2, 0], [2, 1, 1]],
      specs: ["6.7\" AMOLED 120Hz", "Exynos 1380", "50MP triple", "5000 mAh", "25W"], photos: ["s", "r"] },
    { id: "a06", brand: "Samsung", name: "Galaxy A06", g5: false, cam: "stack", lenses: 2, pop: 6, fresh: 2,
      colours: [["Black", "#1e1f22"], ["Light Blue", "#b5c9de"], ["Gold", "#d9c39a"]],
      st: [["4/64", 9499], ["4/128", 10999]], q: [[6, 4], [3, 2], [2, 0]],
      specs: ["6.7\" HD+ LCD", "Helio G85", "50MP dual", "5000 mAh", "25W"], photos: ["m", "c"] },
    { id: "ip17", brand: "Apple", name: "iPhone 17", g5: true, cam: "pill", lenses: 2, pop: 9, fresh: 10,
      colours: [["Black", "#222326"], ["Lavender", "#cfc3e2"], ["Mist Blue", "#a9bfd6"], ["Sage", "#b3c0a4"], ["White", "#ecebe7"]],
      st: [["256GB", 82900], ["512GB", 102900]], q: [[2, 1], [1, 0], [2, 1], [0, 0], [1, 1]],
      specs: ["6.3\" OLED 120Hz", "A19 chip", "48MP dual", "USB-C", "eSIM + SIM"], photos: ["l", "q"] },
    { id: "ip16", brand: "Apple", name: "iPhone 16", g5: true, cam: "pill", lenses: 2, pop: 10, fresh: 5,
      colours: [["Black", "#232427"], ["White", "#eeede9"], ["Pink", "#efc9d6"], ["Teal", "#9fc8c3"], ["Ultramarine", "#5b6fd6"]],
      st: [["128GB", 69900], ["256GB", 79900]], q: [[3, 2], [2, 1], [1, 1], [2, 0], [1, 1]],
      specs: ["6.1\" OLED", "A18 chip", "48MP dual", "USB-C", "Action button"], photos: ["f", "a"] },
    { id: "op13r", brand: "OnePlus", name: "OnePlus 13R", g5: true, cam: "square", lenses: 3, pop: 8, fresh: 6,
      colours: [["Nebula Noir", "#1d1e23"], ["Astral Trail", "#cfc9be"]],
      st: [["12/256", 42999], ["16/512", 49999]], q: [[3, 1], [2, 1]],
      specs: ["6.78\" AMOLED 120Hz", "Snapdragon 8 Gen 3", "50MP triple", "6000 mAh", "80W"], photos: ["k", "g"] },
    { id: "nord5", brand: "OnePlus", name: "OnePlus Nord 5", g5: true, cam: "pill", lenses: 2, pop: 8, fresh: 7,
      colours: [["Phantom Grey", "#4a4c52"], ["Dry Ice", "#d9e4ea"], ["Marble Sands", "#d8cfc2"]],
      st: [["8/256", 31999], ["12/256", 34999]], q: [[3, 2], [2, 1], [1, 2]],
      specs: ["6.83\" AMOLED 144Hz", "Snapdragon 8s Gen 3", "50MP dual", "6800 mAh", "80W"], photos: ["d", "j"] },
    { id: "v50", brand: "Vivo", name: "Vivo V50", g5: true, cam: "pill", lenses: 2, pop: 7, fresh: 5,
      colours: [["Rose Red", "#b6485a"], ["Titanium Grey", "#7d7f84"], ["Starry Blue", "#3c4f86"]],
      st: [["8/128", 34999], ["8/256", 36999], ["12/512", 40999]], q: [[2, 2, 1], [3, 1, 0], [1, 2, 1]],
      specs: ["6.77\" AMOLED 120Hz", "Snapdragon 7 Gen 3", "50MP + 50MP", "6000 mAh", "90W"], photos: ["e", "n"] },
    { id: "reno14", brand: "Oppo", name: "Oppo Reno14 5G", g5: true, cam: "square", lenses: 3, pop: 7, fresh: 8,
      colours: [["Forest Green", "#3f5a4a"], ["Pearl White", "#efece6"]],
      st: [["8/256", 37999], ["12/256", 39999], ["12/512", 42999]], q: [[2, 2, 1], [2, 1, 0]],
      specs: ["6.59\" AMOLED 120Hz", "Dimensity 8350", "50MP triple", "6000 mAh", "80W"], photos: ["b", "i"] },
    { id: "rn14p", brand: "Redmi", name: "Redmi Note 14 Pro 5G", g5: true, cam: "square", lenses: 3, pop: 9, fresh: 4,
      colours: [["Titan Black", "#25262a"], ["Phantom Purple", "#8c79b4"], ["Ivy Green", "#6f8f72"]],
      st: [["8/128", 23999], ["8/256", 25999]], q: [[4, 3], [2, 1], [2, 2]],
      specs: ["6.67\" AMOLED 120Hz", "Dimensity 7300 Ultra", "50MP triple", "5500 mAh", "45W"], photos: ["c", "h"] },
    { id: "nothing3a", brand: "Nothing", name: "Nothing Phone (3a)", g5: true, cam: "bar", lenses: 3, pop: 7, fresh: 6,
      colours: [["Black", "#1b1b1d"], ["White", "#efefec"], ["Blue", "#8fa9c8"]],
      st: [["8/128", 24999], ["8/256", 26999]], q: [[2, 2], [3, 1], [1, 0]],
      specs: ["6.77\" AMOLED 120Hz", "Snapdragon 7s Gen 3", "50MP triple", "5000 mAh", "50W"], photos: ["i", "k"] },
    { id: "edge60f", brand: "Motorola", name: "Motorola Edge 60 Fusion", g5: true, cam: "square", lenses: 2, pop: 6, fresh: 5,
      colours: [["Slipstream Blue", "#4f6e93"], ["Amazonite", "#5f8f86"], ["Zephyr Purple", "#8f7aa8"]],
      st: [["8/256", 22999], ["12/256", 24999]], q: [[3, 1], [2, 2], [1, 0]],
      specs: ["6.67\" pOLED 120Hz", "Dimensity 7400", "50MP dual", "5500 mAh", "68W"], photos: ["j", "s"] },
    { id: "iqooz10", brand: "iQOO", name: "iQOO Z10 5G", g5: true, cam: "square", lenses: 2, pop: 7, fresh: 6,
      colours: [["Stellar Black", "#1f2024"], ["Glacier Silver", "#cfd3d6"]],
      st: [["8/128", 21999], ["8/256", 23999]], q: [[3, 2], [2, 1]],
      specs: ["6.77\" AMOLED 120Hz", "Snapdragon 7s Gen 3", "50MP dual", "7300 mAh", "90W"], photos: ["g", "e"] },
    { id: "narzo80x", brand: "realme", name: "realme Narzo 80x 5G", g5: true, cam: "circle", lenses: 2, pop: 6, fresh: 5,
      colours: [["Deep Ocean", "#2f4a6a"], ["Sunlit Gold", "#d8b87a"]],
      st: [["6/128", 13999], ["8/128", 14999]], q: [[4, 2], [2, 1]],
      specs: ["6.72\" LCD 120Hz", "Dimensity 6400", "50MP dual", "6000 mAh", "45W"], photos: ["n", "m"] },
    { id: "redmiA5", brand: "Redmi", name: "Redmi A5", g5: false, cam: "square", lenses: 2, pop: 7, fresh: 3,
      colours: [["Midnight Black", "#1f2022"], ["Pondicherry Blue", "#7fa3c4"], ["Jaisalmer Gold", "#d6bf8d"]],
      st: [["3/64", 6499], ["4/128", 7999]], q: [[6, 4], [3, 2], [2, 2]],
      specs: ["6.88\" LCD 120Hz", "Unisoc T7250", "32MP dual", "5200 mAh", "15W"], photos: ["h", "b"] }
  ];

  /* Certified used phones: one unit each. */
  var USED = [
    { id: "u2418", unit: "U-2418", brand: "Apple", name: "iPhone 14", st: "128GB", colour: ["Midnight", "#1f2229"], grade: "A", batt: 89, price: 41999, g5: true, cam: "pill", lenses: 2, fresh: 9,
      specs: ["6.1\" OLED", "A15 chip", "12MP dual"], notes: "No marks. Bought in Coimbatore, bill and box available.", photos: ["f", "l"] },
    { id: "u2409", unit: "U-2409", brand: "Apple", name: "iPhone 13", st: "128GB", colour: ["Blue", "#2f4f72"], grade: "A", batt: 86, price: 33499, g5: true, cam: "pill", lenses: 2, fresh: 7,
      specs: ["6.1\" OLED", "A15 chip", "12MP dual"], notes: "Screen and body clean. New tempered glass fitted.", photos: ["a", "q"] },
    { id: "u2396", unit: "U-2396", brand: "Apple", name: "iPhone 12", st: "64GB", colour: ["Black", "#1d1e21"], grade: "B", batt: 81, price: 21999, g5: true, cam: "square", lenses: 2, fresh: 5,
      specs: ["6.1\" OLED", "A14 chip", "12MP dual"], notes: "Fine scratches on the frame. Screen clean.", photos: ["d", "p"] },
    { id: "u2388", unit: "U-2388", brand: "Apple", name: "iPhone 11", st: "64GB", colour: ["White", "#ecebe7"], grade: "C", batt: 77, price: 13999, g5: false, cam: "square", lenses: 2, fresh: 3,
      specs: ["6.1\" LCD", "A13 chip", "12MP dual"], notes: "Scratches on the back glass. Battery replacement at our counter: \u20B92,499.", photos: ["l", "a"] },
    { id: "u2415", unit: "U-2415", brand: "Samsung", name: "Galaxy S23", st: "8/256", colour: ["Phantom Black", "#1c1c1f"], grade: "A", batt: 92, price: 35999, g5: true, cam: "stack", lenses: 3, fresh: 8,
      specs: ["6.1\" AMOLED 120Hz", "Snapdragon 8 Gen 2", "50MP triple"], notes: "Like new. Original charger in the box.", photos: ["k", "o"] },
    { id: "u2402", unit: "U-2402", brand: "Samsung", name: "Galaxy S21 FE", st: "8/128", colour: ["Olive", "#7d8466"], grade: "B", batt: 84, price: 16499, g5: true, cam: "stack", lenses: 3, fresh: 6,
      specs: ["6.4\" AMOLED 120Hz", "Snapdragon 888", "12MP triple"], notes: "Light marks on the corners.", photos: ["c", "s"] },
    { id: "u2411", unit: "U-2411", brand: "OnePlus", name: "OnePlus 11R", st: "8/128", colour: ["Sonic Black", "#1e1f23"], grade: "A", batt: 90, price: 20999, g5: true, cam: "circle", lenses: 3, fresh: 7,
      specs: ["6.74\" AMOLED 120Hz", "Snapdragon 8+ Gen 1", "50MP triple"], notes: "Clean unit with the original 100W charger.", photos: ["g", "r"] },
    { id: "u2399", unit: "U-2399", brand: "Google", name: "Pixel 7", st: "8/128", colour: ["Snow", "#eceae4"], grade: "B", batt: 85, price: 18999, g5: true, cam: "bar", lenses: 2, fresh: 5,
      specs: ["6.3\" OLED 90Hz", "Tensor G2", "50MP dual"], notes: "Small dent on the bottom edge. Screen clean.", photos: ["i", "j"] },
    { id: "u2413", unit: "U-2413", brand: "Redmi", name: "Redmi Note 13 Pro", st: "8/256", colour: ["Midnight Black", "#202124"], grade: "A", batt: 94, price: 14499, g5: true, cam: "square", lenses: 3, fresh: 8,
      specs: ["6.67\" AMOLED 120Hz", "Snapdragon 7s Gen 2", "200MP triple"], notes: "Used for 5 months. Box and bill available.", photos: ["m", "h"] },
    { id: "u2391", unit: "U-2391", brand: "Vivo", name: "Vivo V27", st: "8/128", colour: ["Noble Black", "#1e1e22"], grade: "C", batt: 82, price: 10999, g5: true, cam: "square", lenses: 3, fresh: 4,
      specs: ["6.78\" AMOLED 120Hz", "Dimensity 7200", "50MP triple"], notes: "Visible scratches on the back. Screen works perfectly.", photos: ["e", "n"] },
    { id: "u2385", unit: "U-2385", brand: "OnePlus", name: "OnePlus 9 Pro", st: "8/128", colour: ["Morning Mist", "#b9bcbf"], grade: "C", batt: 79, price: 13499, g5: true, cam: "square", lenses: 3, fresh: 2,
      specs: ["6.7\" AMOLED 120Hz", "Snapdragon 888", "48MP quad"], notes: "Wear on the frame. Battery below 80%: we can replace it for \u20B92,200.", photos: ["b", "d"] }
  ];

  /* Stock per variant: a few units each, some low, some sold out. */
  (function () { var i = 0; NEW.forEach(function (p) { p.q = p.q.map(function (r) { return r.map(function (q) { i++; return q === 0 ? 0 : q === 1 ? (i % 4 === 0 ? 1 : 3) : q * 2 + (i % 2); }); }); }); })();

  var ACC = [
    { id: "acc-glass", cat: "Protection", name: "Tempered glass, fitted free", photo: "i", pop: 10, colours: [["Clear", "#e8eef2"]], st: [["Any model", 299]], q: [[40]],
      specs: ["9H glass", "Edge to edge", "Free fitting at the counter"] },
    { id: "acc-case", cat: "Protection", name: "Clear back case", photo: "q", pop: 8, colours: [["Clear", "#e8eef2"], ["Smoke black", "#3a3a3c"]], st: [["Any model", 399]], q: [[25], [12]],
      specs: ["Raised camera edge", "Shock corners"] },
    { id: "acc-charger", cat: "Charging", name: "33W fast charger with USB-C cable", photo: "cables", pop: 9, colours: [["White", "#f2f2f0"]], st: [["33W", 1199]], q: [[14]],
      specs: ["USB-C PD", "1m cable included", "6 months warranty"] },
    { id: "acc-buds", cat: "Audio", name: "Wireless earbuds, white", photo: "budsW", pop: 8, colours: [["White", "#f4f4f2"]], st: [["Standard", 1799]], q: [[9]],
      specs: ["Bluetooth 5.3", "30 h with case", "USB-C"] },
    { id: "acc-buds2", cat: "Audio", name: "ANC earbuds, black", photo: "budsK", pop: 7, colours: [["Black", "#1d1d20"]], st: [["Standard", 2999]], q: [[2]],
      specs: ["Noise cancelling", "40 h with case", "Fast pairing"] },
    { id: "acc-hp", cat: "Audio", name: "Wired headphones", photo: "hpW", pop: 5, colours: [["Black", "#1d1d20"]], st: [["3.5mm", 1199]], q: [[6]],
      specs: ["3.5mm jack", "Mic on cable", "Folding"] },
    { id: "acc-hp2", cat: "Audio", name: "Wireless headphones", photo: "hpY", pop: 6, colours: [["Black", "#1d1d20"]], st: [["Standard", 3499]], q: [[0]],
      specs: ["Bluetooth 5.3", "50 h battery", "Wired mode too"] }
  ];

  var GRADES = {
    A: { en: "Like new. No marks you can see at arm's length.", ta: "புதுசு மாதிரி. கையில் வைத்து பார்த்தால் கூட கீறல் தெரியாது." },
    B: { en: "Light signs of use. Fine scratches on the body, screen clean.", ta: "லேசான பயன்பாடு. உடம்பில் சின்ன கீறல், ஸ்கிரீன் சுத்தம்." },
    C: { en: "Visible wear on the body. Works perfectly. Lowest price.", ta: "உடம்பில் கீறல் தெரியும். வேலை எல்லாம் சரியாக இருக்கும். குறைந்த விலை." }
  };
  var CHECKS = ["Screen and touch", "Cameras", "Speakers and mics", "Charging port", "Network, Wi-Fi, Bluetooth", "Buttons", "Fingerprint or face unlock", "IMEI checked, not blacklisted", "Data wiped"];

  /* Exchange estimator: model, brand, value for a 128GB phone in good condition. */
  var EXCH = [
    ["iPhone 11", "Apple", 11000], ["iPhone 12", "Apple", 17000], ["iPhone 13", "Apple", 25000], ["iPhone 14", "Apple", 32000], ["iPhone 15", "Apple", 42000],
    ["Galaxy S21 FE", "Samsung", 9500], ["Galaxy S22", "Samsung", 14000], ["Galaxy S23", "Samsung", 24000], ["Galaxy A34", "Samsung", 8500], ["Galaxy A54", "Samsung", 12500], ["Galaxy M14", "Samsung", 4500],
    ["OnePlus 9R", "OnePlus", 8000], ["OnePlus 11R", "OnePlus", 15000], ["OnePlus Nord CE 3", "OnePlus", 7500],
    ["Redmi Note 12", "Redmi", 5000], ["Redmi Note 13 Pro", "Redmi", 9500], ["Vivo V27", "Vivo", 9000], ["Oppo Reno 8", "Oppo", 8500],
    ["realme 11 Pro", "realme", 8000], ["Pixel 7", "Google", 15000], ["Any other phone", "Other", 1500]
  ];
  var COND = [["likenew", 1.1], ["good", 1], ["fair", 0.8], ["cracked", 0.5], ["dead", 0.18]];
  var STORE_F = { "64GB": 0.92, "128GB": 1, "256GB": 1.1, "512GB": 1.2 };

  /* Repairs: price tiers 0 budget, 1 mid, 2 premium Android, 3 iPhone. */
  var ISSUES = [
    ["screen", [1800, 3500, 9500, 4500]], ["battery", [1200, 1600, 2800, 2499]], ["port", [600, 900, 1500, 1800]],
    ["glass", [900, 1400, 2500, 3500]], ["speaker", [500, 700, 1200, 1500]], ["camera", [1200, 2200, 4500, 4000]],
    ["water", [300, 300, 300, 300]], ["software", [400, 400, 600, 800]]
  ];
  var RMODELS = {
    Apple: [["iPhone 11", 3], ["iPhone 12", 3], ["iPhone 13", 3], ["iPhone 14", 3], ["iPhone 15", 3], ["iPhone 16", 3]],
    Samsung: [["Galaxy S24", 2], ["Galaxy S23", 2], ["Galaxy S22", 2], ["Galaxy A55", 1], ["Galaxy A35", 1], ["Galaxy A15", 0], ["Galaxy M34", 0], ["Galaxy M14", 0]],
    OnePlus: [["OnePlus 12", 2], ["OnePlus 11R", 1], ["OnePlus Nord 4", 1], ["OnePlus Nord CE 4", 1], ["OnePlus Nord CE 3", 1]],
    Vivo: [["Vivo V30", 1], ["Vivo V29", 1], ["Vivo T3", 0], ["Vivo Y56", 0]],
    Oppo: [["Oppo Reno 11", 1], ["Oppo Reno 8", 1], ["Oppo F25 Pro", 1], ["Oppo A79", 0]],
    Redmi: [["Redmi Note 13 Pro", 1], ["Redmi Note 12", 0], ["Redmi 13C", 0], ["Xiaomi 14", 2]],
    realme: [["realme 12 Pro", 1], ["realme 11 Pro", 1], ["realme Narzo 70", 0], ["realme C55", 0]],
    Motorola: [["Motorola Edge 50", 1], ["Moto G84", 0], ["Moto G54", 0]]
  };

  var DEFAULTS = {
    open: "10:00", close: "21:00", sunOpen: "11:00", sunClose: "20:00",
    booking: 1000, cbeFee: 99, freeAbove: 10000, tnFee: 149, lowAt: 2, pickupFee: 99,
    slots: ["11:00-13:00", "13:00-15:00", "15:00-17:00", "17:00-19:00", "19:00-21:00"],
    slotsOff: {}, windows: ["11:00-14:00", "16:00-20:00"], cutoff: 16
  };

  /* Customers used in the seed data (numbers are obviously fake). */
  var CUST = [
    ["Karthik Raja", "98421 00318", "Saibaba Colony", "641011"], ["Priya Dharshini", "97890 00452", "RS Puram", "641002"],
    ["Senthil Kumar", "94431 00276", "Peelamedu", "641004"], ["Divya Bharathi", "99524 00613", "Ramanathapuram", "641045"],
    ["Arun Prasath", "98940 00185", "Saravanampatti", "641035"], ["Meena Lakshmi", "96009 00734", "Ganapathy", "641006"],
    ["Vignesh Waran", "90031 00529", "Singanallur", "641005"], ["Nandhini Subramaniam", "98428 00961", "Vadavalli", "641041"],
    ["Gokul Krishnan", "97151 00347", "Kuniyamuthur", "641008"], ["Kavya Sree", "93453 00218", "Race Course", "641018"],
    ["Mohammed Irfan", "98656 00483", "Ukkadam", "641001"], ["Joseph Antony", "94877 00652", "Podanur", "641023"],
    ["Harini Venkatesh", "99943 00179", "Thudiyalur", "641034"], ["Dinesh Babu", "98432 00805", "Tiruppur", "641601"],
    ["Lavanya Ramesh", "96773 00391", "Erode", "638001"], ["Balaji Sundaram", "90924 00567", "Sundarapuram", "641024"],
    ["Abirami Selvam", "97503 00248", "Hopes College", "641004"], ["Sathya Narayanan", "98947 00736", "Salem", "636001"],
    ["Revathi Shanmugam", "94420 00412", "Pollachi", "642001"], ["Naveen Kumar", "99655 00894", "Tatabad", "641012"]
  ];

  /* Seed orders: placed day offset, time, customer, mode, slot day offset, slot, items, pay, status. */
  var SEED_O = [
    [-47, "12:10", 0, "pickup", -47, "15:00-17:00", [["a56", "0-1"], ["acc-glass", "0-0"]], "booking", "delivered"],
    [-45, "18:40", 1, "delivery", -45, "16:00-20:00", [["ip16", "0-0"]], "full", "delivered"],
    [-43, "10:55", 13, "ship", -42, "", [["m36", "2-1"]], "full", "delivered"],
    [-40, "20:15", 2, "pickup", -39, "11:00-13:00", [["*", "Galaxy S21 FE 8/128, used B", 16999, "used"]], "booking", "delivered"],
    [-38, "13:30", 3, "pickup", -38, "17:00-19:00", [["rn14p", "1-1"], ["acc-case", "0-0"]], "booking", "delivered"],
    [-36, "11:20", 4, "delivery", -36, "16:00-20:00", [["acc-buds", "0-0"]], "full", "delivered"],
    [-33, "19:05", 5, "pickup", -32, "13:00-15:00", [["s25", "0-1"]], "booking", "delivered"],
    [-31, "15:45", 14, "ship", -30, "", [["nothing3a", "1-1"]], "full", "delivered"],
    [-29, "09:50", 6, "pickup", -29, "15:00-17:00", [["*", "iPhone 12 64GB, used B", 22499, "used"]], "booking", "delivered"],
    [-26, "17:30", 7, "delivery", -26, "11:00-14:00", [["v50", "1-1"]], "full", "delivered"],
    [-24, "12:00", 0, "pickup", -24, "19:00-21:00", [["acc-charger", "0-0"]], "full", "delivered"],
    [-22, "14:25", 8, "pickup", -22, "17:00-19:00", [["edge60f", "0-0"]], "booking", "delivered"],
    [-20, "10:40", 9, "delivery", -20, "16:00-20:00", [["ip17", "2-0"], ["acc-case", "0-0"], ["acc-glass", "0-0"]], "full", "delivered"],
    [-18, "18:15", 17, "ship", -17, "", [["*", "Galaxy S22 8/128, used A", 24999, "used"]], "full", "delivered"],
    [-16, "11:05", 10, "pickup", -16, "13:00-15:00", [["a06", "0-1"]], "booking", "delivered"],
    [-15, "16:50", 11, "pickup", -15, "19:00-21:00", [["iqooz10", "1-1"]], "booking", "cancelled"],
    [-13, "12:35", 1, "pickup", -13, "15:00-17:00", [["acc-hp", "0-0"]], "full", "delivered"],
    [-11, "19:40", 12, "delivery", -10, "11:00-14:00", [["op13r", "1-0"]], "full", "delivered"],
    [-9, "10:15", 18, "ship", -8, "", [["redmiA5", "1-1"]], "full", "delivered"],
    [-8, "13:55", 15, "pickup", -8, "17:00-19:00", [["nord5", "2-0"], ["acc-glass", "0-0"]], "booking", "delivered"],
    [-6, "17:20", 16, "pickup", -6, "19:00-21:00", [["*", "iPhone 13 mini 128GB, used B", 26999, "used"]], "booking", "delivered"],
    [-5, "11:45", 3, "delivery", -5, "16:00-20:00", [["acc-buds2", "0-0"]], "full", "delivered"],
    [-4, "15:10", 14, "ship", -3, "", [["acc-hp2", "0-0"]], "full", "shipped"],
    [-3, "12:25", 19, "pickup", -2, "13:00-15:00", [["reno14", "0-0"]], "booking", "delivered"],
    [-1, "18:05", 2, "delivery", 0, "11:00-14:00", [["rn14p", "0-0"]], "full", "out"],
    [-1, "20:30", 4, "pickup", 0, "17:00-19:00", [["s25", "1-1"], ["acc-case", "0-0"]], "booking", "ready"],
    [-1, "21:10", 11, "pickup", 1, "11:00-13:00", [["ip16", "3-1"]], "booking", "confirmed"],
    [0, "08:40", 6, "pickup", 0, "19:00-21:00", [["m36", "0-1"]], "booking", "confirmed"],
    [0, "08:55", 17, "ship", 1, "", [["v50", "2-2"]], "full", "confirmed"],
    [0, "09:20", 7, "delivery", 1, "16:00-20:00", [["nothing3a", "0-0"], ["acc-buds", "0-0"]], "full", "confirmed"]
  ];
  /* Seed repairs: placed offset, customer, brand, model, tier, issues, mode, slot offset, slot, status, final amount. */
  var SEED_R = [
    [-30, 5, "Samsung", "Galaxy A35", 1, ["screen"], "walkin", -30, "11:00-13:00", "collected", 3800],
    [-21, 9, "Apple", "iPhone 11", 3, ["battery"], "walkin", -20, "15:00-17:00", "collected", 2499],
    [-14, 0, "OnePlus", "OnePlus Nord CE 3", 1, ["port"], "pickup", -14, "11:00-14:00", "collected", 900],
    [-9, 12, "Redmi", "Redmi Note 12", 0, ["screen"], "walkin", -9, "17:00-19:00", "collected", 1900],
    [-6, 15, "Vivo", "Vivo Y56", 0, ["speaker"], "walkin", -5, "13:00-15:00", "collected", 550],
    [-3, 1, "Apple", "iPhone 13", 3, ["screen"], "walkin", -2, "11:00-13:00", "ready", 0],
    [-2, 16, "Samsung", "Galaxy S22", 2, ["battery", "port"], "pickup", -1, "16:00-20:00", "repairing", 0],
    [-1, 10, "Oppo", "Oppo Reno 8", 1, ["camera"], "walkin", 0, "15:00-17:00", "received", 0],
    [0, 19, "Motorola", "Moto G84", 0, ["water"], "walkin", 0, "17:00-19:00", "booked", 0],
    [0, 8, "Apple", "iPhone 12", 3, ["battery"], "walkin", 1, "11:00-13:00", "booked", 0],
    [-1, 4, "realme", "realme 11 Pro", 1, ["software"], "pickup", 1, "11:00-14:00", "booked", 0],
    [0, 13, "Samsung", "Galaxy A15", 0, ["battery"], "walkin", 2, "13:00-15:00", "booked", 0],
    [-1, 3, "Apple", "iPhone 14", 3, ["glass"], "walkin", 3, "11:00-13:00", "booked", 0],
    [0, 16, "OnePlus", "OnePlus Nord 4", 1, ["screen"], "pickup", 4, "16:00-20:00", "booked", 0],
    [0, 6, "Vivo", "Vivo T3", 0, ["port"], "walkin", 5, "17:00-19:00", "booked", 0]
  ];
  /* Seed exchange requests: offset, customer, model, storage, condition, status. */
  var SEED_E = [
    [-12, 2, "Galaxy S21 FE", "128GB", "good", "accepted"], [-7, 7, "iPhone 11", "64GB", "fair", "declined"],
    [-4, 13, "OnePlus 9R", "128GB", "good", "called"], [-2, 11, "Galaxy A34", "128GB", "good", "called"],
    [-1, 5, "Redmi Note 12", "128GB", "cracked", "new"], [0, 9, "iPhone 13", "128GB", "likenew", "new"]
  ];

  /* ---------- helpers ---------- */
  function money(n) { return "₹" + Math.round(n || 0).toLocaleString("en-IN"); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function day(off) { var d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + (off || 0)); return d; }
  function iso(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function parseIso(s) { var p = String(s).split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function diffDays(s) { return Math.round((parseIso(s) - day(0)) / 864e5); }
  var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  function fmtDay(s, rel) {
    if (!s) return "";
    var d = parseIso(s), n = diffDays(s);
    if (rel !== false) { if (n === 0) return "Today"; if (n === 1) return "Tomorrow"; if (n === -1) return "Yesterday"; }
    return WD[d.getDay()] + " " + d.getDate() + " " + MON[d.getMonth()];
  }
  function fmtTime(t) {
    if (!t) return "";
    var p = t.split(":"), h = +p[0], m = p[1];
    var ap = h >= 12 ? "pm" : "am"; h = h % 12 || 12;
    return h + (m === "00" ? "" : ":" + m) + " " + ap;
  }
  function fmtSlot(s) { if (!s) return ""; var p = s.split("-"); return fmtTime(p[0]) + " to " + fmtTime(p[1]); }
  function gb(label) { var m = String(label).match(/(\d+)(GB)?$/); return m ? +m[1] : 0; }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function digits(p) { return String(p || "").replace(/\D/g, "").slice(-10); }
  function round100(n) { return Math.round(n / 100) * 100; }

  /* ---------- store ---------- */
  function blank() { return { v: 1, qty: {}, price: {}, hidden: {}, usedPrice: {}, usedStatus: {}, usedAdded: [], orders: [], repairs: [], exchanges: [], status: {}, final: {}, exAmt: {}, settings: {} }; }
  function load() {
    try { var d = JSON.parse(localStorage.getItem(KEY)); if (d && d.v === 1) { var b = blank(); for (var k in b) if (!(k in d)) d[k] = b[k]; return d; } } catch (e) {}
    return blank();
  }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
  function update(fn) { var d = load(); fn(d); save(d); return d; }
  function reset() { try { localStorage.removeItem(KEY); localStorage.removeItem("fullbar_cart_v1"); } catch (e) {} }
  function settings() { var s = load().settings, o = {}; for (var k in DEFAULTS) o[k] = (s && k in s) ? s[k] : DEFAULTS[k]; return o; }

  /* ---------- catalogue (merged with the owner's edits) ---------- */
  function normNew(p, d, type) {
    var vars = [];
    p.colours.forEach(function (c, ci) {
      p.st.forEach(function (s, si) {
        var key = ci + "-" + si;
        var q = d.qty[p.id + "|" + key]; if (q == null) q = (p.q[ci] && p.q[ci][si]) || 0;
        var pr = d.price[p.id + "|" + si]; if (pr == null) pr = s[1];
        vars.push({ key: key, ci: ci, si: si, colour: c[0], hex: c[1], storage: s[0], price: pr, qty: q });
      });
    });
    var o = {}; for (var k in p) o[k] = p[k];
    o.type = type; o.variants = vars; o.hidden = !!d.hidden[p.id];
    if (type === "acc") { o.brand = ""; o.g5 = false; }
    finish(o); return o;
  }
  function normUsed(u, d) {
    var o = {}; for (var k in u) o[k] = u[k];
    o.type = "used"; o.price = d.usedPrice[u.id] != null ? d.usedPrice[u.id] : u.price;
    o.ustatus = d.usedStatus[u.id] || "available"; o.hidden = !!d.hidden[u.id];
    o.colours = [u.colour]; o.st = [[u.st, o.price]];
    o.variants = [{ key: "0-0", ci: 0, si: 0, colour: u.colour[0], hex: u.colour[1], storage: u.st, price: o.price, qty: o.ustatus === "available" ? 1 : 0 }];
    if (!o.photos) o.photos = ["a"];
    finish(o); return o;
  }
  function finish(o) {
    var inStock = o.variants.filter(function (v) { return v.qty > 0; });
    o.totalQty = inStock.reduce(function (a, v) { return a + v.qty; }, 0);
    o.soldOut = inStock.length === 0;
    var pool = inStock.length ? inStock : o.variants;
    o.minPrice = Math.min.apply(null, pool.map(function (v) { return v.price; }));
    o.storages = o.st.map(function (s) { return gb(s[0]); });
  }
  function catalog(includeHidden) {
    var d = load(), out = [];
    NEW.forEach(function (p) { out.push(normNew(p, d, "new")); });
    USED.concat(d.usedAdded || []).forEach(function (u) { out.push(normUsed(u, d)); });
    ACC.forEach(function (p) { out.push(normNew(p, d, "acc")); });
    return includeHidden ? out : out.filter(function (p) { return !p.hidden; });
  }
  function product(id) { var c = catalog(true); for (var i = 0; i < c.length; i++) if (c[i].id === id) return c[i]; return null; }
  function variantLabel(p, v) {
    if (p.type === "used") return v.storage + ", " + v.colour + ", grade " + p.grade;
    if (p.type === "acc") return p.colours.length > 1 ? v.colour : v.storage;
    return v.storage + ", " + v.colour;
  }

  /* ---------- seed builders ---------- */
  function seedItems(list) {
    return list.map(function (it) {
      if (it[0] === "*") return { pid: null, name: it[1], vlabel: "", price: it[2], qty: 1, type: it[3] };
      var p = NEW.concat(ACC).filter(function (x) { return x.id === it[0]; })[0];
      var ci = +it[1].split("-")[0], si = +it[1].split("-")[1];
      var type = it[0].indexOf("acc-") === 0 ? "acc" : "new";
      var vl = type === "acc" ? (p.colours.length > 1 ? p.colours[ci][0] : p.st[si][0]) : p.st[si][0] + ", " + p.colours[ci][0];
      return { pid: p.id, vk: it[1], name: p.name, vlabel: vl, price: p.st[si][1], qty: 1, type: type };
    });
  }
  function seedOrders() {
    var s = DEFAULTS;
    return SEED_O.map(function (r, i) {
      var c = CUST[r[2]], items = seedItems(r[6]);
      var sub = items.reduce(function (a, x) { return a + x.price * x.qty; }, 0);
      var fee = r[3] === "ship" ? s.tnFee : (r[3] === "delivery" && sub < s.freeAbove ? s.cbeFee : 0);
      var total = sub + fee, phones = items.filter(function (x) { return x.type !== "acc"; }).length;
      var paid = r[7] === "booking" && phones ? s.booking * phones : total;
      return { id: "FB-" + (24101 + i), src: "seed", at: iso(day(r[0])) + "T" + r[1], name: c[0], phone: c[1], area: c[2], pin: c[3],
        mode: r[3], slotDay: iso(day(r[4])), slot: r[5], items: items, sub: sub, fee: fee, total: total,
        payMode: paid < total ? "booking" : "full", paid: paid, method: i % 3 ? "UPI" : "Card", status0: r[8] };
    });
  }
  function seedRepairs() {
    return SEED_R.map(function (r, i) {
      var c = CUST[r[1]];
      return { id: "RP-" + (7041 + i), src: "seed", at: iso(day(r[0])) + "T1" + (i % 9) + ":15", name: c[0], phone: c[1], area: c[2], brand: r[2], model: r[3], tier: r[4],
        issues: r[5], quote: repairQuote(r[4], r[5]), mode: r[6], slotDay: iso(day(r[7])), slot: r[8], status0: r[9], final0: r[10], note: "" };
    });
  }
  function seedExchanges() {
    return SEED_E.map(function (r, i) {
      var c = CUST[r[1]], est = exEstimate(r[2], r[3], r[4]);
      return { id: "EX-" + (3011 + i), src: "seed", at: iso(day(r[0])) + "T1" + (i % 8) + ":40", name: c[0], phone: c[1], area: c[2], model: r[2], storage: r[3], cond: r[4], lo: est.lo, hi: est.hi, status0: r[5], forOrder: "", intent: i % 2 ? "sell" : "exchange" };
    });
  }

  function withStatus(list, d) {
    return list.map(function (x) {
      x.status = d.status[x.id] || x.status || x.status0 || "confirmed";
      if (d.final[x.id] != null) x.final = d.final[x.id]; else if (x.final0 != null) x.final = x.final0;
      if (d.exAmt[x.id] != null) x.agreed = d.exAmt[x.id];
      return x;
    });
  }
  function byNewest(a, b) { return a.at < b.at ? 1 : a.at > b.at ? -1 : 0; }
  function orders() { var d = load(); return withStatus(seedOrders().concat(d.orders.map(clone)), d).sort(byNewest); }
  function repairs() { var d = load(); return withStatus(seedRepairs().concat(d.repairs.map(clone)), d).sort(byNewest); }
  function exchanges() { var d = load(); return withStatus(seedExchanges().concat(d.exchanges.map(clone)), d).sort(byNewest); }
  function clone(x) { return JSON.parse(JSON.stringify(x)); }
  function find(id) {
    id = String(id || "").trim().toUpperCase();
    var all = orders().concat(repairs()).concat(exchanges());
    for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return null;
  }

  /* ---------- actions ---------- */
  function nextId(prefix, base, list) { return prefix + (base + list.length); }
  function placeOrder(o) {
    var d = load();
    o.id = nextId("FB-", 24201, d.orders); o.src = "site"; o.status = "confirmed";
    o.items.forEach(function (it) {
      if (!it.pid) return;
      if (it.type === "used") { d.usedStatus[it.pid] = "reserved"; return; }
      var p = NEW.concat(ACC).filter(function (x) { return x.id === it.pid; })[0]; if (!p) return;
      var k = it.pid + "|" + it.vk, ci = +it.vk.split("-")[0], si = +it.vk.split("-")[1];
      var cur = d.qty[k] != null ? d.qty[k] : ((p.q[ci] && p.q[ci][si]) || 0);
      d.qty[k] = Math.max(0, cur - it.qty);
    });
    d.orders.push(o);
    if (o.exchange) {
      var e = o.exchange;
      d.exchanges.push({ id: nextId("EX-", 3101, d.exchanges), src: "site", at: o.at, name: o.name, phone: o.phone, area: o.area || "", model: e.model, storage: e.storage, cond: e.cond, lo: e.lo, hi: e.hi, status: "new", forOrder: o.id, intent: "exchange" });
    }
    save(d); return o;
  }
  function restock(o, d) {
    o.items.forEach(function (it) {
      if (!it.pid) return;
      if (it.type === "used") { d.usedStatus[it.pid] = "available"; return; }
      var p = NEW.concat(ACC).filter(function (x) { return x.id === it.pid; })[0]; if (!p) return;
      var k = it.pid + "|" + it.vk, ci = +it.vk.split("-")[0], si = +it.vk.split("-")[1];
      var cur = d.qty[k] != null ? d.qty[k] : ((p.q[ci] && p.q[ci][si]) || 0);
      d.qty[k] = cur + it.qty;
    });
  }
  function setStatus(id, st) {
    update(function (d) {
      var site = d.orders.filter(function (o) { return o.id === id; })[0];
      var prev = d.status[id] || (site && site.status);
      if (site && st === "cancelled" && prev !== "cancelled") restock(site, d);
      if (site && prev === "cancelled" && st !== "cancelled") { /* re-opened: take stock again */
        site.items.forEach(function (it) { if (it.type === "used" && it.pid) d.usedStatus[it.pid] = "reserved"; });
      }
      if (site && st === "delivered") site.items.forEach(function (it) { if (it.type === "used" && it.pid) d.usedStatus[it.pid] = "sold"; });
      d.status[id] = st;
    });
  }
  function placeRepair(r) { var d = load(); r.id = nextId("RP-", 7101, d.repairs); r.src = "site"; r.status = "booked"; d.repairs.push(r); save(d); return r; }
  function placeExchange(e) { var d = load(); e.id = nextId("EX-", 3101, d.exchanges); e.src = "site"; e.status = "new"; d.exchanges.push(e); save(d); return e; }

  /* ---------- calculators ---------- */
  var EMI_RATES = { 3: 0, 6: 0, 9: 13, 12: 14 };
  function emi(P, n) {
    var r = EMI_RATES[n] / 1200;
    if (!r) return Math.ceil(P / n);
    var f = Math.pow(1 + r, n);
    return Math.ceil(P * r * f / (f - 1));
  }
  function exEstimate(model, storage, cond) {
    var m = EXCH.filter(function (x) { return x[0] === model; })[0];
    if (!m) return { lo: 0, hi: 0 };
    var c = COND.filter(function (x) { return x[0] === cond; })[0];
    var v = m[2] * (STORE_F[storage] || 1) * (c ? c[1] : 1);
    return { lo: Math.max(500, round100(v * 0.9)), hi: Math.max(800, round100(v * 1.05)) };
  }
  function repairQuote(tier, issues) {
    return (issues || []).reduce(function (a, k) {
      var i = ISSUES.filter(function (x) { return x[0] === k; })[0];
      return a + (i ? i[1][tier] : 0);
    }, 0);
  }
  function stepsFor(mode) {
    if (mode === "pickup") return ["confirmed", "ready", "delivered"];
    if (mode === "delivery") return ["confirmed", "out", "delivered"];
    if (mode === "ship") return ["confirmed", "shipped", "delivered"];
    return ["booked", "received", "repairing", "ready", "collected"];
  }

  /* ---------- graphics ---------- */
  function shade(hex, amt) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    function f(c) { return Math.max(0, Math.min(255, Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt))); }
    return "#" + ((1 << 24) + (f(r) << 16) + (f(g) << 8) + f(b)).toString(16).slice(1);
  }
  function lum(hex) { var n = parseInt(hex.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; }
  function lens(x, y, r, body) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#141416" stroke="' + shade(body, lum(body) > 0.5 ? -0.25 : 0.3) + '" stroke-width="1.6"/>' +
      '<circle cx="' + x + '" cy="' + y + '" r="' + (r * 0.45) + '" fill="#2b3442"/><circle cx="' + (x - r * 0.25) + '" cy="' + (y - r * 0.25) + '" r="' + (r * 0.14) + '" fill="#8fa3b8"/>';
  }
  function phoneSVG(p, hex, cls) {
    hex = hex || (p.colours && p.colours[0][1]) || "#333";
    var light = lum(hex) > 0.55, edge = shade(hex, light ? -0.18 : 0.22), isl = shade(hex, light ? -0.08 : 0.12);
    var cam = p.cam || "square", n = p.lenses || 2, s = "";
    if (cam === "stack") { for (var i = 0; i < n; i++) s += lens(30, 30 + i * 22, 8.5, hex); s += '<circle cx="48" cy="30" r="2.6" fill="#f4efdc"/>'; }
    else if (cam === "pill") { s += '<rect x="16" y="14" width="30" height="' + (n * 26 + 8) + '" rx="15" fill="' + isl + '" stroke="' + edge + '" stroke-width="1.2"/>'; for (var j = 0; j < n; j++) s += lens(31, 31 + j * 26, 10, isl); s += '<circle cx="56" cy="24" r="2.6" fill="#f4efdc"/>'; }
    else if (cam === "circle") { s += '<circle cx="60" cy="48" r="30" fill="' + isl + '" stroke="' + edge + '" stroke-width="1.2"/>'; var pts = n === 2 ? [[60, 36], [60, 60]] : [[48, 40], [72, 40], [60, 62]]; pts.forEach(function (q) { s += lens(q[0], q[1], 9, isl); }); }
    else if (cam === "bar") { s += '<rect x="6" y="30" width="108" height="28" fill="' + shade(hex, light ? -0.6 : 0.18) + '"/>'; for (var k = 0; k < Math.min(n, 2); k++) s += lens(30 + k * 24, 44, 9, hex); s += '<circle cx="84" cy="44" r="2.6" fill="#f4efdc"/>'; }
    else { s += '<rect x="14" y="14" width="' + (n > 2 ? 52 : 50) + '" height="' + (n > 2 ? 52 : 50) + '" rx="13" fill="' + isl + '" stroke="' + edge + '" stroke-width="1.2"/>'; var q2 = n > 2 ? [[29, 29], [51, 29], [29, 51]] : [[29, 29], [29, 51]]; q2.forEach(function (q) { s += lens(q[0], q[1], 9, isl); }); s += '<circle cx="' + (n > 2 ? 51 : 50) + '" cy="51" r="2.6" fill="#f4efdc"/>'; }
    return '<svg class="' + (cls || "render") + '" viewBox="0 0 120 240" aria-hidden="true" focusable="false">' +
      '<rect x="116" y="58" width="3" height="22" rx="1.5" fill="' + edge + '"/><rect x="116" y="88" width="3" height="34" rx="1.5" fill="' + edge + '"/>' +
      '<rect x="5" y="3" width="111" height="234" rx="19" fill="' + hex + '" stroke="' + edge + '" stroke-width="2"/>' + s + '</svg>';
  }
  function battLabel(p) { return p >= 85 ? "Excellent" : p >= 80 ? "Good" : "Replace soon"; }
  function battLvl(p) { return p >= 85 ? "hi" : p >= 80 ? "mid" : "lo"; }
  function batt(p, mini, labelText, lvlText) {
    var cells = "", on = Math.round(p / 10);
    for (var i = 0; i < 10; i++) cells += '<i class="' + (i < on ? "on" : "") + '"></i>';
    var lvl = p >= 85 ? "hi" : p >= 80 ? "mid" : "lo";
    if (mini) return '<span class="bmini bm-' + lvl + '" role="img" aria-label="Battery health ' + p + ' percent"><span class="bmini__cell"><span style="width:' + p + '%"></span></span><b>' + p + '%</b></span>';
    return '<div class="batt batt-' + lvl + '" role="img" aria-label="Battery health ' + p + ' percent, ' + battLabel(p) + '">' +
      '<div class="batt__body"><div class="batt__cells">' + cells + '</div><span class="batt__mark" style="left:80%"><span>80</span></span></div><span class="batt__cap"></span>' +
      '<div class="batt__read"><b>' + p + '<small>%</small></b><span>' + (labelText || "Battery health") + '</span><em>' + (lvlText || battLabel(p)) + '</em></div></div>';
  }

  window.FB = {
    KEY: KEY, IMG: IMG, PH: PH, NEW: NEW, USED: USED, ACC: ACC, GRADES: GRADES, CHECKS: CHECKS, EXCH: EXCH, COND: COND, ISSUES: ISSUES, RMODELS: RMODELS,
    CUST: CUST, DEFAULTS: DEFAULTS, EMI_RATES: EMI_RATES,
    money: money, day: day, iso: iso, parseIso: parseIso, diffDays: diffDays, fmtDay: fmtDay, fmtTime: fmtTime, fmtSlot: fmtSlot, gb: gb, esc: esc, digits: digits, pad: pad,
    load: load, save: save, update: update, reset: reset, settings: settings,
    catalog: catalog, product: product, variantLabel: variantLabel,
    orders: orders, repairs: repairs, exchanges: exchanges, find: find,
    placeOrder: placeOrder, placeRepair: placeRepair, placeExchange: placeExchange, setStatus: setStatus,
    emi: emi, exEstimate: exEstimate, repairQuote: repairQuote, stepsFor: stepsFor,
    phoneSVG: phoneSVG, batt: batt, battLabel: battLabel, battLvl: battLvl, shade: shade
  };
})();
