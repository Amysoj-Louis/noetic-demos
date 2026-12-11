/* Ilavam Bridal Studio demo: shared data, storage and availability.
   Used by the customer site (index.html) and the owner app (owner.html); both read the same localStorage. */
(function () {
  'use strict';

  var K = {
    bookings: 'ilavam-bookings', patch: 'ilavam-patch', catalog: 'ilavam-catalog',
    settings: 'ilavam-settings', blocked: 'ilavam-blocked', notes: 'ilavam-notes', prep: 'ilavam-prep'
  };

  function img(id, w) { return 'https://images.unsplash.com/photo-' + id + '?w=' + (w || 800) + '&q=70&auto=format'; }

  /* ---------- Catalogue ---------- */
  var PACKAGES = [
    { id: 'hd', group: 'wedding', name: 'Bridal HD makeup', price: 18000, rank: 1,
      hours: { en: 'About 3 hours', ta: 'சுமார் 3 மணி நேரம்' },
      photos: ['1769500802903-bf725cc1efbd', '1610173827043-9db50e0d8ef9', '1686865604150-43f95d61416c'],
      alts: ['Bride in a maroon and white silk saree with layered gold necklaces',
        'Bride in red with gold jewellery and henna on her hands',
        'Hands with bridal henna and gold bangles on an ivory silk saree with a red border'],
      short: { en: 'The muhurtham look with a natural HD finish that holds up in close-up photos.',
        ta: 'முகூர்த்தத்துக்கு இயல்பான HD finish. அருகில் எடுக்கும் photos-லும் அழகாகத் தெரியும்.' },
      includes: {
        en: ['Skin prep and HD base', 'Eyes, lashes and lips to match your saree', 'Hairstyle with flowers (bun or braid)', 'Saree draping and pleating', 'Jewellery and nethi chutti setting', 'One touch-up before the muhurtham photos'],
        ta: ['சருமத் தயாரிப்பு, HD base', 'புடவைக்கு ஏற்ற கண், lashes, உதடு', 'பூவுடன் hairstyle (கொண்டை அல்லது பின்னல்)', 'புடவை கட்டுதல், மடிப்பு', 'நகை, நெற்றிச்சுட்டி அமைத்தல்', 'முகூர்த்த photos-க்கு முன் ஒரு touch-up'] } },
    { id: 'airbrush', group: 'wedding', name: 'Bridal airbrush makeup', price: 25000, rank: 2,
      hours: { en: 'About 3.5 hours', ta: 'சுமார் 3.5 மணி நேரம்' },
      photos: ['1684868265714-fd2300637c23', '1600685890506-593fdf55949b', '1617633150878-7df1d12a9a57'],
      alts: ['Close-up of a bride with soft pink eye makeup and a gold nose ring',
        'Smiling bride in red with a veil, gold jewellery and defined eyes',
        'Bride in red and gold with a maang tikka and heavy gold jewellery'],
      short: { en: 'A light, even airbrush finish for a long day and close-up photos.',
        ta: 'நீண்ட நாளுக்கும் close-up photos-க்கும் லேசான, சீரான airbrush finish.' },
      includes: {
        en: ['Skin prep and airbrush base', 'Lashes and long-wear lips', 'Hairstyle with flowers', 'Saree draping and pleating', 'Jewellery setting', 'Touch-up after the muhurtham'],
        ta: ['சருமத் தயாரிப்பு, airbrush base', 'Lashes, நீண்ட நேரம் நிற்கும் lipstick', 'பூவுடன் hairstyle', 'புடவை கட்டுதல், மடிப்பு', 'நகை அமைத்தல்', 'முகூர்த்தத்துக்குப் பின் touch-up'] } },
    { id: 'twolooks', group: 'wedding', name: 'Muhurtham + reception, two looks', price: 32000, rank: 3,
      hours: { en: 'Morning about 3 hours, evening about 2 hours', ta: 'காலை சுமார் 3 மணி, மாலை சுமார் 2 மணி நேரம்' },
      photos: ['1769500809146-953b80aaa98e', '1762068863020-4ca97ec60cb3', '1769500801406-d5abac0429c3'],
      alts: ['Bride in a pink and gold silk saree standing between two blue windows',
        'Reception look with an ivory outfit, layered necklace and soft glam',
        'Bride in a maroon and gold silk saree, photographed outdoors'],
      short: { en: 'Muhurtham in the morning and reception in the evening, on the same day.',
        ta: 'ஒரே நாளில் காலை முகூர்த்தம், மாலை reception. இரண்டு லுக்.' },
      includes: {
        en: ['HD muhurtham look in the morning', 'Fresh reception look in the evening', 'Two hairstyles and two drapes', 'Jewellery change between looks', 'Artist with you morning and evening'],
        ta: ['காலையில் HD முகூர்த்த லுக்', 'மாலையில் புதிய reception லுக்', 'இரண்டு hairstyle, இரண்டு முறை புடவை கட்டுதல்', 'லுக் மாறும்போது நகை மாற்றம்', 'காலையிலும் மாலையிலும் artist உங்களுடன்'] } },
    { id: 'reception', group: 'reception', name: 'Engagement or reception look', price: 12000, rank: 4,
      hours: { en: 'About 2 hours', ta: 'சுமார் 2 மணி நேரம்' },
      photos: ['1787831082601-0344aab443a9', '1756483527259-8017fa38b947', '1756483560049-e7b2208f99a0'],
      alts: ['Soft glam look with emerald and gold jewellery and a nose ring',
        'Reception look in turquoise and gold',
        'Smiling engagement look with traditional gold jewellery'],
      short: { en: 'Soft glam or an evening look for the engagement or reception stage.',
        ta: 'நிச்சயதார்த்தம் அல்லது reception மேடைக்கு soft glam அல்லது evening லுக்.' },
      includes: {
        en: ['HD makeup, soft or evening glam', 'Hairstyle: waves, bun or open hair', 'Saree draping or lehenga setting', 'Jewellery setting'],
        ta: ['HD makeup, soft அல்லது evening glam', 'Hairstyle: waves, கொண்டை அல்லது open hair', 'புடவை கட்டுதல் அல்லது lehenga setting', 'நகை அமைத்தல்'] } }
  ];

  var ADDONS = [
    { id: 'mehendi', price: 6000, qty: false, name: { en: 'Bridal mehendi, hands and feet (day before)', ta: 'மணப்பெண் மெஹந்தி, கை, கால் (முந்தைய நாள்)' } },
    { id: 'family', price: 4000, qty: true, name: { en: 'Family or bridesmaid makeup', ta: 'குடும்பத்தினர் / தோழிகளுக்கு makeup' } },
    { id: 'drape', price: 1000, qty: true, name: { en: 'Saree draping for family', ta: 'குடும்பத்தினருக்கு புடவை கட்டுதல்' } },
    { id: 'hairchange', price: 2500, qty: false, name: { en: 'Extra hairstyle change', ta: 'கூடுதல் hairstyle மாற்றம்' } }
  ];

  var CATS = [
    { id: 'hair', name: { en: 'Hair', ta: 'முடி' }, photo: '1580618672591-eb180b1a973f', alt: 'Stylist blow-drying a client\'s hair with a round brush' },
    { id: 'facial', name: { en: 'Facial', ta: 'Facial' }, photo: '1782159981479-5e90597f284a', alt: 'Client relaxing during a facial massage' },
    { id: 'spa', name: { en: 'Hair spa', ta: 'Hair spa' }, photo: '1717160675643-53a7a2ebaa9f', alt: 'Client having her hair washed at a salon basin' },
    { id: 'makeup', name: { en: 'Party makeup', ta: 'Party makeup' }, photo: '1773688189414-7637b9b138e1', alt: 'Makeup artist applying blush to a client' }
  ];

  var SERVICES = [
    { id: 'haircut', cat: 'hair', mins: 60, price: 900, name: { en: 'Haircut and blow-dry', ta: 'Haircut, blow-dry' }, note: { en: 'Cut to suit your face, wash and blow-dry.', ta: 'முக அமைப்புக்கு ஏற்ற cut, wash, blow-dry.' } },
    { id: 'trim', cat: 'hair', mins: 30, price: 400, name: { en: 'Trim or fringe', ta: 'Trim அல்லது fringe' }, note: { en: 'Ends or fringe only, no wash.', ta: 'நுனி வெட்டுதல் அல்லது fringe மட்டும்.' } },
    { id: 'blowdry', cat: 'hair', mins: 30, price: 600, name: { en: 'Blow-dry and styling', ta: 'Blow-dry, styling' }, note: { en: 'Straight, soft waves or volume for an event.', ta: 'நிகழ்ச்சிக்கு straight, soft waves அல்லது volume.' } },
    { id: 'cleanup', cat: 'facial', mins: 30, price: 800, name: { en: 'Cleanup', ta: 'Cleanup' }, note: { en: 'Cleanse, scrub, steam and pack.', ta: 'சுத்தம், scrub, ஆவி, pack.' } },
    { id: 'fruit', cat: 'facial', mins: 60, price: 1500, name: { en: 'Fruit facial', ta: 'Fruit facial' }, note: { en: 'Cleanup with a face massage and fruit pack.', ta: 'முக massage, fruit pack உடன் cleanup.' } },
    { id: 'glow', cat: 'facial', mins: 60, price: 2800, name: { en: 'Pre-bridal glow facial', ta: 'Pre-bridal glow facial' }, note: { en: 'Hydrating facial, best two weeks before the wedding.', ta: 'திருமணத்துக்கு 2 வாரம் முன் செய்ய ஏற்ற hydrating facial.' } },
    { id: 'spa', cat: 'spa', mins: 60, price: 1400, name: { en: 'Hair spa', ta: 'Hair spa' }, note: { en: 'Oil massage, steam, wash and mask for dry hair.', ta: 'வறண்ட முடிக்கு oil massage, ஆவி, wash, mask.' } },
    { id: 'protein', cat: 'spa', mins: 60, price: 2200, name: { en: 'Protein hair spa', ta: 'Protein hair spa' }, note: { en: 'For frizzy or coloured hair.', ta: 'சுருண்ட அல்லது colour செய்த முடிக்கு.' } },
    { id: 'party', cat: 'makeup', mins: 60, price: 4500, name: { en: 'Party makeup with hairstyle', ta: 'Party makeup, hairstyle உடன்' }, note: { en: 'For functions, receptions and family events.', ta: 'விழாக்கள், reception, குடும்ப நிகழ்ச்சிகளுக்கு.' } },
    { id: 'saree', cat: 'makeup', mins: 30, price: 1000, name: { en: 'Saree draping', ta: 'புடவை கட்டுதல்' }, note: { en: 'Silk, Kanjeevaram or pre-pleated.', ta: 'பட்டு, காஞ்சிபுரம் அல்லது pre-pleated புடவை.' } }
  ];

  var STAFF = [
    { id: 'revathi', name: 'Revathi', skills: ['bridal', 'makeup'], role: { en: 'Lead bridal artist', ta: 'முதன்மை bridal artist' } },
    { id: 'nazreen', name: 'Nazreen', skills: ['bridal', 'makeup', 'hair'], role: { en: 'Bridal artist, hair and makeup', ta: 'Bridal artist, hair, makeup' } },
    { id: 'sangeetha', name: 'Sangeetha', skills: ['bridal', 'makeup'], role: { en: 'Bridal artist', ta: 'Bridal artist' } },
    { id: 'kavya', name: 'Kavya', skills: ['hair', 'spa'], role: { en: 'Hair stylist', ta: 'Hair stylist' } },
    { id: 'swetha', name: 'Swetha', skills: ['facial', 'spa'], role: { en: 'Skin and hair spa', ta: 'Skin, hair spa' } }
  ];

  var LOOKS = [
    { id: 'l1', event: 'wedding', photo: '1769500809146-953b80aaa98e', link: 'twolooks', alt: 'Bride in a pink and gold silk saree standing between two blue windows',
      title: { en: 'Pink silk, morning muhurtham', ta: 'பிங்க் பட்டு, காலை முகூர்த்தம்' },
      notes: { en: 'Warm HD base, soft brown eyes and a jasmine bun. Changed to waves for the evening reception.', ta: 'வெதுவெதுப்பான HD base, மென்மையான brown கண்கள், மல்லிகைக் கொண்டை. மாலை reception-க்கு waves.' } },
    { id: 'l2', event: 'wedding', photo: '1769500801406-d5abac0429c3', link: 'hd', alt: 'Bride in a maroon and gold silk saree, photographed outdoors',
      title: { en: 'Maroon Kanjeevaram, garden photos', ta: 'மெரூன் காஞ்சிபுரம், தோட்ட photos' },
      notes: { en: 'Matte HD skin for daylight photos, defined brows, deep rose lips.', ta: 'பகல் வெளிச்ச photos-க்கு matte HD, தெளிவான புருவம், அடர் ரோஜா உதடு.' } },
    { id: 'l3', event: 'wedding', photo: '1769500802903-bf725cc1efbd', link: 'hd', alt: 'Bride in a maroon and white silk saree with layered gold necklaces',
      title: { en: 'Layered gold, classic drape', ta: 'அடுக்கு நகை, பாரம்பரிய கட்டு' },
      notes: { en: 'Kept the eyes soft so the jewellery leads. Pleats pinned for a long ceremony.', ta: 'நகை முன்னிலையில் தெரிய கண்கள் மென்மையாக. நீண்ட சடங்குக்கு மடிப்புகள் pin செய்யப்பட்டன.' } },
    { id: 'l4', event: 'wedding', photo: '1600685890506-593fdf55949b', link: 'airbrush', alt: 'Smiling bride in red with a veil, gold jewellery and defined eyes',
      title: { en: 'Red and gold, airbrush', ta: 'சிவப்பும் தங்கமும், airbrush' },
      notes: { en: 'Airbrush base for a 10-hour day, winged liner, veil set with hidden pins.', ta: '10 மணி நேர நாளுக்கு airbrush base, winged liner, மறைவான pins உடன் veil.' } },
    { id: 'l5', event: 'wedding', photo: '1617633150878-7df1d12a9a57', link: 'airbrush', alt: 'Bride in red and gold with a maang tikka and heavy gold jewellery',
      title: { en: 'Heavy jewellery, clean skin', ta: 'கனமான நகை, தெளிவான சருமம்' },
      notes: { en: 'Light coverage so the skin still looks like skin under a full set.', ta: 'முழு நகையுடனும் சருமம் இயல்பாகத் தெரிய லேசான coverage.' } },
    { id: 'l6', event: 'wedding', photo: '1610173827043-9db50e0d8ef9', link: 'hd', alt: 'Bride in red with gold jewellery and henna on her hands',
      title: { en: 'Red silk, henna and gold', ta: 'சிவப்பு பட்டு, மெஹந்தி, தங்கம்' },
      notes: { en: 'Pink-toned eyes to sit with the red, glossy nude lips.', ta: 'சிவப்புக்கு ஏற்ற pink கண்கள், பளபளப்பான nude உதடு.' } },
    { id: 'l7', event: 'reception', photo: '1762068863020-4ca97ec60cb3', link: 'reception', alt: 'Reception look with an ivory outfit, layered necklace and soft glam',
      title: { en: 'Ivory reception, soft glam', ta: 'Ivory reception, soft glam' },
      notes: { en: 'Champagne eyes and a soft flush for stage lights.', ta: 'மேடை விளக்குகளுக்கு champagne கண்கள், மென்மையான blush.' } },
    { id: 'l8', event: 'reception', photo: '1756483527259-8017fa38b947', link: 'reception', alt: 'Reception look in turquoise and gold',
      title: { en: 'Turquoise lehenga', ta: 'Turquoise lehenga' },
      notes: { en: 'Dewy finish, open waves and a pinned dupatta.', ta: 'Dewy finish, open waves, pin செய்த dupatta.' } },
    { id: 'l9', event: 'reception', photo: '1787831082601-0344aab443a9', link: 'twolooks', alt: 'Soft glam look with emerald and gold jewellery and a nose ring',
      title: { en: 'Emerald set, evening look', ta: 'பச்சைக்கல் நகை, மாலை லுக்' },
      notes: { en: 'The second look of a two-look day: deeper eyes, fresh hairstyle.', ta: 'இரண்டு லுக் நாளின் மாலை லுக்: அடர் கண்கள், புதிய hairstyle.' } },
    { id: 'l10', event: 'reception', photo: '1787831082735-4e1beaa13f23', link: 'reception', alt: 'Red embroidered lehenga with gold jewellery and henna',
      title: { en: 'Red lehenga reception', ta: 'சிவப்பு lehenga reception' },
      notes: { en: 'Bold lip, soft eyes, jewellery set to the neckline.', ta: 'அடர் உதடு, மென்மையான கண்கள், கழுத்துக்கு ஏற்ற நகை.' } },
    { id: 'l11', event: 'engagement', photo: '1756483560049-e7b2208f99a0', link: 'reception', alt: 'Smiling engagement look with traditional gold jewellery',
      title: { en: 'Engagement, gold and bindi', ta: 'நிச்சயதார்த்தம், தங்கமும் பொட்டும்' },
      notes: { en: 'Fresh skin, brown smoky eyes, centre-parted bun.', ta: 'Fresh சருமம், brown smoky கண்கள், நடு வகிடு கொண்டை.' } },
    { id: 'l12', event: 'engagement', photo: '1770838447151-05a876cdee3d', link: 'reception', alt: 'Engagement look in a green silk saree with a marigold garland',
      title: { en: 'Green silk, nichayathartham', ta: 'பச்சை பட்டு, நிச்சயதார்த்தம்' },
      notes: { en: 'Simple and bright for a home function, open hair with flowers.', ta: 'வீட்டு விழாவுக்கு எளிமையான, பளிச் லுக். பூவுடன் open hair.' } },
    { id: 'l13', event: 'engagement', photo: '1630663124437-382b3831e7d8', link: 'reception', alt: 'Engagement look with a purple saree, gold jewellery and henna',
      title: { en: 'Purple and gold', ta: 'ஊதா, தங்கம்' },
      notes: { en: 'Plum lips to match the border, side-swept braid.', ta: 'Border-க்கு ஏற்ற plum உதடு, பக்கவாட்டு பின்னல்.' } },
    { id: 'l14', event: 'mehendi', photo: '1730003873829-09b4b16444c1', link: 'addon:mehendi', alt: 'Close-up of bridal mehendi on both hands',
      title: { en: 'Full bridal mehendi', ta: 'முழு bridal மெஹந்தி' },
      notes: { en: 'Hands to the elbow and feet, done the evening before.', ta: 'முழங்கை வரை கை, கால். முந்தைய நாள் மாலை.' } },
    { id: 'l15', event: 'mehendi', photo: '1686865604150-43f95d61416c', link: 'addon:mehendi', alt: 'Hands with bridal henna and gold bangles on an ivory silk saree with a red border',
      title: { en: 'Mehendi with bangles', ta: 'வளையலுடன் மெஹந்தி' },
      notes: { en: 'Fine lines that stay clear next to gold bangles.', ta: 'தங்க வளையல்களுக்கு அருகிலும் தெளிவாகத் தெரியும் மெல்லிய கோடுகள்.' } },
    { id: 'l16', event: 'party', photo: '1617627143750-d86bc21e42bb', link: 'service:party', alt: 'Party makeup with a pink and orange saree and gold jewellery',
      title: { en: 'Sister of the bride', ta: 'மணப்பெண்ணின் சகோதரி' },
      notes: { en: 'Party makeup and draping, done at the studio in an hour.', ta: 'Studio-வில் ஒரு மணி நேரத்தில் party makeup, புடவை கட்டுதல்.' } },
    { id: 'l17', event: 'party', photo: '1597897569252-9df44c7de0db', link: 'service:saree', alt: 'Woman in a yellow and red silk saree with gold jewellery, hands folded',
      title: { en: 'Silk draping for a function', ta: 'விழாவுக்கு பட்டுப் புடவை கட்டு' },
      notes: { en: 'Neat pleats and a pinned pallu that lasts the whole function.', ta: 'விழா முழுவதும் நிற்கும் சீரான மடிப்புகள், pin செய்த முந்தானை.' } }
  ];

  var WINDOWS = {
    early: { start: '04:30', en: 'Early morning (4 to 7 am)', ta: 'அதிகாலை (4 – 7 மணி)' },
    morning: { start: '07:30', en: 'Morning (7 to 11 am)', ta: 'காலை (7 – 11 மணி)' },
    afternoon: { start: '12:30', en: 'Afternoon (12 to 4 pm)', ta: 'மதியம் (12 – 4 மணி)' },
    evening: { start: '16:30', en: 'Evening (4 to 8 pm)', ta: 'மாலை (4 – 8 மணி)' }
  };
  var TRIAL_SLOTS = ['11:00', '14:00', '16:30'];

  var ZONES = [
    { id: 'studio', name: { en: 'At our studio, Anna Nagar', ta: 'எங்கள் studio, அண்ணா நகர்' } },
    { id: 'near', name: { en: 'Anna Nagar, Kilpauk, Mogappair, Shenoy Nagar, Aminjikarai', ta: 'அண்ணா நகர், கீழ்ப்பாக்கம், முகப்பேர், ஷெனாய் நகர், அமைந்தகரை' } },
    { id: 'city', name: { en: 'T. Nagar, Vadapalani, Egmore, Mylapore, Porur, Ambattur', ta: 'தி. நகர், வடபழனி, எழும்பூர், மயிலாப்பூர், போரூர், அம்பத்தூர்' } },
    { id: 'far', name: { en: 'Adyar, Velachery, Tambaram, OMR, ECR, Avadi', ta: 'அடையார், வேளச்சேரி, தாம்பரம், OMR, ECR, ஆவடி' } },
    { id: 'out', name: { en: 'Outside Chennai (Kanchipuram, Mahabalipuram, Puducherry)', ta: 'சென்னைக்கு வெளியே (காஞ்சிபுரம், மாமல்லபுரம், புதுச்சேரி)' } }
  ];

  var DEFAULTS = {
    advancePct: 30, perDay: 2, trialFee: 2500, token: 200,
    open: '10:00', close: '20:00', closedDay: 1, alerts: true,
    travel: { studio: 0, near: 0, city: 800, far: 1500, out: 4000 }
  };

  /* ---------- Helpers ---------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function key(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function fromKey(k) { var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function today() { var d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  function addDays(n, base) { var d = base ? new Date(base) : today(); d.setDate(d.getDate() + n); return d; }
  function dayKey(n) { return key(addDays(n)); }
  function diffDays(a, b) { return Math.round((fromKey(b) - fromKey(a)) / 86400000); }
  function rupee(n) { return '₹' + Math.round(n || 0).toLocaleString('en-IN'); }
  function loc(lang) { return lang === 'ta' ? 'ta-IN' : 'en-IN'; }
  function fmtDate(k, opts, lang) {
    return fromKey(k).toLocaleDateString(loc(lang), opts || { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  }
  function toMin(t) { var p = t.split(':'); return +p[0] * 60 + +p[1]; }
  function fromMin(m) { return pad(Math.floor(m / 60)) + ':' + pad(m % 60); }
  function timeLabel(t, lang) {
    var m = toMin(t), h = Math.floor(m / 60), mm = pad(m % 60), h12 = ((h + 11) % 12) + 1;
    if (lang === 'ta') {
      var part = h < 5 ? 'அதிகாலை' : h < 12 ? 'காலை' : h < 16 ? 'மதியம்' : h < 19 ? 'மாலை' : 'இரவு';
      return part + ' ' + h12 + ':' + mm;
    }
    return h12 + ':' + mm + ' ' + (h < 12 ? 'am' : 'pm');
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function digits(p) { return String(p || '').replace(/\D/g, '').slice(-10); }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0); }
  function L(o, lang) { return o == null ? '' : typeof o === 'string' ? o : (o[lang] || o.en); }
  function weekStart(d) { var x = new Date(d || today()); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; }

  function read(k, fallback) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? fallback : v; } catch (e) { return fallback; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } }

  /* ---------- Settings, catalogue overrides, blocked dates ---------- */
  function settings() {
    var s = read(K.settings, {}), out = {};
    Object.keys(DEFAULTS).forEach(function (k) { out[k] = s[k] != null ? s[k] : DEFAULTS[k]; });
    out.travel = Object.assign({}, DEFAULTS.travel, s.travel || {});
    return out;
  }
  function saveSettings(s) { write(K.settings, s); }

  function overrides() { return read(K.catalog, {}); }
  function withOv(list) {
    var ov = overrides();
    return list.map(function (it) {
      var o = ov[it.id] || {};
      return Object.assign({}, it, { price: o.price != null ? o.price : it.price, state: o.state || 'on', basePrice: it.price });
    });
  }
  function packages(all) { return withOv(PACKAGES).filter(function (p) { return all || p.state !== 'hidden'; }); }
  function addons(all) { return withOv(ADDONS).filter(function (p) { return all || p.state !== 'hidden'; }); }
  function services(all) { return withOv(SERVICES).filter(function (p) { return all || p.state !== 'hidden'; }); }
  function findIn(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function pkg(id) { return findIn(packages(true), id); }
  function addon(id) { return findIn(addons(true), id); }
  function service(id) { return findIn(services(true), id); }
  function staff(id) { return findIn(STAFF, id); }
  function look(id) { return findIn(LOOKS, id); }
  function cat(id) { return findIn(CATS, id); }
  function setItem(id, changes) { var ov = overrides(); ov[id] = Object.assign(ov[id] || {}, changes); write(K.catalog, ov); }

  function blocked() { return read(K.blocked, []); }
  function isBlocked(k) { return blocked().indexOf(k) >= 0; }
  function setBlocked(k, on) {
    var list = blocked().filter(function (x) { return x !== k; });
    if (on) list.push(k);
    list.sort();
    write(K.blocked, list);
  }

  /* ---------- Money ---------- */
  function bridalTotal(pkgId, addonList, zone, st) {
    st = st || settings();
    var p = pkg(pkgId), total = p ? p.price : 0, lines = [];
    (addonList || []).forEach(function (a) { var x = addon(a[0]); if (x) { total += x.price * (a[1] || 1); lines.push([x, a[1] || 1]); } });
    var travel = zone ? (st.travel[zone] || 0) : 0;
    total += travel;
    return { total: total, travel: travel, addonLines: lines };
  }
  function advanceFor(total, st) { st = st || settings(); return Math.round(total * st.advancePct / 100 / 100) * 100; }
  function paid(b) { return (b.payments || []).reduce(function (s, p) { return s + p.amt; }, 0); }
  function balance(b) { return b.status === 'cancelled' ? 0 : Math.max(0, b.total - paid(b)); }

  /* ---------- Seeds (dated relative to today so the demo never looks stale) ---------- */
  var seedCache = null, seedDay = '';
  function seeds() {
    var tk = key(today());
    if (seedCache && seedDay === tk) return seedCache.map(function (b) { return JSON.parse(JSON.stringify(b)); });
    var out = [], st = DEFAULTS, dset = { travel: DEFAULTS.travel, advancePct: DEFAULTS.advancePct };
    function shiftOpen(n) { var d = addDays(n); if (n !== 0 && d.getDay() === DEFAULTS.closedDay) n += 1; return n; }

    // [eventOffset, name, phone, pkg, addons, window, zone, venue, trialOffset, trialSlot, artist, status, source, createdOffset]
    var B = [
      [-38, 'Harini Prakash', '98400 01217', 'hd', [['mehendi', 1]], 'early', 'city', 'Hall in Vadapalani', -52, '14:00', 'revathi', 'done', 'instagram', -95],
      [-24, 'Swathi Ramesh', '98400 01342', 'airbrush', [['family', 2]], 'early', 'near', 'Home, Kilpauk', null, null, 'nazreen', 'done', 'site', -70],
      [-17, 'Pavithra Selvam', '98400 01458', 'twolooks', [], 'early', 'far', 'Hall in Velachery', -30, '11:00', 'revathi', 'done', 'site', -64],
      [-9, 'Ayesha Begum', '98400 01563', 'reception', [], 'evening', 'city', 'Hall in Egmore', null, null, 'sangeetha', 'done', 'phone', -40],
      [-3, 'Divya Sundar', '98400 01671', 'hd', [['drape', 3]], 'morning', 'near', 'Hall in Anna Nagar West', -12, '16:30', 'nazreen', 'final', 'site', -48],
      [0, 'Priya Raghavan', '98400 01786', 'hd', [['mehendi', 1], ['family', 1]], 'early', 'near', 'Hall in Kilpauk', -14, '11:00', 'revathi', 'final', 'site', -60],
      [2, 'Keerthana Murali', '98400 01894', 'airbrush', [], 'early', 'city', 'Hall in Porur', -6, '14:00', null, 'trial', 'instagram', -45],
      [2, 'Sneha Thomas', '98400 01905', 'reception', [], 'evening', 'far', 'Church hall, Adyar', null, null, 'sangeetha', 'booked', 'site', -20],
      [5, 'Nandhini Kumar', '98400 02013', 'twolooks', [['hairchange', 1]], 'early', 'near', 'Hall in Mogappair', 1, '11:00', null, 'booked', 'site', -33],
      [9, 'Gayathri Shankar', '98400 02126', 'hd', [], 'morning', 'city', 'Hall in Mylapore', null, null, 'revathi', 'booked', 'phone', -27],
      [16, 'Bhavana Reddy', '98400 02238', 'airbrush', [['family', 3], ['drape', 2]], 'early', 'far', 'Hall in Tambaram', 3, '16:30', null, 'booked', 'site', -18],
      [16, 'Monisha Arul', '98400 02349', 'hd', [], 'early', 'city', 'Hall in Ambattur', null, null, null, 'booked', 'instagram', -11],
      [23, 'Reshma Kareem', '98400 02451', 'reception', [], 'evening', 'near', 'Hall in Shenoy Nagar', null, null, null, 'booked', 'site', -9],
      [31, 'Vaishnavi Krishnan', '98400 02564', 'hd', [['mehendi', 1]], 'early', 'out', 'Temple hall, Kanchipuram', null, null, null, 'booked', 'site', -6],
      [31, 'Deepika Rajan', '98400 02677', 'twolooks', [], 'early', 'near', 'Hall in Anna Nagar', null, null, null, 'booked', 'phone', -4],
      [44, 'Sahana Iyer', '98400 02782', 'reception', [], 'evening', 'city', 'Hall in T. Nagar', null, null, null, 'booked', 'site', -2]
    ];
    B.forEach(function (r, i) {
      var p = findIn(PACKAGES, r[3]);
      var total = p.price;
      r[4].forEach(function (a) { total += findIn(ADDONS, a[0]).price * a[1]; });
      total += dset.travel[r[6]] || 0;
      var adv = Math.round(total * dset.advancePct / 100 / 100) * 100;
      var created = dayKey(r[13]), date = dayKey(r[0]);
      var pays = [{ amt: adv, date: created, method: i % 3 ? 'UPI' : 'Card', kind: 'advance' }];
      if (r[11] === 'done') pays.push({ amt: total - adv, date: date, method: i % 2 ? 'Cash' : 'UPI', kind: 'balance' });
      out.push({
        id: 'IB-' + (2401 + i), type: 'bridal', name: r[1], phone: r[2], pkg: r[3], addons: r[4], window: r[5], zone: r[6],
        venue: r[7], trialDate: r[8] == null ? '' : dayKey(shiftOpen(r[8])), trialSlot: r[9] || '', artist: r[10] || '',
        status: r[11], source: r[12], created: created, date: date, total: total, payments: pays, notes: '', seeded: true
      });
    });
    // Reshma asked to move her reception by two weeks: shows as an action for the owner.
    out[12].reschedule = { date: dayKey(37), note: 'Hall date moved by the family', state: 'pending', at: dayKey(-1) };

    // Standalone trials: [offset, name, phone, pkgInterest, slot, status, source, createdOffset]
    var T = [
      [-5, 'Kavitha Anand', '98400 03014', 'hd', '14:00', 'done', 'site', -9],
      [4, 'Anitha Joseph', '98400 03127', 'airbrush', '11:00', 'booked', 'site', -2],
      [7, 'Shalini Dev', '98400 03239', '', '16:30', 'booked', 'instagram', -1]
    ];
    T.forEach(function (r, i) {
      var date = dayKey(shiftOpen(r[0]));
      out.push({ id: 'IT-' + (1101 + i), type: 'trial', name: r[1], phone: r[2], pkg: r[3], slot: r[4], status: r[5], source: r[6],
        created: dayKey(r[7]), date: date, total: st.trialFee, payments: [{ amt: st.trialFee, date: dayKey(r[7]), method: 'UPI', kind: 'trial fee' }], notes: '', seeded: true });
    });

    // Salon: [offset, name, phone, services, slot, stylist, status, source, createdOffset]
    var S = [
      [0, 'Lakshmi Narayanan', '98400 03342', ['spa'], '10:30', 'swetha', 'booked', 'site', -2],
      [0, 'Fathima Rizwana', '98400 03456', ['haircut'], '11:30', 'kavya', 'booked', 'site', -1],
      [0, 'Ranjani Mohan', '98400 03561', ['fruit'], '13:00', 'swetha', 'booked', 'walk-in', 0],
      [0, 'Meera Balaji', '98400 03678', ['party', 'saree'], '16:00', 'sangeetha', 'booked', 'site', -3],
      [0, 'Janani Srinivasan', '98400 03789', ['blowdry'], '18:00', 'kavya', 'booked', 'instagram', -1],
      [1, 'Aishwarya Venkatesh', '98400 03891', ['glow'], '11:00', 'swetha', 'booked', 'site', -4],
      [1, 'Harini Prakash', '98400 01217', ['haircut'], '15:30', 'kavya', 'booked', 'site', -1],
      [2, 'Nandhini Kumar', '98400 02013', ['glow'], '12:00', 'swetha', 'booked', 'site', -7],
      [-1, 'Priya Raghavan', '98400 01786', ['glow'], '11:00', 'swetha', 'done', 'site', -6],
      [-2, 'Lakshmi Narayanan', '98400 03342', ['haircut'], '17:00', 'kavya', 'done', 'phone', -3],
      [-8, 'Ranjani Mohan', '98400 03561', ['cleanup'], '12:30', 'swetha', 'done', 'walk-in', -8],
      [-13, 'Sahana Iyer', '98400 02782', ['party'], '17:30', 'nazreen', 'done', 'site', -15],
      [-20, 'Lakshmi Narayanan', '98400 03342', ['spa'], '11:00', 'swetha', 'done', 'site', -22],
      [-27, 'Meera Balaji', '98400 03678', ['fruit'], '16:00', 'swetha', 'noshow', 'site', -29],
      [-34, 'Fathima Rizwana', '98400 03456', ['trim'], '12:00', 'kavya', 'done', 'site', -35]
    ];
    S.forEach(function (r, i) {
      var date = dayKey(shiftOpen(r[0]));
      var total = r[3].reduce(function (s, id) { return s + findIn(SERVICES, id).price; }, 0);
      var pays = [];
      if (r[7] === 'site') pays.push({ amt: st.token, date: dayKey(Math.min(r[8], r[0])), method: 'UPI', kind: 'token' });
      if (r[6] === 'done') pays.push({ amt: total - (r[7] === 'site' ? st.token : 0), date: date, method: i % 2 ? 'Card' : 'UPI', kind: 'balance' });
      out.push({ id: 'IS-' + (3301 + i), type: 'salon', name: r[1], phone: r[2], services: r[3], slot: r[4], stylist: r[5], status: r[6],
        source: r[7], created: dayKey(Math.min(r[8], r[0])), date: date, total: total, payments: pays, notes: '', seeded: true });
    });

    seedCache = out; seedDay = tk;
    return seeds();
  }

  /* ---------- Bookings store ---------- */
  function local() { return read(K.bookings, []); }
  function patches() { return read(K.patch, {}); }
  function all() {
    var p = patches();
    return seeds().concat(local()).map(function (b) { return p[b.id] ? Object.assign({}, b, p[b.id]) : b; });
  }
  function get(id) {
    id = String(id || '').toUpperCase().replace(/\s+/g, '');
    if (/^I[BST]\d{4}$/.test(id)) id = id.slice(0, 2) + '-' + id.slice(2);
    return findIn(all(), id);
  }
  function update(id, changes) {
    var l = local(), i = -1;
    for (var j = 0; j < l.length; j++) if (l[j].id === id) i = j;
    if (i >= 0) { Object.assign(l[i], changes); write(K.bookings, l); }
    else { var p = patches(); p[id] = Object.assign(p[id] || {}, changes); write(K.patch, p); }
  }
  function add(b) { var l = local(); l.push(b); write(K.bookings, l); }
  function newId(prefix) {
    var ids = all().map(function (b) { return b.id; }), id;
    do { id = prefix + '-' + (5000 + Math.floor(Math.random() * 4900)); } while (ids.indexOf(id) >= 0);
    return id;
  }
  function find(id, phone) {
    var b = get(id);
    if (!b || digits(b.phone) !== digits(phone)) return null;
    return b;
  }
  function resetDemo() { Object.keys(K).forEach(function (k) { try { localStorage.removeItem(K[k]); } catch (e) {} }); }

  function notes() { return read(K.notes, {}); }
  function setNote(phone, text) { var n = notes(); n[digits(phone)] = text; write(K.notes, n); }

  /* ---------- Availability ---------- */
  function live(b) { return b.status !== 'cancelled'; }
  function bridalOn(k, list) { return (list || all()).filter(function (b) { return b.type === 'bridal' && live(b) && b.date === k; }); }

  /* Bridal date state for customers: past | blocked | full | few | open */
  function dateState(k, list, st) {
    st = st || settings();
    if (k <= key(today())) return 'past'; // bridal dates are booked from tomorrow on
    if (isBlocked(k)) return 'blocked';
    var n = bridalOn(k, list).length;
    if (n >= st.perDay) return 'full';
    if (st.perDay > 1 && n === st.perDay - 1) return 'few';
    return 'open';
  }
  function nextOpenDates(n, from) {
    var out = [], list = all(), st = settings(), i = from || 1;
    while (out.length < n && i < 200) { var k = dayKey(i); var s = dateState(k, list, st); if (s === 'open' || s === 'few') out.push({ k: k, s: s }); i++; }
    return out;
  }
  function studioClosed(k, st) {
    st = st || settings();
    return fromKey(k).getDay() === +st.closedDay || isBlocked(k);
  }
  /* Trial events from standalone trials and trials attached to bridal bookings */
  function trialsOn(k, list) {
    var out = [];
    (list || all()).forEach(function (b) {
      if (!live(b)) return;
      if (b.type === 'trial' && b.date === k) out.push({ slot: b.slot, b: b });
      if (b.type === 'bridal' && b.trialDate === k) out.push({ slot: b.trialSlot, b: b });
    });
    return out;
  }
  function trialSlots(k, list) {
    var st = settings();
    if (k < key(today()) || studioClosed(k, st)) return [];
    var taken = trialsOn(k, list).map(function (t) { return t.slot; });
    var nowMin = new Date().getHours() * 60 + new Date().getMinutes();
    return TRIAL_SLOTS.map(function (t) {
      var ok = taken.indexOf(t) < 0 && !(k === key(today()) && toMin(t) < nowMin + 120);
      return { time: t, ok: ok };
    });
  }
  function stylistFree(s, k, start, dur, list) {
    if (bridalOn(k, list).some(function (b) { return b.artist === s.id; })) return false;
    var end = start + dur;
    var clash = list.some(function (b) {
      if (b.type !== 'salon' || !live(b) || b.date !== k || b.stylist !== s.id) return false;
      var bs = toMin(b.slot), be = bs + b.services.reduce(function (m, id) { var x = findIn(SERVICES, id); return m + (x ? x.mins : 30); }, 0);
      return start < be && bs < end;
    });
    if (clash) return false;
    for (var m = start; m < end; m += 30) if (hash(k + s.id + m) % 100 < 16) return false; // walk-ins and phone bookings
    return true;
  }
  function needSkills(ids) {
    var out = [];
    ids.forEach(function (id) { var x = findIn(SERVICES, id); if (x && out.indexOf(x.cat) < 0) out.push(x.cat); });
    return out;
  }
  function stylistsFor(ids) {
    var need = needSkills(ids);
    return STAFF.filter(function (s) { return need.length && need.every(function (c) { return s.skills.indexOf(c) >= 0; }); });
  }
  function duration(ids) { return ids.reduce(function (m, id) { var x = findIn(SERVICES, id); return m + (x ? x.mins : 0); }, 0); }
  function salonSlots(k, ids, who) {
    var st = settings(), list = all();
    if (!ids.length || k < key(today()) || studioClosed(k, st)) return [];
    var dur = duration(ids), need = needSkills(ids);
    var open = toMin(st.open), close = toMin(st.close);
    var now = new Date(), nowMin = now.getHours() * 60 + now.getMinutes();
    var out = [];
    for (var m = open; m + dur <= close; m += 30) {
      var ok;
      if (k === key(today()) && m < nowMin + 30) ok = false;
      else if (who && who !== 'any') { var s = staff(who); ok = !!s && stylistFree(s, k, m, dur, list); }
      else ok = need.every(function (c) { return STAFF.some(function (s) { return s.skills.indexOf(c) >= 0 && stylistFree(s, k, m, dur, list); }); });
      out.push({ time: fromMin(m), ok: ok });
    }
    return out;
  }
  function pickStylist(k, ids, time) {
    var list = all(), dur = duration(ids), m = toMin(time);
    var full = stylistsFor(ids).filter(function (s) { return stylistFree(s, k, m, dur, list); });
    if (full.length) return full[0].id;
    var c = needSkills(ids)[0];
    var any = STAFF.filter(function (s) { return s.skills.indexOf(c) >= 0 && stylistFree(s, k, m, dur, list); });
    return any.length ? any[0].id : '';
  }

  /* Day agenda for the owner: bridal calls, trials and salon slots, sorted by time */
  function agenda(k, list) {
    list = list || all();
    var out = [];
    list.forEach(function (b) {
      if (!live(b)) return;
      if (b.type === 'bridal' && b.date === k) out.push({ kind: 'bridal', time: WINDOWS[b.window].start, b: b });
      if (b.type === 'bridal' && b.trialDate === k) out.push({ kind: 'trial', time: b.trialSlot, b: b });
      if (b.type === 'trial' && b.date === k) out.push({ kind: 'trial', time: b.slot, b: b });
      if (b.type === 'salon' && b.date === k) out.push({ kind: 'salon', time: b.slot, b: b });
    });
    return out.sort(function (a, b) { return toMin(a.time) - toMin(b.time); });
  }

  /* ---------- Month calendar (shared by both sides) ----------
     opts: month (Date), selected (key), status(k) -> {state, label, disabled, extra}, onPick(k), onMonth(Date),
     minMonth (Date), label, lang, dow (array of 7 short names) */
  function calendar(el, opts) {
    var lang = opts.lang || 'en';
    var m = new Date(opts.month.getFullYear(), opts.month.getMonth(), 1);
    var title = m.toLocaleDateString(loc(lang), { month: 'long', year: 'numeric' });
    var min = opts.minMonth ? new Date(opts.minMonth.getFullYear(), opts.minMonth.getMonth(), 1) : null;
    var canPrev = !min || m > min;
    var dow = opts.dow || ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    var dowLong = [0, 1, 2, 3, 4, 5, 6].map(function (i) { return new Date(2023, 0, 1 + i).toLocaleDateString(loc(lang), { weekday: 'long' }); });
    var html = '<div class="cal-head"><button type="button" class="cal-nav" data-nav="-1" aria-label="' + esc(opts.prevLabel || 'Previous month') + '"' +
      (canPrev ? '' : ' disabled') + '><span aria-hidden="true">&lsaquo;</span></button>' +
      '<p class="cal-title" aria-live="polite">' + esc(title) + '</p>' +
      '<button type="button" class="cal-nav" data-nav="1" aria-label="' + esc(opts.nextLabel || 'Next month') + '"><span aria-hidden="true">&rsaquo;</span></button></div>' +
      '<div class="cal-grid" role="grid" aria-label="' + esc((opts.label || 'Calendar') + ', ' + title) + '"><div class="cal-row" role="row">';
    dow.forEach(function (d, i) { html += '<span class="cal-dow" role="columnheader" aria-label="' + esc(dowLong[i]) + '">' + esc(d) + '</span>'; });
    html += '</div><div class="cal-row" role="row">';
    var first = m.getDay(), days = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate(), cells = 0, tk = key(today());
    for (var i = 0; i < first; i++) { html += '<span class="cal-empty" role="gridcell"></span>'; cells++; }
    for (var d = 1; d <= days; d++) {
      var k = key(new Date(m.getFullYear(), m.getMonth(), d));
      var st = opts.status(k) || {};
      var cls = 'cal-day' + (st.state ? ' is-' + st.state : '') + (k === opts.selected ? ' is-selected' : '') + (k === tk ? ' is-today' : '');
      var aria = fmtDate(k, { weekday: 'long', day: 'numeric', month: 'long' }, lang) + (st.label ? ', ' + st.label : '');
      html += '<span role="gridcell"><button type="button" class="' + cls + '" data-key="' + k + '" aria-label="' + esc(aria) + '"' +
        (st.disabled ? ' aria-disabled="true"' : '') + (k === opts.selected ? ' aria-pressed="true"' : '') + '><span class="cal-n">' + d + '</span>' + (st.extra || '') + '</button></span>';
      cells++;
      if (cells % 7 === 0 && d < days) html += '</div><div class="cal-row" role="row">';
    }
    while (cells % 7) { html += '<span class="cal-empty" role="gridcell"></span>'; cells++; }
    html += '</div></div>';
    el.innerHTML = html;
    el.querySelectorAll('.cal-nav').forEach(function (b) {
      b.addEventListener('click', function () { opts.onMonth(new Date(m.getFullYear(), m.getMonth() + (+b.dataset.nav), 1)); });
    });
    var btns = Array.prototype.slice.call(el.querySelectorAll('.cal-day'));
    btns.forEach(function (b, idx) {
      b.addEventListener('click', function () { if (b.getAttribute('aria-disabled') !== 'true') opts.onPick(b.dataset.key); });
      b.addEventListener('keydown', function (e) {
        var step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
        if (!step) return;
        var t = btns[idx + step];
        if (t) { e.preventDefault(); t.focus(); }
      });
    });
  }

  window.Ilavam = {
    K: K, img: img, PACKAGES: PACKAGES, ADDONS: ADDONS, SERVICES: SERVICES, CATS: CATS, STAFF: STAFF, LOOKS: LOOKS,
    WINDOWS: WINDOWS, TRIAL_SLOTS: TRIAL_SLOTS, ZONES: ZONES, DEFAULTS: DEFAULTS,
    pad: pad, key: key, fromKey: fromKey, today: today, addDays: addDays, dayKey: dayKey, diffDays: diffDays, rupee: rupee,
    fmtDate: fmtDate, timeLabel: timeLabel, toMin: toMin, esc: esc, digits: digits, L: L, weekStart: weekStart, read: read, write: write,
    settings: settings, saveSettings: saveSettings, packages: packages, addons: addons, services: services,
    pkg: pkg, addon: addon, service: service, staff: staff, look: look, cat: cat, setItem: setItem,
    blocked: blocked, isBlocked: isBlocked, setBlocked: setBlocked,
    bridalTotal: bridalTotal, advanceFor: advanceFor, paid: paid, balance: balance,
    all: all, get: get, update: update, add: add, newId: newId, find: find, local: local, resetDemo: resetDemo,
    notes: notes, setNote: setNote,
    bridalOn: bridalOn, dateState: dateState, nextOpenDates: nextOpenDates, studioClosed: studioClosed, trialsOn: trialsOn,
    trialSlots: trialSlots, salonSlots: salonSlots, stylistsFor: stylistsFor, duration: duration, pickStylist: pickStylist,
    agenda: agenda, calendar: calendar
  };
})();
