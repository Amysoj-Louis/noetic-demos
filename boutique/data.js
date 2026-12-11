/* Rangsaaz Atelier demo: catalogue, seed records and the shared state both pages read and write (localStorage). */
(function () {
  "use strict";
  const IMG = (id, w) => "https://images.unsplash.com/photo-" + id + "?w=" + (w || 800) + "&q=70&auto=format&fit=crop";

  /* ---------- Catalogue ---------- */
  const PRODUCTS = [
    { id: "gulnar-kurta", name: "Gulnar Chikan Kurta Set", cat: "Kurtis", price: 3450, mrp: 3950, img: "1745313452052-0e4e341f326c", focus: "50% 28%",
      colour: "Ivory", occasion: "Everyday", fabric: "Cotton mul with hand chikankari", incl: "Kurta, straight pants and mul dupatta", care: "Gentle hand wash, dry in shade",
      desc: "Ivory kurta with straight pants and a soft mul dupatta. Hand embroidered yoke, side slits, fully lined.", sizes: ["XS", "S", "M", "L", "XL"], out: ["XS"] },
    { id: "basant-kurta", name: "Basant Block Print Kurta", cat: "Kurtis", price: 2650, img: "1741847639057-b51a25d42892", focus: "50% 35%",
      colour: "Rose pink", occasion: "Everyday", fabric: "Cotton, hand block printed in Sanganer", incl: "Kurta and pants", care: "Hand wash separately in cold water",
      desc: "Rose pink kurta and pant set, block printed by hand. Easy for office and day functions.", sizes: ["S", "M", "L", "XL", "XXL"], out: [] },
    { id: "mehfil-kurta", name: "Mehfil Velvet Kurta", cat: "Kurtis", price: 4200, img: "1708534246055-d7b149acb731", focus: "40% 45%",
      colour: "Wine", occasion: "Festive", fabric: "Micro velvet with zari and thread work", incl: "Kurta and palazzo", care: "Dry clean only",
      desc: "Deep wine velvet kurta with a zari neckline. Pairs with the matching palazzo.", sizes: ["S", "M", "L", "XL"], out: ["XL"] },
    { id: "phool-coord", name: "Phool Printed Co-ord", cat: "Kurtis", price: 2350, img: "1762777777819-4d9aa5529368", focus: "50% 35%",
      colour: "Pink", occasion: "Everyday", fabric: "Rayon crepe", incl: "Short kurta and straight pants", care: "Hand wash, warm iron",
      desc: "Floral short kurta with a tie neck and straight pants. Light enough for summer travel.", sizes: ["XS", "S", "M", "L"], out: [] },
    { id: "kesar-saree", name: "Kesar Banarasi Silk Saree", cat: "Sarees", price: 12800, img: "1617627143750-d86bc21e42bb", focus: "55% 60%",
      colour: "Rani pink and saffron", occasion: "Wedding", fabric: "Banarasi silk with zari border", incl: "Saree with an unstitched blouse piece", care: "Dry clean only, store in muslin",
      desc: "Rani pink and saffron silk with a woven zari pallu. Comes with an unstitched blouse piece.", sizes: ["Free size"], out: [] },
    { id: "neelam-saree", name: "Neelam Kanjivaram Saree", cat: "Sarees", price: 16500, img: "1641699862936-be9f49b1c38d", focus: "50% 70%",
      colour: "Purple and gold", occasion: "Wedding", fabric: "Pure silk, gold zari", incl: "Saree with an unstitched blouse piece", care: "Dry clean only",
      desc: "Purple and gold silk with a temple border. Blouse piece included, stitching on request.", sizes: ["Free size"], out: [] },
    { id: "pista-saree", name: "Pista Tissue Saree", cat: "Sarees", price: 8900, img: "1679006831648-7c9ea12e5807", focus: "40% 55%",
      colour: "Pista green", occasion: "Festive", fabric: "Tissue silk", incl: "Saree with an unstitched blouse piece", care: "Dry clean only",
      desc: "Soft pista green tissue with a fine gold edge. Light drape, easy to carry all evening.", sizes: ["Free size"], out: [] },
    { id: "chandni-saree", name: "Chandni Organza Saree", cat: "Sarees", price: 7450, img: "1729146768775-3662af38016e", focus: "60% 70%",
      colour: "Ivory", occasion: "Festive", fabric: "Organza with sequin border", incl: "Saree with a ready blouse (S to XL)", care: "Dry clean only",
      desc: "Ivory organza with a scattered sequin border. Ready blouse available in S to XL.", sizes: ["Free size"], out: [] },
    { id: "haldi-lehenga", name: "Haldi Gota Patti Lehenga", cat: "Lehengas", price: 24500, img: "1767955694884-d4bf352c23c2", focus: "50% 60%",
      colour: "Marigold", occasion: "Wedding", fabric: "Chanderi with gota patti", incl: "Lehenga, blouse and dupatta", care: "Dry clean only",
      desc: "Marigold lehenga with a maroon blouse and gota patti dupatta. Made in our Jaipur workshop.", sizes: ["S", "M", "L", "XL"], out: [] },
    { id: "gulabi-lehenga", name: "Gulabi Net Lehenga", cat: "Lehengas", price: 32000, img: "1794893552686-6dcb717f20df", focus: "50% 65%",
      colour: "Blush pink", occasion: "Wedding", fabric: "Net with resham and sequin", incl: "Lehenga, blouse, dupatta and can-can", care: "Dry clean only",
      desc: "Blush pink lehenga with a matching veil-style dupatta. Can-can included.", sizes: ["XS", "S", "M", "L"], out: ["XS"] },
    { id: "hariyali-lehenga", name: "Hariyali Leheriya Lehenga", cat: "Lehengas", price: 18900, img: "1597983073540-684a10b15ab1", focus: "60% 50%",
      colour: "Green and red", occasion: "Festive", fabric: "Georgette leheriya", incl: "Lehenga, blouse and dupatta", care: "Dry clean first wash",
      desc: "Green and red leheriya, tie-dyed in Jaipur. A favourite for teej and sangeet.", sizes: ["S", "M", "L", "XL", "XXL"], out: [] }
  ];

  const RENTALS = [
    { id: "rani-bridal", name: "Rani Bridal Lehenga", img: "1654764746225-e63f5e90facd", focus: "50% 55%", perDay: 6500, value: 100000, colour: "Red",
      desc: "Red raw silk with dense zardozi. The blouse can be let out or taken in by up to 2 inches.", incl: "Lehenga, blouse, double dupatta and can-can", sizes: ["S", "M", "L"] },
    { id: "sindoor-bridal", name: "Sindoor Velvet Lehenga", img: "1610047614256-023d7c028d0b", focus: "50% 60%", perDay: 5800, value: 88000, colour: "Deep red",
      desc: "Deep red velvet with gold dabka work. Heavy and warm, made for winter weddings.", incl: "Lehenga, blouse, dupatta and can-can", sizes: ["M", "L", "XL"] },
    { id: "gulaab-party", name: "Gulaab Party Lehenga", img: "1746372283841-dbb3838f9935", focus: "50% 55%", perDay: 3200, value: 48000, colour: "Rose pink",
      desc: "Rose pink with mirror and thread work. For sangeet, reception and engagement.", incl: "Lehenga, blouse and dupatta", sizes: ["XS", "S", "M"] },
    { id: "lal-bridal", name: "Lal Zari Bridal Lehenga", img: "1677691257363-eebd2abeafec", focus: "50% 50%", perDay: 7200, value: 120000, colour: "Red",
      desc: "Classic red bridal set with a heavy zari border and a double dupatta.", incl: "Lehenga, blouse, two dupattas and can-can", sizes: ["S", "M", "L", "XL"] },
    { id: "sitara-party", name: "Sitara Reception Lehenga", img: "1759906760638-eeffcb471e53", focus: "50% 55%", perDay: 4500, value: 72000, colour: "Red and gold",
      desc: "Red and gold reception lehenga with a sequin veil. Light enough to dance in.", incl: "Lehenga, blouse and veil dupatta", sizes: ["S", "M", "L"] }
  ];

  const COLLECTIONS = [
    { id: "wedding-guest", name: "Wedding guest", img: "1617627143750-d86bc21e42bb", blurb: "Silk sarees and lehengas for the shaadi season, ready to ship.",
      items: ["kesar-saree", "neelam-saree", "gulabi-lehenga", "haldi-lehenga", "pista-saree"] },
    { id: "teej", name: "Teej and leheriya", img: "1597983073540-684a10b15ab1", blurb: "Green, red and marigold: tie-dyed and gota pieces for teej and mehendi.",
      items: ["hariyali-lehenga", "haldi-lehenga", "basant-kurta", "phool-coord"] },
    { id: "everyday-cotton", name: "Everyday cotton", img: "1741847639057-b51a25d42892", blurb: "Block print and chikankari sets you can wear to work and wash at home.",
      items: ["gulnar-kurta", "basant-kurta", "phool-coord"] },
    { id: "sangeet-night", name: "Sangeet night", img: "1794893552686-6dcb717f20df", blurb: "Pieces that move: net, organza and velvet, to buy or to rent.",
      items: ["gulabi-lehenga", "chandni-saree", "mehfil-kurta", "gulaab-party", "sitara-party"] },
    { id: "bridal-rentals", name: "Bridal on rent", img: "1654764746225-e63f5e90facd", blurb: "Bridal lehengas you can wear for your day, fitted to you, then returned.",
      items: ["rani-bridal", "lal-bridal", "sindoor-bridal", "sitara-party", "gulaab-party"] }
  ];

  const LOOKS = [
    { img: "1746372283841-dbb3838f9935", title: "Sangeet in rose", note: "Mirror work lehenga on rent, with a light dupatta to dance in.", items: ["gulaab-party", "chandni-saree"] },
    { img: "1745313452052-0e4e341f326c", title: "Ivory for the day pooja", note: "Chikankari set with a mul dupatta. Add juttis and silver jhumkas.", items: ["gulnar-kurta", "basant-kurta"] },
    { img: "1767955694884-d4bf352c23c2", title: "Haldi in marigold", note: "Gota patti on chanderi, light enough for a long morning.", items: ["haldi-lehenga", "hariyali-lehenga"] },
    { img: "1641699862936-be9f49b1c38d", title: "Kanjivaram, Jaipur way", note: "Temple border silk with a stitched blouse from our workshop.", items: ["neelam-saree", "kesar-saree"] },
    { img: "1677691257363-eebd2abeafec", title: "The bride in lal", note: "Heavy zari bridal set on rent, fitted at a trial before your day.", items: ["lal-bridal", "rani-bridal"] }
  ];

  /* Body measurements in inches: size, bust, waist, hip, shoulder */
  const SIZE_CHART = [["XS", 32, 26, 35, 13.5], ["S", 34, 28, 37, 14], ["M", 36, 30, 39, 14.5], ["L", 38, 32, 41, 15], ["XL", 40, 34, 43, 15.5], ["XXL", 42, 36, 45, 16]];

  const DEFAULTS = {
    shipFlat: 149, freeAbove: 2999, cod: true, codFee: 49,
    advPct: 50, depPct: 25, cityDel: 300,
    open: "11:00", close: "20:00", off: "Monday",
    couponOn: true, couponCode: "DEMO100", couponOff: 100, couponMin: 1999
  };

  /* Status steps. Labels are the owner's English words; the customer site translates them. */
  const STEPS = {
    order: [["placed", "Placed"], ["stitching", "Stitching"], ["packed", "Packed"], ["shipped", "Shipped"], ["delivered", "Delivered"]],
    rental: [["booked", "Booked"], ["ready", "Ready for pickup"], ["picked", "Picked up"], ["returned", "Returned, deposit refunded"]],
    stitch: [["new", "Received"], ["quoted", "Price sent"], ["confirmed", "Advance paid"], ["stitching", "Stitching"], ["ready", "Ready"]],
    "return": [["requested", "Requested"], ["approved", "Pickup arranged"], ["received", "Received back"], ["done", "Exchange sent or refunded"]]
  };
  const TYPE_LABEL = { order: "Shop order", rental: "Rental", stitch: "Stitching", "return": "Return" };

  /* ---------- Dates and money ---------- */
  const pad = n => (n < 10 ? "0" : "") + n;
  const iso = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const today = () => { const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); };
  const addDays = (d, n) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + n); return x; };
  const parse = s => new Date(s + "T00:00:00");
  const inr = n => "₹" + Number(Math.round(n)).toLocaleString("en-IN");
  const digits = s => String(s || "").replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
  const phoneOk = s => /^[6-9]\d{9}$/.test(digits(s));
  const fmtPhone = s => { const d = digits(s); return d.length === 10 ? d.slice(0, 5) + " " + d.slice(5) : s; };
  function stamp(daysAgo, hour, min) { const d = addDays(today(), -daysAgo); d.setHours(hour, min || 0, 0, 0); return d.toISOString(); }

  /* ---------- Seed (relative to today, so the demo always looks current) ---------- */
  const PEOPLE = {
    ananya: ["Ananya Mehta", "3142", "Flat 302, Kumar Pacific, Baner Road", "Pune", "Maharashtra", "411045"],
    ritika: ["Ritika Sharma", "1187", "B-14, Shanti Path, Malviya Nagar", "Jaipur", "Rajasthan", "302017"],
    farah: ["Farah Qureshi", "2290", "12/7 Wazir Hasan Road", "Lucknow", "Uttar Pradesh", "226001"],
    pooja: ["Pooja Iyer", "4415", "21, 4th Main Road, Gandhi Nagar, Adyar", "Chennai", "Tamil Nadu", "600020"],
    kavya: ["Kavya Agarwal", "5521", "C-88, Sarvodaya Enclave", "Delhi", "Delhi", "110017"],
    nikita: ["Nikita Bhandari", "6034", "45, Saket Nagar", "Indore", "Madhya Pradesh", "452018"],
    sneha: ["Sneha Rathore", "7718", "9, Fatehpura, near Sukhadia Circle", "Udaipur", "Rajasthan", "313001"],
    meera: ["Meera Joshi", "8249", "A-6, Shivalik Row House, Satellite", "Ahmedabad", "Gujarat", "380015"],
    ishita: ["Ishita Malhotra", "2653", "House 512, Sector 46", "Gurugram", "Haryana", "122003"],
    tanya: ["Tanya Khandelwal", "3907", "28, Gandhi Path, Vaishali Nagar", "Jaipur", "Rajasthan", "302021"],
    anjali: ["Anjali Nair", "4762", "14, 2nd Cross, Indiranagar", "Bengaluru", "Karnataka", "560038"],
    deepa: ["Deepa Choudhary", "5188", "Plot 7, Shastri Nagar", "Jodhpur", "Rajasthan", "342003"],
    priyanka: ["Priyanka Das", "6620", "33B, Gariahat Road", "Kolkata", "West Bengal", "700029"],
    swati: ["Swati Mathur", "7341", "D-41, Ashok Marg, C-Scheme", "Jaipur", "Rajasthan", "302001"],
    payal: ["Payal Shekhawat", "1420", "Raja Park", "Jaipur", "Rajasthan", "302004"],
    muskan: ["Muskan Arora", "1536", "Mansarovar", "Jaipur", "Rajasthan", "302020"],
    simran: ["Simran Gill", "1677", "Vaishali Nagar", "Jaipur", "Rajasthan", "302021"],
    aarti: ["Aarti Malhotra", "1749", "Jagatpura", "Jaipur", "Rajasthan", "302017"],
    jhanvi: ["Jhanvi Purohit", "1862", "Bani Park", "Jaipur", "Rajasthan", "302016"],
    khushi: ["Khushi Goyal", "1935", "Shyam Nagar", "Jaipur", "Rajasthan", "302019"],
    bhavna: ["Bhavna Soni", "2048", "Sodala", "Jaipur", "Rajasthan", "302006"],
    divya: ["Divya Rao", "2171", "Tonk Road", "Jaipur", "Rajasthan", "302015"],
    sakshi: ["Sakshi Gupta", "2264", "Mansarovar", "Jaipur", "Rajasthan", "302020"],
    nehat: ["Neha Tiwari", "2337", "C-Scheme", "Jaipur", "Rajasthan", "302001"],
    harshita: ["Harshita Rawat", "2419", "Jawahar Nagar", "Jaipur", "Rajasthan", "302004"],
    vandana: ["Vandana Pareek", "2582", "Malviya Nagar", "Jaipur", "Rajasthan", "302017"],
    sonal: ["Sonal Mehra", "2695", "Vaishali Nagar", "Ajmer", "Rajasthan", "305001"],
    ritu: ["Ritu Bhargava", "2736", "Civil Lines", "Jaipur", "Rajasthan", "302006"]
  };
  const who = k => { const p = PEOPLE[k]; return { cust: p[0], phone: "980000" + p[1], addr: p[2], city: p[3], state: p[4], pin: p[5] }; };

  function seed(S) {
    const recs = [];
    const T = today();
    const orderRows = [
      ["RS-24171", 0, 10, "ananya", [["kesar-saree", "Free size", 1]], "UPI", "placed"],
      ["RS-24170", 0, 9, "ritika", [["gulnar-kurta", "M", 1], ["basant-kurta", "M", 1]], "COD", "placed"],
      ["RS-24168", 1, 19, "farah", [["mehfil-kurta", "L", 1]], "UPI", "placed"],
      ["RS-24165", 1, 12, "pooja", [["haldi-lehenga", "S", 1]], "Card", "stitching"],
      ["RS-24161", 2, 16, "kavya", [["phool-coord", "S", 2]], "UPI", "stitching"],
      ["RS-24158", 3, 11, "nikita", [["hariyali-lehenga", "M", 1]], "UPI", "packed"],
      ["RS-24154", 4, 14, "sneha", [["neelam-saree", "Free size", 1]], "UPI", "shipped"],
      ["RS-24150", 5, 18, "meera", [["mehfil-kurta", "L", 1]], "COD", "shipped"],
      ["RS-24146", 7, 13, "ishita", [["gulabi-lehenga", "S", 1]], "Card", "delivered"],
      ["RS-24141", 9, 10, "ritika", [["pista-saree", "Free size", 1]], "UPI", "delivered"],
      ["RS-24137", 12, 17, "tanya", [["basant-kurta", "L", 1], ["gulnar-kurta", "L", 1]], "UPI", "delivered"],
      ["RS-24129", 16, 12, "anjali", [["phool-coord", "M", 1]], "UPI", "delivered"],
      ["RS-24119", 21, 15, "kavya", [["gulnar-kurta", "S", 1]], "UPI", "delivered"],
      ["RS-24112", 27, 11, "deepa", [["haldi-lehenga", "L", 1]], "Card", "delivered"],
      ["RS-24103", 34, 19, "swati", [["mehfil-kurta", "M", 1], ["phool-coord", "S", 1]], "UPI", "delivered"],
      ["RS-24095", 41, 13, "priyanka", [["kesar-saree", "Free size", 1]], "UPI", "delivered"],
      ["RS-24088", 47, 16, "ishita", [["hariyali-lehenga", "S", 1]], "UPI", "delivered"]
    ];
    orderRows.forEach(r => {
      const items = r[4].map(l => { const p = PRODUCTS.find(x => x.id === l[0]); return { id: p.id, name: p.name, size: l[1], qty: l[2], price: p.price }; });
      const sub = items.reduce((a, l) => a + l.price * l.qty, 0);
      const ship = sub >= DEFAULTS.freeAbove ? 0 : DEFAULTS.shipFlat, codFee = r[5] === "COD" ? DEFAULTS.codFee : 0;
      recs.push(Object.assign({ no: r[0], type: "order", at: stamp(r[1], r[2], 12 + (r[1] * 7) % 40), items: items, pay: r[5], sub: sub, ship: ship, codFee: codFee, disc: 0, total: sub + ship + codFee, seedStatus: r[6], ago: r[1] }, who(r[3])));
    });

    /* Rentals: [no, booked days ago, person, outfit, start offset, days, size, occasion, pickup, trial offset from start, trial time, pay, status] */
    const rentRows = [
      ["RN-5099", 52, "nehat", "sindoor-bridal", -24, 2, "M", "Wedding", "store", -2, "4:00 pm", "UPI", "returned"],
      ["RN-5103", 41, "payal", "sitara-party", -16, 1, "S", "Reception", "store", -1, "6:00 pm", "Card", "returned"],
      ["RN-5108", 33, "muskan", "rani-bridal", -9, 2, "M", "Wedding", "delivery", -3, "11:00 am", "UPI", "returned"],
      ["RN-5112", 29, "divya", "lal-bridal", -5, 3, "L", "Wedding", "store", -2, "1:00 pm", "UPI", "returned"],
      ["RN-5115", 18, "ritika", "gulaab-party", -2, 2, "S", "Sangeet", "store", -1, "6:00 pm", "UPI", "picked"],
      ["RN-5117", 14, "simran", "sitara-party", 0, 1, "M", "Reception", "store", -2, "4:00 pm", "Card", "ready"],
      ["RN-5119", 22, "aarti", "sindoor-bridal", 1, 2, "L", "Wedding", "delivery", -2, "11:00 am", "UPI", "ready"],
      ["RN-5121", 11, "jhanvi", "rani-bridal", 3, 3, "S", "Wedding", "store", -3, "5:00 pm", "UPI", "booked"],
      ["RN-5122", 6, "khushi", "gulaab-party", 6, 1, "XS", "Engagement", "store", -1, "1:00 pm", "UPI", "booked"],
      ["RN-5124", 9, "bhavna", "lal-bridal", 9, 3, "M", "Wedding", "delivery", -2, "4:00 pm", "Card", "booked"],
      ["RN-5126", 4, "tanya", "sitara-party", 12, 2, "S", "Reception", "store", -1, "6:00 pm", "UPI", "booked"],
      ["RN-5129", 2, "sakshi", "rani-bridal", 19, 2, "M", "Wedding", "store", -2, "11:00 am", "UPI", "booked"]
    ];
    rentRows.forEach(r => {
      const o = RENTALS.find(x => x.id === r[3]), rent = o.perDay * r[5], adv = Math.round(rent * DEFAULTS.advPct / 100);
      const dep = Math.round(o.value * DEFAULTS.depPct / 100 / 500) * 500, delFee = r[8] === "delivery" ? DEFAULTS.cityDel : 0;
      const w = who(r[2]);
      recs.push({ no: r[0], type: "rental", at: stamp(r[1], 12 + (r[1] % 8), 5 + (r[1] * 3) % 50), outfit: o.id, outfitName: o.name, size: r[6],
        date: iso(addDays(T, r[4])), days: r[5], trial: { date: iso(addDays(T, r[4] + r[9])), time: r[10] }, cust: w.cust, phone: w.phone, area: w.addr, city: "Jaipur",
        occasion: r[7], pickup: r[8], pay: r[11], rent: rent, adv: adv, dep: dep, delFee: delFee, bal: rent - adv + delFee, paid: adv + dep, seedStatus: r[12], ago: r[1] });
    });

    const stitchRows = [
      ["MM-3051", 0, 11, "harshita", "Lehenga", "Sangeet", 40, "Your fabric", "₹25,000 to ₹40,000", "given", { Bust: "34", Waist: "28", Hip: "38", Shoulder: "14", Length: "41", Sleeve: "" }, "Mint green, light work, for my sister's sangeet. Can-can needed.", "new", 0],
      ["MM-3048", 2, 17, "vandana", "Saree blouse", "Wedding", 12, "My own fabric", "Under ₹5,000", "given", { Bust: "38", Waist: "33", Hip: "", Shoulder: "15", Length: "15", Sleeve: "11" }, "Boat neck, elbow sleeve, for a Kanjivaram I already have.", "quoted", 2400],
      ["MM-3044", 6, 13, "sonal", "Anarkali", "Engagement", 20, "Your fabric", "₹10,000 to ₹25,000", "store", {}, "Floor length, pastel blue, mirror work on the yoke.", "confirmed", 14500],
      ["MM-3039", 15, 12, "ritu", "Kurta set", "Family function", 6, "Your fabric", "₹5,000 to ₹10,000", "given", { Bust: "36", Waist: "31", Hip: "40", Shoulder: "14.5", Length: "44", Sleeve: "17" }, "Three matching block print kurta sets for me and my two daughters.", "stitching", 8700]
    ];
    stitchRows.forEach(r => {
      const w = who(r[3]);
      recs.push({ no: r[0], type: "stitch", at: stamp(r[1], r[2], 25), cust: w.cust, phone: w.phone, city: w.city, kind: r[4], occasion: r[5], by: iso(addDays(T, r[6])),
        fabric: r[7], budget: r[8], measure: r[9], m: r[10], notes: r[11], seedStatus: r[12], quote: r[13], ago: r[1] });
    });

    const retRows = [
      ["RT-0712", 0, 9, "RS-24146", "ishita", "gulabi-lehenga", "S", "Too tight at the waist", "exchange", "M", "requested"],
      ["RT-0706", 8, 15, "RS-24129", "anjali", "phool-coord", "M", "Too loose", "exchange", "S", "done"]
    ];
    retRows.forEach(r => {
      const p = PRODUCTS.find(x => x.id === r[5]), w = who(r[4]);
      recs.push({ no: r[0], type: "return", at: stamp(r[1], r[2], 40), order: r[3], cust: w.cust, phone: w.phone, city: w.city, item: { id: p.id, name: p.name, size: r[6], price: p.price },
        reason: r[7], want: r[8], size: r[9], notes: "", seedStatus: r[10], ago: r[1] });
    });
    return recs;
  }

  /* Seeded status history: each step a little after the previous one, never in the future. */
  function seedHist(r) {
    const keys = STEPS[r.type].map(s => s[0]), upto = keys.indexOf(r.seedStatus), out = [], now = Date.now();
    const t0 = new Date(r.at).getTime();
    let gaps;
    if (r.type === "order") gaps = [0, 1, 2, 3, 6];
    else if (r.type === "stitch") gaps = [0, 0.2, 1, 2, 9];
    else if (r.type === "return") gaps = [0, 0.3, 3, 5];
    for (let i = 0; i <= upto; i++) {
      let t;
      if (r.type === "rental") {
        const start = parse(r.date).getTime();
        t = [t0, start - 86400000 + 15 * 3600000, start + 12 * 3600000, start + r.days * 86400000 + 11 * 3600000][i];
      } else t = t0 + gaps[i] * 86400000 + (i ? 2 * 3600000 : 0);
      if (t > now) t = now - (upto - i + 1) * 1800000;
      out.push([keys[i], new Date(t).toISOString()]);
    }
    return out;
  }

  /* ---------- Shared state ---------- */
  const KEY = "rangsaaz_demo_v2";
  function blank() { return { mine: [], st: {}, hist: {}, cat: {}, rcat: {}, blocks: {}, set: {}, quote: {}, refund: {} }; }
  function load() {
    try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && d.mine) return Object.assign(blank(), d); } catch (e) { /* ignore */ }
    return blank();
  }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* ignore */ } }
  function update(fn) { const d = load(); fn(d); save(d); return d; }

  function settings() { return Object.assign({}, DEFAULTS, load().set); }

  function product(id, d) {
    const p = PRODUCTS.find(x => x.id === id); if (!p) return null;
    const o = (d || load()).cat[id] || {};
    const e = Object.assign({}, p, { price: o.price || p.price, mrp: o.mrp === 0 ? 0 : (o.mrp || p.mrp || 0), out: o.out || p.out, sold: !!o.sold, hidden: !!o.hidden });
    e.inStock = e.sold ? [] : e.sizes.filter(s => e.out.indexOf(s) === -1);
    e.soldOut = e.inStock.length === 0;
    e.kind = "product";
    return e;
  }
  function products(all) { const d = load(); return PRODUCTS.map(p => product(p.id, d)).filter(p => all || !p.hidden); }

  function deposit(o, s) { s = s || settings(); return Math.round(o.value * s.depPct / 100 / 500) * 500; }
  function rental(id, d) {
    const r = RENTALS.find(x => x.id === id); if (!r) return null;
    const o = (d || load()).rcat[id] || {};
    const e = Object.assign({}, r, { perDay: o.perDay || r.perDay, value: o.value || r.value, hidden: !!o.hidden, kind: "rental" });
    e.dep = deposit(e);
    return e;
  }
  function rentals(all) { const d = load(); return RENTALS.map(r => rental(r.id, d)).filter(r => all || !r.hidden); }

  /* Every record (seeded + placed in this browser) with its live status and history. Newest first. */
  function records() {
    const d = load(), seeded = seed();
    const all = d.mine.map(r => Object.assign({}, r, { mine: true })).concat(seeded);
    all.forEach(r => {
      const base = r.mine ? [[STEPS[r.type][0][0], r.at]] : seedHist(r);
      r.hist = (d.hist[r.no] ? base.concat(d.hist[r.no]) : base);
      r.status = d.st[r.no] || (r.mine ? STEPS[r.type][0][0] : r.seedStatus);
      if (d.quote[r.no] != null) r.quote = d.quote[r.no];
      if (d.refund[r.no]) r.refunded = d.refund[r.no];
    });
    return all.sort((a, b) => (a.at < b.at ? 1 : -1));
  }
  function record(no) { return records().find(r => r.no.toUpperCase() === String(no || "").trim().toUpperCase()) || null; }
  function setStatus(no, s) {
    update(d => { d.st[no] = s; (d.hist[no] = d.hist[no] || []).push([s, new Date().toISOString()]); });
  }
  /* When did a record reach a step (latest), or null */
  function stepTime(r, s) { let t = null; r.hist.forEach(h => { if (h[0] === s) t = h[1]; }); return t; }

  function addRecord(r) { update(d => { d.mine.unshift(r); }); }
  function newNo(prefix) {
    let n = { RS: 24171, RN: 5129, MM: 3051, RT: 712 }[prefix] || 1000;
    records().forEach(r => { const m = r.no.split("-"); if (m[0] === prefix && +m[1] > n) n = +m[1]; });
    return prefix + "-" + String(n + 1).padStart(4, "0");
  }

  /* Rental calendar: booked (by a live booking) or blocked (by the owner) */
  function dayMap(rid) {
    const map = {}, d = load();
    records().forEach(r => {
      if (r.type !== "rental" || r.outfit !== rid) return;
      for (let i = 0; i < r.days; i++) map[iso(addDays(parse(r.date), i))] = { kind: "booking", rec: r };
    });
    (d.blocks[rid] || []).forEach(k => { if (!map[k]) map[k] = { kind: "block" }; });
    return map;
  }
  function rangeFree(rid, start, days) {
    const m = dayMap(rid), s = parse(start);
    for (let i = 0; i < days; i++) if (m[iso(addDays(s, i))]) return false;
    return true;
  }

  function awb(no) { const n = no.replace(/\D/g, ""); return "1490 " + n.slice(0, 4) + " " + (n.slice(4) + "3871").slice(0, 4); }

  function sizeLeft(p) { return p.inStock; }

  window.RS = {
    img: IMG, PRODUCTS: PRODUCTS, RENTALS: RENTALS, COLLECTIONS: COLLECTIONS, LOOKS: LOOKS, SIZE_CHART: SIZE_CHART, DEFAULTS: DEFAULTS, STEPS: STEPS, TYPE_LABEL: TYPE_LABEL,
    iso: iso, today: today, addDays: addDays, parse: parse, inr: inr, digits: digits, phoneOk: phoneOk, fmtPhone: fmtPhone, pad: pad,
    load: load, save: save, update: update, KEY: KEY, settings: settings,
    product: product, products: products, rental: rental, rentals: rentals, deposit: deposit, sizeLeft: sizeLeft,
    records: records, record: record, setStatus: setStatus, stepTime: stepTime, addRecord: addRecord, newNo: newNo,
    dayMap: dayMap, rangeFree: rangeFree, awb: awb,
    item: id => product(id) || rental(id)
  };
})();
