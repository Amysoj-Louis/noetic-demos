/* Thoranam Decor Studio (sample business): catalogue, seed bookings and shared storage.
   Used by index.html (customer site) and owner.html (owner's view). Everything is kept in this browser's localStorage. */
(function () {
  'use strict';

  var NS = 'thoranam.v1.';
  function load(k, d) { try { var v = localStorage.getItem(NS + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(NS + k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function clearAll() {
    try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf(NS) === 0) localStorage.removeItem(k); }); } catch (e) {}
  }

  function img(id, w) { return 'https://images.unsplash.com/photo-' + id + '?w=' + (w || 800) + '&q=70'; }

  /* ---------- dates and money ---------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function today() { var d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function parse(s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function dayDiff(a, b) { return Math.round((parse(b) - parse(a)) / 86400000); }
  function money(n) { return '₹' + Math.round(n).toLocaleString('en-IN'); }
  function fmtDate(s, lang, opts) {
    try { return parse(s).toLocaleDateString(lang === 'ta' ? 'ta-IN' : 'en-IN', opts || { weekday: 'short', day: 'numeric', month: 'short' }); }
    catch (e) { return s; }
  }
  function toMin(t) { var p = String(t || '0:0').split(':'); return (+p[0]) * 60 + (+p[1] || 0); }
  function fmtTime(m) {
    if (typeof m === 'string') m = toMin(m);
    m = ((m % 1440) + 1440) % 1440;
    var h = Math.floor(m / 60), mm = m % 60, ap = h < 12 ? 'AM' : 'PM';
    var h12 = h % 12 === 0 ? 12 : h % 12;
    return h12 + ':' + pad(mm) + ' ' + ap;
  }

  /* ---------- catalogue ---------- */
  var OCCASIONS = [
    { id: 'birthday', en: 'Birthday', ta: 'பிறந்தநாள்', img: '1741969494307-55394e3e4071' },
    { id: 'babyshower', en: 'Baby shower', ta: 'Baby shower', img: '1768776181652-d640d88a75f0' },
    { id: 'seemantham', en: 'Seemantham & Valaikappu', ta: 'சீமந்தம் & வளைகாப்பு', img: '1789971649652-ae5dfeeaa7b4' },
    { id: 'naming', en: 'Naming ceremony', ta: 'பெயர் சூட்டு விழா', img: '1789971649660-eefc756ee5dd' },
    { id: 'wedding', en: 'Small wedding & reception', ta: 'கல்யாணம் & ரிசப்ஷன்', img: '1745573673583-a51f665ae48e' }
  ];

  var VENUES = [
    { id: 'home', en: 'Home', ta: 'வீடு', note: 'House, terrace or apartment hall', ta_note: 'வீடு, மொட்டை மாடி, apartment hall' },
    { id: 'hall', en: 'Hall', ta: 'மண்டபம்', note: 'Mandapam or party hall: taller rigging', ta_note: 'மண்டபம் / party hall: உயரமான setup' },
    { id: 'hotel', en: 'Hotel', ta: 'ஹோட்டல்', note: 'Banquet hall: venue pass and timed entry', ta_note: 'Banquet hall: venue pass, நேரக் கட்டுப்பாடு' }
  ];

  var THEMES = [
    { id: 'blush-ring', occ: 'birthday', name: 'Blush Balloon Ring', price: 6500, venues: ['home', 'hall'], setup: 2.5, crew: 2, feat: 1,
      blurb: 'A round ring backdrop in pink, white and rose gold. Made for first and second birthdays at home.',
      inc: { backdrop: '7 ft round ring frame with balloon garland', balloons: 'About 180 (pink, white, rose gold chrome)', board: 'Happy Birthday and the child\'s name in foam letters', lights: '2 warm fairy light strings', table: 'Cake table with white drape and 2 stands' },
      imgs: ['1741969494307-55394e3e4071', '1774290687117-eb1769c33df3'],
      mat: ['Ring frame 7 ft and stand', 'Balloons: 120 pink, 40 white, 20 rose gold chrome', 'Foam letters: name and Happy Birthday', 'Fairy lights x2 and extension board', 'Cake table, white drape, 2 cake stands', 'Pump, glue dots, ties, tape'] },
    { id: 'jungle-safari', occ: 'birthday', name: 'Jungle Safari', price: 14500, venues: ['hall', 'hotel'], setup: 4, crew: 3, feat: 1,
      blurb: 'Printed jungle panel, green and gold balloons and four animal standees. Kids walk straight to it.',
      inc: { backdrop: '10 x 8 ft printed jungle panel with balloon garland', balloons: 'About 250 (green, gold, beige)', board: 'Child\'s name cutout with 4 animal standees', lights: '2 spot lights and warm fairy lights', table: 'Cake table with grass mat and wooden crates' },
      imgs: ['1770804351780-071225cd3889'],
      mat: ['Jungle print panel 10 x 8 ft and frame', 'Balloons: 150 green, 60 gold, 40 beige', 'Animal standees x4', 'Name cutout', 'Spot lights x2, fairy lights x2', 'Grass mat, wooden crates x3, cake table'] },
    { id: 'gold-glam', occ: 'birthday', name: 'Gold Glam Party', price: 4800, venues: ['home', 'hotel'], setup: 1.5, crew: 2, feat: 0,
      blurb: 'Gold foil curtain, black and gold balloons and number foils. For 18th, 25th, 40th and 60th birthdays.',
      inc: { backdrop: '6 x 6 ft gold foil curtain', balloons: 'About 80 (gold, black, chrome)', board: 'Happy Birthday banner and number foil balloons', lights: '2 fairy light strings', table: 'Not included (add the cake table)' },
      imgs: ['1643175816971-a463dee6ae61'],
      mat: ['Gold foil curtain 6 x 6 ft', 'Balloons: 40 gold, 30 black, 10 chrome', 'Happy Birthday banner', 'Number foils (2 digits)', 'Fairy lights x2', 'Tape, hooks, pump'] },
    { id: 'pastel-arch', occ: 'birthday', name: 'Pastel Arch Home Party', price: 3500, venues: ['home'], setup: 1.5, crew: 2, feat: 0,
      blurb: 'An 8 ft pastel balloon arch over a white curtain. Fits a living room wall.',
      inc: { backdrop: '8 ft balloon arch over white curtain', balloons: 'About 120 pastel mix', board: 'Name banner', lights: '1 fairy light string', table: 'Not included (add the cake table)' },
      imgs: ['1560128411-79892dd93bf8'],
      mat: ['Arch frame 8 ft', 'Balloons: 120 pastel mix', 'White curtain 8 ft', 'Name banner', 'Fairy lights x1', 'Pump, ties, tape'] },
    { id: 'pink-tower', occ: 'birthday', name: 'Pink Tower First Birthday', price: 11500, venues: ['home', 'hall'], setup: 3, crew: 3, feat: 0,
      blurb: 'Balloon towers in pink shades with a flower panel and a dessert table. Big look for a first birthday.',
      inc: { backdrop: 'Pink balloon tower with flower panel, 8 ft', balloons: 'About 220 (pink shades, white)', board: 'Name board and number foil of your choice', lights: 'Warm fairy lights and 1 marquee number', table: 'Cake table with flower runner and dessert stands' },
      imgs: ['1774290687117-eb1769c33df3', '1741969494307-55394e3e4071'],
      mat: ['Tower frames x2', 'Balloons: 180 pink shades, 40 white', 'Flower panel 4 x 6 ft', 'Name board and number foil', 'Marquee number and fairy lights', 'Cake table, runner, 3 dessert stands'] },
    { id: 'oh-baby', occ: 'babyshower', name: 'Oh Baby Letters', price: 9500, venues: ['home', 'hall'], setup: 3, crew: 2, feat: 1,
      blurb: 'Lit BABY letters with a pastel balloon garland. Photos look good from every side.',
      inc: { backdrop: 'BABY marquee letters, 3 ft, with balloon garland', balloons: 'About 150 pastel (pink, blue, sand)', board: 'Welcome board with the mother-to-be\'s name', lights: 'Marquee letters with warm bulbs', table: 'Gift table with drape' },
      imgs: ['1768776181652-d640d88a75f0', '1768776183151-a80ccea20f77'],
      mat: ['BABY marquee letters x4', 'Balloons: 150 pastel mix', 'Welcome board with name', 'Extension board 10 m', 'Gift table and drape', 'Pump, ties, tape'] },
    { id: 'blue-gold-cloud', occ: 'babyshower', name: 'Blue and Gold Cloud', price: 7500, venues: ['home'], setup: 2, crew: 2, feat: 0,
      blurb: 'A soft balloon cloud in blue, sand and gold over a sheer curtain wall.',
      inc: { backdrop: 'Sheer curtain wall, 8 ft, with balloon cloud', balloons: 'About 140 (blue, sand, gold)', board: 'Oh Baby sign on easel', lights: '2 fairy light strings', table: 'Not included (add the cake table)' },
      imgs: ['1644785421448-e1b038f2381e'],
      mat: ['Curtain frame 8 ft and sheer curtain', 'Balloons: 70 blue, 40 sand, 30 gold', 'Oh Baby sign and easel', 'Fairy lights x2', 'Pump, ties, tape'] },
    { id: 'pearl-white', occ: 'babyshower', name: 'Pearl White Wall', price: 12500, venues: ['hall', 'hotel'], setup: 3, crew: 3, feat: 0,
      blurb: 'White, pearl and clear balloons with greenery. Calm and elegant for a hall or hotel.',
      inc: { backdrop: 'Pearl and clear balloon wall, 10 ft, with greenery', balloons: 'About 260 (white, pearl, clear)', board: 'Acrylic name board', lights: 'Fairy light curtain behind the wall', table: 'Seat for the mother-to-be with white drape' },
      imgs: ['1780586382191-bef9c740798e'],
      mat: ['Wall frame 10 ft', 'Balloons: 160 white, 60 pearl, 40 clear', 'Greenery bunches x12', 'Acrylic name board', 'Fairy light curtain', 'Chair, white drape'] },
    { id: 'marigold-malli', occ: 'seemantham', name: 'Marigold and Malli Wall', price: 13500, venues: ['home', 'hall'], setup: 3.5, crew: 3, feat: 1,
      blurb: 'Fresh marigold and jasmine strings from Mattuthavani market that morning, with brass lamps.',
      inc: { backdrop: '8 x 8 ft fresh marigold and jasmine strings', balloons: 'None, fresh flowers only', board: 'Brass-finish name board', lights: 'Pair of brass lamps and warm lights', table: 'Manai seat with silk drape and bangle tray' },
      imgs: ['1789971649652-ae5dfeeaa7b4', '1765087910207-c3942f93714a'],
      mat: ['Marigold strings, fresh, 6 kg', 'Jasmine strings, fresh, 40 muzham', 'Backdrop frame 8 x 8 ft', 'Brass lamps x2, oil, wicks', 'Manai seat and silk drape', 'Bangle tray, kumkum and sandal bowls', 'Warm lights x2'] },
    { id: 'kalasam-bangles', occ: 'seemantham', name: 'Kalasam and Bangles Stage', price: 18500, venues: ['hall'], setup: 4, crew: 3, feat: 0,
      blurb: 'Decorated kalasam pots, marigold panels and a bangle stand on a 12 ft stage.',
      inc: { backdrop: '12 ft stage backdrop with marigold panels', balloons: 'None, fresh flowers only', board: 'Name board in Tamil and English', lights: 'Par lights x4 and brass lamps', table: 'Decorated kalasam pots x5, bangle stand, low seat' },
      imgs: ['1790808415654-7fe3692eb993', '1788357928572-adbdfa7f8613'],
      mat: ['Stage frame 12 ft', 'Marigold panels x6, fresh', 'Kalasam pots x5, coconuts, mango leaves', 'Bangle stand and 2 dozen bangles', 'Name board (Tamil and English)', 'Par lights x4, brass lamps x2'] },
    { id: 'brass-bell', occ: 'seemantham', name: 'Brass Bell Canopy', price: 22000, venues: ['hall', 'hotel'], setup: 5, crew: 4, feat: 0,
      blurb: 'Saffron fabric ceiling with brass bells and flower strings, and a flower swing for the mother-to-be.',
      inc: { backdrop: 'Saffron fabric ceiling with brass bells, 14 ft', balloons: 'None, fresh flowers only', board: 'Wooden name board with flowers', lights: 'Warm uplights x6', table: 'Oonjal (swing) with flowers' },
      imgs: ['1791988913635-74ced97e6a95', '1789971649652-ae5dfeeaa7b4'],
      mat: ['Canopy frame 14 ft and saffron fabric', 'Brass bells x60', 'Flower strings, fresh, 8 kg', 'Oonjal swing and chains', 'Wooden name board', 'Uplights x6'] },
    { id: 'jasmine-thottil', occ: 'naming', name: 'Jasmine Thottil', price: 8500, venues: ['home', 'hall'], setup: 2.5, crew: 2, feat: 1,
      blurb: 'A flower-dressed thottil with a jasmine and marigold backdrop and a name reveal board.',
      inc: { backdrop: '6 ft flower backdrop with jasmine and marigold strings', balloons: 'None, or 60 pastel on request', board: 'Baby\'s name reveal board with silk cover', lights: 'Warm fairy lights', table: 'Thottil (cradle) dressed with flowers' },
      imgs: ['1789971649660-eefc756ee5dd', '1778776072553-a4e416641833'],
      mat: ['Backdrop frame 6 ft', 'Jasmine strings, fresh, 25 muzham', 'Marigold strings, fresh, 3 kg', 'Thottil and flower dressing', 'Name reveal board and silk cover', 'Fairy lights x2'] },
    { id: 'little-star', occ: 'naming', name: 'Little Star Name Reveal', price: 6000, venues: ['home'], setup: 2, crew: 2, feat: 0,
      blurb: 'BABY letters, a pastel balloon garland and a curtain name reveal for the family to pull.',
      inc: { backdrop: 'BABY letters with balloon garland', balloons: 'About 100 pastel', board: 'Name reveal board with curtain', lights: 'Marquee letters and fairy lights', table: 'Small cradle drape' },
      imgs: ['1768776183122-95c7d3adbf3e'],
      mat: ['BABY letters x4', 'Balloons: 100 pastel', 'Name reveal board and curtain', 'Fairy lights x2', 'Cradle drape', 'Pump, ties, tape'] },
    { id: 'classic-stage', occ: 'wedding', name: 'Classic Reception Stage', price: 45000, venues: ['hall', 'hotel'], setup: 6, crew: 5, feat: 1,
      blurb: 'Red and gold stage with white drapes, flower panels and a couple sofa. For 200 to 400 guests.',
      inc: { backdrop: '24 ft stage with drapes and flower panels', balloons: 'None', board: 'Couple\'s name LED board', lights: 'Par lights x8 and 2 chandeliers', table: 'Couple sofa, side tables, 2 flower stands' },
      imgs: ['1745573673583-a51f665ae48e', '1745573673786-d462f0ac2690'],
      mat: ['Stage frame 24 ft and drapes', 'Flower panels x8', 'Couple sofa and side tables', 'LED name board', 'Par lights x8, chandeliers x2', 'Flower stands x2'] },
    { id: 'garden-mandap', occ: 'wedding', name: 'Floral Mandap', price: 58000, venues: ['hall', 'hotel'], setup: 7, crew: 5, feat: 0,
      blurb: 'Four-pillar mandap in pink and white flowers. Works on a lawn or a hall stage.',
      inc: { backdrop: 'Four-pillar mandap, 12 x 12 ft, pink and white flowers', balloons: 'None', board: 'Welcome board and couple\'s name board', lights: 'Fairy light ceiling and 6 uplights', table: 'Seating for the couple and family on stage' },
      imgs: ['1587271636175-90d58cdad458', '1587271407850-8d438ca9fdf2'],
      mat: ['Mandap pillars x4 and top frame', 'Flowers: pink and white, 20 kg', 'Welcome board, name board', 'Fairy light ceiling, uplights x6', 'Stage seating x8'] },
    { id: 'chandelier-hall', occ: 'wedding', name: 'Chandelier Hall Reception', price: 36000, venues: ['hall', 'hotel'], setup: 6, crew: 4, feat: 0,
      blurb: 'Draped ceiling, crystal chandeliers and a flower aisle from the entry to an 18 ft stage.',
      inc: { backdrop: 'Hall entry and 18 ft stage with draped ceiling', balloons: 'None', board: 'Couple\'s name board at the entry', lights: 'Crystal chandeliers x3 and colour uplights', table: 'Stage sofa, 2 flower stands, aisle stands x6' },
      imgs: ['1708606811579-23b18fc48007'],
      mat: ['Ceiling drape set', 'Chandeliers x3', 'Stage frame 18 ft', 'Aisle stands x6 and flowers', 'Entry name board', 'Uplights x8'] }
  ];

  var ADDONS = [
    { id: 'booth', name: 'Photo booth with props', ta: 'Photo booth + props', price: 1800, unit: 'set', desc: 'Frame and 20 props: glasses, signs, moustaches', img: '1793125252260-148320a61a44', mat: 'Photo frame and 20 props' },
    { id: 'welcome', name: 'Welcome board on easel', ta: 'Welcome board', price: 900, unit: 'board', desc: 'A2 board with names and date, on a wooden easel', img: '1770150138358-5b8db4066e03', mat: 'Welcome board (print) and easel' },
    { id: 'gifts', name: 'Return gift pouches', ta: 'Return gift pouch', price: 65, unit: 'piece', min: 25, step: 5, desc: 'Silk pouch with a name tag. 25 or more.', img: '1720798198151-7cc629bf4dbc', mat: 'Return gift pouches with name tags' },
    { id: 'cake', name: 'Cake table setup', ta: 'Cake table setup', price: 2200, unit: 'table', desc: 'Draped table, backdrop panel and 2 stands', img: '1764380746818-18c01e96df12', mat: 'Cake table, drape, panel, 2 stands' },
    { id: 'lights', name: 'Fairy light curtain', ta: 'Fairy light curtain', price: 1500, unit: 'set', desc: '10 ft warm light curtain behind the backdrop', img: '1513625047154-f390b1b0df20', mat: 'Fairy light curtain 10 ft' },
    { id: 'toran', name: 'Fresh marigold toran', ta: 'சாமந்தி தோரணம்', price: 1200, unit: 'door', desc: 'Entrance toran with marigold and mango leaves', img: '1765087910207-c3942f93714a', mat: 'Marigold toran, mango leaves (fresh)' },
    { id: 'bunting', name: 'Gate bunting and string lights', ta: 'Gate bunting + lights', price: 1100, unit: 'gate', desc: 'For the house gate or the hall entry', img: '1464047736614-af63643285bf', mat: 'Bunting 20 m and string lights' }
  ];

  var AREAS = [
    { id: 'annanagar', name: 'Anna Nagar', zone: 'city', charge: 0, mins: 20 },
    { id: 'kknagar', name: 'K.K. Nagar', zone: 'city', charge: 0, mins: 20 },
    { id: 'sscolony', name: 'S.S. Colony', zone: 'city', charge: 0, mins: 15 },
    { id: 'tallakulam', name: 'Tallakulam', zone: 'city', charge: 0, mins: 25 },
    { id: 'goripalayam', name: 'Goripalayam', zone: 'city', charge: 0, mins: 25 },
    { id: 'arapalayam', name: 'Arapalayam', zone: 'city', charge: 0, mins: 15 },
    { id: 'thirunagar', name: 'Thirunagar', zone: 'city', charge: 0, mins: 25 },
    { id: 'bypass', name: 'Bypass Road', zone: 'city', charge: 0, mins: 10 },
    { id: 'ponmeni', name: 'Ponmeni', zone: 'city', charge: 0, mins: 10 },
    { id: 'mattuthavani', name: 'Mattuthavani', zone: 'city', charge: 0, mins: 30 },
    { id: 'pasumalai', name: 'Pasumalai', zone: 'outer', charge: 300, mins: 25 },
    { id: 'kochadai', name: 'Kochadai', zone: 'outer', charge: 300, mins: 20 },
    { id: 'thiruparankundram', name: 'Thiruparankundram', zone: 'outer', charge: 400, mins: 30 },
    { id: 'avaniyapuram', name: 'Avaniyapuram', zone: 'outer', charge: 400, mins: 30 },
    { id: 'othakadai', name: 'Othakadai', zone: 'outer', charge: 500, mins: 40 },
    { id: 'samayanallur', name: 'Samayanallur', zone: 'outer', charge: 500, mins: 35 },
    { id: 'thirumangalam', name: 'Thirumangalam', zone: 'town', charge: 900, mins: 50 },
    { id: 'sholavandan', name: 'Sholavandan', zone: 'town', charge: 1000, mins: 55 },
    { id: 'melur', name: 'Melur', zone: 'town', charge: 1200, mins: 60 },
    { id: 'vadipatti', name: 'Vadipatti', zone: 'town', charge: 1200, mins: 60 },
    { id: 'usilampatti', name: 'Usilampatti', zone: 'town', charge: 1500, mins: 75 },
    { id: 'virudhunagar', name: 'Virudhunagar', zone: 'town', charge: 1800, mins: 80 },
    { id: 'dindigul', name: 'Dindigul', zone: 'town', charge: 2000, mins: 90 },
    { id: 'sivaganga', name: 'Sivaganga', zone: 'town', charge: 2000, mins: 90 }
  ];
  var ZONES = [
    { id: 'city', en: 'Madurai city', ta: 'மதுரை நகரம்' },
    { id: 'outer', en: 'Outer Madurai', ta: 'மதுரை சுற்றுவட்டாரம்' },
    { id: 'town', en: 'Nearby towns', ta: 'அருகிலுள்ள ஊர்கள்' }
  ];

  var STATUSES = [
    { id: 'confirmed', en: 'Confirmed', ta: 'உறுதி ஆச்சு' },
    { id: 'materials', en: 'Materials ready', ta: 'பொருட்கள் ரெடி' },
    { id: 'onway', en: 'Team on the way', ta: 'Team வந்துட்டு இருக்காங்க' },
    { id: 'done', en: 'Setup done', ta: 'அலங்காரம் முடிஞ்சது' }
  ];

  var DEFAULT_SETTINGS = {
    advancePct: 30, maxPerDay: 3, leadDays: 2, open: '09:00', close: '20:00', setupFrom: '05:00',
    venueCharge: { home: 0, hall: 1000, hotel: 1500 },
    teams: [{ id: 't1', name: 'Team Murugan', phone: '98000 00111' }, { id: 't2', name: 'Team Selvi', phone: '98000 00222' }, { id: 't3', name: 'Team Arun', phone: '98000 00333' }],
    area: {}
  };

  /* ---------- live catalogue (defaults + owner's edits) ---------- */
  function settings() {
    var s = load('settings', {});
    var o = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
    Object.keys(s).forEach(function (k) { o[k] = s[k]; });
    o.venueCharge = Object.assign({}, DEFAULT_SETTINGS.venueCharge, s.venueCharge || {});
    o.area = s.area || {};
    return o;
  }
  function saveSettings(o) { save('settings', o); }

  var BLURB_TA = {
    'blush-ring': 'பிங்க், வெள்ளை, rose gold நிறத்தில் வட்ட ring backdrop. வீட்டில் முதல், இரண்டாம் பிறந்தநாளுக்கு ஏற்றது.',
    'jungle-safari': 'அச்சிட்ட jungle panel, பச்சை, தங்க நிற balloons, நான்கு விலங்கு standees. குழந்தைகள் நேராக அங்கேதான் போவார்கள்.',
    'gold-glam': 'Gold foil curtain, கருப்பு, தங்க balloons, number foils. 18, 25, 40, 60 வயது பிறந்தநாளுக்கு.',
    'pastel-arch': 'வெள்ளை curtain மேல் 8 அடி pastel balloon arch. Living room சுவருக்கு சரியாக பொருந்தும்.',
    'pink-tower': 'பிங்க் நிற balloon towers, flower panel, dessert table. முதல் பிறந்தநாளுக்கு பெரிய look.',
    'oh-baby': 'விளக்கு எரியும் BABY எழுத்துகள், pastel balloon garland. எல்லா பக்கத்திலிருந்தும் போட்டோ நன்றாக வரும்.',
    'blue-gold-cloud': 'நீலம், மணல், தங்க நிறத்தில் மென்மையான balloon cloud, மெல்லிய curtain சுவர் மேல்.',
    'pearl-white': 'வெள்ளை, pearl, clear balloons, பச்சை இலைகளுடன். மண்டபம் அல்லது ஹோட்டலுக்கு அமைதியான அழகு.',
    'marigold-malli': 'அன்று காலை மாட்டுத்தாவணி மார்க்கெட்டில் வாங்கிய சாமந்தி, மல்லி சரங்கள், பித்தளை விளக்குகளுடன்.',
    'kalasam-bangles': '12 அடி மேடையில் அலங்கரித்த கலசங்கள், சாமந்தி panels, வளையல் stand.',
    'brass-bell': 'காவி நிற துணி கூரை, பித்தளை மணிகள், பூச்சரங்கள், அம்மாவுக்கு ஒரு பூ ஊஞ்சல்.',
    'jasmine-thottil': 'பூ அலங்கார தொட்டில், மல்லி, சாமந்தி backdrop, பெயர் அறிவிக்கும் board.',
    'little-star': 'BABY எழுத்துகள், pastel balloon garland, குடும்பம் இழுத்து திறக்கும் curtain name reveal.',
    'classic-stage': 'சிவப்பு, தங்க மேடை, வெள்ளை drapes, flower panels, மணமக்கள் sofa. 200 முதல் 400 விருந்தினர்களுக்கு.',
    'garden-mandap': 'பிங்க், வெள்ளை பூக்களில் நான்கு தூண் மண்டபம். புல்வெளி அல்லது மண்டப மேடையில் அமைக்கலாம்.',
    'chandelier-hall': 'Drape கூரை, crystal chandeliers, நுழைவிலிருந்து 18 அடி மேடை வரை பூ பாதை.'
  };
  function catalogEdits() { return load('catalog', { themes: {}, addons: {} }); }
  function themes(includeHidden) {
    var ed = catalogEdits().themes || {};
    return THEMES.map(function (t) {
      var e = ed[t.id] || {};
      return Object.assign({}, t, { price: e.price != null ? e.price : t.price, hidden: !!e.hidden, basePrice: t.price, blurbTa: BLURB_TA[t.id] || t.blurb });
    }).filter(function (t) { return includeHidden || !t.hidden; });
  }
  function theme(id) { return themes(true).filter(function (t) { return t.id === id; })[0]; }
  function addons(includeHidden) {
    var ed = catalogEdits().addons || {};
    return ADDONS.map(function (a) {
      var e = ed[a.id] || {};
      return Object.assign({}, a, { price: e.price != null ? e.price : a.price, hidden: !!e.hidden, basePrice: a.price });
    }).filter(function (a) { return includeHidden || !a.hidden; });
  }
  function addon(id) { return addons(true).filter(function (a) { return a.id === id; })[0]; }
  function setThemeEdit(id, patch) { var c = catalogEdits(); c.themes = c.themes || {}; c.themes[id] = Object.assign({}, c.themes[id] || {}, patch); save('catalog', c); }
  function setAddonEdit(id, patch) { var c = catalogEdits(); c.addons = c.addons || {}; c.addons[id] = Object.assign({}, c.addons[id] || {}, patch); save('catalog', c); }
  function areas() {
    var s = settings();
    return AREAS.map(function (a) { var c = s.area[a.id]; return Object.assign({}, a, { charge: c != null ? c : a.charge }); });
  }
  function area(id) { return areas().filter(function (a) { return a.id === id; })[0]; }
  function occasion(id) { return OCCASIONS.filter(function (o) { return o.id === id; })[0]; }

  /* ---------- pricing ---------- */
  function quote(b, opt) {
    opt = opt || {};
    var s = opt.defaults ? DEFAULT_SETTINGS : settings();
    var t = opt.defaults ? THEMES.filter(function (x) { return x.id === b.theme; })[0] : theme(b.theme);
    var lines = [];
    if (t) lines.push({ key: 'theme', label: t.name, amt: t.price });
    var vc = b.venue ? (s.venueCharge[b.venue] || 0) : 0;
    if (b.venue && vc) lines.push({ key: 'venue', label: 'Venue charge (' + b.venue + ')', amt: vc });
    var ar = b.area ? (opt.defaults ? AREAS.filter(function (a) { return a.id === b.area; })[0] : area(b.area)) : null;
    if (ar) lines.push({ key: 'travel', label: 'Travel to ' + ar.name, amt: ar.charge });
    (b.addons || []).forEach(function (pair) {
      var a = opt.defaults ? ADDONS.filter(function (x) { return x.id === pair[0]; })[0] : addon(pair[0]);
      if (!a) return;
      var q = pair[1] || 1;
      lines.push({ key: 'addon', id: a.id, label: a.name + (a.unit === 'piece' ? ' x ' + q : ''), amt: a.price * q });
    });
    var total = lines.reduce(function (s2, l) { return s2 + l.amt; }, 0);
    var pct = s.advancePct || 30;
    var advance = Math.round(total * pct / 100 / 10) * 10;
    return { lines: lines, total: total, advance: advance, balance: total - advance, pct: pct };
  }

  /* ---------- seed bookings (dates relative to today so the demo always looks current) ---------- */
  // [id, name, phone, occ, theme, dayOffset, time, venue, area, place, addons, board, createdOffset, team, status, balPaid, notes]
  var SEED = [
    ['TH-2231', 'Kavitha Ramesh', '98000 01245', 'birthday', 'pastel-arch', 3, '17:30', 'home', 'kknagar', 'Plot 14, 3rd Street', [['gifts', 30]], 'Happy 6th Birthday Dhanvika', -9, 't1'],
    ['TH-2232', 'Meenakshi Sundaram', '98000 02311', 'seemantham', 'marigold-malli', 1, '10:00', 'home', 'sscolony', 'Door 7, Bharathi Street', [['toran', 1], ['welcome', 1]], 'Seemantham: Meenakshi', -12, 't1', 'materials'],
    ['TH-2233', 'Karthik Raja', '98000 03478', 'birthday', 'jungle-safari', 0, '18:00', 'hall', 'annanagar', 'Party hall, 2nd floor, Anna Nagar main road', [['booth', 1], ['cake', 1]], 'Happy 1st Birthday Kavin', -16, 't2', 'materials'],
    ['TH-2234', 'Priya Dharshini', '98000 04102', 'babyshower', 'oh-baby', 0, '11:00', 'home', 'tallakulam', '12, Gandhi Nagar Main Road', [['welcome', 1]], 'Welcome to Priya\'s baby shower', -10, 't1', 'done', true],
    ['TH-2235', 'Mohammed Irfan', '98000 05519', 'birthday', 'gold-glam', 0, '19:30', 'hotel', 'bypass', 'Hotel banquet hall, 1st floor', [['cake', 1], ['lights', 1]], 'Happy 40th Shabana', -6, 't3', 'materials'],
    ['TH-2236', 'Divya Bharathi', '98000 06630', 'naming', 'jasmine-thottil', 2, '09:30', 'home', 'thirunagar', '4th Stop, near the park', [['toran', 1], ['gifts', 40]], 'Baby Aadhira', -8, null],
    ['TH-2237', 'Senthil Nathan', '98000 07744', 'wedding', 'classic-stage', 2, '18:30', 'hall', 'goripalayam', 'Marriage hall, Goripalayam', [['welcome', 1], ['toran', 1]], 'Senthil weds Abirami', -40, 't2', 'materials'],
    ['TH-2238', 'Lakshmi Priya', '98000 08815', 'birthday', 'blush-ring', 2, '17:00', 'home', 'ponmeni', 'Flat 3B, Ponmeni main road', [['cake', 1]], 'Happy 3rd Birthday Nila', -5, 't3'],
    ['TH-2239', 'Gayathri Devi', '98000 09927', 'seemantham', 'kalasam-bangles', 5, '10:30', 'hall', 'thirumangalam', 'Mahal near the bus stand', [['gifts', 100], ['welcome', 1]], 'Valaikappu: Gayathri', -20, 't1'],
    ['TH-2240', 'Arun Prasath', '98000 01056', 'birthday', 'pink-tower', 6, '16:30', 'hall', 'mattuthavani', 'Party hall, Mattuthavani', [['booth', 1], ['gifts', 50]], 'Happy 1st Birthday Mithra', -14, 't2'],
    ['TH-2241', 'Muthu Lakshmi', '98000 02167', 'birthday', 'blush-ring', 8, '17:00', 'home', 'arapalayam', '22, Arapalayam cross street', [['cake', 1], ['gifts', 30]], 'Happy 1st Birthday Thamizh', -3, 't1'],
    ['TH-2242', 'Fathima Banu', '98000 03289', 'babyshower', 'pearl-white', 9, '11:00', 'hotel', 'bypass', 'Hotel banquet hall, ground floor', [['cake', 1], ['booth', 1]], 'Oh baby, Fathima', -11, 't1'],
    ['TH-2247', 'Jency Mary', '98000 08736', 'birthday', 'gold-glam', 9, '19:00', 'home', 'kknagar', 'Villa 9, K.K. Nagar', [['cake', 1]], 'Happy 25th Jency', -7, 't2'],
    ['TH-2248', 'Pandi Selvam', '98000 09847', 'seemantham', 'brass-bell', 9, '10:00', 'hall', 'usilampatti', 'Community hall, Usilampatti', [['gifts', 80], ['toran', 1]], 'Valaikappu: Selvi', -18, 't3'],
    ['TH-2244', 'Ramya Krishnan', '98000 05403', 'naming', 'little-star', 12, '10:00', 'home', 'kochadai', 'Door 18, Kochadai', [], 'Baby name reveal', -2, 't1'],
    ['TH-2243', 'Harish Kannan', '98000 04391', 'wedding', 'garden-mandap', 13, '19:00', 'hall', 'samayanallur', 'Lawn and hall, Samayanallur', [['welcome', 1], ['bunting', 1]], 'Harish & Deepika', -35, 't2'],
    ['TH-2245', 'Sangeetha Pandian', '98000 06514', 'naming', 'jasmine-thottil', 16, '09:30', 'home', 'pasumalai', 'Pasumalai hill road', [['gifts', 50]], 'Baby Iniyan', -1, 't1'],
    ['TH-2246', 'Dinesh Kumar', '98000 07625', 'birthday', 'jungle-safari', 20, '18:00', 'hall', 'melur', 'Function hall, Melur', [['booth', 1]], 'Happy 5th Birthday Rithvik', -4, 't2'],
    ['TH-2223', 'Kumaravel R', '98000 09736', 'birthday', 'blush-ring', 4, '17:00', 'home', 'annanagar', 'Anna Nagar 2nd street', [], 'Happy Birthday Ishaan', -15, null, 'cancelled', false, 'Cancelled by customer 10 days before: advance refunded minus Rs 500.'],
    ['TH-2215', 'Revathi Murugan', '98000 01958', 'seemantham', 'marigold-malli', -3, '10:00', 'home', 'avaniyapuram', 'Avaniyapuram main road', [['toran', 1]], 'Seemantham: Revathi', -25, 't1', 'done', true],
    ['TH-2216', 'Balaji K', '98000 02069', 'birthday', 'pastel-arch', -4, '18:00', 'home', 'annanagar', 'Anna Nagar 4th street', [['cake', 1]], 'Happy 4th Birthday Sanjay', -12, 't2', 'done', false, 'Said he will pay the balance by UPI on Monday.'],
    ['TH-2217', 'Nandhini S', '98000 03170', 'babyshower', 'blue-gold-cloud', -6, '11:00', 'home', 'kochadai', 'Kochadai, near the temple', [['welcome', 1]], 'Oh Baby Nandhini', -20, 't1', 'done', true],
    ['TH-2218', 'Vignesh Kumar', '98000 04281', 'wedding', 'chandelier-hall', -8, '19:00', 'hotel', 'bypass', 'Hotel banquet hall, Bypass Road', [['welcome', 1], ['booth', 1]], 'Vignesh & Harini', -50, 't3', 'done', true],
    ['TH-2219', 'Anitha Velu', '98000 05392', 'naming', 'jasmine-thottil', -10, '10:00', 'home', 'sholavandan', 'Sholavandan, near the market', [['gifts', 40]], 'Baby Yazhini', -18, 't1', 'done', true],
    ['TH-2220', 'Suresh Babu', '98000 06403', 'birthday', 'jungle-safari', -13, '17:30', 'hall', 'thiruparankundram', 'Hall near the temple car street', [['cake', 1]], 'Happy 3rd Birthday Ashwin', -26, 't2', 'done', true],
    ['TH-2221', 'Thenmozhi A', '98000 07514', 'seemantham', 'kalasam-bangles', -17, '10:30', 'hall', 'vadipatti', 'Mandapam, Vadipatti', [['gifts', 75]], 'Valaikappu: Thenmozhi', -40, 't1', 'done', true],
    ['TH-2222', 'Saravanan P', '98000 08625', 'birthday', 'gold-glam', -20, '19:30', 'hotel', 'tallakulam', 'Hotel terrace, Tallakulam', [['cake', 1]], 'Happy 60th Appa', -24, 't3', 'done', true],
    ['TH-2212', 'Selvi Raj', '98000 09514', 'birthday', 'pastel-arch', -27, '17:00', 'home', 'ponmeni', 'Ponmeni, 2nd cross', [], 'Happy 2nd Birthday Akshara', -33, 't2', 'done', true],
    ['TH-2211', 'Kalaiselvi M', '98000 01482', 'babyshower', 'oh-baby', -22, '11:00', 'hall', 'goripalayam', 'Party hall, Goripalayam', [['booth', 1], ['gifts', 60]], 'Baby shower: Kalaiselvi', -38, 't1', 'done', true],
    ['TH-2214', 'Gomathi Shankar', '98000 08736', 'birthday', 'blush-ring', -15, '17:30', 'home', 'thirunagar', 'Thirunagar 5th stop', [['cake', 1]], 'Happy 1st Birthday Aadhya', -22, 't2', 'done', true],
    ['TH-2213', 'Prakash Raj', '98000 09847', 'babyshower', 'pearl-white', -23, '11:00', 'hotel', 'bypass', 'Hotel banquet hall, Bypass Road', [['welcome', 1]], 'Baby shower: Nivetha', -35, 't3', 'done', true],
    ['TH-2210', 'Jayanthi V', '98000 01593', 'birthday', 'gold-glam', -28, '19:00', 'home', 'sscolony', 'S.S. Colony, 1st street', [], 'Happy 40th Jayanthi', -31, 't1', 'done', true],
    ['TH-2209', 'Murugesan T', '98000 02604', 'wedding', 'classic-stage', -30, '19:00', 'hall', 'usilampatti', 'Marriage hall, Usilampatti', [['welcome', 1], ['toran', 1]], 'Murugesan weds Kalpana', -75, 't2', 'done', true],
    ['TH-2208', 'Shalini Arun', '98000 03715', 'naming', 'little-star', -36, '10:00', 'home', 'othakadai', 'Othakadai main road', [['gifts', 30]], 'Baby Nila', -41, 't1', 'done', true],
    ['TH-2207', 'Ganesh Pandi', '98000 04826', 'birthday', 'jungle-safari', -41, '18:00', 'hall', 'thirumangalam', 'Party hall, Thirumangalam', [['booth', 1]], 'Happy 7th Birthday Vetri', -50, 't2', 'done', true],
    ['TH-2206', 'Lavanya K', '98000 05937', 'seemantham', 'kalasam-bangles', -43, '10:30', 'hall', 'goripalayam', 'Mandapam, Goripalayam', [['gifts', 60]], 'Valaikappu: Lavanya', -60, 't3', 'done', true],
    ['TH-2204', 'Rajeshwari N', '98000 06048', 'birthday', 'pastel-arch', -48, '17:00', 'home', 'ponmeni', 'Ponmeni, near the park', [], 'Happy 3rd Birthday Tharun', -52, 't1', 'done', true],
    ['TH-2203', 'Deepak Sekar', '98000 07159', 'babyshower', 'blue-gold-cloud', -51, '11:00', 'home', 'kknagar', 'K.K. Nagar 8th street', [['welcome', 1]], 'Oh Baby Swetha', -58, 't2', 'done', true],
    ['TH-2205', 'Sangeetha Pandian', '98000 06514', 'seemantham', 'marigold-malli', -45, '10:00', 'home', 'pasumalai', 'Pasumalai hill road', [['toran', 1]], 'Seemantham: Sangeetha', -70, 't1', 'done', true],
    ['TH-2202', 'Arun Prasath', '98000 01056', 'naming', 'jasmine-thottil', -38, '10:00', 'home', 'mattuthavani', 'Mattuthavani housing board', [], 'Baby Mithra', -44, 't3', 'done', true],
    ['TH-1991', 'Kavitha Ramesh', '98000 01245', 'birthday', 'pastel-arch', -362, '17:30', 'home', 'kknagar', 'Plot 14, 3rd Street', [], 'Happy 5th Birthday Dhanvika', -370, 't1', 'done', true],
    ['TH-1955', 'Sangeetha Pandian', '98000 06514', 'wedding', 'classic-stage', -330, '19:00', 'hall', 'pasumalai', 'Marriage hall, Pasumalai', [['welcome', 1]], 'Sangeetha & Pandian', -380, 't2', 'done', true],
    ['TH-1902', 'Muthu Lakshmi', '98000 02167', 'naming', 'jasmine-thottil', -355, '09:30', 'home', 'arapalayam', '22, Arapalayam cross street', [['gifts', 40]], 'Baby Thamizh', -362, 't1', 'done', true],
    ['TH-1840', 'Muthu Lakshmi', '98000 02167', 'seemantham', 'marigold-malli', -440, '10:00', 'home', 'arapalayam', '22, Arapalayam cross street', [['toran', 1]], 'Seemantham: Muthu Lakshmi', -460, 't1', 'done', true],
    ['TH-1870', 'Karthik Raja', '98000 03478', 'seemantham', 'kalasam-bangles', -420, '10:30', 'hall', 'annanagar', 'Mandapam, Anna Nagar', [['gifts', 80]], 'Valaikappu: Yamuna', -450, 't3', 'done', true],
    ['TH-1921', 'Karthik Raja', '98000 03478', 'naming', 'jasmine-thottil', -350, '09:30', 'home', 'annanagar', 'Anna Nagar 6th street', [], 'Baby Kavin', -360, 't1', 'done', true]
  ];
  var SEED_ENQ = [
    { id: 'TH-2249', name: 'Keerthana M', phone: '98000 01369', occ: 'birthday', day: 24, area: 'annanagar', venue: 'home', budget: '10', created: -0.2,
      idea: 'Frozen theme like the photo I saw on Instagram: blue and white balloons, snowflakes and a castle cutout. For my daughter\'s 4th birthday, about 40 kids.' }
  ];
  var BUDGET = { u5: 'Under ₹5,000', '5': '₹5,000 to 10,000', '10': '₹10,000 to 15,000', '15': '₹15,000 to 25,000', '25': '₹25,000 to 50,000', '50': 'Above ₹50,000' };
  var CHECKS = { 'TH-2232': 1, 'TH-2233': 1, 'TH-2236': 0.5, 'TH-2237': 0.34, 'TH-2238': 0 };

  function at(dayOffset, hhmm) { var d = addDays(today(), Math.floor(dayOffset)); var m = toMin(hhmm || '10:00'); d.setHours(Math.floor(m / 60), m % 60, 0, 0); return d; }

  function seedBookings() {
    var base = today();
    var list = SEED.map(function (r) {
      var b = { id: r[0], src: 'seed', type: 'booking', name: r[1], phone: r[2], occ: r[3], theme: r[4], date: iso(addDays(base, r[5])), time: r[6],
        venue: r[7], area: r[8], place: r[9], addons: r[10], board: r[11], created: at(r[12], '11:20').toISOString(), team: r[13] || null,
        payMethod: 'UPI', notes: '', ownerNote: r[16] || '' };
      var past = r[5] < 0;
      b.status = r[14] || (past ? 'done' : 'confirmed');
      b.balPaid = r[15] != null ? r[15] : false;
      var q = quote(b, { defaults: true });
      b.total = q.total; b.advance = q.advance; b.lines = q.lines;
      var th = THEMES.filter(function (t) { return t.id === b.theme; })[0];
      var frac = CHECKS[b.id];
      if (b.status === 'materials' || b.status === 'onway' || b.status === 'done') frac = 1;
      b.check = {};
      if (frac && th) { var n = th.mat.length + b.addons.length; for (var i = 0; i < Math.round(n * frac); i++) b.check[i] = true; }
      return b;
    });
    SEED_ENQ.forEach(function (e) {
      list.push({ id: e.id, src: 'seed', type: 'enquiry', name: e.name, phone: e.phone, occ: e.occ, theme: null, date: iso(addDays(base, e.day)), time: '17:00',
        venue: e.venue, area: e.area, place: '', addons: [], board: '', idea: e.idea, budget: e.budget,
        created: new Date(Date.now() + e.created * 86400000).toISOString(), status: 'quote', total: 0, advance: 0, team: null, check: {} });
    });
    return list;
  }

  /* ---------- bookings store ---------- */
  function siteBookings() { return load('bookings', []); }
  function patches() { return load('patches', {}); }
  function allBookings() {
    var p = patches();
    return seedBookings().concat(siteBookings()).map(function (b) { return p[b.id] ? Object.assign({}, b, p[b.id]) : b; });
  }
  function booking(id) { id = String(id || '').trim().toUpperCase(); return allBookings().filter(function (b) { return b.id === id; })[0]; }
  function patch(id, obj) { var p = patches(); p[id] = Object.assign({}, p[id] || {}, obj); save('patches', p); }
  function addBooking(b) { var l = siteBookings(); l.push(b); return save('bookings', l); }
  function newId() {
    var used = {}; allBookings().forEach(function (b) { used[b.id] = 1; });
    var n = 2250 + siteBookings().length;
    while (used['TH-' + n]) n++;
    return 'TH-' + n;
  }

  function blocked() { return load('blocked', []); }
  function setBlocked(list) { save('blocked', list); }
  function isActive(b) { return b.type === 'booking' && b.status !== 'cancelled'; }
  function countOn(dateIso, list) { return (list || allBookings()).filter(function (b) { return isActive(b) && b.date === dateIso; }).length; }
  // 'past' | 'closed' | 'full' | 'last' | 'free' | 'soon'
  function dayState(dateIso, list) {
    var s = settings();
    var diff = dayDiff(iso(today()), dateIso);
    if (diff < 0) return 'past';
    if (blocked().indexOf(dateIso) >= 0) return 'closed';
    var left = s.maxPerDay - countOn(dateIso, list);
    if (left <= 0) return 'full';
    if (diff < s.leadDays) return 'soon';
    return left === 1 ? 'last' : 'free';
  }
  function slotsLeft(dateIso, list) { return Math.max(0, settings().maxPerDay - countOn(dateIso, list)); }

  /* setup window: finish 30 minutes before the function starts */
  function schedule(b) {
    var t = THEMES.filter(function (x) { return x.id === b.theme; })[0];
    var ar = area(b.area);
    var start = toMin(b.time || '10:00');
    var ready = start - 30;
    var setupMin = Math.round((t ? t.setup : 2) * 60);
    var setupStart = ready - setupMin;
    var leave = setupStart - (ar ? ar.mins : 30);
    return { start: start, ready: ready, setupStart: setupStart, leave: leave, setupMin: setupMin, crew: t ? t.crew : 2, prevDay: setupStart < 0 };
  }

  function checklist(b) {
    var t = THEMES.filter(function (x) { return x.id === b.theme; })[0];
    var items = t ? t.mat.slice() : [];
    (b.addons || []).forEach(function (p) {
      var a = ADDONS.filter(function (x) { return x.id === p[0]; })[0];
      if (a) items.push(a.mat + (a.unit === 'piece' ? ' x ' + p[1] : ''));
    });
    return items;
  }

  /* ---------- Tamil / English text for the customer site ---------- */
  var T = {
    en: {
      'skip': 'Skip to content', 'menu': 'Menu', 'close': 'Close', 'lang': 'தமிழ்', 'lang.label': 'Read this site in Tamil',
      'nav.home': 'Home', 'nav.themes': 'Themes', 'nav.idea': 'Your own idea', 'nav.track': 'Track booking', 'nav.about': 'How it works', 'nav.faq': 'FAQ', 'nav.policies': 'Policies',
      'tag': 'Function decor, Madurai',
      'hero.kicker': 'Decor for functions in Madurai and nearby towns',
      'hero.title': 'Your function, decorated and ready before the guests arrive.',
      'hero.sub': 'Birthdays, baby showers, seemantham, naming ceremonies and small receptions. Pick a theme, check your date and block it with a {pct}% advance.',
      'hero.cta': 'See themes', 'hero.cta2': 'Check a date',
      'hero.f1': 'At home, hall or hotel', 'hero.f2': 'Up to {max} functions a day', 'hero.f3': 'Price shown before you pay',
      'occ.title': 'What is the function?', 'occ.sub': 'Pick one to see its themes.',
      'sig.title': 'Signature themes', 'sig.sub': 'Each one priced with what is included. Colours can change at no cost.', 'sig.all': 'See all themes',
      'how.title': 'How booking works',
      'how.1': 'Pick a theme and extras', 'how.1d': 'See photos, what is included and the full price, with travel, before you talk to anyone.',
      'how.2': 'Check the date, pay {pct}%', 'how.2d': 'We take only {max} functions a day. The advance blocks your date. The rest is paid after setup.',
      'how.3': 'We set up, you celebrate', 'how.3d': 'Follow the team on the day: materials ready, on the way, setup done.',
      'add.title': 'Add to any theme', 'add.sub': 'Photo booth, welcome board, return gifts and more.',
      'area.title': 'Where we go', 'area.sub': 'Travel is free inside Madurai city. Outside, a fixed charge is added to your quote.',
      'idea.title': 'Saw a decor photo on Instagram?', 'idea.sub': 'Send it with your budget and date. We reply with a price, usually the same day.', 'idea.cta': 'Share your idea',
      'visit.title': 'Studio and hours', 'visit.addr': 'Bypass Road, Madurai', 'visit.sample': 'Sample address', 'visit.hours': 'Open every day, 9 AM to 8 PM', 'visit.setup': 'Setups start from 5 AM', 'visit.by': 'Studio visits by appointment: see props and colour swatches.',
      'faq.title': 'Questions families ask', 'faq.all': 'All questions',
      'wa': 'WhatsApp us', 'wa.note': 'On your own site this opens your WhatsApp.',
      'themes.title': 'All themes', 'themes.sub': 'Prices include setup, removal after the function and travel inside Madurai city.',
      'f.occ': 'Function', 'f.budget': 'Budget', 'f.venue': 'Venue', 'f.sort': 'Sort', 'f.all': 'All', 'f.any': 'Any',
      'b.u5': 'Under ₹5,000', 'b.5': '₹5,000 to 10,000', 'b.10': '₹10,000 to 20,000', 'b.20': 'Above ₹20,000',
      's.feat': 'Our picks first', 's.low': 'Price: low to high', 's.high': 'Price: high to low',
      'results': '{n} themes', 'results1': '1 theme', 'none': 'No theme matches these filters. Try another budget or venue.', 'clear': 'Clear filters',
      'from': 'from', 'view': 'View theme',
      'd.inc': 'What is included', 'd.backdrop': 'Backdrop', 'd.balloons': 'Balloons', 'd.board': 'Name board', 'd.lights': 'Lights', 'd.table': 'Table setup',
      'd.setup': 'Setup time', 'd.hours': '{h} hours, {c} people', 'd.venues': 'Works at', 'd.dates': 'Next 14 days', 'd.datesub': 'Tap a free date to start booking.',
      'd.addons': 'Add-ons you can add', 'd.related': 'More {o} themes', 'd.book': 'Book this theme', 'd.colour': 'Want other colours? Tell us in step 2, no extra cost.',
      'st.free': 'Free', 'st.last': '1 slot left', 'st.full': 'Full', 'st.closed': 'Closed', 'st.soon': 'Too soon', 'st.past': '',
      'bk.title': 'Book {t}', 'bk.step': 'Step {n} of 4',
      'bk.s1': 'Date and venue', 'bk.s2': 'Add-ons and your idea', 'bk.s3': 'Your details', 'bk.s4': 'Review and pay',
      'bk.date': 'Function date', 'bk.time': 'Function starts at', 'bk.timehelp': 'We finish setup 30 minutes before this.',
      'bk.venue': 'Venue type', 'bk.area': 'Area', 'bk.areahelp': 'Travel charge is added for places outside the city.', 'bk.place': 'Venue name and street',
      'bk.placehelp': 'Door number or hall name. Full address is confirmed on WhatsApp.',
      'bk.addons': 'Add-ons', 'bk.qty': 'Pieces', 'bk.notes': 'Colours or changes you want', 'bk.noteshelp': 'Example: blue and white instead of pink, add a Tamil name.',
      'bk.photo': 'Reference photo (optional)', 'bk.photohelp': 'A screenshot from Instagram or Pinterest helps us match your idea.', 'bk.photorm': 'Remove photo',
      'bk.name': 'Your name', 'bk.phone': 'Mobile number', 'bk.phonehelp': '10 digits. We send updates here on WhatsApp.', 'bk.board': 'Name for the board',
      'bk.boardhelp': 'Exactly as it should appear. Example: Happy 1st Birthday Kavin.', 'bk.wa': 'Send me updates on WhatsApp',
      'bk.pay': 'Payment method', 'bk.upi': 'UPI (GPay, PhonePe, Paytm)', 'bk.card': 'Debit or credit card', 'bk.nb': 'Net banking',
      'bk.demo': 'Demo: no payment is taken. On your own site this is a real UPI or card payment.',
      'bk.next': 'Next', 'bk.back': 'Back', 'bk.paybtn': 'Pay {a} advance', 'bk.paying': 'Confirming payment...',
      'bk.total': 'Total', 'bk.adv': 'Advance now', 'bk.bal': 'Balance after setup', 'bk.details': 'Price details', 'bk.hide': 'Hide details',
      'bk.edit': 'Edit', 'bk.agree': 'By paying you agree to the cancellation and reschedule policy.',
      'err.date': 'Pick a free date on the calendar.', 'err.time': 'Pick the function time.', 'err.venue': 'Pick where the function is.', 'err.venue2': 'This theme does not fit that venue type. Pick another.',
      'err.area': 'Pick your area.', 'err.place': 'Add the venue name or street.', 'err.name': 'Add your name.', 'err.phone': 'Enter a 10-digit mobile number.', 'err.board': 'Add the name for the board.',
      'err.fix': 'Please fix the marked fields.',
      'cal.prev': 'Previous month', 'cal.next': 'Next month', 'cal.legend': 'Free, 1 slot left, full, closed',
      'done.title': 'Booking confirmed', 'done.sub': 'Your date is blocked. A copy is on WhatsApp.', 'done.id': 'Booking ID',
      'done.when': 'Function', 'done.setup': 'Setup', 'done.venue': 'Venue', 'done.paid': 'Advance paid', 'done.bal': 'Balance after setup', 'done.total': 'Total',
      'done.next': 'What happens next', 'done.n1': 'We WhatsApp you within an hour to check colours and the name spelling.',
      'done.n2': 'Two days before, we buy flowers and prepare materials. Your status changes to Materials ready.',
      'done.n3': 'On the day, the team leaves the studio at {t}. Setup runs {s} to {r}.', 'done.n4': 'Pay the balance by UPI or cash after you see the setup.',
      'done.track': 'Track your booking', 'done.home': 'Back to home', 'done.missing': 'We could not find this booking on this phone.',
      'tr.title': 'Track your booking', 'tr.sub': 'Enter the mobile number and booking ID from your receipt.', 'tr.id': 'Booking ID', 'tr.btn': 'Show status',
      'tr.notfound': 'No booking matches this number and ID. Check the ID on your receipt (it starts with TH-).', 'tr.team': 'Your team', 'tr.updated': 'Updated by the studio',
      'tr.try': 'Try with a sample booking', 'tr.cancelled': 'This booking was cancelled.', 'tr.quote': 'We are preparing a quote for your idea.',
      'idea.page': 'Share your own idea', 'idea.pagesub': 'Tell us what you have in mind. We send a price on WhatsApp, usually the same day. Nothing to pay now.',
      'idea.describe': 'Describe the decor', 'idea.describehelp': 'Colours, theme, size of the place, number of guests.', 'idea.budget': 'Budget', 'idea.date': 'Function date (if fixed)',
      'idea.send': 'Send my idea', 'idea.sent': 'Idea sent', 'idea.sentsub': 'We will WhatsApp you a price. Your reference number is {id}.',
      'about.title': 'How it works', 'pol.title': 'Policies', 'faq.page': 'Frequently asked questions',
      'occ.label': 'Function', 'venue.home': 'Home', 'venue.hall': 'Hall', 'venue.hotel': 'Hotel',
      'foot.links': 'Pages', 'footer.sample': 'Thoranam Decor Studio is a sample business for this demo.'
    },
    ta: {
      'skip': 'உள்ளடக்கத்துக்கு செல்ல', 'menu': 'Menu', 'close': 'மூடு', 'lang': 'English', 'lang.label': 'Read this site in English',
      'nav.home': 'முகப்பு', 'nav.themes': 'Themes', 'nav.idea': 'உங்க idea', 'nav.track': 'Booking நிலை', 'nav.about': 'எப்படி வேலை செய்யும்', 'nav.faq': 'கேள்விகள்', 'nav.policies': 'விதிமுறைகள்',
      'tag': 'விழா அலங்காரம், மதுரை',
      'hero.kicker': 'மதுரை மற்றும் சுற்றியுள்ள ஊர்களில் விழா அலங்காரம்',
      'hero.title': 'விருந்தினர் வருவதற்கு முன்னாடியே உங்க விழா அலங்காரம் ரெடி.',
      'hero.sub': 'பிறந்தநாள், baby shower, சீமந்தம், பெயர் சூட்டு விழா, சின்ன ரிசப்ஷன். Theme தேர்ந்தெடுங்க, தேதி பாருங்க, {pct}% advance கட்டி தேதியை உறுதி பண்ணுங்க.',
      'hero.cta': 'Themes பாருங்க', 'hero.cta2': 'தேதி பாருங்க',
      'hero.f1': 'வீடு, மண்டபம், ஹோட்டல்', 'hero.f2': 'ஒரு நாளைக்கு {max} விழா மட்டும்', 'hero.f3': 'கட்டுவதற்கு முன்னே முழு விலை',
      'occ.title': 'என்ன விழா?', 'occ.sub': 'ஒன்றை தொட்டு அதன் themes பாருங்க.',
      'sig.title': 'எங்க சிறப்பு themes', 'sig.sub': 'ஒவ்வொன்றிலும் என்ன இருக்கு, விலை எல்லாம் இங்கேயே. நிறம் மாற்ற கூடுதல் கட்டணம் இல்லை.', 'sig.all': 'எல்லா themes',
      'how.title': 'Booking எப்படி',
      'how.1': 'Theme, extras தேர்ந்தெடுங்க', 'how.1d': 'Photo, என்ன என்ன இருக்கு, travel சேர்த்து முழு விலை: யாரையும் கேட்காமலே பாருங்க.',
      'how.2': 'தேதி பார்த்து {pct}% கட்டுங்க', 'how.2d': 'ஒரு நாளைக்கு {max} விழா மட்டும் எடுப்போம். Advance கட்டினா தேதி உங்களுக்கு. மீதி அலங்காரம் முடிஞ்சதும்.',
      'how.3': 'நாங்க அலங்காரம், நீங்க கொண்டாட்டம்', 'how.3d': 'அன்னைக்கு team எங்கே இருக்குன்னு பாருங்க: பொருட்கள் ரெடி, வந்துட்டு இருக்காங்க, முடிஞ்சது.',
      'add.title': 'எந்த theme-க்கும் சேர்க்கலாம்', 'add.sub': 'Photo booth, welcome board, return gift இன்னும் நிறைய.',
      'area.title': 'நாங்க வர்ற இடங்கள்', 'area.sub': 'மதுரை நகருக்குள் travel இலவசம். வெளியே என்றால் fixed கட்டணம் quote-ல சேரும்.',
      'idea.title': 'Instagram-ல ஒரு அலங்காரம் பார்த்தீங்களா?', 'idea.sub': 'அந்த photo-வை உங்க budget, தேதியோட அனுப்புங்க. பெரும்பாலும் அன்னைக்கே விலை சொல்லுவோம்.', 'idea.cta': 'உங்க idea அனுப்புங்க',
      'visit.title': 'Studio & நேரம்', 'visit.addr': 'பைபாஸ் ரோடு, மதுரை', 'visit.sample': 'மாதிரி முகவரி', 'visit.hours': 'தினமும் காலை 9 முதல் இரவு 8 வரை', 'visit.setup': 'அலங்காரம் காலை 5 மணியிலிருந்து', 'visit.by': 'Studio-க்கு appointment-ல வாங்க: props, நிற மாதிரிகள் பார்க்கலாம்.',
      'faq.title': 'அடிக்கடி கேட்கும் கேள்விகள்', 'faq.all': 'எல்லா கேள்விகளும்',
      'wa': 'WhatsApp பண்ணுங்க', 'wa.note': 'On your own site this opens your WhatsApp.',
      'themes.title': 'எல்லா themes', 'themes.sub': 'விலையில் அலங்காரம், விழா முடிஞ்சதும் எடுப்பது, மதுரை நகருக்குள் travel எல்லாம் அடங்கும்.',
      'f.occ': 'விழா', 'f.budget': 'Budget', 'f.venue': 'இடம்', 'f.sort': 'வரிசை', 'f.all': 'எல்லாம்', 'f.any': 'எதுவும்',
      'b.u5': '₹5,000-க்கு கீழ்', 'b.5': '₹5,000 முதல் 10,000', 'b.10': '₹10,000 முதல் 20,000', 'b.20': '₹20,000-க்கு மேல்',
      's.feat': 'எங்க தேர்வு முதலில்', 's.low': 'விலை: குறைவு முதல்', 's.high': 'விலை: அதிகம் முதல்',
      'results': '{n} themes', 'results1': '1 theme', 'none': 'இந்த filter-க்கு theme இல்லை. வேற budget அல்லது இடம் பாருங்க.', 'clear': 'Filter நீக்கு',
      'from': 'முதல்', 'view': 'Theme பாருங்க',
      'd.inc': 'இதுல என்ன இருக்கு', 'd.backdrop': 'Backdrop', 'd.balloons': 'பலூன்', 'd.board': 'பெயர் பலகை', 'd.lights': 'லைட்', 'd.table': 'டேபிள் setup',
      'd.setup': 'அலங்கார நேரம்', 'd.hours': '{h} மணி நேரம், {c} பேர்', 'd.venues': 'எங்கே பண்ணலாம்', 'd.dates': 'அடுத்த 14 நாள்', 'd.datesub': 'Free தேதியை தொட்டு booking ஆரம்பிங்க.',
      'd.addons': 'சேர்க்கக்கூடிய add-ons', 'd.related': 'இன்னும் {o} themes', 'd.book': 'இந்த theme book பண்ணுங்க', 'd.colour': 'வேற நிறம் வேணுமா? Step 2-ல சொல்லுங்க, கூடுதல் கட்டணம் இல்லை.',
      'st.free': 'Free', 'st.last': '1 இடம் தான்', 'st.full': 'Full', 'st.closed': 'லீவு', 'st.soon': 'ரொம்ப சீக்கிரம்', 'st.past': '',
      'bk.title': '{t} book பண்ணுங்க', 'bk.step': 'Step {n} / 4',
      'bk.s1': 'தேதி & இடம்', 'bk.s2': 'Add-ons & உங்க idea', 'bk.s3': 'உங்க விவரம்', 'bk.s4': 'சரிபார்த்து கட்டுங்க',
      'bk.date': 'விழா தேதி', 'bk.time': 'விழா தொடங்கும் நேரம்', 'bk.timehelp': 'இதற்கு 30 நிமிடம் முன்னாடியே அலங்காரம் முடிச்சிடுவோம்.',
      'bk.venue': 'இடம் வகை', 'bk.area': 'பகுதி', 'bk.areahelp': 'நகருக்கு வெளியே என்றால் travel கட்டணம் சேரும்.', 'bk.place': 'மண்டபம் பெயர் / தெரு',
      'bk.placehelp': 'கதவு எண் அல்லது மண்டபம் பெயர். முழு முகவரி WhatsApp-ல உறுதி பண்ணுவோம்.',
      'bk.addons': 'Add-ons', 'bk.qty': 'எண்ணிக்கை', 'bk.notes': 'வேண்டிய நிறம் / மாற்றங்கள்', 'bk.noteshelp': 'உதாரணம்: pink-க்கு பதில் blue, white; தமிழில் பெயர் சேர்க்கவும்.',
      'bk.photo': 'மாதிரி படம் (விருப்பம்)', 'bk.photohelp': 'Instagram அல்லது Pinterest screenshot இருந்தா உங்க idea-வை சரியா பண்ண உதவும்.', 'bk.photorm': 'படத்தை நீக்கு',
      'bk.name': 'உங்க பெயர்', 'bk.phone': 'மொபைல் நம்பர்', 'bk.phonehelp': '10 இலக்கம். Updates இதுக்கு WhatsApp-ல வரும்.', 'bk.board': 'பலகையில் வர வேண்டிய பெயர்',
      'bk.boardhelp': 'எப்படி வரணுமோ அப்படியே. உதாரணம்: Happy 1st Birthday Kavin.', 'bk.wa': 'Updates WhatsApp-ல அனுப்புங்க',
      'bk.pay': 'கட்டும் முறை', 'bk.upi': 'UPI (GPay, PhonePe, Paytm)', 'bk.card': 'Debit / credit card', 'bk.nb': 'Net banking',
      'bk.demo': 'Demo: no payment is taken. On your own site this is a real UPI or card payment.',
      'bk.next': 'அடுத்து', 'bk.back': 'பின்னால்', 'bk.paybtn': '{a} advance கட்டுங்க', 'bk.paying': 'Payment உறுதி செய்கிறோம்...',
      'bk.total': 'மொத்தம்', 'bk.adv': 'இப்போ advance', 'bk.bal': 'அலங்காரம் முடிஞ்சதும் மீதி', 'bk.details': 'விலை விவரம்', 'bk.hide': 'மறை',
      'bk.edit': 'மாற்று', 'bk.agree': 'கட்டுவதன் மூலம் cancel, தேதி மாற்ற விதிமுறைகளை ஏற்கிறீர்கள்.',
      'err.date': 'Calendar-ல ஒரு free தேதி தேர்ந்தெடுங்க.', 'err.time': 'விழா நேரம் தேர்ந்தெடுங்க.', 'err.venue': 'விழா எங்கே என்று தேர்ந்தெடுங்க.', 'err.venue2': 'இந்த theme அந்த இடத்துக்கு பொருந்தாது. வேற ஒன்றை தேர்ந்தெடுங்க.',
      'err.area': 'உங்க பகுதியை தேர்ந்தெடுங்க.', 'err.place': 'மண்டபம் பெயர் அல்லது தெரு சேர்க்கவும்.', 'err.name': 'உங்க பெயரை சேர்க்கவும்.', 'err.phone': '10 இலக்க மொபைல் நம்பர் போடுங்க.', 'err.board': 'பலகைக்கான பெயரை சேர்க்கவும்.',
      'err.fix': 'குறிக்கப்பட்ட இடங்களை சரி பண்ணுங்க.',
      'cal.prev': 'முந்தைய மாதம்', 'cal.next': 'அடுத்த மாதம்', 'cal.legend': 'Free, 1 இடம் தான், Full, லீவு',
      'done.title': 'Booking உறுதி ஆச்சு', 'done.sub': 'உங்க தேதி உறுதி. ஒரு copy WhatsApp-ல வந்திருக்கும்.', 'done.id': 'Booking ID',
      'done.when': 'விழா', 'done.setup': 'அலங்காரம்', 'done.venue': 'இடம்', 'done.paid': 'கட்டிய advance', 'done.bal': 'அலங்காரம் முடிஞ்சதும் மீதி', 'done.total': 'மொத்தம்',
      'done.next': 'அடுத்து என்ன', 'done.n1': 'ஒரு மணி நேரத்துக்குள் WhatsApp-ல நிறம், பெயர் spelling சரிபார்ப்போம்.',
      'done.n2': 'இரண்டு நாள் முன்னாடி பூ வாங்கி பொருட்கள் தயார் செய்வோம். நிலை "பொருட்கள் ரெடி" என மாறும்.',
      'done.n3': 'அன்னைக்கு team {t}-க்கு studio-விலிருந்து கிளம்பும். அலங்காரம் {s} முதல் {r} வரை.', 'done.n4': 'அலங்காரம் பார்த்த பிறகு மீதியை UPI அல்லது cash-ல கட்டுங்க.',
      'done.track': 'Booking நிலை பாருங்க', 'done.home': 'முகப்புக்கு', 'done.missing': 'இந்த booking இந்த phone-ல இல்லை.',
      'tr.title': 'Booking நிலை', 'tr.sub': 'Receipt-ல உள்ள மொபைல் நம்பர், booking ID போடுங்க.', 'tr.id': 'Booking ID', 'tr.btn': 'நிலை பாருங்க',
      'tr.notfound': 'இந்த நம்பர், ID-க்கு booking இல்லை. Receipt-ல உள்ள ID சரிபாருங்க (TH- என்று தொடங்கும்).', 'tr.team': 'உங்க team', 'tr.updated': 'Studio update செய்தது',
      'tr.try': 'ஒரு மாதிரி booking-ல பாருங்க', 'tr.cancelled': 'இந்த booking cancel ஆகிவிட்டது.', 'tr.quote': 'உங்க idea-க்கு விலை தயார் செய்கிறோம்.',
      'idea.page': 'உங்க சொந்த idea', 'idea.pagesub': 'என்ன மனசுல இருக்குன்னு சொல்லுங்க. பெரும்பாலும் அன்னைக்கே WhatsApp-ல விலை அனுப்புவோம். இப்போ எதுவும் கட்ட வேண்டாம்.',
      'idea.describe': 'அலங்காரத்தை விவரிங்க', 'idea.describehelp': 'நிறம், theme, இடத்தின் அளவு, எத்தனை பேர் வருவாங்க.', 'idea.budget': 'Budget', 'idea.date': 'விழா தேதி (முடிவானா)',
      'idea.send': 'என் idea அனுப்பு', 'idea.sent': 'Idea அனுப்பியாச்சு', 'idea.sentsub': 'WhatsApp-ல விலை அனுப்புவோம். உங்க reference எண் {id}.',
      'about.title': 'எப்படி வேலை செய்யும்', 'pol.title': 'விதிமுறைகள்', 'faq.page': 'அடிக்கடி கேட்கும் கேள்விகள்',
      'occ.label': 'விழா', 'venue.home': 'வீடு', 'venue.hall': 'மண்டபம்', 'venue.hotel': 'ஹோட்டல்',
      'foot.links': 'பக்கங்கள்', 'footer.sample': 'Thoranam Decor Studio இந்த demo-வுக்கான மாதிரி business.'
    }
  };

  var FAQ = [
    { q: 'How early do you come to set up?', ta_q: 'அலங்காரத்துக்கு எவ்வளவு முன்னாடி வருவீங்க?',
      a: 'Each theme shows its setup time. We plan to finish 30 minutes before your function starts, so for a 10 AM seemantham with a 3.5 hour setup, the team starts at 6 AM.',
      ta_a: 'ஒவ்வொரு theme-லயும் அலங்கார நேரம் இருக்கு. விழா தொடங்க 30 நிமிடம் முன்னாடி முடிப்போம். காலை 10 மணி சீமந்தத்துக்கு 3.5 மணி நேர setup என்றால் team காலை 6 மணிக்கு ஆரம்பிக்கும்.' },
    { q: 'Can I change the colours?', ta_q: 'நிறம் மாற்றலாமா?',
      a: 'Yes, at no extra cost, if you tell us at least 3 days before. Write it in step 2 of the booking or on WhatsApp.',
      ta_a: 'மாற்றலாம், கூடுதல் கட்டணம் இல்லை. குறைந்தது 3 நாள் முன்னாடி சொல்லுங்க. Booking step 2-ல அல்லது WhatsApp-ல எழுதுங்க.' },
    { q: 'Are the flowers fresh?', ta_q: 'பூ fresh-ஆ இருக்குமா?',
      a: 'Seemantham, valaikappu and naming themes use fresh marigold and jasmine bought at Mattuthavani market early on the function day.',
      ta_a: 'சீமந்தம், வளைகாப்பு, பெயர் சூட்டு themes-க்கு விழா அன்னைக்கு காலையிலேயே மாட்டுத்தாவணி மார்க்கெட்டில் வாங்கிய சாமந்தி, மல்லிகை.' },
    { q: 'Do you come outside Madurai?', ta_q: 'மதுரைக்கு வெளியே வருவீங்களா?',
      a: 'Yes: Thirumangalam, Melur, Sholavandan, Vadipatti, Usilampatti, Virudhunagar, Dindigul and Sivaganga. The travel charge is shown before you pay.',
      ta_a: 'வருவோம்: திருமங்கலம், மேலூர், சோழவந்தான், வாடிப்பட்டி, உசிலம்பட்டி, விருதுநகர், திண்டுக்கல், சிவகங்கை. Travel கட்டணம் கட்டுவதற்கு முன்னே தெரியும்.' },
    { q: 'Who removes the decor after the function?', ta_q: 'விழா முடிஞ்சதும் அலங்காரத்தை யார் எடுப்பாங்க?',
      a: 'We do, the same night or the next morning, included in the price. Fresh flowers and balloons stay with you if you want them.',
      ta_a: 'நாங்களே அன்னைக்கு இரவு அல்லது மறுநாள் காலை எடுப்போம், விலையில் அடங்கும். பூ, பலூன் வேணும்னா நீங்களே வைச்சுக்கலாம்.' },
    { q: 'My hall has its own decorator. Can you still come?', ta_q: 'மண்டபத்துக்கு சொந்த decorator இருக்கு. நீங்க வரலாமா?',
      a: 'Many halls allow outside decor for a small entry fee paid to the hall. Ask the hall first; we can call them for you.',
      ta_a: 'பல மண்டபங்களில் சின்ன entry fee கட்டி வெளி decor பண்ணலாம். முதல்ல மண்டபத்தில் கேளுங்க; நாங்களும் பேசிக்கொள்வோம்.' },
    { q: 'How do I pay?', ta_q: 'எப்படி பணம் கட்டுவது?',
      a: '{pct}% advance online to block the date. The balance by UPI or cash after the setup is done and you have seen it.',
      ta_a: 'தேதியை உறுதி செய்ய {pct}% advance online. மீதியை அலங்காரம் முடிஞ்சு பார்த்த பிறகு UPI அல்லது cash.' }
  ];

  window.TH = {
    img: img, iso: iso, today: today, addDays: addDays, parse: parse, dayDiff: dayDiff, money: money, fmtDate: fmtDate, fmtTime: fmtTime, toMin: toMin,
    OCCASIONS: OCCASIONS, BUDGET: BUDGET, VENUES: VENUES, ZONES: ZONES, STATUSES: STATUSES, FAQ: FAQ, T: T, DEFAULT_SETTINGS: DEFAULT_SETTINGS,
    themes: themes, theme: theme, addons: addons, addon: addon, areas: areas, area: area, occasion: occasion,
    setThemeEdit: setThemeEdit, setAddonEdit: setAddonEdit, settings: settings, saveSettings: saveSettings,
    quote: quote, allBookings: allBookings, booking: booking, patch: patch, addBooking: addBooking, newId: newId,
    blocked: blocked, setBlocked: setBlocked, dayState: dayState, slotsLeft: slotsLeft, countOn: countOn, isActive: isActive,
    schedule: schedule, checklist: checklist, load: load, save: save, clearAll: clearAll
  };
})();
