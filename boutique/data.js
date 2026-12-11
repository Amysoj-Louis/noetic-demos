/* Rangsaaz Atelier demo: catalogue, rentals and shared storage helpers. */
(function () {
  var IMG = function (id, w) {
    return "https://images.unsplash.com/photo-" + id + "?w=" + (w || 800) + "&q=70&auto=format&fit=crop";
  };

  var products = [
    { id: "gulnar-kurta", name: "Gulnar Chikan Kurta Set", cat: "Kurtis", price: 3450, mrp: 3950, img: "1745313452052-0e4e341f326c",
      fabric: "Cotton mul with hand chikankari", desc: "Ivory kurta with straight pants and a soft mul dupatta. Hand embroidered yoke, side slits, lined.", sizes: ["XS", "S", "M", "L", "XL"], out: ["XS"] },
    { id: "basant-kurta", name: "Basant Block Print Kurta", cat: "Kurtis", price: 2650, img: "1741847639057-b51a25d42892",
      fabric: "Cotton, hand block printed in Sanganer", desc: "Rose pink kurta and pant set, block printed by hand. Easy for office and day functions.", sizes: ["S", "M", "L", "XL", "XXL"], out: [] },
    { id: "mehfil-kurta", name: "Mehfil Velvet Kurta", cat: "Kurtis", price: 4200, img: "1708534246055-d7b149acb731",
      fabric: "Micro velvet with zari and thread work", desc: "Deep wine velvet kurta with zari neckline. Pairs with the matching palazzo.", sizes: ["S", "M", "L", "XL"], out: ["XL"] },
    { id: "phool-coord", name: "Phool Printed Co-ord", cat: "Kurtis", price: 2350, img: "1762777777819-4d9aa5529368",
      fabric: "Rayon crepe", desc: "Floral short kurta with tie neck and straight pants. Light enough for summer travel.", sizes: ["XS", "S", "M", "L"], out: [] },
    { id: "kesar-saree", name: "Kesar Banarasi Silk Saree", cat: "Sarees", price: 12800, img: "1617627143750-d86bc21e42bb",
      fabric: "Banarasi silk with zari border", desc: "Rani pink and saffron silk with a woven zari pallu. Comes with an unstitched blouse piece.", sizes: ["Free size"], out: [] },
    { id: "neelam-saree", name: "Neelam Kanjivaram Saree", cat: "Sarees", price: 16500, img: "1641699862936-be9f49b1c38d",
      fabric: "Pure silk, gold zari", desc: "Purple and gold silk with a temple border. Blouse piece included, stitching on request.", sizes: ["Free size"], out: [] },
    { id: "pista-saree", name: "Pista Tissue Saree", cat: "Sarees", price: 8900, img: "1679006831648-7c9ea12e5807",
      fabric: "Tissue silk", desc: "Soft pista green tissue with a fine gold edge. Light drape, easy to carry all evening.", sizes: ["Free size"], out: [] },
    { id: "chandni-saree", name: "Chandni Organza Saree", cat: "Sarees", price: 7450, img: "1729146768775-3662af38016e",
      fabric: "Organza with sequin border", desc: "Ivory organza with a scattered sequin border. Ready blouse available in S to XL.", sizes: ["Free size"], out: [] },
    { id: "haldi-lehenga", name: "Haldi Gota Patti Lehenga", cat: "Lehengas", price: 24500, img: "1767955694884-d4bf352c23c2",
      fabric: "Chanderi with gota patti", desc: "Marigold lehenga with maroon blouse and gota patti dupatta. Made in our Jaipur workshop.", sizes: ["S", "M", "L", "XL"], out: [] },
    { id: "gulabi-lehenga", name: "Gulabi Net Lehenga", cat: "Lehengas", price: 32000, img: "1794893552686-6dcb717f20df",
      fabric: "Net with resham and sequin", desc: "Blush pink lehenga with a matching veil-style dupatta. Can-can included.", sizes: ["XS", "S", "M", "L"], out: ["XS"] },
    { id: "hariyali-lehenga", name: "Hariyali Leheriya Lehenga", cat: "Lehengas", price: 18900, img: "1597983073540-684a10b15ab1",
      fabric: "Georgette leheriya", desc: "Green and red leheriya, tie-dyed in Jaipur. A favourite for teej and sangeet.", sizes: ["S", "M", "L", "XL", "XXL"], out: [] }
  ];

  var rentals = [
    { id: "rani-bridal", name: "Rani Bridal Lehenga", img: "1654764746225-e63f5e90facd", perDay: 6500, deposit: 25000,
      desc: "Red raw silk with dense zardozi. Blouse can be altered by up to 2 inches.", sizes: ["S", "M", "L"], booked: [3, 4, 11, 12, 13, 24] },
    { id: "sindoor-bridal", name: "Sindoor Velvet Lehenga", img: "1610047614256-023d7c028d0b", perDay: 5800, deposit: 22000,
      desc: "Deep red velvet with gold dabka work. Includes dupatta and can-can.", sizes: ["M", "L", "XL"], booked: [6, 7, 18, 19, 27] },
    { id: "gulaab-party", name: "Gulaab Party Lehenga", img: "1746372283841-dbb3838f9935", perDay: 3200, deposit: 12000,
      desc: "Rose pink with mirror and thread work. For sangeet, reception and engagement.", sizes: ["XS", "S", "M"], booked: [2, 9, 10, 21] },
    { id: "lal-bridal", name: "Lal Zari Bridal Lehenga", img: "1677691257363-eebd2abeafec", perDay: 7200, deposit: 30000,
      desc: "Classic red bridal set with a heavy zari border and double dupatta.", sizes: ["S", "M", "L", "XL"], booked: [1, 5, 14, 15, 16, 26] },
    { id: "sitara-party", name: "Sitara Reception Lehenga", img: "1759906760638-eeffcb471e53", perDay: 4500, deposit: 18000,
      desc: "Red and gold reception lehenga with sequin veil. Light to dance in.", sizes: ["S", "M", "L"], booked: [8, 20, 22, 23] }
  ];

  var sizeChart = [
    ["XS", 32, 26, 35], ["S", 34, 28, 37], ["M", 36, 30, 39], ["L", 38, 32, 41], ["XL", 40, 34, 43], ["XXL", 42, 36, 45]
  ];

  var KEY = "rangsaaz_demo_v1";
  function load() {
    try { var d = JSON.parse(localStorage.getItem(KEY)); if (d && d.orders) return d; } catch (e) {}
    return { orders: [], rentals: [], enquiries: [], status: {} };
  }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }

  function iso(d) {
    var m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + "-" + (m < 10 ? "0" : "") + m + "-" + (day < 10 ? "0" : "") + day;
  }
  function addDays(d, n) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + n); return x; }
  function today() { var t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); }

  /* Booked dates for an outfit: seeded offsets from today plus any demo rentals placed in this browser. */
  function bookedDates(r) {
    var t = today(), set = {};
    r.booked.forEach(function (n) { set[iso(addDays(t, n))] = "seed"; });
    load().rentals.forEach(function (x) {
      if (x.outfit !== r.id) return;
      for (var i = 0; i < x.days; i++) set[iso(addDays(new Date(x.date + "T00:00:00"), i))] = "you";
    });
    return set;
  }

  var inr = function (n) { return "₹" + Number(n).toLocaleString("en-IN"); };

  window.RS = {
    img: IMG, products: products, rentals: rentals, sizeChart: sizeChart,
    load: load, save: save, iso: iso, addDays: addDays, today: today, bookedDates: bookedDates, inr: inr,
    find: function (id) { return products.filter(function (p) { return p.id === id; })[0]; },
    findRental: function (id) { return rentals.filter(function (p) { return p.id === id; })[0]; },
    orderNo: function (prefix) { return prefix + "-" + String(Date.now()).slice(-6); }
  };
})();
