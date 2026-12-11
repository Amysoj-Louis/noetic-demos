/* Neythal Physio & Dental (sample business): shared data, rules and helpers for the customer site and the owner app.
   Everything lives in this browser's localStorage under "nd-" keys, so owner changes show on the customer site. */
(function () {
  'use strict';
  var P = 'nd-';
  function load(k, d) { try { var v = localStorage.getItem(P + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(P + k, JSON.stringify(v)); } catch (e) {} }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------- dates and times ---------- */
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parse(ds) { var a = ds.split('-'); return new Date(+a[0], +a[1] - 1, +a[2]); }
  function addDays(ds, n) { var d = parse(ds); d.setDate(d.getDate() + n); return ymd(d); }
  function today() { return ymd(new Date()); }
  function nowM() { var d = new Date(); return d.getHours() * 60 + d.getMinutes(); }
  function toM(t) { var a = t.split(':'); return +a[0] * 60 + +a[1]; }
  function toT(m) { return pad(Math.floor(m / 60)) + ':' + pad(m % 60); }
  var DAY = { en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], ta: ['ஞாயிறு', 'திங்கள்', 'செவ்வாய்', 'புதன்', 'வியாழன்', 'வெள்ளி', 'சனி'] };
  var DAYL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var MONL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function fmtTime(t, lang) {
    var m = toM(t), h = Math.floor(m / 60), mm = m % 60, h12 = h % 12 || 12;
    var ap = h < 12 ? 'am' : 'pm';
    if (lang === 'ta') ap = h < 12 ? 'காலை' : (h < 16 ? 'மதியம்' : 'மாலை');
    return lang === 'ta' ? ap + ' ' + h12 + ':' + pad(mm) : h12 + ':' + pad(mm) + ' ' + ap;
  }
  function fmtDate(ds, lang) { var d = parse(ds); return DAY[lang === 'ta' ? 'ta' : 'en'][d.getDay()] + ', ' + d.getDate() + ' ' + MON[d.getMonth()]; }
  function fmtLong(ds) { var d = parse(ds); return DAYL[d.getDay()] + ', ' + d.getDate() + ' ' + MONL[d.getMonth()] + ' ' + d.getFullYear(); }
  function rs(n) { return '₹' + Math.round(n || 0).toLocaleString('en-IN'); }
  function digits(p) { var d = String(p || '').replace(/\D/g, ''); if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2); if (d.length === 11 && d[0] === '0') d = d.slice(1); return d; }
  function fmtPhone(p) { var d = digits(p); return d.length === 10 ? d.slice(0, 5) + ' ' + d.slice(5) : p; }
  function validPhone(p) { return /^[6-9]\d{9}$/.test(digits(p)); }

  /* ---------- the clinic ---------- */
  var CLINIC = {
    name: 'Neythal Physio & Dental', short: 'Neythal', sub: 'Physio & Dental',
    area: 'Velachery, Chennai', addr: 'Vijaya Nagar, Velachery, Chennai 600042', phone: '98000 00000'
  };
  var IMGBASE = 'https://images.unsplash.com/photo-';
  function img(id, w, h) { return IMGBASE + id + '?w=' + w + '&q=70' + (h ? '&h=' + h + '&fit=crop' : ''); }

  var DOCTORS = [
    { id: 'meera', name: 'Dr. Meera Ilango', short: 'Dr. Meera', initials: 'MI', dept: 'physio',
      role: 'Physiotherapist', roleTa: 'பிசியோதெரபிஸ்ட்',
      quals: ['BPT, Bachelor of Physiotherapy', 'MPT, Musculoskeletal and Sports Physiotherapy'],
      langs: ['Tamil', 'English'],
      about: 'Sees back, neck and shoulder problems, knee rehabilitation after an injury or surgery, and sports injuries. Visits patients at home in nearby areas when travelling is hard.' },
    { id: 'karthik', name: 'Dr. Karthik Venu', short: 'Dr. Karthik', initials: 'KV', dept: 'dental',
      role: 'Dental surgeon', roleTa: 'பல் மருத்துவர்',
      quals: ['BDS, Bachelor of Dental Surgery', 'MDS, Orthodontics and Dentofacial Orthopaedics'],
      langs: ['Tamil', 'English', 'Hindi'],
      about: 'Sees check-ups, teeth cleaning, fillings, root canal treatment and braces for children and adults.' }
  ];

  var CONSULT = {
    meera: { id: 'consult-physio', doc: 'meera', dept: 'physio', icon: 'chat', name: 'Physio consultation', ta: 'Physio ஆலோசனை', perVisit: 0,
      summary: 'Not sure what you need? A first assessment, then the physiotherapist explains the plan and fee.' },
    karthik: { id: 'consult-dental', doc: 'karthik', dept: 'dental', icon: 'chat', name: 'Dental check-up', ta: 'பல் பரிசோதனை', perVisit: 0,
      summary: 'A check-up for any tooth or gum problem. The dentist explains what is needed and the fee before starting.' }
  };

  var TREATMENTS = [
    { id: 'back-pain', doc: 'meera', dept: 'physio', icon: 'back', name: 'Back pain', ta: 'முதுகு வலி',
      img: '1706353399656-210cca727a33', alt: 'A physiotherapist working on a patient on a treatment table',
      fee: 600, unit: 'per session', unitTa: 'ஒரு session-க்கு', visits: [6, 10], each: '45 minutes', home: true, perVisit: 600,
      summary: 'An assessment of how you sit, stand and move, then a plan of hands-on therapy and exercises.',
      expect: [['First visit', 'Questions about your routine and work, a movement and posture assessment, and a written plan with the likely number of sessions.'],
        ['Each session', 'Hands-on therapy and guided exercises, about 45 minutes. Progress is noted at every visit.'],
        ['Between sessions', 'A home exercise plan that you can open any time from My appointments.']],
      includes: ['Assessment on the first visit', 'Hands-on therapy and supervised exercises', 'Home exercise plan'],
      bring: ['Any scans or reports you already have', 'Loose, comfortable clothes'] },
    { id: 'neck-shoulder', doc: 'meera', dept: 'physio', icon: 'shoulder', name: 'Neck and shoulder pain', ta: 'கழுத்து, தோள் வலி',
      img: '1645005512968-0c1fe99f0093', alt: 'A physiotherapist checking the movement of a patient’s shoulder',
      fee: 600, unit: 'per session', unitTa: 'ஒரு session-க்கு', visits: [6, 8], each: '45 minutes', home: true, perVisit: 600,
      summary: 'For stiffness linked to desk work, phone use or sleeping posture: assessment, mobility work and a desk-friendly exercise plan.',
      expect: [['First visit', 'Neck and shoulder movement checks, a look at your desk and phone habits, and a written plan.'],
        ['Each session', 'Hands-on therapy, stretching and strengthening, about 45 minutes.'],
        ['At work', 'Short exercises you can do at your desk, in your home exercise plan.']],
      includes: ['Assessment on the first visit', 'Hands-on therapy and supervised exercises', 'Desk and posture advice'],
      bring: ['Any scans or reports you already have', 'A loose top or T-shirt'] },
    { id: 'knee-rehab', doc: 'meera', dept: 'physio', icon: 'knee', name: 'Knee rehab', ta: 'முழங்கால் rehab',
      img: '1649751361457-01d3a696c7e6', alt: 'A physiotherapist guiding a patient’s bent knee on a treatment table',
      fee: 700, unit: 'per session', unitTa: 'ஒரு session-க்கு', visits: [10, 15], each: '45 minutes', home: true, perVisit: 700,
      summary: 'Strength and movement sessions for knee problems and after knee surgery, at the clinic or at your home.',
      expect: [['First visit', 'A review of your surgeon’s notes if you had surgery, knee movement and strength measurements, and a walking check.'],
        ['Each session', 'Graded exercises for movement, strength and balance, about 45 minutes.'],
        ['Progress', 'Measurements are repeated every few sessions and the plan is updated.']],
      includes: ['Assessment on the first visit', 'Supervised exercise sessions', 'Home exercise plan'],
      bring: ['Discharge summary or surgeon’s notes, if you had surgery', 'Shorts or loose trousers'] },
    { id: 'sports-injury', doc: 'meera', dept: 'physio', icon: 'run', name: 'Sports injury', ta: 'விளையாட்டு காயம்',
      img: '1523497804259-88c4c134ca90', alt: 'A runner getting into the starting position on a running track',
      fee: 800, unit: 'per session', unitTa: 'ஒரு session-க்கு', visits: [4, 8], each: '45 minutes', home: false, perVisit: 800,
      summary: 'For sprains and strains from running, cricket, football or the gym: assessment, treatment and a step-by-step plan back to training.',
      expect: [['First visit', 'How and when the injury happened, an examination, and a written plan.'],
        ['Each session', 'Treatment and exercises, about 45 minutes, getting closer to your sport each week.'],
        ['Back to training', 'A return-to-sport checklist before you train fully again.']],
      includes: ['Assessment on the first visit', 'Treatment and supervised exercises', 'Return-to-training plan'],
      bring: ['Your sports shoes', 'Shorts or track pants', 'Any scans or reports'] },
    { id: 'root-canal', doc: 'karthik', dept: 'dental', icon: 'tooth', name: 'Root canal treatment', ta: 'Root canal சிகிச்சை',
      img: '1588776814546-daab30f310ce', alt: 'A dentist and an assistant treating a patient in a dental chair',
      fee: 5500, from: true, unit: 'per tooth', unitTa: 'ஒரு பல்லுக்கு', visits: [2, 3], each: '45 to 60 minutes', home: false, perVisit: 3000,
      opts: [{ id: 'front', name: 'Front tooth', fee: 4500 }, { id: 'premolar', name: 'Premolar', fee: 5500 }, { id: 'molar', name: 'Molar (back tooth)', fee: 6500 }],
      note: 'A crown, if the tooth needs one, is quoted separately after treatment.',
      summary: 'Cleaning and sealing the inside of a tooth, done under local anaesthesia over two or three visits.',
      expect: [['First visit', 'Examination and an X-ray. If root canal treatment is needed, the fee is confirmed before starting.'],
        ['Treatment visits', 'The tooth is numbed, cleaned inside and sealed. Each visit takes 45 to 60 minutes.'],
        ['After', 'A check of the tooth and advice on whether it needs a crown.']],
      includes: ['Examination and X-rays for the tooth', 'Local anaesthesia', 'Temporary filling between visits'],
      bring: ['Any earlier dental X-rays', 'A list of medicines you take'] },
    { id: 'braces', doc: 'karthik', dept: 'dental', icon: 'braces', name: 'Braces', ta: 'Braces (பல் கம்பி)',
      img: '1598256989809-394fa4f6cd26', alt: 'Close view of teeth with metal braces during a check',
      fee: 38000, from: true, unit: 'full course', unitTa: 'முழு சிகிச்சை', visits: null, visitText: 'Monthly visits, usually 12 to 24 months', visitTextTa: 'மாதம் ஒரு visit, பொதுவாக 12 முதல் 24 மாதம்',
      each: '20 to 30 minutes (monthly)', home: false, perVisit: 3000,
      opts: [{ id: 'metal', name: 'Metal braces', fee: 38000 }, { id: 'ceramic', name: 'Ceramic (tooth-coloured) braces', fee: 55000 }],
      note: 'The fee can be paid in instalments over the treatment.',
      summary: 'Metal or tooth-coloured ceramic braces, with the plan, duration and fee explained in writing before you start.',
      expect: [['Consultation', 'Examination, photos and X-rays, then the treatment plan, duration and fee in writing.'],
        ['Fixing day', 'Braces are fixed in one visit of about 90 minutes.'],
        ['Monthly visits', 'Short adjustment visits once a month, booked here like any other slot.']],
      includes: ['Records: photos, X-rays and models', 'Monthly adjustment visits', 'Retainers at the end of treatment'],
      bring: ['Any earlier dental X-rays', 'For children: a parent or guardian'] },
    { id: 'cleaning', doc: 'karthik', dept: 'dental', icon: 'sparkle', name: 'Teeth cleaning', ta: 'பல் சுத்தம் (Cleaning)',
      img: '1606811971618-4486d14f3f99', alt: 'A dentist checking a patient’s teeth with a mirror and a probe',
      fee: 1200, unit: 'per visit', unitTa: 'ஒரு visit-க்கு', visits: [1, 1], each: 'about 45 minutes', home: false, perVisit: 1200,
      summary: 'Scaling and polishing to remove tartar and stains, with a check-up of teeth and gums.',
      expect: [['Check-up', 'Teeth and gums are examined first.'],
        ['Cleaning', 'Tartar is removed with an ultrasonic scaler, then the teeth are polished.'],
        ['After', 'Advice for daily care and the date of your next check-up.']],
      includes: ['Check-up', 'Scaling and polishing', 'Brushing and flossing advice'],
      bring: ['Nothing special; brush as usual before you come'] },
    { id: 'filling', doc: 'karthik', dept: 'dental', icon: 'filling', name: 'Tooth filling', ta: 'பல் அடைப்பு (Filling)',
      img: '1606811856475-5e6fcdc6e509', alt: 'A dental mirror and a probe on a white surface',
      fee: 1200, unit: 'per tooth', unitTa: 'ஒரு பல்லுக்கு', visits: [1, 1], each: '30 to 45 minutes', home: false, perVisit: 1200,
      summary: 'A tooth-coloured composite filling for a cavity or a small chipped edge, usually in one visit.',
      expect: [['Check', 'The tooth is examined, with an X-ray if needed.'],
        ['Filling', 'The cavity is cleaned and filled with tooth-coloured material, shaped to your bite.'],
        ['After', 'You can eat once the numbness wears off.']],
      includes: ['Examination of the tooth', 'Tooth-coloured composite filling', 'Bite check and polish'],
      bring: ['Any earlier dental X-rays'] }
  ];

  var PATIENTS = [
    ['Priya Raman', '9800001001', 34, 'F', 'Velachery'], ['Arjun Srinivasan', '9800001002', 52, 'M', 'Adambakkam'],
    ['Lakshmi Narayanan', '9800001003', 61, 'F', 'Madipakkam'], ['Mohammed Irfan', '9800001004', 27, 'M', 'Taramani'],
    ['Divya Krishnan', '9800001005', 16, 'F', 'Velachery'], ['Senthil Kumar', '9800001006', 45, 'M', 'Pallikaranai'],
    ['Anitha Joseph', '9800001007', 38, 'F', 'Velachery'], ['Rahul Menon', '9800001008', 31, 'M', 'Perungudi'],
    ['Kavitha Subramanian', '9800001009', 42, 'F', 'Medavakkam'], ['Vignesh Babu', '9800001010', 24, 'M', 'Guindy'],
    ['Fathima Begum', '9800001011', 55, 'F', 'Velachery'], ['Suresh Iyer', '9800001012', 66, 'M', 'Nanganallur'],
    ['Meenakshi Sundaram', '9800001013', 29, 'F', 'Thoraipakkam'], ['Karan Shah', '9800001014', 35, 'M', 'Velachery'],
    ['Revathi Ganesan', '9800001015', 47, 'F', 'Adambakkam'], ['Harish Raj', '9800001016', 19, 'M', 'Taramani']
  ];
  var REASONS = {
    0: 'Lower back stiffness after long hours at the desk', 1: 'Right knee replacement six weeks ago; has the discharge summary',
    3: 'Ankle sprain during football', 4: 'Monthly braces adjustment. Parent: Krishnan S.', 5: 'Pain in a lower back tooth when chewing',
    8: 'Sensitivity in a lower left tooth', 9: 'Hamstring strain while playing cricket', 10: 'Lower back pain, finds it hard to travel',
    11: 'Knee stiffness, prefers a home visit', 12: 'Ceramic braces, monthly visit'
  };

  /* ---------- defaults the owner can change ---------- */
  function defaultHours() {
    return {
      meera: { days: [1, 2, 3, 4, 5, 6], am: ['08:00', '13:00'], pm: ['14:00', '18:00'], satHalf: true },
      karthik: { days: [1, 2, 4, 5, 6], am: ['10:00', '13:30'], pm: ['14:30', '19:30'], satHalf: false }
    };
  }
  var AREAS = [['Velachery', 200], ['Taramani', 300], ['Adambakkam', 300], ['Madipakkam', 300], ['Nanganallur', 350],
    ['Guindy', 350], ['Perungudi', 350], ['Pallikaranai', 400], ['Medavakkam', 400], ['Thoraipakkam', 450]];

  function worksOn(doc, d, hrs) { var h = hrs[doc]; return d.getDay() !== 0 && h.days.indexOf(d.getDay()) > -1; }
  function workday(off, doc, time, mode, hrs) {
    hrs = hrs || defaultHours();
    var d = parse(today()), step = off < 0 ? -1 : 1, n = Math.abs(off);
    if (d.getDay() === 0 && off >= 0) d.setDate(d.getDate() + 1);
    while (n > 0) { d.setDate(d.getDate() + step); if (d.getDay() !== 0) n--; }
    var guard = 0;
    while (guard++ < 10) {
      var ok = worksOn(doc, d, hrs);
      if (ok && time) {
        var h = hrs[doc], m = toM(time), end = m + (mode === 'home' ? 60 : 30);
        var inAm = m >= toM(h.am[0]) && end <= toM(h.am[1]);
        var inPm = !(d.getDay() === 6 && h.satHalf) && m >= toM(h.pm[0]) && end <= toM(h.pm[1]);
        ok = inAm || inPm;
      }
      if (ok) break;
      d.setDate(d.getDate() + (step || 1));
    }
    return ymd(d);
  }

  function defaultCfg() {
    var hrs = defaultHours();
    return {
      hours: hrs,
      consult: { meera: 500, karthik: 400 },
      fees: {}, opts: {}, hidden: {},
      areas: AREAS.map(function (a) { return { name: a[0], charge: a[1], on: a[0] !== 'Thoraipakkam' }; }),
      leave: [{ doc: 'karthik', date: workday(7, 'karthik', null, null, hrs), note: 'Leave' }],
      blocks: [{ doc: 'meera', date: workday(1, 'meera', '12:30', null, hrs), time: '12:30', note: 'Staff meeting' }],
      settings: { payOnline: 'optional', windowDays: 14, noticeMins: 60 }
    };
  }
  var cfgCache = null;
  function cfg() {
    if (cfgCache) return cfgCache;
    var d = defaultCfg(), s = load('cfg', null) || {};
    Object.keys(s).forEach(function (k) { d[k] = s[k]; });
    cfgCache = d; return d;
  }
  function setCfg(patch) {
    var s = load('cfg', null) || {};
    Object.keys(patch).forEach(function (k) { s[k] = patch[k]; });
    save('cfg', s); cfgCache = null; return cfg();
  }

  /* ---------- seeded appointments (relative to today, so the demo always looks current) ---------- */
  // [workday offset, doctor, time, patient, treatment, mode, status, paid online, collected at clinic, source]
  var SEED = [
    [-20, 'meera', '09:00', 0, 'back-pain', 'clinic', 'done', 500, 600, 'site'],
    [-18, 'meera', '09:00', 0, 'back-pain', 'clinic', 'done', 0, 600, 'phone'],
    [-16, 'meera', '09:30', 0, 'back-pain', 'clinic', 'done', 0, 600, 'phone'],
    [-15, 'karthik', '11:00', 0, 'cleaning', 'clinic', 'done', 400, 1200, 'site'],
    [-19, 'meera', '15:00', 1, 'knee-rehab', 'home', 'done', 800, 700, 'phone'],
    [-17, 'meera', '15:00', 1, 'knee-rehab', 'home', 'done', 0, 1000, 'phone'],
    [-18, 'karthik', '17:00', 5, 'root-canal', 'clinic', 'done', 400, 3000, 'site'],
    [-13, 'karthik', '17:30', 5, 'root-canal', 'clinic', 'done', 0, 3000, 'phone'],
    [-16, 'karthik', '10:30', 4, 'braces', 'clinic', 'done', 0, 3000, 'phone'],
    [-12, 'meera', '11:00', 3, 'sports-injury', 'clinic', 'done', 500, 800, 'site'],
    [-10, 'meera', '11:00', 3, 'sports-injury', 'clinic', 'noshow', 0, 0, 'phone'],
    [-11, 'karthik', '12:00', 6, 'cleaning', 'clinic', 'done', 0, 1600, 'walkin'],
    [-9, 'meera', '17:00', 7, 'neck-shoulder', 'clinic', 'done', 500, 600, 'site'],
    [-7, 'karthik', '15:00', 8, 'filling', 'clinic', 'noshow', 0, 0, 'site'],
    [-6, 'meera', '10:00', 2, 'knee-rehab', 'clinic', 'done', 0, 1200, 'phone'],
    [-4, 'meera', '10:00', 2, 'knee-rehab', 'clinic', 'done', 0, 700, 'phone'],
    [-3, 'karthik', '18:00', 13, 'root-canal', 'clinic', 'done', 400, 3000, 'site'],
    [-2, 'meera', '16:00', 9, 'sports-injury', 'clinic', 'noshow', 500, 0, 'site'],
    [-1, 'karthik', '11:30', 14, 'cleaning', 'clinic', 'done', 0, 1600, 'phone'],
    [0, 'meera', '09:00', 2, 'knee-rehab', 'clinic', 'auto', 0, 700, 'phone'],
    [0, 'meera', '11:30', 10, 'back-pain', 'home', 'auto', 700, 600, 'site'],
    [0, 'meera', '16:00', 7, 'neck-shoulder', 'clinic', 'auto', 0, 600, 'phone'],
    [0, 'karthik', '10:30', 12, 'braces', 'clinic', 'auto', 0, 3000, 'phone'],
    [0, 'karthik', '15:00', 15, 'cleaning', 'clinic', 'auto', 400, 1200, 'site'],
    [0, 'karthik', '18:30', 8, 'filling', 'clinic', 'booked', 0, 0, 'site'],
    [1, 'meera', '10:00', 3, 'sports-injury', 'clinic', 'confirmed', 0, 0, 'phone'],
    [2, 'meera', '09:00', 0, 'back-pain', 'clinic', 'confirmed', 0, 0, 'phone'],
    [2, 'karthik', '17:00', 5, 'root-canal', 'clinic', 'confirmed', 0, 0, 'phone'],
    [3, 'meera', '15:00', 11, 'knee-rehab', 'home', 'booked', 850, 0, 'site'],
    [6, 'karthik', '10:30', 4, 'braces', 'clinic', 'confirmed', 0, 0, 'phone']
  ];
  var seedCache = null, docsCache = null;
  function buildSeed() {
    var t = today(), nm = nowM(), firstSeen = {}, out = [], hrs = defaultHours();
    SEED.forEach(function (r, i) {
      var p = PATIENTS[r[3]], date = workday(r[0], r[1], r[2], r[5], hrs), st = r[6], col = r[8];
      if (st === 'auto') {
        var m = toM(r[2]), end = m + (r[5] === 'home' ? 60 : 30);
        if (date !== t) st = date < t ? 'done' : 'confirmed';
        else if (end <= nm) st = 'done';
        else if (m <= nm) st = 'checkedin';
        else st = 'confirmed';
        if (st !== 'done') col = 0;
      }
      var key = p[1] + r[1];
      var area = r[5] === 'home' ? p[4] : '';
      out.push({
        id: 'NT-' + (3107 + i * 37), doc: r[1], tr: r[4], date: date, time: r[2], mode: r[5], area: area,
        addr: area ? 'Flat ' + (2 + i % 5) + 'B (sample address), ' + area : '',
        name: p[0], phone: p[1], age: p[2], gender: p[3], who: 'self', note: REASONS[r[3]] || '',
        status: st, paid: r[7], method: r[7] ? 'upi' : '', collected: col, src: r[9],
        first: !firstSeen[key], created: (function (c, y) { return c < y ? c : y; })(addDays(date, -(2 + i % 4)), addDays(today(), -1)) + 'T' + pad(9 + i % 9) + ':' + (i % 2 ? '30' : '05')
      });
      firstSeen[key] = true;
    });
    return out;
  }
  function seed() { if (!seedCache) seedCache = buildSeed(); return seedCache; }

  function all() {
    var over = load('over', {}), list = seed().map(function (a) { var c = clone(a); if (over[a.id]) Object.assign(c, over[a.id]); return c; });
    return list.concat(load('bookings', []));
  }
  function get(id) { var l = all(); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
  function update(id, patch) {
    var b = load('bookings', []), hit = false;
    b.forEach(function (a) { if (a.id === id) { Object.assign(a, patch); hit = true; } });
    if (hit) { save('bookings', b); return; }
    var over = load('over', {}); over[id] = Object.assign(over[id] || {}, patch); save('over', over);
  }
  function add(a) {
    var ids = {}; all().forEach(function (x) { ids[x.id] = 1; });
    do { a.id = 'NT-' + (5000 + Math.floor(Math.random() * 4900)); } while (ids[a.id]);
    var n = new Date(); a.created = ymd(n) + 'T' + pad(n.getHours()) + ':' + pad(n.getMinutes());
    var b = load('bookings', []); b.push(a); save('bookings', b); return a;
  }

  /* ---------- treatments, fees, areas ---------- */
  function tr(id) {
    for (var i = 0; i < TREATMENTS.length; i++) if (TREATMENTS[i].id === id) return TREATMENTS[i];
    if (id === 'consult-physio') return CONSULT.meera; if (id === 'consult-dental') return CONSULT.karthik; return null;
  }
  function doctor(id) { return DOCTORS[0].id === id ? DOCTORS[0] : DOCTORS[1].id === id ? DOCTORS[1] : null; }
  function fee(id) { var c = cfg().fees; return c[id] != null ? c[id] : (tr(id) || {}).fee || 0; }
  function optFee(id, opt) { var o = (cfg().opts || {})[id + ':' + opt.id]; return o != null ? o : opt.fee; }
  function fromFee(id) { var t = tr(id); if (t && t.opts) return Math.min.apply(null, t.opts.map(function (o) { return optFee(id, o); })); return fee(id); }
  function hidden(id) { return !!cfg().hidden[id]; }
  function consultFee(doc) { return cfg().consult[doc] || 0; }
  function areas(onlyOn) { return cfg().areas.filter(function (a) { return !onlyOn || a.on; }); }
  function areaCharge(name) { var a = cfg().areas.filter(function (x) { return x.name === name; })[0]; return a ? a.charge : 0; }
  function perVisit(a) { var t = tr(a.tr); if (!t) return 0; if (t.opts || !t.fee) return t.perVisit || 0; return fee(t.id); }
  function dueAt(a) {
    var due = perVisit(a);
    if (a.first && !a.paid) due += consultFee(a.doc);
    if (a.mode === 'home' && !a.paid) due += areaCharge(a.area);
    return due;
  }

  /* ---------- availability ---------- */
  function dayInfo(doc, ds) {
    var c = cfg(), d = parse(ds), h = c.hours[doc], dow = d.getDay();
    if (dow === 0) return { state: 'sunday', sessions: [] };
    if (h.days.indexOf(dow) < 0) return { state: 'off', sessions: [] };
    for (var i = 0; i < c.leave.length; i++) if (c.leave[i].doc === doc && c.leave[i].date === ds) return { state: 'leave', sessions: [], note: c.leave[i].note };
    var s = [[toM(h.am[0]), toM(h.am[1])]];
    if (!(dow === 6 && h.satHalf)) s.push([toM(h.pm[0]), toM(h.pm[1])]);
    return { state: 'open', sessions: s };
  }
  function occupancy(doc, ds, ignore) {
    var occ = {};
    all().forEach(function (a) {
      if (a.doc !== doc || a.date !== ds || a.status === 'cancelled' || a.id === ignore) return;
      var m = toM(a.time); occ[m] = a; if (a.mode === 'home') occ[m + 30] = a;
    });
    return occ;
  }
  function slots(doc, ds, opt) {
    opt = opt || {};
    var info = dayInfo(doc, ds), c = cfg(), occ = occupancy(doc, ds, opt.ignore), blk = {}, t = today(), list = [];
    c.blocks.forEach(function (b) { if (b.doc === doc && b.date === ds) blk[toM(b.time)] = b; });
    var cut = ds < t ? 1e9 : ds === t ? (opt.owner ? -1 : nowM() + (c.settings.noticeMins || 0)) : -1;
    info.sessions.forEach(function (s, si) {
      for (var m = s[0]; m + 30 <= s[1]; m += 30) {
        var st = occ[m] ? 'booked' : blk[m] ? 'blocked' : m < cut ? 'past' : 'free';
        if (st === 'free' && opt.mode === 'home' && (m + 60 > s[1] || occ[m + 30] || blk[m + 30])) st = 'short';
        list.push({ t: toT(m), m: m, s: st, sess: si, appt: occ[m] || null, block: blk[m] || null });
      }
    });
    return { info: info, list: list };
  }
  function freeCount(doc, ds, mode) { return slots(doc, ds, { mode: mode }).list.filter(function (x) { return x.s === 'free'; }).length; }
  function windowDays() { var n = cfg().settings.windowDays || 14, t = today(), out = []; for (var i = 0; i < n; i++) out.push(addDays(t, i)); return out; }
  function nextFree(doc, mode) {
    var w = windowDays();
    for (var i = 0; i < w.length; i++) { var l = slots(doc, w[i], { mode: mode }).list; for (var j = 0; j < l.length; j++) if (l[j].s === 'free') return { date: w[i], time: l[j].t }; }
    return null;
  }

  /* ---------- patients and documents ---------- */
  function patients() {
    var map = {};
    all().forEach(function (a) {
      var k = digits(a.phone); if (!map[k]) map[k] = { phone: k, name: a.name, age: a.age, gender: a.gender, area: a.area || '', appts: [] };
      var p = map[k]; p.appts.push(a);
      if ((a.created || '') >= (p.latest || '')) { p.latest = a.created || ''; p.name = a.name; if (a.age) p.age = a.age; }
    });
    var t = today();
    return Object.keys(map).map(function (k) {
      var p = map[k];
      p.appts.sort(function (x, y) { return (y.date + y.time).localeCompare(x.date + x.time); });
      p.visits = p.appts.filter(function (a) { return a.status === 'done'; }).length;
      p.last = p.appts.filter(function (a) { return a.status === 'done'; })[0] || null;
      p.next = p.appts.filter(function (a) { return a.date >= t && ['booked', 'confirmed', 'checkedin'].indexOf(a.status) > -1; }).slice(-1)[0] || null;
      p.depts = {}; p.appts.forEach(function (a) { p.depts[doctor(a.doc).dept] = 1; });
      p.spent = p.appts.reduce(function (s, a) { return s + (a.paid || 0) + (a.status === 'done' ? a.collected || 0 : 0); }, 0);
      if (!p.area) { var src = PATIENTS.filter(function (x) { return x[1] === k; })[0]; if (src) p.area = src[4]; }
      return p;
    });
  }
  var SEED_NOTES = {
    '9800001001': 'Works long desk hours. Prefers early morning slots.',
    '9800001002': 'Home visit. Ground floor flat. Family member usually present.',
    '9800001005': 'Minor. Call the parent, Krishnan S., for any change.',
    '9800001010': 'Missed the last session. Call before the next one.'
  };
  function notes() { var n = load('notes', null); return n || clone(SEED_NOTES); }
  function setNote(phone, text) { var n = notes(); n[digits(phone)] = text; save('notes', n); }

  function docs() {
    if (docsCache) return docsCache;
    var s = seed();
    function ap(i) { return s[i]; }
    docsCache = [
      { id: 'EP-2041', type: 'exercise', appt: ap(0).id, phone: '9800001001', doc: 'meera', date: ap(0).date,
        title: 'Home exercise plan: lower back',
        items: [['Pelvic tilt', 'Lie on your back, knees bent. Gently flatten your lower back to the floor and hold for 5 seconds.', '10 times, 2 sets, morning and evening'],
          ['Knee to chest', 'Lie on your back. Bring one knee towards your chest with both hands and hold.', 'Hold 15 seconds, 5 times each side'],
          ['Cat and camel', 'On hands and knees, slowly round your back up, then let it dip down.', '10 times, 2 sets'],
          ['Bridging', 'Lie on your back, knees bent. Lift your hips until your body is in a line and hold.', 'Hold 5 seconds, 10 times'],
          ['Walking', 'An easy-paced walk on flat ground.', '20 minutes a day']],
        advice: ['Stop any exercise that causes sharp pain and tell us at your next visit.', 'At work, stand up and move for two minutes every 45 minutes.'],
        review: 'Review at your fourth session.' },
      { id: 'RX-2057', type: 'rx', appt: ap(3).id, phone: '9800001001', doc: 'karthik', date: ap(3).date,
        title: 'Prescription and care advice: after teeth cleaning',
        items: [['Chlorhexidine mouthwash 0.12%', 'Rinse with 10 ml for 30 seconds after brushing. Do not swallow.', 'Twice a day for 7 days']],
        advice: ['Use a soft toothbrush and brush twice a day for two minutes.', 'Floss once a day.', 'Some sensitivity to cold for a day or two after cleaning is common.'],
        review: 'Next check-up and cleaning in 6 months.' },
      { id: 'EP-2063', type: 'exercise', appt: ap(4).id, phone: '9800001002', doc: 'meera', date: ap(4).date,
        title: 'Home exercise plan: knee (after surgery)',
        items: [['Ankle pumps', 'Lying down, move both feet up and down at the ankle.', '20 times, every 2 hours'],
          ['Quadriceps sets', 'Leg straight, press the back of your knee into a rolled towel and hold.', 'Hold 5 seconds, 10 times, 3 sets'],
          ['Heel slides', 'Lying down, slide your heel towards you to bend the knee, then straighten.', '10 times, 3 sets'],
          ['Straight leg raise', 'Tighten the thigh and lift the straight leg to the height of the other knee.', '10 times, 2 sets'],
          ['Sit to stand', 'From a firm chair with armrests, stand up and sit down slowly. Use your hands if needed.', '8 times, 2 sets']],
        advice: ['Do the exercises with someone nearby for the first week.', 'Use your walker or stick as advised by your surgeon.'],
        review: 'Measurements are repeated at the next home visit.' },
      { id: 'EP-2088', type: 'exercise', appt: ap(14).id, phone: '9800001003', doc: 'meera', date: ap(14).date,
        title: 'Home exercise plan: knee strength',
        items: [['Quadriceps sets', 'Leg straight, press the knee down into a rolled towel and hold.', 'Hold 5 seconds, 10 times, 2 sets'],
          ['Mini squats', 'Holding a kitchen counter, bend both knees a little and come back up.', '10 times, 2 sets'],
          ['Step-ups', 'Step up onto the lowest stair with support and step down.', '10 times each leg']],
        advice: ['Keep the movements slow and controlled.'], review: 'Review in two sessions.' }
    ];
    return docsCache;
  }
  function docsFor(phone) { var d = digits(phone); return docs().filter(function (x) { return x.phone === d; }); }

  /* ---------- labels ---------- */
  var STATUS = {
    booked: { en: 'Booked', ta: 'புக் ஆனது' }, confirmed: { en: 'Confirmed', ta: 'உறுதி செய்யப்பட்டது' },
    checkedin: { en: 'Checked in', ta: 'வந்துவிட்டீர்கள்' }, done: { en: 'Done', ta: 'முடிந்தது' },
    noshow: { en: 'Missed', ta: 'வரவில்லை' }, cancelled: { en: 'Cancelled', ta: 'ரத்து செய்யப்பட்டது' }
  };
  var SRC = { site: 'Booked online', phone: 'Phone booking', walkin: 'Walk-in' };

  /* ---------- simple line icons (24px grid, stroke) ---------- */
  var IC = {
    back: '<path d="M12 3v18"/><rect x="9" y="4" width="6" height="3.2" rx="1.6"/><rect x="9" y="10.4" width="6" height="3.2" rx="1.6"/><rect x="9" y="16.8" width="6" height="3.2" rx="1.6"/>',
    shoulder: '<circle cx="12" cy="7" r="3.2"/><path d="M4.5 20v-2.2A5.8 5.8 0 0 1 10.3 12h3.4a5.8 5.8 0 0 1 5.8 5.8V20"/><path d="M15.5 14.5l2.5 2.5"/>',
    knee: '<path d="M8 3l1.6 7.2a2 2 0 0 0 .8 1.2l3.2 2.2a2 2 0 0 1 .8 1.8L14 21"/><path d="M12.5 3l.9 4.5M17.5 21l-.5-5.5"/>',
    run: '<circle cx="14.5" cy="4.5" r="1.8"/><path d="M7 21l3-5.5 3 2 .5 3.5"/><path d="M10 15.5l1.2-5.5 4 2 3-1"/><path d="M11.2 10L8 11l-2 3"/>',
    tooth: '<path d="M7.6 3.6C5 3.6 3.6 5.6 4.1 8.4c.4 2.3 1.5 3.9 1.9 6.3.5 2.8 1 5.7 2.4 5.7 1.2 0 1.5-2.5 2-4.3.3-1 .9-1.6 1.6-1.6s1.3.6 1.6 1.6c.5 1.8.8 4.3 2 4.3 1.4 0 1.9-2.9 2.4-5.7.4-2.4 1.5-4 1.9-6.3.5-2.8-.9-4.8-3.5-4.8-1.8 0-2.6.9-4.4.9s-2.6-.9-4.4-.9z"/>',
    braces: '<rect x="3" y="7" width="18" height="10" rx="5"/><path d="M3.5 12h17"/><rect x="6.5" y="10.5" width="2.5" height="3" rx=".6"/><rect x="10.75" y="10.5" width="2.5" height="3" rx=".6"/><rect x="15" y="10.5" width="2.5" height="3" rx=".6"/>',
    sparkle: '<path d="M11 3.5l1.7 4.6 4.6 1.7-4.6 1.7L11 16.1l-1.7-4.6-4.6-1.7 4.6-1.7z"/><path d="M18 14.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
    filling: '<path d="M7.6 3.6C5 3.6 3.6 5.6 4.1 8.4c.4 2.3 1.5 3.9 1.9 6.3.5 2.8 1 5.7 2.4 5.7 1.2 0 1.5-2.5 2-4.3.3-1 .9-1.6 1.6-1.6s1.3.6 1.6 1.6c.5 1.8.8 4.3 2 4.3 1.4 0 1.9-2.9 2.4-5.7.4-2.4 1.5-4 1.9-6.3.5-2.8-.9-4.8-3.5-4.8-1.8 0-2.6.9-4.4.9s-2.6-.9-4.4-.9z"/><circle cx="12" cy="9" r="1.8"/>',
    chat: '<path d="M4 5.5h16v10H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>',
    cal: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    home: '<path d="M4 11l8-6.5 8 6.5"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5h4v5"/>',
    clinic: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/>',
    user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>',
    users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M15.5 5a3.2 3.2 0 0 1 0 6.2M17 14.2a6 6 0 0 1 4 5.8"/>',
    phone: '<path d="M6.5 3.5h3l1.5 4-2 1.3a11 11 0 0 0 6.2 6.2l1.3-2 4 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2z"/>',
    wa: '<path d="M4.5 19.5l1.2-3.8A8 8 0 1 1 8.6 18.6z"/><path d="M9.2 8.6c.3 2.6 2.2 4.6 4.9 5.2l1.1-1.2 1.6.8c-.2 1-1 1.7-2 1.7-3.5-.3-6.2-3-6.5-6.5 0-1 .7-1.8 1.7-2l.8 1.6z"/>',
    pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
    check: '<path d="M5 12.5l4.2 4.2L19 7"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    left: '<path d="M14.5 5.5L8 12l6.5 6.5"/>',
    right: '<path d="M9.5 5.5L16 12l-6.5 6.5"/>',
    down: '<path d="M6 9.5l6 6 6-6"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    file: '<path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10.5A.5.5 0 0 1 6.5 20V4a.5.5 0 0 1 .5-.5z"/><path d="M14 3.5V8h4M9.5 12.5h5M9.5 16h5"/>',
    download: '<path d="M12 4v11M7.5 11L12 15.5 16.5 11M5 19.5h14"/>',
    search: '<circle cx="11" cy="11" r="6"/><path d="M15.5 15.5L20 20"/>',
    lock: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
    alert: '<path d="M12 4l9 16H3z"/><path d="M12 10v4.5M12 17.2v.1"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8v.1"/>',
    rupee: '<path d="M7 5h10M7 9h10M7 5h3.5a4 4 0 0 1 0 8H7l7 6"/>',
    chart: '<path d="M4 20h16"/><rect x="5.5" y="11" width="3" height="7" rx="1"/><rect x="10.5" y="6" width="3" height="12" rx="1"/><rect x="15.5" y="13.5" width="3" height="4.5" rx="1"/>',
    list: '<path d="M9 7h11M9 12h11M9 17h11"/><circle cx="5" cy="7" r=".8"/><circle cx="5" cy="12" r=".8"/><circle cx="5" cy="17" r=".8"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4L18 18M6 18l1.6-1.6M16.4 7.6L18 6"/>',
    globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.4 3.5 5.3 3.5 8.5s-1.1 6.1-3.5 8.5c-2.4-2.4-3.5-5.3-3.5-8.5s1.1-6.1 3.5-8.5z"/>',
    print: '<path d="M7 9V4h10v5"/><rect x="4" y="9" width="16" height="7" rx="2"/><path d="M7 14h10v6H7z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    wave: '<path d="M3 14c2 0 2-2 4.5-2s2.5 2 4.5 2 2-2 4.5-2 2.5 2 4.5 2"/><path d="M3 18c2 0 2-2 4.5-2s2.5 2 4.5 2 2-2 4.5-2 2.5 2 4.5 2"/><path d="M12 4.5c-1.6 1.7-2.4 3.4-2.4 5"/><path d="M12 4.5c1.6 1.7 2.4 3.4 2.4 5"/>'
  };
  function icon(name, cls) {
    return '<svg class="ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (IC[name] || '') + '</svg>';
  }

  /* ---------- the slot pill grid (signature component, shared by both views) ---------- */
  function slotGrid(res, sel, L, lang, ownerMode) {
    var info = res.info, out = '';
    if (info.state !== 'open') return '';
    var sess = info.sessions;
    sess.forEach(function (s, si) {
      var items = res.list.filter(function (x) { return x.sess === si; });
      var free = items.filter(function (x) { return x.s === 'free'; }).length;
      if (si > 0) out += '<div class="slot-lunch" role="note">' + icon('clock') + '<span>' + esc(L.lunch) + ' · ' + fmtTime(toT(sess[si - 1][1]), lang) + ' – ' + fmtTime(toT(s[0]), lang) + '</span></div>';
      out += '<div class="slot-sess"><h3>' + esc(si === 0 ? L.morning : L.afternoon) + '</h3><span>' + fmtTime(toT(s[0]), lang) + ' – ' + fmtTime(toT(s[1]), lang) + ' · ' + free + ' ' + esc(L.freeN) + '</span></div>';
      out += '<div class="slot-grid" role="group" aria-label="' + esc(si === 0 ? L.morning : L.afternoon) + '">';
      items.forEach(function (x) {
        var tm = fmtTime(x.t, lang), isSel = sel === x.t;
        if (x.s === 'free' || (ownerMode && x.s === 'past')) {
          out += '<button type="button" class="slot ' + (isSel ? 'is-sel' : 'is-free') + '" data-slot="' + x.t + '" aria-pressed="' + isSel + '">' +
            '<span class="slot-t">' + (isSel ? icon('check') : '') + tm + '</span><span class="slot-s">' + esc(isSel ? L.selected : L.free) + '</span></button>';
        } else {
          var lab = x.s === 'booked' ? (x.appt && x.appt.id === L.mine ? L.yours : L.booked) : x.s === 'blocked' ? L.blocked : x.s === 'short' ? L.short : L.past;
          var cls = x.s === 'booked' && x.appt && x.appt.id === L.mine ? 'is-yours' : 'is-' + x.s;
          out += '<button type="button" class="slot ' + cls + '" disabled aria-disabled="true"><span class="slot-t">' + (x.s === 'booked' || x.s === 'blocked' ? icon('lock') : '') + '<s>' + tm + '</s></span><span class="slot-s">' + esc(lab) + '</span></button>';
        }
      });
      out += '</div>';
    });
    return out;
  }

  window.addEventListener('storage', function (e) { if (!e.key || e.key.indexOf(P) === 0) cfgCache = null; });

  window.ND = {
    load: load, save: save, esc: esc, pad: pad, clone: clone,
    ymd: ymd, parse: parse, addDays: addDays, today: today, nowM: nowM, toM: toM, toT: toT,
    fmtTime: fmtTime, fmtDate: fmtDate, fmtLong: fmtLong, rs: rs, digits: digits, fmtPhone: fmtPhone, validPhone: validPhone,
    DAY: DAY, MON: MON, CLINIC: CLINIC, DOCTORS: DOCTORS, TREATMENTS: TREATMENTS, CONSULT: CONSULT, STATUS: STATUS, SRC: SRC,
    img: img, cfg: cfg, setCfg: setCfg, defaultCfg: defaultCfg, all: all, get: get, update: update, add: add,
    tr: tr, doctor: doctor, fee: fee, optFee: optFee, fromFee: fromFee, hidden: hidden, consultFee: consultFee,
    areas: areas, areaCharge: areaCharge, perVisit: perVisit, dueAt: dueAt,
    dayInfo: dayInfo, slots: slots, freeCount: freeCount, windowDays: windowDays, nextFree: nextFree,
    patients: patients, notes: notes, setNote: setNote, docs: docs, docsFor: docsFor,
    icon: icon, slotGrid: slotGrid,
    reset: function () { Object.keys(localStorage).forEach(function (k) { if (k.indexOf(P) === 0) localStorage.removeItem(k); }); cfgCache = null; }
  };
})();
