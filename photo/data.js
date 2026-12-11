/* Ponoli Studio demo: shared data and storage for the customer site (index.html) and the owner's view (owner.html).
   Everything the owner changes (prices, hidden packages, blocked dates, settings, status, payments) is kept in localStorage
   under "ponoli.v1.*" and read by both pages. Seed dates are relative to today so the demo never looks stale. */
(function () {
  "use strict";
  var KEY = "ponoli.v1.";

  /* ---------- dates ---------- */
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function iso(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function parse(s) { var p = String(s).split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addDays(s, n) { var d = parse(s); d.setDate(d.getDate() + n); return iso(d); }
  function diffDays(a, b) { return Math.round((parse(a) - parse(b)) / 864e5); }
  var TODAY = iso(new Date());
  function rel(n) { return addDays(TODAY, n); }
  function weekStart(s) { var d = parse(s); var w = (d.getDay() + 6) % 7; d.setDate(d.getDate() - w); return iso(d); }

  /* ---------- storage ---------- */
  function load(k, def) { try { var v = localStorage.getItem(KEY + k); return v ? JSON.parse(v) : def; } catch (e) { return def; } }
  function save(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (e) {} }
  function ovr() { var o = load("ovr", {}); o.bk = o.bk || {}; o.pkg = o.pkg || {}; o.add = o.add || {}; o.set = o.set || {}; return o; }
  function saveOvr(o) { save("ovr", o); }

  /* ---------- photos: key -> [unsplash id, height at width 800] ---------- */
  var PH = {
    wHero: ["1764286954620-28029fbae9b6", 533], wReady: ["1679937698873-6065742c8d32", 533],
    wHomam: ["1654156577076-e0350ba86cc1", 1200], wThamb: ["1654157085616-cd80ec5fca2f", 534],
    wSaree: ["1678705730064-a7ecbab4b3fb", 1199], wPink: ["1617627143750-d86bc21e42bb", 1200],
    wGarland: ["1671852781674-c7dca34a1964", 1200], wCrown: ["1597157639073-69284dc0fdaf", 531],
    wHenna: ["1621801306185-8c0ccf9c8eb8", 533], wHenna2: ["1686865604150-43f95d61416c", 533],
    wCanopy: ["1587271636175-90d58cdad458", 533], wRecep: ["1779475559689-a19f9c339352", 1203],
    wLights: ["1574482211311-45a2169db57c", 531],
    nPowder: ["1681717166573-f71589207785", 1200], nGarland: ["1681717075175-19feb7a6f664", 1202],
    nGroup: ["1681717165154-00750796278c", 532], nChair: ["1698460918119-7359a8a945a0", 533],
    pNight: ["1678705902081-5d55ab847046", 534], pCasual: ["1674579097132-7ff78e832346", 534],
    pHeritage: ["1674579056439-715eff820234", 534], pBoat: ["1774814319627-6b105a4dbf03", 1067],
    pTrad: ["1774814328175-86c1ed4949e6", 1067], pGolden: ["1496602910407-bacda74a0fe4", 572],
    pSil: ["1615966650071-855b15f29ad1", 481],
    mGold: ["1788067694849-91b88f7f4bc3", 1073], mCream: ["1788067694844-7fb19b086568", 1077],
    mField: ["1739287376717-91c8f1fe89c1", 533], mTree: ["1709823150938-7897d31da66c", 1200],
    mHands: ["1711313530954-39421910bc82", 1200], mBw: ["1711313527440-a3ec2108a5b5", 533],
    bBlanket: ["1773243086631-962baefccd8a", 533], bBlanketP: ["1773243086679-20c427d28092", 1200],
    bCap: ["1604917621956-10dfa7cce2e7", 1283], bFeet: ["1510154221590-ff63e90a136f", 533],
    bMother: ["1773243086577-5a98bc868a2f", 533], bParent: ["1773243086564-a444f7d8a61b", 533],
    bNest: ["1765353225650-2280f21cb79e", 533], bHand: ["1582486225644-aeacf6aa0b1b", 1200],
    dToddler: ["1516668557604-c8e814fdb184", 450], dKids: ["1765530950709-67e6af4ce3ad", 1200],
    dBlow: ["1608790672275-309c02d888ff", 1199], dBalloons: ["1530103862676-de8c9debad1d", 534],
    dHats: ["1509666537727-9154b6962292", 533], dCake: ["1464349153735-7db50ed83c84", 481],
    xTemple: ["1582510003544-4d00b7f74220", 533], xCamera: ["1502982720700-bfff97f2ecac", 533],
    xAlbum: ["1571502189597-d7d3a0f114fd", 534]
  };
  function img(k, w) { return "https://images.unsplash.com/photo-" + PH[k][0] + "?w=" + (w || 800) + "&q=70"; }
  function imgH(k, w) { return Math.round(PH[k][1] * (w || 800) / 800); }

  /* ---------- catalogue ---------- */
  var EVENTS = [
    { id: "wedding", en: "Wedding", ta: "கல்யாணம்", cover: "wHero", line: "Muhurtham, nalangu, reception", lineTa: "முகூர்த்தம், நலங்கு, ரிசப்ஷன்" },
    { id: "prewedding", en: "Pre-wedding", ta: "ப்ரீ-வெட்டிங்", cover: "pBoat", line: "Kallanai, Mukkombu, Rockfort lanes", lineTa: "கல்லணை, முக்கொம்பு, மலைக்கோட்டை தெருக்கள்" },
    { id: "maternity", en: "Maternity", ta: "மெட்டர்னிட்டி", cover: "mGold", line: "Studio sessions and valaikaappu", lineTa: "ஸ்டுடியோ ஷூட், வளைகாப்பு" },
    { id: "newborn", en: "Newborn", ta: "குழந்தை", cover: "bBlanket", line: "Home sessions and naming day", lineTa: "வீட்டில் ஷூட், பெயர் சூட்டு விழா" },
    { id: "birthday", en: "Birthday", ta: "பிறந்தநாள்", cover: "dToddler", line: "First birthdays and kids' parties", lineTa: "முதல் பிறந்தநாள், குழந்தைகள் பார்ட்டி" }
  ];

  var STORIES = [
    { id: "divya-karthik", ev: "wedding", title: "Divya & Karthik", place: "Srirangam", pkg: "wed-story",
      text: "A temple-town wedding that began before sunrise: homam smoke, thamboolam plates, and a reception under string lights.",
      textTa: "சூரியன் உதிக்கும் முன் தொடங்கிய ஸ்ரீரங்கம் கல்யாணம்: ஹோமப் புகை, தாம்பூலத் தட்டுகள், விளக்குகளின் கீழ் ரிசப்ஷன்.",
      frames: [["wReady", "Getting ready, 4:50 AM"], ["wHomam", "Homam, 6:12 AM"], ["wThamb", "Thamboolam"], ["wSaree", "Mandapam steps"], ["wCrown", "Hands, after the knot"], ["wLights", "Reception lawn, 7:40 PM"]] },
    { id: "nandhini-arun", ev: "wedding", title: "Nandhini & Arun", place: "Thillai Nagar", pkg: "wed-twoday",
      text: "Two days: a nalangu full of turmeric and teasing, then the muhurtham the next morning.",
      textTa: "இரண்டு நாள்: மஞ்சளும் கிண்டலும் நிறைந்த நலங்கு, மறுநாள் காலை முகூர்த்தம்.",
      frames: [["nPowder", "Nalangu, 5:10 PM"], ["nGroup", "Nalangu, family"], ["nGarland", "Garland, before the games"], ["nChair", "Waiting"], ["wHero", "Muhurtham, 7:05 AM"], ["wHenna", "Mehendi detail"]] },
    { id: "meena-prakash", ev: "wedding", title: "Meenakshi & Prakash", place: "Woraiyur", pkg: "wed-classic",
      text: "A one-day wedding covered by two photographers: one for the rituals, one for the faces around them.",
      textTa: "இரண்டு போட்டோகிராபர்களுடன் ஒரு நாள் கல்யாணம்: ஒருவர் சடங்குகளுக்கு, ஒருவர் சுற்றியிருக்கும் முகங்களுக்கு.",
      frames: [["wGarland", "Malai maatral"], ["wPink", "Bride, courtyard"], ["wHenna2", "Mehendi"], ["wCanopy", "Mandapam"], ["wRecep", "Reception, 8:15 PM"], ["wHenna", "Hands"]] },
    { id: "swetha-vignesh", ev: "prewedding", title: "Swetha & Vignesh", place: "Mukkombu", pkg: "pre-film",
      text: "An evening on the Kaveri: a boat at sunset, a walk through the trees, and the last light on the water.",
      textTa: "காவிரியில் ஒரு மாலை: சூரிய அஸ்தமனத்தில் படகு, மரங்களுக்கு நடுவே நடை, தண்ணீரில் கடைசி வெளிச்சம்.",
      frames: [["pBoat", "Kaveri, 5:55 PM"], ["pGolden", "Golden hour"], ["pSil", "Last light"], ["pTrad", "Second outfit"]] },
    { id: "harini-sanjay", ev: "prewedding", title: "Harini & Sanjay", place: "Rockfort lanes", pkg: "pre-half",
      text: "Four hours in the old town: carved pillars in the morning, a quiet street after dark.",
      textTa: "பழைய நகரில் நான்கு மணி நேரம்: காலையில் சிற்பத் தூண்கள், இரவில் அமைதியான தெரு.",
      frames: [["pHeritage", "Old pillars, 7:20 AM"], ["pCasual", "Close"], ["pNight", "After dark"]] },
    { id: "kavya", ev: "maternity", title: "Kavya's valaikaappu", place: "Ponnagar", pkg: "mat-valai",
      text: "Bangles, two sarees and a garden behind the house, the week before the baby came home.",
      textTa: "வளையல்கள், இரண்டு புடவைகள், வீட்டுக்குப் பின்னால் ஒரு தோட்டம்.",
      frames: [["mGold", "Valaikaappu, bangles"], ["mCream", "Second saree"], ["mTree", "Garden"], ["mField", "Last light"]] },
    { id: "janani", ev: "maternity", title: "Janani, studio session", place: "Our studio", pkg: "mat-studio",
      text: "Two hours under one soft key light at the studio, in colour and in black and white.",
      textTa: "ஸ்டுடியோவில் இரண்டு மணி நேரம், கலரிலும் கருப்பு வெள்ளையிலும்.",
      frames: [["mHands", "Studio, key light"], ["mBw", "Black and white"]] },
    { id: "aadhya", ev: "newborn", title: "Baby Aadhya, 9 days", place: "K.K. Nagar", pkg: "nb-home",
      text: "A slow morning at home, with breaks for every feed. Wraps and props came with us.",
      textTa: "வீட்டில் ஒரு நிதானமான காலை, ஒவ்வொரு பால் ஊட்டலுக்கும் இடைவேளை.",
      frames: [["bBlanket", "Asleep, 10:20 AM"], ["bCap", "Knit cap"], ["bFeet", "Tiny feet"], ["bHand", "Holding on"], ["bBlanketP", "Wrapped"]] },
    { id: "ishaan", ev: "newborn", title: "Ishaan's naming day", place: "Thiruverumbur", pkg: "nb-naming",
      text: "The quiet hour before the guests, then the cradle ceremony.",
      textTa: "விருந்தினர்கள் வருவதற்கு முன் அமைதியான ஒரு மணி நேரம், பிறகு தொட்டில் விழா.",
      frames: [["bMother", "Amma, by the window"], ["bParent", "Appa"], ["bNest", "Before the guests"]] },
    { id: "yazhini", ev: "birthday", title: "Yazhini turns one", place: "Tennur", pkg: "bd-first",
      text: "One candle, a room of balloons, and two cousins in party hats.",
      textTa: "ஒரு மெழுகுவர்த்தி, பலூன் நிறைந்த அறை, பார்ட்டி தொப்பியில் இரண்டு கஸின்கள்.",
      frames: [["dToddler", "One candle"], ["dBalloons", "Before the guests"], ["dHats", "Party hats"], ["dCake", "The cake"]] },
    { id: "arjun", ev: "birthday", title: "Arjun's fifth", place: "K.K. Nagar", pkg: "bd-photo",
      text: "A backyard party, photographed in three hours.",
      textTa: "வீட்டு முற்றத்தில் ஒரு பார்ட்டி, மூன்று மணி நேரத்தில்.",
      frames: [["dKids", "The party"], ["dBlow", "Blow"]] }
  ];

  /* Packages. ph = photographers, hrs = hours on the main day, lay/mini = albums, fns = extra wedding functions included. */
  var PKGS = [
    { id: "wed-classic", ev: "wedding", name: "Muhurtham Classic", price: 42000, video: false, ph: 2, hrs: 8, drone: false, lay: 1, mini: 0, fns: [], cover: "wGarland", frames: ["wGarland", "wPink", "wCanopy"],
      blurb: "Complete photo coverage of the muhurtham day.", blurbTa: "முகூர்த்த நாள் முழுவதும் போட்டோ கவரேஜ்.",
      inc: ["1 candid and 1 traditional photographer", "Muhurtham day, up to 8 hours", "450+ edited photos in an online gallery", "1 layflat album, 40 pages"] },
    { id: "wed-story", ev: "wedding", name: "Muhurtham Full Story", price: 98000, video: true, ph: 2, hrs: 10, drone: true, lay: 1, mini: 1, fns: [], cover: "wHomam", frames: ["wHomam", "wReady", "wLights"],
      blurb: "Photo and film of the whole day, with drone shots.", blurbTa: "முழு நாளுக்கும் போட்டோ, வீடியோ, ட்ரோன் ஷாட்கள்.",
      inc: ["2 photographers and 1 cinematographer", "Muhurtham day, up to 10 hours", "600+ edited photos and the full traditional video", "4-minute highlight film", "Drone shots where the venue allows", "1 layflat album and 1 parents' mini album"] },
    { id: "wed-twoday", ev: "wedding", name: "Two-Day Wedding", price: 158000, video: true, ph: 3, hrs: 12, drone: true, lay: 2, mini: 1, fns: ["nalangu", "reception"], cover: "nPowder", frames: ["nPowder", "wHero", "nGroup"],
      blurb: "Nalangu and reception on the eve, muhurtham the next day.", blurbTa: "முந்தைய நாள் நலங்கு, ரிசப்ஷன்; மறுநாள் முகூர்த்தம்.",
      inc: ["3 photographers and a 2-person video team", "Nalangu and reception on the eve", "Muhurtham day, up to 12 hours", "900+ edited photos, full video and a 6-minute film", "Drone shots where the venue allows", "2 layflat albums and 1 parents' mini album"] },
    { id: "pre-half", ev: "prewedding", name: "Pre-wedding Half Day", price: 16000, video: false, ph: 1, hrs: 4, drone: false, lay: 0, mini: 0, fns: [], cover: "pHeritage", frames: ["pHeritage", "pCasual", "pNight"],
      blurb: "One location, one morning or evening, one outfit change.", blurbTa: "ஒரு இடம், ஒரு காலை அல்லது மாலை, ஒரு உடை மாற்றம்.",
      inc: ["1 photographer, 4 hours", "1 location in or around Trichy", "1 outfit change", "60 edited photos"] },
    { id: "pre-film", ev: "prewedding", name: "Pre-wedding Film", price: 36000, video: true, ph: 1, hrs: 6, drone: true, lay: 0, mini: 0, fns: [], cover: "pBoat", frames: ["pBoat", "pGolden", "pSil"],
      blurb: "Photos and a short film across two locations.", blurbTa: "இரண்டு இடங்களில் போட்டோக்களும் ஒரு சின்ன படமும்.",
      inc: ["1 photographer and 1 cinematographer, 6 hours", "2 locations, for example Mukkombu and Rockfort lanes", "90 edited photos", "60-second reel and 3-minute film", "Drone shots where allowed"] },
    { id: "mat-studio", ev: "maternity", name: "Maternity Studio Session", price: 9500, video: false, ph: 1, hrs: 2, drone: false, lay: 0, mini: 0, fns: [], cover: "mHands", frames: ["mHands", "mBw", "mTree"],
      blurb: "Two calm hours at our Thillai Nagar studio.", blurbTa: "எங்கள் தில்லை நகர் ஸ்டுடியோவில் நிதானமான இரண்டு மணி நேரம்.",
      inc: ["2 hours at our studio", "2 gowns from our wardrobe", "Partner and family frames", "30 edited photos"] },
    { id: "mat-valai", ev: "maternity", name: "Valaikaappu Coverage", price: 22000, video: true, ph: 1, hrs: 4, drone: false, lay: 0, mini: 1, fns: [], cover: "mGold", frames: ["mGold", "mCream", "mField"],
      blurb: "Valaikaappu or seemantham at home or a hall.", blurbTa: "வீட்டிலோ ஹாலிலோ வளைகாப்பு, சீமந்தம்.",
      inc: ["1 photographer and 1 videographer, 4 hours", "Full video and a 2-minute highlight", "200+ edited photos", "Parents' mini album"] },
    { id: "nb-home", ev: "newborn", name: "Newborn Home Session", price: 12000, video: false, ph: 1, hrs: 3, drone: false, lay: 0, mini: 0, fns: [], cover: "bBlanket", frames: ["bBlanket", "bCap", "bFeet"],
      blurb: "At your home, 5 to 15 days after birth.", blurbTa: "பிறந்து 5 முதல் 15 நாட்களுக்குள், உங்கள் வீட்டிலேயே.",
      inc: ["3 hours at your home, with breaks for feeds", "Wraps and props we bring, washed for every baby", "25 edited photos"] },
    { id: "nb-naming", ev: "newborn", name: "Naming Ceremony", price: 15000, video: true, ph: 1, hrs: 3, drone: false, lay: 0, mini: 0, fns: [], cover: "bMother", frames: ["bMother", "bParent", "bNest"],
      blurb: "Thottil and naming ceremony, photo and video.", blurbTa: "தொட்டில், பெயர் சூட்டு விழா: போட்டோ, வீடியோ.",
      inc: ["1 photographer and 1 videographer, 3 hours", "150+ edited photos", "2-minute film"] },
    { id: "bd-first", ev: "birthday", name: "First Birthday", price: 24000, video: true, ph: 1, hrs: 4, drone: false, lay: 0, mini: 1, fns: [], cover: "dToddler", frames: ["dToddler", "dHats", "dCake"],
      blurb: "Cake, games and family portraits, with a short film.", blurbTa: "கேக், விளையாட்டு, குடும்பப் படங்கள், ஒரு சின்ன படம்.",
      inc: ["1 photographer and 1 videographer, 4 hours", "Cake cutting, games and family portraits", "2-minute highlight film", "Mini album, 30 pages"] },
    { id: "bd-photo", ev: "birthday", name: "Birthday, Photo Only", price: 8500, video: false, ph: 1, hrs: 3, drone: false, lay: 0, mini: 0, fns: [], cover: "dKids", frames: ["dKids", "dBlow", "dBalloons"],
      blurb: "A photographer for the party, three hours.", blurbTa: "பார்ட்டிக்கு ஒரு போட்டோகிராபர், மூன்று மணி நேரம்.",
      inc: ["1 photographer, 3 hours", "Cake cutting and family portraits", "120+ edited photos"] }
  ];

  var RULES = {
    wedding: { ph: [1, 4], hrs: [6, 14], drone: true, fns: true, gal: "galleryWed" },
    prewedding: { ph: [1, 2], hrs: [3, 8], drone: true, gal: "gallerySmall" },
    maternity: { ph: [1, 2], hrs: [2, 5], drone: false, gal: "gallerySmall" },
    newborn: { ph: [1, 2], hrs: [2, 5], drone: false, gal: "gallerySmall" },
    birthday: { ph: [1, 2], hrs: [2, 6], drone: true, gal: "gallerySmall" }
  };

  var ADDONS = { phWed: 9000, phOther: 5000, hrWed: 3000, hrOther: 1500, vidWed: 32000, vidOther: 9000, drone: 12000,
    lay: 16000, mini: 6500, nalangu: 10000, nichayam: 18000, mappillai: 8000, reception: 24000, led: 14000, live: 7500, travel: 3500 };
  var ADDON_LABELS = {
    phWed: "Extra photographer, wedding", phOther: "Extra photographer, other shoots", hrWed: "Extra hour, wedding", hrOther: "Extra hour, other shoots",
    vidWed: "Add video, wedding", vidOther: "Add video, other shoots", drone: "Drone", lay: "Layflat album 12x36, 40 pages", mini: "Parents' mini album",
    nalangu: "Nalangu", nichayam: "Nichayathartham", mappillai: "Mappillai azhaippu", reception: "Reception", led: "Live LED screen", live: "Live stream", travel: "Travel outside Trichy"
  };

  var FNS = [
    { id: "nalangu", en: "Nalangu", ta: "நலங்கு", day: -1, t: "16:00" },
    { id: "nichayam", en: "Nichayathartham", ta: "நிச்சயதார்த்தம்", day: -1, t: "10:00" },
    { id: "mappillai", en: "Mappillai azhaippu", ta: "மாப்பிள்ளை அழைப்பு", day: -1, t: "18:00" },
    { id: "reception", en: "Reception", ta: "ரிசப்ஷன்", day: -1, t: "18:30" }
  ];
  var EXTRAS = [
    { id: "led", en: "Live LED screen at the hall", ta: "ஹாலில் லைவ் LED ஸ்கிரீன்" },
    { id: "live", en: "Live stream for relatives abroad", ta: "வெளிநாட்டு உறவினர்களுக்கு லைவ் ஸ்ட்ரீம்" }
  ];

  var AREAS = ["Thillai Nagar", "Srirangam", "K.K. Nagar", "Cantonment", "Woraiyur", "Tennur", "Puthur", "Ponnagar", "Palakkarai",
    "Main Guard Gate", "Ariyamangalam", "Thiruverumbur", "Karumandapam", "Mannachanallur", "Samayapuram", "Lalgudi"];
  var OUTSIDE = "Outside Trichy";

  var SETTINGS = { adv: 25, smallPerDay: 2, pickLimit: 10, hoursWeek: "10:00 am to 7:00 pm", hoursSun: "By appointment",
    areasOff: [], outside: true, galleryWed: 21, gallerySmall: 10 };

  var STATUS = [
    { en: "Booked", ta: "புக் ஆனது", d: "Your date is blocked for you.", dTa: "உங்கள் தேதி உங்களுக்காக உறுதி செய்யப்பட்டது." },
    { en: "Shoot done", ta: "ஷூட் முடிந்தது", d: "Every card is backed up twice the same night.", dTa: "அன்று இரவே எல்லா கார்டுகளும் இரண்டு இடத்தில் பேக்அப்." },
    { en: "Photos being edited", ta: "படங்கள் எடிட் ஆகின்றன", d: "Colour and retouching, frame by frame.", dTa: "ஒவ்வொரு ஃப்ரேமாக கலர், ரீடச்." },
    { en: "Online gallery ready", ta: "Online gallery தயார்", d: "Open the gallery and heart your album photos.", dTa: "Gallery-ஐத் திறந்து ஆல்பத்துக்கான படங்களைத் தேர்ந்தெடுங்கள்." },
    { en: "Album printed", ta: "ஆல்பம் பிரிண்ட் ஆனது", d: "We call you to fix a time to collect or deliver.", dTa: "பெற்றுக்கொள்ளும் நேரத்தை முடிவு செய்ய அழைப்போம்." },
    { en: "Delivered", ta: "கொடுக்கப்பட்டது", d: "Albums, films and full-size photos handed over.", dTa: "ஆல்பம், வீடியோ, முழு அளவு படங்கள் கொடுக்கப்பட்டன." }
  ];

  /* ---------- live values with the owner's overrides ---------- */
  function settings() { return Object.assign({}, SETTINGS, ovr().set); }
  function addons() { return Object.assign({}, ADDONS, ovr().add); }
  function pkgs() {
    var o = ovr().pkg;
    return PKGS.map(function (p) { var x = Object.assign({}, p), v = o[p.id] || {}; if (v.price != null) x.price = v.price; x.hidden = !!v.hidden; x.basePrice = p.price; return x; });
  }
  function pkg(id) { var l = pkgs(); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
  function ev(id) { for (var i = 0; i < EVENTS.length; i++) if (EVENTS[i].id === id) return EVENTS[i]; return EVENTS[0]; }
  function story(id) { for (var i = 0; i < STORIES.length; i++) if (STORIES[i].id === id) return STORIES[i]; return null; }
  function areas() { var s = settings(); var l = AREAS.filter(function (a) { return s.areasOff.indexOf(a) < 0; }); if (s.outside) l.push(OUTSIDE); return l; }

  function defaultCfg(p) { return { video: p.video, ph: p.ph, hrs: p.hrs, drone: p.drone, lay: p.lay, mini: p.mini, fns: p.fns.slice(), ex: [] }; }
  function round100(n) { return Math.round(n / 100) * 100; }

  /* Price of a package as configured. Lines carry a key so each page can label them in its own language. */
  function price(p, cfg, area, A, S) {
    A = A || addons(); S = S || settings();
    var wed = p.ev === "wedding", lines = [{ k: "base", amt: p.price }];
    function add(k, n, unit) { if (n) lines.push({ k: k, n: n, amt: n * unit }); }
    add("ph", cfg.ph - p.ph, wed ? A.phWed : A.phOther);
    add("hrs", cfg.hrs - p.hrs, wed ? A.hrWed : A.hrOther);
    if (cfg.video !== p.video) add("video", cfg.video ? 1 : -1, wed ? A.vidWed : A.vidOther);
    if (cfg.drone !== p.drone) add("drone", cfg.drone ? 1 : -1, A.drone);
    add("lay", cfg.lay - p.lay, A.lay);
    add("mini", cfg.mini - p.mini, A.mini);
    FNS.forEach(function (f) {
      var has = cfg.fns.indexOf(f.id) >= 0, inc = p.fns.indexOf(f.id) >= 0;
      if (has !== inc) lines.push({ k: "fn", id: f.id, n: has ? 1 : -1, amt: (has ? 1 : -1) * A[f.id] });
    });
    (cfg.ex || []).forEach(function (x) { lines.push({ k: "ex", id: x, n: 1, amt: A[x] }); });
    if (area === OUTSIDE) lines.push({ k: "travel", n: 1, amt: A.travel });
    var total = lines.reduce(function (s, l) { return s + l.amt; }, 0);
    total = Math.max(total, round100(p.price * 0.4));
    var adv = round100(total * S.adv / 100);
    return { lines: lines, total: total, advance: adv, balance: total - adv, pct: S.adv };
  }

  /* ---------- seed bookings ---------- */
  /* [id, day offset, created days before today (positive = past), name, partner or child, phone tail, area, venue, package, cfg patch, status, start time, selection sent (days ago)] */
  var SEED_ROWS = [
    ["PN-23388", -470, 520, "Ramya Kumar", "", "2284", "Thiruverumbur", "Home, Thiruverumbur", "mat-valai", null, 5, "10:00"],
    ["PN-23412", -412, 520, "Divya Rajan", "Karthik S", "1121", "Srirangam", "Sri Ranga Vilas Mahal", "wed-story", { fns: ["nalangu"] }, 5, "06:00", 380],
    ["PN-24006", -64, 170, "Revathi Balu", "Balaji M", "3307", "Cantonment", "Kaveri Hall", "wed-classic", null, 5, "07:30", 40],
    ["PN-24018", -50, 75, "Divya Rajan", "", "1121", "Thillai Nagar", "Ponoli Studio", "mat-studio", null, 5, "11:00"],
    ["PN-24031", -40, 150, "Abirami Sekar", "Dinesh R", "4472", "K.K. Nagar", "Annai Thirumana Mandapam", "wed-story", null, 4, "06:30", 14],
    ["PN-24044", -30, 140, "Jennifer Mary", "Antony Raj", "5190", "Cantonment", "Parish hall, Cantonment", "wed-story", { fns: ["reception"] }, 3, "10:30", 3],
    ["PN-24052", -24, 130, "Nandhini Arun", "Arun Kumar", "4417", "Thillai Nagar", "Lakshmi Narayana Mahal", "wed-twoday", null, 3, "07:00"],
    ["PN-24058", -22, 60, "Swetha Ramesh", "Vignesh P", "6631", "Srirangam", "Mukkombu and Kallanai", "pre-film", null, 3, "16:30"],
    ["PN-24063", -16, 110, "Meenakshi Sundar", "Prakash V", "7025", "Woraiyur", "Sri Kamatchi Mahal", "wed-classic", null, 2, "06:00"],
    ["PN-24071", -12, 40, "Janani Mohan", "", "2468", "Ponnagar", "Home, Ponnagar", "mat-valai", null, 2, "10:00"],
    ["PN-24077", -9, 35, "Deepa Saravanan", "Yazhini", "8193", "Tennur", "Home, Tennur", "bd-first", null, 2, "17:00"],
    ["PN-24084", -6, 95, "Fathima Begum", "Imran Basha", "3856", "Palakkarai", "Al Noor Mahal", "wed-classic", null, 1, "11:00"],
    ["PN-24090", -4, 25, "Bhavani Suresh", "Ishaan", "5524", "Ariyamangalam", "Home, Ariyamangalam", "nb-naming", null, 1, "09:30"],
    ["PN-24095", -2, 18, "Keerthana Selvam", "Surya K", "9047", "Main Guard Gate", "Rockfort lanes", "pre-half", null, 1, "06:30"],
    ["PN-24101", 0, 150, "Gayathri Hari", "Hari Prasad", "1786", "Srirangam", "Sri Ranga Vilas Mahal", "wed-story", { fns: ["nalangu"] }, 0, "06:00"],
    ["PN-24104", 1, 20, "Kavya Raman", "", "6612", "Thillai Nagar", "Ponoli Studio", "mat-studio", null, 0, "10:00"],
    ["PN-24108", 2, 35, "Harini Jayaraman", "Sanjay N", "2950", OUTSIDE, "Kallanai and Mukkombu", "pre-film", null, 0, "16:00"],
    ["PN-24111", 3, 90, "Lakshmi Priya", "Manikandan S", "4381", "Mannachanallur", "Amman Thirumana Mandapam", "wed-twoday", null, 0, "06:30"],
    ["PN-24115", 5, 70, "Sangeetha Murugan", "Muthu Kumar", "7746", "Woraiyur", "Sri Kamatchi Mahal", "wed-classic", { ph: 3 }, 0, "07:30"],
    ["PN-24117", 7, 15, "Preethi Naveen", "Arjun", "3129", "K.K. Nagar", "Home, K.K. Nagar", "bd-photo", null, 0, "16:30"],
    ["PN-24120", 8, 6, "Sneha Arvind", "", "8854", "Thillai Nagar", "Ponoli Studio", "mat-studio", null, 0, "11:00"],
    ["PN-24122", 8, 4, "Saranya Kumar", "Nila", "1093", "Puthur", "Home, Puthur", "bd-photo", null, 0, "17:00"],
    ["PN-24126", 9, 40, "Ramya Kumar", "Aarav", "2284", "Thiruverumbur", "Community hall, Thiruverumbur", "bd-first", null, 0, "17:30"],
    ["PN-24129", 12, 120, "Pavithra Ganesan", "Gokul R", "6207", "Thillai Nagar", "Lakshmi Narayana Mahal", "wed-story", { fns: ["reception"], ex: ["led"] }, 0, "06:00"],
    ["PN-24133", 16, 60, "Divya Rajan", "Baby", "1121", "Thillai Nagar", "Home, Thillai Nagar", "nb-home", null, 0, "10:30"],
    ["PN-24138", 19, 80, "Ranjani Vasanth", "Vasanth K", "5578", "Samayapuram", "Mariamman Kovil Mandapam", "wed-classic", { video: true }, 0, "09:00"],
    ["PN-24142", 24, 30, "Mahalakshmi Ganesh", "", "4810", "Lalgudi", "Home, Lalgudi", "mat-valai", null, 0, "10:00"],
    ["PN-24147", 33, 2, "Swetha Ramesh", "Vignesh P", "6631", OUTSIDE, "Raja Mahal, Thanjavur", "wed-twoday", null, 0, "06:00"],
    ["PN-24151", 41, 1, "Harshini Pradeep", "Pradeep S", "9362", "Srirangam", "Sri Ranga Vilas Mahal", "wed-story", null, 0, "05:30"],
    ["PN-24156", 52, 0, "Sowmya Ashwin", "Ashwin T", "7419", "Srirangam", "Amma Mandapam ghat", "pre-half", null, 0, "06:30"],
    ["PN-24159", 60, 3, "Aishwarya Naveen", "Naveen R", "2036", "Tennur", "Kalaiarangam Hall", "wed-classic", null, 0, "07:00"]
  ];

  function fnPlan(p, cfg, t) {
    var plan = [{ fn: p.ev === "wedding" ? "muhurtham" : "main", day: 0, t: t }];
    if (p.ev === "wedding") cfg.fns.forEach(function (id) { FNS.forEach(function (f) { if (f.id === id) plan.push({ fn: id, day: f.day, t: f.t }); }); });
    return plan;
  }
  function hasAlbum(b) { return (b.cfg.lay + b.cfg.mini) > 0; }

  var SEED = null;
  function seed() {
    if (SEED) return SEED;
    var defA = Object.assign({}, ADDONS), defS = Object.assign({}, SETTINGS), byId = {};
    PKGS.forEach(function (p) { byId[p.id] = p; });
    SEED = SEED_ROWS.map(function (r) {
      var p = byId[r[8]], cfg = Object.assign(defaultCfg(p), r[9] || {});
      var pr = price(p, cfg, r[6], defA, defS), date = rel(r[1]), created = rel(-r[2]);
      var gal = defS[RULES[p.ev].gal], st = r[10], b = {
        id: r[0], src: "seed", created: created + "T10:00", name: r[3], other: r[4], phone: "98000 0" + r[5], email: "",
        ev: p.ev, pkg: p.id, pkgName: p.name, cfg: cfg, date: date, plan: fnPlan(p, cfg, r[11]), area: r[6], venue: r[7], notes: "",
        total: pr.total, advance: pr.advance, status: st, log: {}, sel: null
      };
      var withAlbum = hasAlbum(b);
      b.log[0] = created;
      if (st >= 1) b.log[1] = date;
      if (st >= 2) b.log[2] = addDays(date, 2);
      if (st >= 3) b.log[3] = addDays(date, gal);
      if (st >= 4 && withAlbum) b.log[4] = addDays(date, gal + 16);
      if (st >= 5) b.log[5] = addDays(date, gal + 24);
      b.payments = [{ amt: pr.advance, date: created, kind: "Advance" }];
      var half = round100((pr.total - pr.advance) / 2);
      if (st >= 1) b.payments.push({ amt: half, date: date, kind: "Shoot day" });
      if (st >= 5) b.payments.push({ amt: pr.total - pr.advance - half, date: b.log[5], kind: "Balance" });
      if (r[12] != null) b.sel = { ids: pickSeed(p.ev, defS.pickLimit), at: rel(-r[12]), sent: true };
      return b;
    });
    return SEED;
  }
  function pickSeed(evId, n) { var g = galleryKeys(evId), out = []; for (var i = 0; i < g.length && out.length < n; i += 1) if (i % 3 !== 2) out.push(i); return out; }

  /* ---------- bookings: seed + site, with owner changes applied ---------- */
  function siteBookings() { return load("bookings", []); }
  function bookings() {
    var o = ovr();
    return seed().concat(siteBookings()).map(function (b) {
      var x = Object.assign({}, b), v = o.bk[b.id];
      x.log = Object.assign({}, b.log); x.payments = (b.payments || []).slice();
      if (v) {
        if (v.st != null) x.status = v.st;
        if (v.log) Object.assign(x.log, v.log);
        if (v.pay) x.payments = x.payments.concat(v.pay);
        if (v.notes != null) x.notes = v.notes;
        if (v.sel) x.sel = v.sel;
      }
      x.paid = x.payments.reduce(function (s, p) { return s + p.amt; }, 0);
      x.balance = Math.max(0, x.total - x.paid);
      x.album = hasAlbum(x);
      return x;
    });
  }
  function booking(id) { id = String(id || "").trim().toUpperCase(); var l = bookings(); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
  function addBooking(b) { var l = siteBookings(); l.push(b); save("bookings", l); }
  function patch(id, fn) { var o = ovr(); o.bk[id] = o.bk[id] || {}; fn(o.bk[id]); saveOvr(o); }
  function setStatus(id, st) { patch(id, function (v) { v.st = st; v.log = v.log || {}; v.log[st] = TODAY; }); }
  function addPayment(id, amt, kind) { patch(id, function (v) { v.pay = v.pay || []; v.pay.push({ amt: amt, date: TODAY, kind: kind }); }); }
  function setNotes(id, t) { patch(id, function (v) { v.notes = t; }); }
  function setSel(id, sel) { patch(id, function (v) { v.sel = sel; }); }
  function newId() { var used = {}; bookings().forEach(function (b) { used[b.id] = 1; }); var n; do { n = "PN-" + (24160 + Math.floor(Math.random() * 800)); } while (used[n]); return n; }
  function nextStatus(b) { var s = b.status + 1; if (s === 4 && !b.album) s = 5; return s > 5 ? null : s; }
  function steps(b) { return STATUS.map(function (s, i) { return i; }).filter(function (i) { return i !== 4 || b.album; }); }

  /* ---------- dates and availability ---------- */
  var BLOCKED = [{ date: rel(6), reason: "Camera service day" }, { date: rel(27), reason: "Studio closed: family function" }];
  function blocked() { var o = ovr(); return (o.blocked || BLOCKED).slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; }); }
  function setBlocked(list) { var o = ovr(); o.blocked = list; saveOvr(o); }
  function blockedOn(d) { var l = blocked(); for (var i = 0; i < l.length; i++) if (l[i].date === d) return l[i]; return null; }
  function dayLoad(d, list) {
    var w = null, s = 0, f = 0;
    (list || bookings()).forEach(function (b) {
      if (b.status === -1) return;
      if (b.date === d) { if (b.ev === "wedding") w = b; else s++; }
      else if (b.ev === "wedding") (b.plan || []).forEach(function (it) { if (it.day && addDays(b.date, it.day) === d) f++; });
    });
    return { wedding: w, small: s, fns: f };
  }
  /* a wedding function (nalangu, reception...) cannot go on a closed day or another couple's wedding day */
  function fnDayBusy(d) { return !!(blockedOn(d) || dayLoad(d).wedding); }
  /* free | few | booked | full | closed | past */
  function dayState(evId, d, list) {
    if (d <= TODAY) return "past";
    if (blockedOn(d)) return "closed";
    var L = dayLoad(d, list), max = settings().smallPerDay;
    if (L.wedding) return "booked";
    /* the whole team goes to a wedding, so a wedding needs a day with no other shoot or function */
    if (evId === "wedding") return L.small || L.fns ? "booked" : "free";
    var used = L.small + L.fns;
    if (used >= max) return "full";
    return used === max - 1 && max > 1 ? "few" : "free";
  }
  function nextFree(evId, n) {
    var out = [], list = bookings();
    for (var i = 1; i < 120 && out.length < n; i++) { var d = rel(i), s = dayState(evId, d, list); if (s === "free" || s === "few") out.push(d); }
    return out;
  }

  /* ---------- client gallery ---------- */
  function galleryKeys(evId) {
    var out = [];
    STORIES.forEach(function (s) { if (s.ev === evId) s.frames.forEach(function (f) { if (out.indexOf(f[0]) < 0) out.push(f[0]); }); });
    return out;
  }
  function pickLimit(b) { var n = galleryKeys(b.ev).length; return Math.max(1, Math.min(settings().pickLimit, n - 2)); }

  /* ---------- owner edits ---------- */
  function setPkg(id, v) { var o = ovr(); o.pkg[id] = Object.assign(o.pkg[id] || {}, v); saveOvr(o); }
  function setAddon(k, v) { var o = ovr(); o.add[k] = v; saveOvr(o); }
  function setSettings(v) { var o = ovr(); Object.assign(o.set, v); saveOvr(o); }
  function reset() { try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf(KEY) === 0) localStorage.removeItem(k); }); sessionStorage.removeItem(KEY + "draft"); } catch (e) {} }

  /* ---------- formatting ---------- */
  function money(n) { return "₹" + Math.round(n).toLocaleString("en-IN"); }
  function fmtDate(s, lang, o) {
    try { return parse(s).toLocaleDateString(lang === "ta" ? "ta-IN" : "en-IN", o || { weekday: "short", day: "numeric", month: "short" }); }
    catch (e) { return s; }
  }
  function fmtTime(t) { if (!t) return ""; var p = t.split(":"), h = +p[0], m = p[1]; return ((h % 12) || 12) + ":" + m + (h < 12 ? " am" : " pm"); }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function getLang() { return load("lang", "en") === "ta" ? "ta" : "en"; }
  function setLang(l) { save("lang", l); }

  window.PN = {
    KEY: KEY, TODAY: TODAY, rel: rel, iso: iso, parse: parse, addDays: addDays, diffDays: diffDays, weekStart: weekStart,
    load: load, save: save, PH: PH, img: img, imgH: imgH, EVENTS: EVENTS, ev: ev, STORIES: STORIES, story: story,
    PKGS: PKGS, pkgs: pkgs, pkg: pkg, RULES: RULES, ADDONS: ADDONS, ADDON_LABELS: ADDON_LABELS, FNS: FNS, EXTRAS: EXTRAS,
    AREAS: AREAS, OUTSIDE: OUTSIDE, areas: areas, STATUS: STATUS, settings: settings, addons: addons, defaultCfg: defaultCfg,
    price: price, fnPlan: fnPlan, bookings: bookings, booking: booking, addBooking: addBooking, setStatus: setStatus,
    addPayment: addPayment, setNotes: setNotes, setSel: setSel, newId: newId, nextStatus: nextStatus, steps: steps,
    blocked: blocked, setBlocked: setBlocked, blockedOn: blockedOn, dayLoad: dayLoad, fnDayBusy: fnDayBusy, dayState: dayState, nextFree: nextFree,
    galleryKeys: galleryKeys, pickLimit: pickLimit, setPkg: setPkg, setAddon: setAddon, setSettings: setSettings, reset: reset,
    money: money, fmtDate: fmtDate, fmtTime: fmtTime, esc: esc, getLang: getLang, setLang: setLang, round100: round100
  };
})();
