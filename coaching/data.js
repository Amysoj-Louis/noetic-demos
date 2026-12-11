/* Sopaan Classes (sample business) demo: seed data, generated students and the shared store
   used by index.html (customer site) and owner.html (owner app). All dates are relative to today. */
(function () {
  "use strict";
  var DAY = 864e5;
  var T0 = new Date(); T0.setHours(0, 0, 0, 0);
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function iso(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function at(o) { var d = new Date(T0); d.setDate(d.getDate() + o); return d; }
  function off(o) { return iso(at(o)); }
  function parse(s) { var p = String(s).split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function diff(s) { return Math.round((parse(s) - T0) / DAY); }
  function addDays(s, n) { var d = parse(s); d.setDate(d.getDate() + n); return iso(d); }
  var TODAY = iso(T0);

  /* deterministic random so both pages see the same seed */
  function rng(seed) { return function () { seed = (seed + 0x6D2B79F5) | 0; var t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function hash(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return (h >>> 0) / 4294967296; }

  var DAYS = { MWF: [1, 3, 5], TTS: [2, 4, 6], SS: [6, 0] };
  var MON = { en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], hi: ["जन॰", "फ़र॰", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अग॰", "सित॰", "अक्टू॰", "नव॰", "दिस॰"] };
  var WD = { en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], hi: ["रवि", "सोम", "मंगल", "बुध", "गुरु", "शुक्र", "शनि"] };
  var WDL = { en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], hi: ["रविवार", "सोमवार", "मंगलवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार"] };

  function lang() { try { return localStorage.getItem("sopaan.lang") === "hi" ? "hi" : "en"; } catch (e) { return "en"; } }
  function fmt(s, o) { o = o || {}; var L = o.lang || "en", d = parse(s); var out = d.getDate() + " " + MON[L][d.getMonth()]; if (o.wd) out = WD[L][d.getDay()] + ", " + out; if (o.y) out += " " + d.getFullYear(); return out; }
  function rel(s, L) { L = L || "en"; var n = diff(s); if (n === 0) return L === "hi" ? "आज" : "Today"; if (n === 1) return L === "hi" ? "कल" : "Tomorrow"; if (n === -1) return L === "hi" ? "कल (बीता)" : "Yesterday"; return fmt(s, { wd: true, lang: L }); }
  function money(n) { return "₹" + Math.round(n).toLocaleString("en-IN"); }
  function t12(t) { var p = t.split(":"), h = +p[0], m = p[1]; return (h % 12 || 12) + ":" + m + " " + (h < 12 ? "am" : "pm"); }
  function tEnd(t, mins) { var p = t.split(":"), x = +p[0] * 60 + +p[1] + mins; return pad(Math.floor(x / 60)) + ":" + pad(x % 60); }
  function digits(s) { return String(s || "").replace(/\D/g, ""); }

  var TEACHERS = {
    as: { name: "Anupam Srivastava", qual: "M.Sc. Mathematics, B.Ed.", role: { en: "Director, teaches Maths for Classes 9 to 12", hi: "डायरेक्टर, कक्षा 9 से 12 मैथ्स" }, note: { en: "Starts every chapter from NCERT examples, then moves to board-pattern questions.", hi: "हर चैप्टर NCERT के उदाहरणों से शुरू, फिर बोर्ड पैटर्न के सवाल।" } },
    rt: { name: "Rachna Tripathi", qual: "M.Sc. Physics", role: { en: "Physics, Classes 11 and 12", hi: "फिज़िक्स, कक्षा 11 और 12" }, note: { en: "Derivations on the board step by step, numericals every class.", hi: "डेरिवेशन बोर्ड पर स्टेप बाय स्टेप, हर क्लास में न्यूमेरिकल।" } },
    is: { name: "Imran Siddiqui", qual: "M.Sc. Chemistry", role: { en: "Chemistry, Classes 11 and 12", hi: "केमिस्ट्री, कक्षा 11 और 12" }, note: { en: "Reaction charts and short notes for organic chemistry.", hi: "ऑर्गेनिक के लिए रिएक्शन चार्ट और शॉर्ट नोट्स।" } },
    na: { name: "Neha Awasthi", qual: "M.Sc. Zoology, B.Ed.", role: { en: "Science, Classes 9 and 10", hi: "साइंस, कक्षा 9 और 10" }, note: { en: "Diagrams, activities and one-line answers for every chapter.", hi: "हर चैप्टर के डायग्राम, एक्टिविटी और छोटे जवाब।" } },
    fn: { name: "Farah Naqvi", qual: "M.A. English", role: { en: "Spoken English", hi: "स्पोकन इंग्लिश" }, note: { en: "Everyone speaks in every class, in pairs and small groups.", hi: "हर क्लास में सब बोलते हैं, जोड़ी और छोटे ग्रुप में।" } },
    sm: { name: "Saurabh Mishra", qual: "MCA", role: { en: "Computer course", hi: "कंप्यूटर कोर्स" }, note: { en: "One computer per student in the lab, practice on real forms and files.", hi: "लैब में हर स्टूडेंट का अपना कंप्यूटर, असली फॉर्म और फाइल पर प्रैक्टिस।" } }
  };

  var IMG = "https://images.unsplash.com/photo-";
  var COURSES = [
    { id: "m9", cls: "9", subj: "maths", t: "as", img: "1635070041078-e363dbe005cb", title: { en: "Class 9 Maths", hi: "कक्षा 9 मैथ्स" },
      short: { en: "The base for Class 10 boards: number systems, algebra and geometry with proofs written the board way.", hi: "कक्षा 10 बोर्ड की नींव: नंबर सिस्टम, अलजेब्रा और ज्योमेट्री, बोर्ड वाले तरीके से।" },
      units: ["Number systems", "Polynomials", "Coordinate geometry", "Linear equations in two variables", "Euclid's geometry, lines and angles", "Triangles and quadrilaterals", "Circles", "Heron's formula", "Surface areas and volumes", "Statistics"] },
    { id: "s9", cls: "9", subj: "science", t: "na", img: "1614935151651-0bea6508db6b", title: { en: "Class 9 Science", hi: "कक्षा 9 साइंस" },
      short: { en: "Physics, chemistry and biology chapters with diagrams, activities and numericals.", hi: "फिज़िक्स, केमिस्ट्री और बायोलॉजी के चैप्टर, डायग्राम और न्यूमेरिकल के साथ।" },
      units: ["Matter in our surroundings", "Is matter around us pure", "Atoms and molecules", "Structure of the atom", "The fundamental unit of life", "Tissues", "Motion", "Force and laws of motion", "Gravitation", "Work and energy", "Sound", "Improvement in food resources"] },
    { id: "m10", cls: "10", subj: "maths", t: "as", img: "1509228468518-180dd4864904", title: { en: "Class 10 Maths", hi: "कक्षा 10 मैथ्स" },
      short: { en: "Full board syllabus, standard and basic, with chapter tests and board-pattern sample papers.", hi: "पूरा बोर्ड सिलेबस, स्टैंडर्ड और बेसिक, चैप्टर टेस्ट और बोर्ड पैटर्न सैंपल पेपर के साथ।" },
      units: ["Real numbers", "Polynomials", "Pair of linear equations", "Quadratic equations", "Arithmetic progressions", "Triangles", "Coordinate geometry", "Trigonometry and its applications", "Circles", "Areas related to circles", "Surface areas and volumes", "Statistics and probability"] },
    { id: "s10", cls: "10", subj: "science", t: "na", img: "1581093450021-4a7360e9a6b5", title: { en: "Class 10 Science", hi: "कक्षा 10 साइंस" },
      short: { en: "Chemical reactions to electricity: every chapter with diagrams, reactions and numericals for boards.", hi: "केमिकल रिएक्शन से इलेक्ट्रिसिटी तक: हर चैप्टर डायग्राम, रिएक्शन और न्यूमेरिकल के साथ।" },
      units: ["Chemical reactions and equations", "Acids, bases and salts", "Metals and non-metals", "Carbon and its compounds", "Life processes", "Control and coordination", "How do organisms reproduce", "Heredity", "Light: reflection and refraction", "The human eye", "Electricity", "Magnetic effects of current", "Our environment"] },
    { id: "p11", cls: "11", subj: "physics", t: "rt", img: "1507413245164-6160d8298b31", title: { en: "Class 11 Physics", hi: "कक्षा 11 फिज़िक्स" },
      short: { en: "Mechanics to waves with derivations and numericals, for boards and a base for entrance exams.", hi: "मैकेनिक्स से वेव्स तक, डेरिवेशन और न्यूमेरिकल के साथ, बोर्ड और आगे के एग्ज़ाम की नींव।" },
      units: ["Units and measurements", "Motion in a straight line and a plane", "Laws of motion", "Work, energy and power", "Rotational motion", "Gravitation", "Properties of solids and fluids", "Thermal properties and thermodynamics", "Kinetic theory", "Oscillations and waves"] },
    { id: "c11", cls: "11", subj: "chemistry", t: "is", img: "1532094349884-543bc11b234d", title: { en: "Class 11 Chemistry", hi: "कक्षा 11 केमिस्ट्री" },
      short: { en: "Physical, inorganic and the start of organic chemistry, with short notes and reaction charts.", hi: "फिज़िकल, इनऑर्गेनिक और ऑर्गेनिक की शुरुआत, शॉर्ट नोट्स और रिएक्शन चार्ट के साथ।" },
      units: ["Some basic concepts of chemistry", "Structure of atom", "Classification of elements", "Chemical bonding", "Thermodynamics", "Equilibrium", "Redox reactions", "Organic chemistry: basic principles", "Hydrocarbons"] },
    { id: "m11", cls: "11", subj: "maths", t: "as", img: "1453733190371-0a9bedd82893", title: { en: "Class 11 Maths", hi: "कक्षा 11 मैथ्स" },
      short: { en: "Sets to probability, with extra practice in trigonometry, sequences and conic sections.", hi: "सेट्स से प्रोबेबिलिटी तक, ट्रिग्नोमेट्री, सीक्वेंस और कॉनिक सेक्शन की एक्स्ट्रा प्रैक्टिस।" },
      units: ["Sets", "Relations and functions", "Trigonometric functions", "Complex numbers and quadratic equations", "Linear inequalities", "Permutations and combinations", "Binomial theorem", "Sequences and series", "Straight lines", "Conic sections", "Introduction to 3D geometry", "Limits and derivatives", "Statistics", "Probability"] },
    { id: "p12", cls: "12", subj: "physics", t: "rt", img: "1636466497217-26a8cbeaf0aa", title: { en: "Class 12 Physics", hi: "कक्षा 12 फिज़िक्स" },
      short: { en: "Electrostatics to semiconductors, with every board derivation and previous-year questions.", hi: "इलेक्ट्रोस्टैटिक्स से सेमीकंडक्टर तक, हर बोर्ड डेरिवेशन और पिछले साल के सवाल।" },
      units: ["Electric charges and fields", "Potential and capacitance", "Current electricity", "Moving charges and magnetism", "Magnetism and matter", "Electromagnetic induction", "Alternating current", "Electromagnetic waves", "Ray and wave optics", "Dual nature of radiation", "Atoms and nuclei", "Semiconductor electronics"] },
    { id: "c12", cls: "12", subj: "chemistry", t: "is", img: "1603126857599-f6e157fa2fe6", title: { en: "Class 12 Chemistry", hi: "कक्षा 12 केमिस्ट्री" },
      short: { en: "Solutions to biomolecules, with named reactions, conversions and board-pattern practice.", hi: "सॉल्यूशन से बायोमॉलिक्यूल तक, नेम्ड रिएक्शन, कन्वर्ज़न और बोर्ड पैटर्न प्रैक्टिस।" },
      units: ["Solutions", "Electrochemistry", "Chemical kinetics", "d- and f-block elements", "Coordination compounds", "Haloalkanes and haloarenes", "Alcohols, phenols and ethers", "Aldehydes, ketones and acids", "Amines", "Biomolecules"] },
    { id: "m12", cls: "12", subj: "maths", t: "as", img: "1618044733300-9472054094ee", title: { en: "Class 12 Maths", hi: "कक्षा 12 मैथ्स" },
      short: { en: "Matrices, calculus, vectors and probability, with timed practice for the board paper.", hi: "मैट्रिक्स, कैलकुलस, वेक्टर और प्रोबेबिलिटी, बोर्ड पेपर के लिए टाइम्ड प्रैक्टिस।" },
      units: ["Relations and functions", "Inverse trigonometric functions", "Matrices and determinants", "Continuity and differentiability", "Applications of derivatives", "Integrals", "Applications of integrals", "Differential equations", "Vectors and 3D geometry", "Linear programming", "Probability"] },
    { id: "eng", cls: "skill", subj: "english", t: "fn", img: "1543269865-cbf427effbad", title: { en: "Spoken English", hi: "स्पोकन इंग्लिश" },
      short: { en: "Three months of speaking practice for students, college-goers and working people. Hindi used to explain.", hi: "तीन महीने की बोलने की प्रैक्टिस, स्टूडेंट, कॉलेज और नौकरी वालों के लिए। समझाने में हिंदी भी।" },
      units: ["Introducing yourself and your family", "Everyday conversations: shop, school, office", "Tenses through speaking", "Pronunciation and stress", "Asking and answering questions", "Group discussion", "Interview practice", "Phone calls and short emails"] },
    { id: "comp", cls: "skill", subj: "computer", t: "sm", img: "1501504905252-473c47e087f8", title: { en: "Computer Basics and Office", hi: "कंप्यूटर बेसिक्स और ऑफिस" },
      short: { en: "Three months in the computer lab: typing, Word, Excel, PowerPoint, email and online forms.", hi: "तीन महीने कंप्यूटर लैब में: टाइपिंग, Word, Excel, PowerPoint, ईमेल और ऑनलाइन फॉर्म।" },
      units: ["Computer basics and Windows", "Typing practice in English and Hindi", "MS Word", "MS Excel", "PowerPoint", "Internet and email", "Online forms, DigiLocker and safe payments", "Final project"] }
  ];
  var CMAP = {}; COURSES.forEach(function (c) { CMAP[c.id] = c; });

  /* s = start offset in days (aligned to the first class day), w = weeks, fill = students already in it before the recent weeks */
  var RAW = [
    { id: "M9-A", c: "m9", days: "MWF", t: "16:00", m: 75, mode: "off", s: -248, w: 44, seats: 24, fee: 11000, type: "session", room: "Room 1" },
    { id: "M9-O", c: "m9", days: "TTS", t: "19:15", m: 60, mode: "on", s: -232, w: 44, seats: 30, fee: 9500, type: "session", room: "Online" },
    { id: "S9-A", c: "s9", days: "TTS", t: "16:00", m: 75, mode: "off", s: -248, w: 44, seats: 24, fee: 11000, type: "session", room: "Room 2" },
    { id: "M10-A", c: "m10", days: "MWF", t: "17:30", m: 75, mode: "off", s: -248, w: 44, seats: 24, fee: 12500, type: "session", room: "Room 1" },
    { id: "S10-A", c: "s10", days: "TTS", t: "17:30", m: 75, mode: "off", s: -248, w: 44, seats: 24, fee: 12500, type: "session", room: "Room 2" },
    { id: "M10-H", c: "m10", days: "TTS", t: "16:00", m: 75, mode: "off", s: -248, w: 44, seats: 24, fee: 11000, type: "session", room: "Room 1", board: "UP" },
    { id: "S10-H", c: "s10", days: "MWF", t: "16:00", m: 75, mode: "off", s: -248, w: 44, seats: 24, fee: 11000, type: "session", room: "Room 2", board: "UP" },
    { id: "M10-R", c: "m10", days: "MWF", t: "07:00", m: 75, mode: "off", s: 3, w: 8, seats: 30, fee: 4500, type: "revision", room: "Room 1" },
    { id: "S10-R", c: "s10", days: "TTS", t: "07:00", m: 75, mode: "off", s: 4, w: 8, seats: 30, fee: 4500, type: "revision", room: "Room 2" },
    { id: "P11-A", c: "p11", days: "MWF", t: "16:00", m: 90, mode: "off", s: -240, w: 44, seats: 20, fee: 16000, type: "session", room: "Room 3" },
    { id: "C11-A", c: "c11", days: "TTS", t: "16:00", m: 90, mode: "off", s: -240, w: 44, seats: 20, fee: 16000, type: "session", room: "Room 3" },
    { id: "M11-A", c: "m11", days: "TTS", t: "17:30", m: 90, mode: "off", s: -240, w: 44, seats: 20, fee: 16000, type: "session", room: "Room 1" },
    { id: "P12-A", c: "p12", days: "TTS", t: "17:45", m: 90, mode: "off", s: -240, w: 44, seats: 20, fee: 17000, type: "session", room: "Room 3" },
    { id: "C12-A", c: "c12", days: "MWF", t: "17:45", m: 90, mode: "off", s: -240, w: 44, seats: 20, fee: 17000, type: "session", room: "Room 3" },
    { id: "M12-A", c: "m12", days: "MWF", t: "19:00", m: 90, mode: "off", s: -240, w: 44, seats: 20, fee: 17000, type: "session", room: "Room 1" },
    { id: "P12-R", c: "p12", days: "MWF", t: "20:00", m: 75, mode: "on", s: 10, w: 8, seats: 40, fee: 5000, type: "revision", room: "Online" },
    { id: "M12-R", c: "m12", days: "TTS", t: "07:00", m: 75, mode: "off", s: 11, w: 8, seats: 30, fee: 5000, type: "revision", room: "Room 1" },
    { id: "EN-W", c: "eng", days: "SS", t: "10:00", m: 90, mode: "off", s: -40, w: 12, seats: 18, fee: 4500, type: "skill", room: "Room 2" },
    { id: "EN-O", c: "eng", days: "SS", t: "17:00", m: 60, mode: "on", s: 9, w: 12, seats: 25, fee: 3900, type: "skill", room: "Online" },
    { id: "EN-N", c: "eng", days: "TTS", t: "19:00", m: 60, mode: "off", s: 17, w: 12, seats: 18, fee: 4500, type: "skill", room: "Room 2" },
    { id: "CO-A", c: "comp", days: "MWF", t: "11:00", m: 90, mode: "off", s: -33, w: 12, seats: 15, fee: 5500, type: "skill", room: "Computer lab" },
    { id: "CO-B", c: "comp", days: "TTS", t: "11:00", m: 90, mode: "off", s: 6, w: 12, seats: 15, fee: 5500, type: "skill", room: "Computer lab" }
  ];
  function firstOn(o, days) { for (var i = 0; i < 7; i++) if (DAYS[days].indexOf(at(o + i).getDay()) >= 0) return o + i; return o; }
  RAW.forEach(function (b) { b.board = b.board || "both"; b.so = firstOn(b.s, b.days); b.start = off(b.so); b.end = off(b.so + b.w * 7); });
  var RMAP = {}; RAW.forEach(function (b) { RMAP[b.id] = b; });

  var SETTINGS = {
    pct: 40, inst: 3, disc: 1000, slots: ["16:00", "17:30", "19:00"],
    hours1: "Mon to Sat, 7:00 am to 9:00 pm", hours2: "Sunday, 9:00 am to 1:00 pm (tests and doubt classes)",
    phone: "98000 01000"
  };
  var SLOT_CHOICES = ["07:00", "11:00", "16:00", "17:30", "19:00"];

  function schedule(fee, plan, type, from, set) {
    if (plan === "full") return [{ n: 1, amt: fee - (type === "session" ? set.disc : 0), due: from }];
    var n = type === "session" ? set.inst : 2;
    var first = Math.round(fee * set.pct / 10000) * 100, rest = fee - first, each = Math.floor(rest / (n - 1) / 100) * 100;
    var out = [{ n: 1, amt: first, due: from }];
    for (var k = 1; k < n; k++) out.push({ n: k + 1, amt: k === n - 1 ? rest - each * (n - 2) : each, due: addDays(from, 30 * k) });
    return out;
  }

  /* ---------- people ---------- */
  var FN_M = ["Vivek", "Ayush", "Shubham", "Ankit", "Priyansh", "Raghav", "Saksham", "Arnav", "Devansh", "Kunal", "Mayank", "Tushar", "Shivansh", "Lakshya", "Parth", "Rohan", "Anuj", "Nikhil", "Sarthak", "Gaurav", "Himanshu", "Rudra", "Vansh", "Atharv", "Aditya", "Harshit", "Satyam", "Prakhar"];
  var FN_F = ["Ananya", "Kritika", "Muskan", "Palak", "Sakshi", "Vaishnavi", "Anushka", "Ishika", "Riddhi", "Navya", "Garima", "Tanya", "Srishti", "Mahi", "Sneha", "Jyoti", "Saloni", "Diksha", "Harshita", "Vartika", "Shivani", "Aakriti", "Pragya", "Neelam"];
  var SN = ["Srivastava", "Mishra", "Shukla", "Tiwari", "Pandey", "Verma", "Yadav", "Gupta", "Agarwal", "Singh", "Dwivedi", "Tripathi", "Awasthi", "Bajpai", "Dixit", "Saxena", "Rastogi", "Nigam", "Kushwaha", "Maurya", "Rawat", "Kapoor", "Sinha", "Dubey", "Kesarwani", "Jaiswal", "Chaurasia", "Arora"];
  var FN_MM = ["Ayaan", "Arham", "Hamza", "Faiz", "Zaid", "Arsalan", "Rehan", "Danish", "Saif"];
  var FN_MF = ["Aafreen", "Alisha", "Sara", "Zainab", "Bushra", "Ifra", "Mariyam", "Huma"];
  var SN_M = ["Khan", "Siddiqui", "Ansari", "Rizvi", "Naqvi", "Qureshi", "Hashmi", "Abbas"];
  var PF = ["Rajesh", "Sanjay", "Alok", "Vinod", "Manoj", "Ashok", "Pankaj", "Rakesh", "Anil", "Sunil", "Dinesh", "Deepak", "Arvind", "Pramod", "Ajay", "Neeraj", "Sudhir", "Santosh", "Rekha", "Sunita", "Meenu"];
  var PF_M = ["Shahid", "Tariq", "Javed", "Irfan", "Imtiaz", "Salim", "Arif", "Nadeem", "Shabana"];
  var AREAS = ["Aliganj", "Kapoorthala", "Mahanagar", "Nirala Nagar", "Jankipuram", "Vikas Nagar", "Puraniya", "Daliganj", "Sitapur Road", "Kursi Road", "Indira Nagar", "Triveni Nagar"];
  var SCH = { CBSE: ["Kendriya Vidyalaya", "Modern Academy", "Vivekanand Vidyalaya"], UP: ["Saraswati Vidya Mandir", "Rajkiya Inter College", "Govt. Girls Inter College"] };
  var OTHER = ["B.A. 2nd year", "B.Com 1st year", "B.Sc. 3rd year", "Working", "Homemaker", "Class 12 passed", "Preparing for SSC", "B.Tech 1st year"];

  var GROUPS = [
    { cls: "9", pool: 44, take: { "M9-A": [0, 19], "M9-O": [19, 41], "S9-A": 18 } },
    { cls: "10", pool: 28, take: { "M10-A": 22, "S10-A": 21 } },
    { cls: "10", pool: 26, board: "UP", take: { "M10-H": 21, "S10-H": 19 } },
    { cls: "11", pool: 22, take: { "P11-A": 15, "C11-A": 14, "M11-A": 16 } },
    { cls: "12", pool: 24, take: { "P12-A": 17, "C12-A": 15, "M12-A": 18 } },
    { cls: "10", pool: 20, take: { "M10-R": 9, "S10-R": 7 } },
    { cls: "12", pool: 28, take: { "P12-R": 15, "M12-R": 6 } },
    { cls: "other", pool: 26, take: { "EN-W": [0, 13], "EN-O": [13, 21], "EN-N": [21, 25] } },
    { cls: "other", pool: 20, take: { "CO-A": [0, 11], "CO-B": [11, 18] } }
  ];

  /* recent admissions: name, parent, class, board, school, area, batch, enrol day offset, plan, status, source, instalments paid */
  var RECENT = [
    ["Aarav Srivastava", "Rajesh Srivastava", "10", "CBSE", "Kendriya Vidyalaya", "Aliganj", "M10-R", -1, "inst", "new", "Website", 1],
    ["Ishita Verma", "Sunita Verma", "10", "CBSE", "Modern Academy", "Kapoorthala", "S10-R", -1, "full", "new", "Website", 1],
    ["Mohd. Ayaan Khan", "Shahid Khan", "12", "UP", "Rajkiya Inter College", "Daliganj", "P12-R", -2, "inst", "verified", "WhatsApp", 1],
    ["Shreya Tiwari", "Alok Tiwari", "12", "CBSE", "Kendriya Vidyalaya", "Jankipuram", "M12-R", -3, "full", "verified", "Website", 1],
    ["Zoya Rizvi", "Nasreen Rizvi", "other", "", "B.A. 2nd year", "Nirala Nagar", "EN-O", -4, "full", "added", "Website", 1],
    ["Kartik Yadav", "Ramesh Yadav", "11", "UP", "Rajkiya Inter College", "Vikas Nagar", "P11-A", -5, "inst", "started", "Walk-in", 1],
    ["Harsh Pandey", "Vinod Pandey", "10", "UP", "Saraswati Vidya Mandir", "Puraniya", "M10-R", -6, "inst", "added", "Phone", 1],
    ["Riya Agarwal", "Neeraj Agarwal", "9", "CBSE", "Modern Academy", "Mahanagar", "M9-A", -8, "inst", "started", "Walk-in", 1],
    ["Aditya Bajpai", "Sanjay Bajpai", "12", "CBSE", "Kendriya Vidyalaya", "Aliganj", "P12-R", -9, "full", "added", "Website", 1],
    ["Sana Fatima", "Irfan Ahmad", "other", "", "Working", "Daliganj", "CO-B", -10, "inst", "added", "WhatsApp", 1],
    ["Pranjal Dixit", "Manoj Dixit", "10", "CBSE", "Modern Academy", "Kapoorthala", "S10-R", -11, "inst", "added", "Website", 1],
    ["Vaibhav Shukla", "Rakesh Shukla", "12", "CBSE", "Vivekanand Vidyalaya", "Aliganj", "M12-R", -12, "full", "cancelled", "Phone", 0],
    ["Tanvi Saxena", "Pooja Saxena", "11", "CBSE", "Kendriya Vidyalaya", "Mahanagar", "C11-A", -13, "inst", "started", "Walk-in", 1],
    ["Yash Chaurasia", "Dinesh Chaurasia", "12", "UP", "Rajkiya Inter College", "Sitapur Road", "M12-R", -14, "inst", "added", "Phone", 1],
    ["Mehak Kapoor", "Harpreet Kapoor", "other", "", "B.Com 1st year", "Aliganj", "EN-N", -15, "full", "added", "Website", 1],
    ["Divyansh Gupta", "Ashok Gupta", "10", "CBSE", "Kendriya Vidyalaya", "Kapoorthala", "M10-R", -16, "inst", "added", "Walk-in", 1],
    ["Arpita Singh", "Vijay Singh", "9", "UP", "Govt. Girls Inter College", "Jankipuram", "S9-A", -18, "inst", "started", "Website", 1],
    ["Rehan Siddiqui", "Tariq Siddiqui", "12", "CBSE", "Modern Academy", "Nirala Nagar", "P12-R", -19, "inst", "added", "WhatsApp", 1],
    ["Khushi Rastogi", "Anil Rastogi", "other", "", "B.A. 2nd year", "Mahanagar", "EN-O", -20, "inst", "added", "Website", 1],
    ["Abhinav Tripathi", "Shailendra Tripathi", "11", "CBSE", "Kendriya Vidyalaya", "Aliganj", "M11-A", -22, "inst", "started", "Walk-in", 1],
    ["Nandini Awasthi", "Ritu Awasthi", "10", "UP", "Saraswati Vidya Mandir", "Vikas Nagar", "S10-R", -24, "full", "added", "Phone", 1],
    ["Utkarsh Maurya", "Rakesh Maurya", "other", "", "Class 12 passed", "Puraniya", "CO-B", -26, "inst", "added", "Walk-in", 1],
    ["Aditi Nigam", "Deepak Nigam", "12", "CBSE", "Modern Academy", "Aliganj", "P12-A", -28, "inst", "started", "Website", 1],
    ["Faizan Ali", "Javed Ali", "10", "UP", "Rajkiya Inter College", "Daliganj", "M10-R", -31, "inst", "added", "WhatsApp", 1],
    ["Simran Kaur", "Gurpreet Kaur", "other", "", "B.Sc. 1st year", "Kapoorthala", "CO-A", -35, "inst", "started", "Website", 2],
    ["Aman Rawat", "Mahesh Rawat", "9", "CBSE", "Kendriya Vidyalaya", "Jankipuram", "M9-O", -37, "inst", "started", "Phone", 1],
    ["Prachi Dubey", "Kamlesh Dubey", "11", "UP", "Govt. Girls Inter College", "Aliganj", "P11-A", -40, "inst", "started", "Walk-in", 2],
    ["Prachi Dubey", "Kamlesh Dubey", "11", "UP", "Govt. Girls Inter College", "Aliganj", "C11-A", -40, "full", "started", "Walk-in", 1]
  ];

  var SEED = null;
  function buildSeed() {
    var r = rng(4417), used = {}, list = [], seq = 0, ph = 1100;
    function pick(a) { return a[Math.floor(r() * a.length)]; }
    function person(cls, fb) {
      var mus = r() < 0.16, girl = r() < 0.48, name, sn, tries = 0;
      do { sn = mus ? pick(SN_M) : pick(SN); name = (mus ? pick(girl ? FN_MF : FN_MM) : pick(girl ? FN_F : FN_M)) + " " + sn; tries++; } while (used[name] && tries < 40);
      used[name] = 1;
      var board = cls === "other" ? "" : fb || (r() < 0.6 ? "CBSE" : "UP");
      return { name: name, parent: (mus ? pick(PF_M) : pick(PF)) + " " + sn, cls: cls, board: board, school: cls === "other" ? pick(OTHER) : pick(SCH[board]), area: pick(AREAS), phone: "98000 0" + (ph++) };
    }
    GROUPS.forEach(function (g) {
      var pool = []; for (var i = 0; i < g.pool; i++) pool.push(person(g.cls, g.board));
      Object.keys(g.take).forEach(function (bid) {
        var b = RMAP[bid], spec = g.take[bid], who;
        if (Array.isArray(spec)) who = pool.slice(spec[0], spec[1]);
        else { who = pool.slice(); for (var k = who.length - 1; k > 0; k--) { var j = Math.floor(r() * (k + 1)), x = who[k]; who[k] = who[j]; who[j] = x; } who = who.slice(0, spec); }
        who.forEach(function (p) {
          var d = b.so < 0 ? b.so - 2 - Math.floor(r() * 16) : -5 - Math.floor(r() * 26);
          if (b.type === "skill" && b.so < 0) d = b.so - 2 - Math.floor(r() * 8);
          var plan = r() < 0.5 ? "full" : "inst", sched = schedule(b.fee, plan, b.type, off(d), SETTINGS);
          sched.forEach(function (s) {
            var dd = diff(s.due);
            if (dd > 0) return;
            if (s.n > 1 && dd > -25 && r() < 0.45) return;
            s.paid = true; s.on = s.due; s.mode = r() < 0.55 ? "UPI" : "Cash";
          });
          list.push({ id: "SOP-" + (2101 + seq++), name: p.name, parent: p.parent, phone: p.phone, cls: p.cls, board: p.board, school: p.school, area: p.area,
            batch: bid, date: off(d), plan: plan, sched: sched, status: b.so <= 0 ? "started" : "added", src: pick(["Walk-in", "Walk-in", "Phone", "WhatsApp"]), gen: true });
        });
      });
    });
    RECENT.forEach(function (a, i) {
      var b = RMAP[a[6]], sched = schedule(b.fee, a[8], b.type, off(a[7]), SETTINGS);
      sched.forEach(function (s, k) { if (k < a[11]) { s.paid = true; s.on = k === 0 ? s.due : addDays(s.due, -1); s.mode = k === 0 && a[10] === "Website" ? "UPI (site)" : (i % 2 ? "UPI" : "Cash"); } });
      var phone = "98000 00" + (401 + (a[0] === "Prachi Dubey" ? 26 : i));
      list.push({ id: "SOP-" + (4101 + i), name: a[0], parent: a[1], phone: phone, cls: a[2], board: a[3], school: a[4], area: a[5], batch: a[6], date: off(a[7]),
        plan: a[8], sched: sched, status: a[9], src: a[10], recent: true });
    });
    var demos = [
      ["demo", "Ritika Sharma", "10", "m10", 0, "17:30", "Booked", "Website"],
      ["demo", "Arjun Mishra", "12", "p12", 1, "17:30", "Booked", "WhatsApp"],
      ["demo", "Saumya Pandey", "9", "m9", 1, "16:00", "Booked", "Website"],
      ["demo", "Danish Raza", "11", "c11", 2, "16:00", "Booked", "Phone"],
      ["demo", "Kavya Srivastava", "10", "s10", 3, "17:30", "Booked", "Website"],
      ["demo", "Anmol Verma", "other", "comp", 5, "16:00", "Booked", "Walk-in"],
      ["demo", "Priyanshi Gupta", "12", "m12", -1, "19:00", "Attended", "Website"],
      ["demo", "Rohit Yadav", "10", "m10", -2, "17:30", "Attended", "WhatsApp"],
      ["demo", "Alina Khan", "11", "p11", -3, "16:00", "No-show", "Website"],
      ["demo", "Nikita Saxena", "9", "s9", -8, "16:00", "Not joined", "Phone"],
      ["demo", "Tanvi Saxena", "11", "c11", -15, "16:00", "Joined", "Walk-in"],
      ["demo", "Divyansh Gupta", "10", "m10", -18, "17:30", "Joined", "Website"],
      ["call", "Shalini Bajpai (parent)", "11", "p11", 0, "", "To call", "WhatsApp", "Fee for Class 11 PCM, and is there a Hindi-medium batch?"],
      ["call", "Kamal Agarwal (parent)", "other", "eng", -1, "", "To call", "Phone", "Weekend spoken English batch for his daughter, college first year."],
      ["call", "Faiz Ahmad", "12", "p12", -4, "", "Called", "Website", "Asked about the online Physics revision batch timing."]
    ].map(function (a, i) {
      return { id: (a[0] === "demo" ? "DC-" : "EQ-") + (3101 + i), type: a[0], name: a[1], cls: a[2], course: a[3], date: off(a[4]), time: a[5], status: a[6], src: a[7], note: a[8] || "", phone: "98000 00" + (701 + i) };
    });
    var sun = 7 - T0.getDay(); if (sun < 3) sun += 7;
    var ann = [
      { id: "A3", date: off(-1), title: "Board revision batches: admissions open", body: "Class 10 and 12 revision batches start this month at 7:00 am: 8 weeks, chapter-wise revision and 4 full board-pattern mock papers. 30 seats per batch.", to: "all", pub: true,
        hi: { title: "बोर्ड रिवीज़न बैच: एडमिशन शुरू", body: "कक्षा 10 और 12 के रिवीज़न बैच इसी महीने सुबह 7:00 बजे से शुरू: 8 हफ्ते, चैप्टर-वाइज़ रिवीज़न और बोर्ड पैटर्न के 4 पूरे मॉक पेपर। हर बैच में 30 सीटें।" } },
      { id: "A2", date: off(-3), title: "Parent-teacher meeting on " + fmt(off(sun + 7), { wd: true }), body: "PTM for Classes 9 to 12, 10:00 am to 1:00 pm at the centre. Please bring the last test copy. Online batch parents can join on video.", to: "all", pub: false,
        hi: { title: "पेरेंट-टीचर मीटिंग " + fmt(off(sun + 7), { wd: true, lang: "hi" }) + " को", body: "कक्षा 9 से 12 की PTM, सुबह 10:00 से दोपहर 1:00 बजे तक सेंटर पर। पिछले टेस्ट की कॉपी साथ लाएं। ऑनलाइन बैच के पेरेंट्स वीडियो पर जुड़ सकते हैं।" } },
      { id: "A1", date: off(-5), title: "Unit test this Sunday", body: "Trigonometry unit test on Sunday at 9:30 am in Room 1. 50 marks, 1 hour 30 minutes. Bring a geometry box.", to: "M10-A", pub: false,
        hi: { title: "इस रविवार यूनिट टेस्ट", body: "त्रिकोणमिति का यूनिट टेस्ट रविवार सुबह 9:30 बजे, रूम 1 में। 50 अंक, 1 घंटा 30 मिनट। ज्योमेट्री बॉक्स साथ लाएं।" } }
    ];
    return { enrol: list, demos: demos, ann: ann };
  }

  /* ---------- store ---------- */
  var KEY = "sopaan.v1", cache = null;
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function st() { var s = load(); ["enrol", "demos"].forEach(function (k) { s[k] = s[k] || []; }); ["st", "paid", "rem", "bat", "att"].forEach(function (k) { s[k] = s[k] || {}; }); return s; }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} cache = null; }
  window.addEventListener("storage", function (e) { if (e.key === KEY) cache = null; });
  function seed() { return SEED || (SEED = buildSeed()); }

  function settings() { var s = st(); var out = {}; for (var k in SETTINGS) out[k] = SETTINGS[k]; var o = s.set || {}; for (var j in o) out[j] = o[j]; return out; }

  function compute() {
    if (cache) return cache;
    var s = st(), sd = seed();
    var enrol = sd.enrol.concat(s.enrol).map(function (e) {
      var x = JSON.parse(JSON.stringify(e));
      if (s.st[x.id]) x.status = s.st[x.id];
      x.sched.forEach(function (i) { var p = s.paid[x.id + "#" + i.n]; if (p && !i.paid) { i.paid = true; i.on = p.on; i.mode = p.mode; i.late = true; } i.key = x.id + "#" + i.n; i.rem = s.rem[i.key] || ""; });
      x.total = x.sched.reduce(function (a, i) { return a + i.amt; }, 0);
      x.paidAmt = x.sched.reduce(function (a, i) { return a + (i.paid ? i.amt : 0); }, 0);
      x.next = x.status === "cancelled" ? null : x.sched.filter(function (i) { return !i.paid; })[0] || null;
      return x;
    });
    enrol.sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : (b.at || 0) - (a.at || 0); });
    var demos = sd.demos.concat(s.demos).map(function (d) { var x = JSON.parse(JSON.stringify(d)); if (s.st[x.id]) x.status = s.st[x.id]; return x; });
    demos.sort(function (a, b) { return (b.at || 0) - (a.at || 0) || (a.date < b.date ? 1 : -1); });
    var taken = {}; enrol.forEach(function (e) { if (e.status !== "cancelled") taken[e.batch] = (taken[e.batch] || 0) + 1; });
    var batches = RAW.map(function (b) {
      var o = s.bat[b.id] || {}, x = {}; for (var k in b) x[k] = b[k];
      x.fee = o.fee || b.fee; x.seats = o.seats || b.seats; x.state = o.state || "open"; x.taken = taken[b.id] || 0;
      x.left = x.state === "full" ? 0 : Math.max(0, x.seats - x.taken);
      x.started = diff(x.start) <= 0; x.ended = diff(x.end) <= 0; x.course = CMAP[b.c];
      return x;
    });
    var bmap = {}; batches.forEach(function (b) { bmap[b.id] = b; });
    cache = { s: s, enrol: enrol, demos: demos, batches: batches, bmap: bmap, ann: s.ann || sd.ann, set: settings() };
    return cache;
  }

  function classDates(b, from, to) { var out = [], a = Math.max(diff(b.start), diff(from)), z = Math.min(diff(to), diff(b.end) - 1); for (var o = a; o <= z; o++) if (DAYS[b.days].indexOf(at(o).getDay()) >= 0) out.push(off(o)); return out; }
  function attendance(e) {
    var c = compute(), b = c.bmap[e.batch];
    var days = classDates(b, e.date, off(0)), base = 0.03 + hash(e.id) * 0.13, rows = [];
    days.forEach(function (d) {
      var key = b.id + "|" + d, m = c.s.att[key];
      if (m) rows.push({ d: d, p: m.indexOf(e.id) < 0, marked: true });
      else if (d !== TODAY) rows.push({ d: d, p: hash(e.id + d) >= base });
    });
    var present = rows.filter(function (x) { return x.p; }).length;
    return { held: rows.length, present: present, pct: rows.length ? Math.round(present * 100 / rows.length) : null, last: rows.slice(-10) };
  }
  function marks(e) {
    var b = compute().bmap[e.batch], c = CMAP[b.c];
    if (!b.started) return [];
    var max = b.type === "session" ? 50 : b.type === "revision" ? 80 : (b.c === "eng" ? 20 : 25);
    var first = diff(b.start) + 9; while (at(first).getDay() !== 0) first++;
    var out = [], ab = 0.55 + hash(e.id + "a") * 0.35, k = 0;
    for (var o = first; o < 0; o += 14, k++) {
      if (o < diff(e.date)) continue;
      var prog = (o - diff(b.start)) / (b.w * 7), unit = b.type === "revision" ? "Mock paper " + (k + 1) : c.units[Math.min(c.units.length - 1, Math.floor(prog * c.units.length))];
      var sc = Math.max(0.3, Math.min(0.98, ab + (hash(e.id + o) - 0.5) * 0.24)), prev = out[out.length - 1];
      var part = prev && prev.unit === unit ? prev.part + 1 : 1;
      out.push({ d: off(o), unit: unit, part: part, topic: part > 1 ? unit + " (part " + part + ")" : unit, max: max, got: Math.round(sc * max) });
    }
    return out.reverse().slice(0, 6);
  }
  function roster(bid) { return compute().enrol.filter(function (e) { return e.batch === bid && e.status !== "cancelled" && diff(e.date) <= 0; }).sort(function (a, b) { return a.name < b.name ? -1 : 1; }); }
  function meetsOn(b, isoDay) { var o = diff(isoDay); return DAYS[b.days].indexOf(at(o).getDay()) >= 0 && o >= diff(b.start) && o < diff(b.end); }

  function rid(prefix) { return prefix + (5000 + Math.floor(Math.random() * 4999)); }
  var api = {
    TODAY: TODAY, DAYS: DAYS, WD: WD, WDL: WDL, MON: MON, TEACHERS: TEACHERS, COURSES: COURSES, CMAP: CMAP, SLOT_CHOICES: SLOT_CHOICES, IMG: IMG, DEF_HOURS: [SETTINGS.hours1, SETTINGS.hours2],
    off: off, at: at, iso: iso, parse: parse, diff: diff, addDays: addDays, fmt: fmt, rel: rel, money: money, t12: t12, tEnd: tEnd, digits: digits, hash: hash, lang: lang,
    data: compute, settings: settings, schedule: schedule, attendance: attendance, marks: marks, roster: roster, meetsOn: meetsOn, classDates: classDates,
    img: function (id, w) { return IMG + id + "?w=" + (w || 800) + "&q=70"; },
    batch: function (id) { return compute().bmap[id]; },
    enrolment: function (id) { id = String(id || "").trim().toUpperCase(); return compute().enrol.filter(function (e) { return e.id === id; })[0] || null; },
    family: function (phone) { var p = digits(phone); return compute().enrol.filter(function (e) { return digits(e.phone) === p; }); },
    addEnrol: function (e) { var s = st(); e.id = rid("SOP-"); e.site = true; e.at = Date.now(); s.enrol.push(e); save(s); return e.id; },
    addDemo: function (d) { var s = st(); d.id = rid("DC-"); d.site = true; d.at = Date.now(); s.demos.push(d); save(s); return d.id; },
    setStatus: function (id, v) { var s = st(); s.st[id] = v; save(s); },
    markPaid: function (key, mode, on) { var s = st(); s.paid[key] = { on: on || TODAY, mode: mode }; save(s); },
    remind: function (key) { var s = st(); s.rem[key] = TODAY; save(s); },
    setBatch: function (id, patch) { var s = st(); var o = s.bat[id] || {}; for (var k in patch) o[k] = patch[k]; s.bat[id] = o; save(s); },
    setAnn: function (list) { var s = st(); s.ann = list; save(s); },
    setSettings: function (patch) { var s = st(); var o = s.set || {}; for (var k in patch) o[k] = patch[k]; s.set = o; save(s); },
    setAtt: function (bid, day, absent) { var s = st(); s.att[bid + "|" + day] = absent; save(s); },
    attMarked: function (bid, day) { var a = compute().s.att[bid + "|" + day]; return a || null; }
  };
  window.SOP = api;
})();
