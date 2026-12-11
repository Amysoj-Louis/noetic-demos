/* Ponoli Studio demo: customer site. Hash routes (#/...), English and Tamil, booking flow saved to localStorage. */
(function () {
  "use strict";
  var P = window.PN, esc = P.esc, money = P.money;
  var lang = P.getLang();
  var main = document.getElementById("main"), hdr = document.getElementById("hdr"), ftr = document.getElementById("ftr");
  var menu = document.getElementById("menu"), note = document.getElementById("note"), lb = document.getElementById("lb");

  /* ---------- words: [English, Tamil] ---------- */
  var L = {
    skip: ["Skip to content", "உள்ளடக்கத்துக்குச் செல்ல"],
    home: ["Home", "முகப்பு"], portfolio: ["Portfolio", "எங்கள் படங்கள்"], packages: ["Packages", "பேக்கேஜ்கள்"],
    track: ["Track booking", "புக்கிங் நிலை"], about: ["About", "எங்களைப் பற்றி"], faq: ["FAQ", "கேள்விகள்"], policies: ["Policies", "விதிமுறைகள்"],
    bookDate: ["Book a date", "தேதி புக் செய்ய"], menu: ["Menu", "மெனு"], close: ["Close menu", "மெனுவை மூடு"],
    langBtn: ["தமிழ்", "EN"], langLabel: ["தமிழ் (Tamil)", "EN (English)"],
    tag: ["Studio · Trichy", "ஸ்டுடியோ · திருச்சி"],
    heroKicker: ["Wedding and family photography · Trichy", "கல்யாணம் & குடும்ப போட்டோகிராபி · திருச்சி"],
    heroTitle: ["Your wedding, <em>frame by frame.</em>", "உங்கள் கல்யாணம், <em>ஒவ்வொரு ஃப்ரேமிலும்.</em>"],
    heroSub: ["Weddings, pre-wedding, maternity, newborn and birthdays. Build your package, check if your date is free and block it with a {pct}% advance.",
      "கல்யாணம், ப்ரீ-வெட்டிங், மெட்டர்னிட்டி, குழந்தை, பிறந்தநாள். உங்கள் பேக்கேஜை நீங்களே அமைத்து, தேதி free-ஆ என்று பார்த்து, {pct}% advance கட்டி உறுதி செய்யுங்கள்."],
    ctaCheck: ["Check your date", "தேதி பாருங்கள்"], ctaWork: ["See our work", "எங்கள் படங்கள்"],
    secEvents: ["What we shoot", "நாங்கள் எடுப்பவை"], secPackages: ["Signature packages", "முக்கிய பேக்கேஜ்கள்"],
    allPackages: ["All packages", "எல்லா பேக்கேஜ்களும்"], from: ["from {p}", "{p} முதல்"],
    secHow: ["How booking works", "புக்கிங் எப்படி"],
    how1t: ["Build your package", "பேக்கேஜை அமையுங்கள்"],
    how1d: ["Photo only or photo + video, photographers, hours, drone and albums. The price updates as you choose.", "போட்டோ மட்டும் அல்லது போட்டோ + வீடியோ, போட்டோகிராபர்கள், நேரம், ட்ரோன், ஆல்பம். தேர்வு செய்யும்போதே விலை தெரியும்."],
    how2t: ["Pick a free date", "free தேதியைத் தேர்ந்தெடுங்கள்"],
    how2d: ["We take one wedding a day, so taken dates show as booked.", "ஒரு நாளைக்கு ஒரு கல்யாணம் மட்டுமே. புக் ஆன தேதிகள் 'Booked' என்று தெரியும்."],
    how3t: ["Pay {pct}% advance", "{pct}% advance கட்டுங்கள்"],
    how3d: ["Your date is blocked at once. Then follow your photos from shoot to album on this site.", "உடனே உங்கள் தேதி உறுதி. ஷூட் முதல் ஆல்பம் வரை நிலையை இங்கேயே பார்க்கலாம்."],
    secStories: ["Recent stories", "சமீபத்திய கதைகள்"], allStories: ["Full portfolio", "முழு போர்ட்ஃபோலியோ"],
    secVisit: ["Visit the studio", "ஸ்டுடியோவுக்கு வாருங்கள்"], sampleAddr: ["Sample address", "மாதிரி முகவரி"],
    addr: ["Thillai Nagar, Tiruchirappalli", "தில்லை நகர், திருச்சிராப்பள்ளி"],
    hoursLbl: ["Studio hours", "ஸ்டுடியோ நேரம்"], monSat: ["Mon to Sat", "திங்கள் - சனி"], sun: ["Sunday", "ஞாயிறு"],
    coverLbl: ["We cover", "நாங்கள் வரும் இடங்கள்"],
    coverTxt: ["All of Trichy, Srirangam and nearby towns at no travel charge. Outside Trichy: travel {p}.", "திருச்சி, ஸ்ரீரங்கம், அருகிலுள்ள ஊர்கள்: பயணக் கட்டணம் இல்லை. திருச்சிக்கு வெளியே: பயணம் {p}."],
    secFaq: ["Questions", "கேள்விகள்"], allFaq: ["All questions", "எல்லா கேள்விகளும்"],
    filterEvent: ["Event", "நிகழ்ச்சி"], all: ["All", "எல்லாம்"], frames: ["{n} frames", "{n} படங்கள்"],
    portfolioSub: ["Every story is a real-length set from one day, in the order it happened.", "ஒவ்வொரு கதையும் ஒரே நாளின் படங்கள், நடந்த வரிசையில்."],
    backPortfolio: ["Portfolio", "போர்ட்ஃபோலியோ"], pkgUsed: ["Package used", "பயன்படுத்திய பேக்கேஜ்"],
    bookThis: ["Book this package", "இந்த பேக்கேஜை புக் செய்ய"], moreStories: ["More stories", "மேலும் கதைகள்"],
    pkgSub: ["Every package can be changed: add a photographer, hours, drone or albums. The price updates as you go.", "ஒவ்வொரு பேக்கேஜையும் மாற்றலாம்: போட்டோகிராபர், நேரம், ட்ரோன், ஆல்பம் சேர்க்கலாம். விலை உடனே மாறும்."],
    coverage: ["Coverage", "கவரேஜ்"], any: ["Any", "எதுவானாலும்"], photoOnly: ["Photo only", "போட்டோ மட்டும்"], photoVideo: ["Photo + video", "போட்டோ + வீடியோ"],
    sort: ["Sort", "வரிசை"], sortLow: ["Price: low to high", "விலை: குறைவு முதல்"], sortHigh: ["Price: high to low", "விலை: அதிகம் முதல்"],
    count: ["{n} packages", "{n} பேக்கேஜ்கள்"], none: ["No package matches. Try another filter.", "பொருந்தும் பேக்கேஜ் இல்லை. வேறு filter முயற்சி செய்யுங்கள்."],
    details: ["Details", "விவரம்"], backPackages: ["Packages", "பேக்கேஜ்கள்"],
    included: ["What's included", "இதில் இருப்பவை"], canChange: ["You can change", "நீங்கள் மாற்றக்கூடியவை"],
    advBlocks: ["{a} advance blocks your date", "{a} advance கட்டினால் தேதி உறுதி"],
    nextFree: ["Next free dates", "அடுத்த free தேதிகள்"], nextFreeHint: ["Tap a date to start with it.", "ஒரு தேதியைத் தொட்டு ஆரம்பிக்கலாம்."],
    customise: ["Customise and book", "மாற்றி புக் செய்ய"], related: ["Related packages", "இதைப் போன்ற பேக்கேஜ்கள்"],
    chPh: ["Photographers: {a} to {b}, {p} each extra", "போட்டோகிராபர்கள்: {a} முதல் {b}, ஒவ்வொருவருக்கும் {p}"],
    chHrs: ["Hours: {a} to {b}, {p} each extra hour", "நேரம்: {a} முதல் {b} மணி, கூடுதல் மணிக்கு {p}"],
    chVidAdd: ["Add video coverage: +{p}", "வீடியோ கவரேஜ் சேர்க்க: +{p}"], chVidRm: ["Photo only instead: save {p}", "போட்டோ மட்டும் என்றால்: {p} குறையும்"],
    chDroneAdd: ["Add drone: +{p}", "ட்ரோன் சேர்க்க: +{p}"], chDroneRm: ["Without drone: save {p}", "ட்ரோன் இல்லாமல்: {p} குறையும்"],
    chAlb: ["Albums: layflat {a}, parents' mini {b}", "ஆல்பம்: லேஃப்ளாட் {a}, சிறிய ஆல்பம் {b}"],
    chFns: ["Nalangu, nichayathartham, mappillai azhaippu, reception", "நலங்கு, நிச்சயதார்த்தம், மாப்பிள்ளை அழைப்பு, ரிசப்ஷன்"],
    stepNames: ["Package|Date|Details|Pay", "பேக்கேஜ்|தேதி|விவரம்|பணம்"], stepOf: ["Step {n} of 4", "படி {n} / 4"],
    s1Title: ["Build your package", "உங்கள் பேக்கேஜ்"], s2Title: ["Pick your date", "தேதியைத் தேர்ந்தெடுங்கள்"],
    s3Title: ["Event details", "நிகழ்ச்சி விவரங்கள்"], s4Title: ["Check and pay", "சரிபார்த்து பணம் கட்டுங்கள்"],
    pkgLbl: ["Package", "பேக்கேஜ்"], photographers: ["Photographers", "போட்டோகிராபர்கள்"], hoursCov: ["Hours on the main day", "முக்கிய நாளில் நேரம் (மணி)"],
    eachExtra: ["{p} each extra", "கூடுதல் ஒவ்வொன்றுக்கும் {p}"], perHour: ["{p} each extra hour", "கூடுதல் மணிக்கு {p}"],
    drone: ["Drone shots", "ட்ரோன் ஷாட்கள்"], droneNote: ["Only where the venue and police allow it.", "மண்டபமும் காவல்துறையும் அனுமதிக்கும் இடங்களில் மட்டும்."],
    albums: ["Albums", "ஆல்பங்கள்"], layflat: ["Layflat album, 12x36, 40 pages", "லேஃப்ளாட் ஆல்பம், 12x36, 40 பக்கம்"], mini: ["Parents' mini album", "பெற்றோருக்கான சிறிய ஆல்பம்"],
    fewer: ["Fewer", "குறை"], more: ["More", "கூட்டு"],
    functions: ["Other functions", "மற்ற நிகழ்ச்சிகள்"], fnHint: ["Covered by the same team. You set the day and time in step 3.", "அதே டீம் கவர் செய்யும். நாள், நேரத்தை படி 3-ல் சொல்லலாம்."],
    extras: ["At the hall", "ஹாலில்"], included1: ["Included", "சேர்ந்தது"],
    total: ["Total", "மொத்தம்"], advNow: ["Advance now", "இப்போது advance"], cont: ["Continue", "அடுத்து"], back: ["Back", "பின்னால்"],
    priceSum: ["Price", "விலை"],
    dateRule: ["One wedding a day. Other shoots: up to {n} a day, on days with no wedding.", "ஒரு நாளைக்கு ஒரு கல்யாணம். மற்ற ஷூட்கள்: கல்யாணம் இல்லாத நாளில் {n} வரை."],
    prevMonth: ["Previous month", "முந்தைய மாதம்"], nextMonth: ["Next month", "அடுத்த மாதம்"],
    stFree: ["Free", "Free"], stFew: ["1 left", "1 இடம்"], stBooked: ["Booked", "Booked"], stFull: ["Full", "நிரம்பியது"], stClosed: ["Closed", "விடுமுறை"],
    yourDate: ["Your date", "உங்கள் தேதி"], noDate: ["Pick a free date to continue.", "தொடர ஒரு free தேதியைத் தேர்ந்தெடுங்கள்."],
    dateGone: ["That date was just taken. Please pick another.", "அந்த தேதி இப்போதுதான் புக் ஆனது. வேறு தேதியைத் தேர்ந்தெடுங்கள்."],
    yourName: ["Your name", "உங்கள் பெயர்"], partner: ["Partner's name", "துணையின் பெயர்"], child: ["Child's name", "குழந்தையின் பெயர்"],
    optional: ["optional", "விருப்பம்"], phone: ["Mobile number (WhatsApp)", "மொபைல் எண் (WhatsApp)"], email: ["Email", "Email"],
    venue: ["Venue or hall name", "மண்டபம் / இடத்தின் பெயர்"], venueHint: ["For a home session, write Home.", "வீட்டில் என்றால் 'Home' என்று எழுதுங்கள்."],
    area: ["Area", "பகுதி"], choose: ["Choose", "தேர்ந்தெடுங்கள்"],
    timings: ["Timings", "நேரங்கள்"], muhurtham: ["Muhurtham", "முகூர்த்தம்"], mainShoot: ["Main shoot", "முக்கிய ஷூட்"],
    startTime: ["Start time", "ஆரம்ப நேரம்"], day: ["Day", "நாள்"], dayM1: ["Day before", "முந்தைய நாள்"], day0: ["Same day", "அதே நாள்"], dayP1: ["Day after", "அடுத்த நாள்"], notFree: ["not free", "ஃப்ரீ இல்லை"],
    golden: ["Golden hour light: about 6:30 am or 4:30 pm.", "தங்க நிற வெளிச்சம்: சுமார் காலை 6:30 அல்லது மாலை 4:30."],
    notes: ["Anything we should know", "நாங்கள் தெரிந்துகொள்ள வேண்டியது"], notesHint: ["Rituals, family members to cover, shots you want.", "சடங்குகள், கட்டாயம் எடுக்க வேண்டிய உறவினர்கள், நீங்கள் விரும்பும் ஷாட்கள்."],
    errReq: ["Please fill this in.", "இதை நிரப்புங்கள்."], errPhone: ["Enter a 10-digit mobile number.", "10 இலக்க மொபைல் எண்ணைப் போடுங்கள்."],
    errEmail: ["Check the email address.", "Email முகவரியைச் சரிபாருங்கள்."], errTime: ["Add a time.", "நேரத்தைப் போடுங்கள்."],
    errFix: ["Please fix the highlighted fields.", "குறிக்கப்பட்ட இடங்களைச் சரிசெய்யுங்கள்."],
    edit: ["Edit", "மாற்று"], when: ["When", "எப்போது"], where: ["Where", "எங்கே"], who: ["Who", "யார்"],
    balance: ["Balance", "மீதித் தொகை"], balanceNote: ["Half on the shoot day, the rest when your album or files are delivered.", "பாதி ஷூட் அன்று, மீதி ஆல்பம் அல்லது படங்கள் கொடுக்கும்போது."],
    payWith: ["Pay with", "பணம் கட்டும் முறை"], upi: ["UPI", "UPI"], card: ["Card", "கார்டு"], netb: ["Net banking", "நெட் பேங்கிங்"],
    agree: ["I have read the <a href=\"#/policies\">cancellation and reschedule policy</a>.", "<a href=\"#/policies\">ரத்து, தேதி மாற்ற விதிமுறைகளைப்</a> படித்தேன்."],
    errAgree: ["Please tick this to continue.", "தொடர இதைத் டிக் செய்யுங்கள்."],
    demoPay: ["Demo: no payment is taken. On your own site this is a real UPI or card payment.", "டெமோ: பணம் எதுவும் எடுக்கப்படாது. உங்கள் சொந்த சைட்டில் இது உண்மையான UPI அல்லது கார்டு பேமென்ட்."],
    payBtn: ["Pay advance", "Advance கட்டு"], paying: ["Processing payment", "பணம் செலுத்தப்படுகிறது"],
    doneTitle: ["Your date is booked", "உங்கள் தேதி புக் ஆகிவிட்டது"], receipt: ["Booking receipt", "புக்கிங் ரசீது"],
    bookingId: ["Booking ID", "புக்கிங் ID"], issued: ["Issued", "தேதி"], advPaid: ["Advance paid", "கட்டிய advance"],
    via: ["via {m}, demo", "{m} மூலம், டெமோ"],
    next: ["What happens next", "அடுத்து என்ன"],
    next1: ["We call you within a day to go over timings and the shot list.", "ஒரு நாளுக்குள் அழைத்து நேரம், ஷாட் லிஸ்ட் பற்றிப் பேசுவோம்."],
    next2: ["Our team arrives 45 minutes before your first function.", "முதல் நிகழ்ச்சிக்கு 45 நிமிடம் முன்பே எங்கள் டீம் வந்துவிடும்."],
    next3: ["Your online gallery opens about {d} days after the shoot. Heart your album photos there.", "ஷூட் முடிந்து சுமார் {d} நாளில் online gallery திறக்கும். ஆல்பத்துக்கான படங்களை அங்கே தேர்ந்தெடுக்கலாம்."],
    next4: ["Keep this booking ID. You can check every stage on the tracking page.", "இந்த புக்கிங் ID-ஐ வைத்துக்கொள்ளுங்கள். ஒவ்வொரு நிலையையும் tracking பக்கத்தில் பார்க்கலாம்."],
    trackBtn: ["Track your booking", "புக்கிங் நிலையைப் பாருங்கள்"], homeBtn: ["Back to home", "முகப்புக்குத் திரும்ப"],
    trackTitle: ["Track your booking", "உங்கள் புக்கிங் நிலை"], trackSub: ["Enter the mobile number and booking ID from your receipt.", "ரசீதில் உள்ள மொபைல் எண்ணையும் புக்கிங் ID-யையும் போடுங்கள்."],
    showStatus: ["Show status", "நிலையைக் காட்டு"], notFound: ["No booking matches that number and ID.", "இந்த எண், ID-க்கு புக்கிங் எதுவும் இல்லை."],
    sampleHint: ["Try the sample booking: ID {id}, mobile {ph}.", "மாதிரி புக்கிங்: ID {id}, மொபைல் {ph}."], fillSample: ["Fill the sample", "மாதிரியை நிரப்பு"],
    status: ["Status", "நிலை"], openGallery: ["Open your gallery", "உங்கள் gallery-ஐத் திறக்க"], otherBooking: ["Track another booking", "வேறு புக்கிங்"],
    paidSoFar: ["Paid so far", "இதுவரை கட்டியது"], unknownBooking: ["We could not find that booking.", "அந்த புக்கிங் கிடைக்கவில்லை."],
    galTitle: ["Your online gallery", "உங்கள் online gallery"],
    galSub: ["Tap the heart on the photos you want in your album. You can pick up to {n}.", "ஆல்பத்தில் வேண்டிய படங்களில் இதயக் குறியைத் தொடுங்கள். {n} படங்கள் வரை தேர்ந்தெடுக்கலாம்."],
    picked: ["{c} of {n} picked", "{n}-ல் {c} தேர்வு"], limitHit: ["You have picked {n}. Remove one to add another.", "{n} படங்கள் தேர்ந்தாச்சு. வேறொன்றைச் சேர்க்க ஒன்றை நீக்குங்கள்."],
    sendSel: ["Send my selection", "என் தேர்வை அனுப்பு"], changeSel: ["Change my selection", "தேர்வை மாற்ற"],
    selSent: ["Selection sent on {d}. We are designing your album.", "{d} அன்று தேர்வு அனுப்பப்பட்டது. உங்கள் ஆல்பம் டிசைன் ஆகிறது."],
    galLocked: ["Your gallery opens when the photos are edited. Current stage: {s}.", "படங்கள் எடிட் ஆனதும் gallery திறக்கும். இப்போதைய நிலை: {s}."],
    galDemo: ["Sample photos are shown in this demo.", "இந்த டெமோவில் மாதிரி படங்கள் காட்டப்படுகின்றன."],
    noAlbum: ["Your package has no printed album. Hearts help us pick the photos to retouch first.", "உங்கள் பேக்கேஜில் பிரிண்ட் ஆல்பம் இல்லை. இதயக் குறியிட்ட படங்களை முதலில் ரீடச் செய்வோம்."],
    addFav: ["Add frame {n} to album", "ஃப்ரேம் {n}-ஐ ஆல்பத்தில் சேர்"], view: ["View frame {n}", "ஃப்ரேம் {n}-ஐப் பார்"],
    prev: ["Previous photo", "முந்தைய படம்"], nextPh: ["Next photo", "அடுத்த படம்"], closeV: ["Close", "மூடு"],
    aboutTitle: ["A small studio in Thillai Nagar", "தில்லை நகரில் ஒரு சின்ன ஸ்டுடியோ"],
    aboutP1: ["Ponoli is a team of photographers, cinematographers and editors working out of Thillai Nagar. We shoot weddings across Trichy and the delta towns, and the smaller days that come after: the valaikaappu, the first week at home, the first birthday.",
      "பொன்னொளி தில்லை நகரில் இயங்கும் போட்டோகிராபர்கள், சினிமாட்டோகிராபர்கள், எடிட்டர்களின் டீம். திருச்சி, டெல்டா ஊர்களில் கல்யாணங்களையும், அதற்குப் பிறகு வரும் வளைகாப்பு, குழந்தையின் முதல் வாரம், முதல் பிறந்தநாள் போன்ற நாட்களையும் படம் பிடிக்கிறோம்."],
    aboutP2: ["The name means golden light. We plan around it: the early muhurtham glow, and the last hour of sun on the Kaveri.", "பொன்னொளி என்றால் தங்க வெளிச்சம். அதைச் சுற்றியே திட்டமிடுகிறோம்: அதிகாலை முகூர்த்த ஒளி, காவிரியின் மேல் கடைசி மணி நேர சூரியன்."],
    howTitle: ["How it works, start to finish", "ஆரம்பம் முதல் முடிவு வரை"],
    hw1: ["Build your package on this site and see the price as you go.", "இந்த சைட்டிலேயே பேக்கேஜை அமைத்து விலையைப் பாருங்கள்."],
    hw2: ["Pick a free date. One wedding a day, so your date is yours alone.", "free தேதியைத் தேர்ந்தெடுங்கள். ஒரு நாளைக்கு ஒரு கல்யாணம் மட்டுமே."],
    hw3: ["Pay the {pct}% advance online. The date is blocked at once.", "{pct}% advance ஆன்லைனில் கட்டுங்கள். தேதி உடனே உறுதி."],
    hw4: ["We call to plan timings, rituals and family shots.", "நேரம், சடங்குகள், குடும்பப் படங்கள் பற்றித் திட்டமிட அழைப்போம்."],
    hw5: ["Shoot day. Every card is backed up twice that night.", "ஷூட் நாள். அன்று இரவே எல்லா கார்டுகளும் இரண்டு இடத்தில் பேக்அப்."],
    hw6: ["Your online gallery opens; heart your album photos.", "Online gallery திறக்கும்; ஆல்பம் படங்களைத் தேர்ந்தெடுங்கள்."],
    hw7: ["Album printed and delivered with your films and full-size files.", "ஆல்பம் பிரிண்ட் ஆகி, வீடியோ, முழு அளவு படங்களுடன் கொடுக்கப்படும்."],
    faqTitle: ["Questions couples and parents ask", "அடிக்கடி கேட்கப்படும் கேள்விகள்"],
    polTitle: ["Payments, changes and delivery", "பணம், மாற்றங்கள், டெலிவரி"],
    waNote: ["On your own site this opens your WhatsApp.", "உங்கள் சொந்த சைட்டில் இது உங்கள் WhatsApp-ஐத் திறக்கும்."],
    nfTitle: ["This page is not here", "இந்தப் பக்கம் இல்லை"]
  };
  function t(k, v) {
    var e = L[k], s = e ? (lang === "ta" && e[1] ? e[1] : e[0]) : k;
    if (v) s = s.replace(/\{(\w+)\}/g, function (m, n) { return v[n] != null ? v[n] : m; });
    return s;
  }
  function tf(o, f) { return lang === "ta" && o[f + "Ta"] ? o[f + "Ta"] : o[f]; }
  function evName(id) { var e = P.ev(id); return lang === "ta" ? e.ta : e.en; }
  function d8(s, o) { return P.fmtDate(s, lang, o); }
  function longDate(s) { return d8(s, { weekday: "long", day: "numeric", month: "long", year: "numeric" }); }
  function two(n) { return (n < 10 ? "0" : "") + n; }

  var FAQ = [
    ["Do you travel outside Trichy?", "திருச்சிக்கு வெளியேயும் வருவீர்களா?",
      "Yes. Trichy, Srirangam and nearby towns have no travel charge. For Thanjavur, Karur, Pudukkottai and further we add a flat travel fee, shown in the price before you pay.",
      "ஆம். திருச்சி, ஸ்ரீரங்கம், அருகிலுள்ள ஊர்களுக்குப் பயணக் கட்டணம் இல்லை. தஞ்சாவூர், கரூர், புதுக்கோட்டை போன்ற இடங்களுக்கு ஒரு நிலையான பயணக் கட்டணம்; பணம் கட்டும் முன்பே விலையில் தெரியும்."],
    ["When do we get our photos?", "படங்கள் எப்போது கிடைக்கும்?",
      "Weddings: the online gallery opens in about 21 days. Smaller shoots: about 10 days. Albums print about two weeks after you send your selection.",
      "கல்யாணம்: சுமார் 21 நாளில் online gallery. மற்ற ஷூட்கள்: சுமார் 10 நாள். உங்கள் தேர்வை அனுப்பிய இரண்டு வாரத்தில் ஆல்பம் பிரிண்ட் ஆகும்."],
    ["Can we choose the album photos?", "ஆல்பம் படங்களை நாங்களே தேர்ந்தெடுக்கலாமா?",
      "Yes. In your online gallery you tap a heart on each photo you want, and send the selection to us. The tracking page shows when it is printed.",
      "ஆம். Online gallery-ல் வேண்டிய படங்களில் இதயக் குறியைத் தொட்டு எங்களுக்கு அனுப்பலாம். பிரிண்ட் ஆனது tracking பக்கத்தில் தெரியும்."],
    ["Is drone allowed at every venue?", "எல்லா இடத்திலும் ட்ரோன் அனுமதி உண்டா?",
      "No. Temples and some halls do not allow it. We check with the venue before the day; if it is not allowed, the drone amount is adjusted in your balance.",
      "இல்லை. கோயில்கள், சில மண்டபங்களில் அனுமதி இல்லை. முன்பே விசாரிப்போம்; அனுமதி இல்லையெனில் ட்ரோன் தொகை மீதித் தொகையில் கழிக்கப்படும்."],
    ["Do you cover nalangu and reception on another day?", "நலங்கு, ரிசப்ஷன் வேறு நாளில் இருந்தால்?",
      "Yes. Add them in the package builder and set the day and time for each. The same team covers every function.",
      "ஆம். பேக்கேஜில் சேர்த்து ஒவ்வொன்றுக்கும் நாள், நேரத்தைச் சொல்லுங்கள். எல்லா நிகழ்ச்சிகளையும் அதே டீம் கவர் செய்யும்."],
    ["Can we change our date?", "தேதியை மாற்றலாமா?",
      "Once, free of charge, if you tell us at least 30 days before and the new date is free. Your advance moves to the new date.",
      "ஒரு முறை இலவசமாக மாற்றலாம்: குறைந்தது 30 நாள் முன்பே சொல்லி, புதிய தேதி free-ஆக இருந்தால். உங்கள் advance புதிய தேதிக்கு மாறும்."],
    ["Do we get all the photos or only the album ones?", "எல்லா படங்களும் கிடைக்குமா?",
      "All edited photos in full size, as a download link and on a pen drive. The album holds your selected ones.",
      "எடிட் செய்த எல்லா படங்களும் முழு அளவில், டவுன்லோட் லிங்க் மற்றும் பென் டிரைவில். ஆல்பத்தில் நீங்கள் தேர்ந்தெடுத்தவை."],
    ["Will you post our photos on Instagram?", "எங்கள் படங்களை Instagram-ல் போடுவீர்களா?",
      "Only if you say yes. We ask before posting any photo of your family.",
      "நீங்கள் சம்மதித்தால் மட்டுமே. உங்கள் குடும்பப் படம் எதையும் போடுவதற்கு முன் கேட்போம்."]
  ];

  var POLICIES = [
    ["Payments", "பணம்",
      "{pct}% advance blocks your date. Half of the balance is paid on the shoot day, and the rest when your album or files are delivered.",
      "{pct}% advance கட்டினால் தேதி உறுதி. மீதியில் பாதி ஷூட் அன்று, மீதி ஆல்பம் அல்லது படங்கள் கொடுக்கும்போது."],
    ["Cancellation", "ரத்து",
      "Cancel 60 days or more before the date: half the advance is refunded. Within 60 days: the advance is not refunded, because we turn other couples away for your date.",
      "60 நாள் அல்லது அதற்கு முன் ரத்து செய்தால்: advance-ல் பாதி திருப்பித் தரப்படும். 60 நாளுக்குள்: advance திருப்பித் தரப்படாது, ஏனெனில் அந்த தேதிக்கு மற்றவர்களை மறுத்திருப்போம்."],
    ["Changing your date", "தேதி மாற்றம்",
      "One free change if you tell us 30 days before and the new date is free. Later changes depend on the calendar.",
      "30 நாள் முன்பே சொல்லி, புதிய தேதி free-ஆக இருந்தால் ஒரு முறை இலவச மாற்றம். அதன் பிறகு காலண்டரைப் பொறுத்து."],
    ["Delivery", "டெலிவரி",
      "Wedding gallery in about 21 days, other shoots in about 10. Albums about two weeks after your selection. Films with the album.",
      "கல்யாண gallery சுமார் 21 நாள், மற்றவை சுமார் 10 நாள். உங்கள் தேர்வுக்குப் பிறகு சுமார் இரண்டு வாரத்தில் ஆல்பம். வீடியோ ஆல்பத்துடன்."],
    ["Drone and venue rules", "ட்ரோன், மண்டப விதிகள்",
      "Drone only where the venue and police allow it. If it is not allowed on the day, the drone amount is taken off your balance.",
      "மண்டபமும் காவல்துறையும் அனுமதித்தால் மட்டும் ட்ரோன். அன்று அனுமதி இல்லையெனில் அந்தத் தொகை மீதியில் கழிக்கப்படும்."],
    ["Your photos", "உங்கள் படங்கள்",
      "Your photos are yours. We keep a backup for one year, and post nothing online without your yes.",
      "உங்கள் படங்கள் உங்களுடையவை. ஒரு வருடம் பேக்அப் வைத்திருப்போம்; உங்கள் சம்மதம் இல்லாமல் எதையும் ஆன்லைனில் போட மாட்டோம்."]
  ];

  /* ---------- small helpers ---------- */
  function frame(key, cap, n, o) {
    o = o || {};
    var w = o.w || 800, num = two(n);
    return '<figure class="fr' + (o.cls ? " " + o.cls : "") + '"><img src="' + P.img(key, w) + '" width="' + w + '" height="' + P.imgH(key, w) + '" alt="' + esc(o.alt || cap) + '"' +
      (o.eager ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async">' +
      '<figcaption class="edge"><span class="edge__n">' + num + '</span><span class="edge__s">PONOLI 400</span><span class="edge__c">' + esc(cap) + '</span><span class="edge__a">' + num + 'A</span></figcaption></figure>';
  }
  function chip(label, on, attrs) { return '<button type="button" class="chip" aria-pressed="' + (on ? "true" : "false") + '" ' + attrs + '>' + esc(label) + '</button>'; }
  function visiblePkgs() { return P.pkgs().filter(function (p) { return !p.hidden; }); }
  function minPrice(evId) { var m = null; visiblePkgs().forEach(function (p) { if (p.ev === evId && (m == null || p.price < m)) m = p.price; }); return m; }
  function query() { var q = {}, i = location.hash.indexOf("?"); if (i > 0) location.hash.slice(i + 1).split("&").forEach(function (kv) { var p = kv.split("="); q[p[0]] = decodeURIComponent(p[1] || ""); }); return q; }
  function showNote(msg) { note.textContent = msg; note.classList.add("on"); clearTimeout(showNote.t); showNote.t = setTimeout(function () { note.classList.remove("on"); }, 4200); }
  function digits(s) { return String(s || "").replace(/\D/g, "").slice(-10); }
  function fmtPhone(s) { var d = digits(s); return d.length === 10 ? d.slice(0, 5) + " " + d.slice(5) : s; }
  function sortPlan(plan) { return (plan || []).slice().sort(function (a, b) { return a.day - b.day || (a.t < b.t ? -1 : a.t > b.t ? 1 : 0); }); }
  function heart() { return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.5 8 3.6 4.5 7 4.5c2 0 3.6 1.2 5 3 1.4-1.8 3-3 5-3 3.4 0 5.5 3.5 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"/></svg>'; }
  function arrow() { return '<svg class="arr" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>'; }

  /* ---------- chrome ---------- */
  var NAV = [["", "home"], ["portfolio/all", "portfolio"], ["packages/all", "packages"], ["track", "track"], ["about", "about"], ["faq", "faq"]];
  function renderChrome(base) {
    document.documentElement.lang = lang === "ta" ? "ta" : "en";
    document.querySelector(".skip").textContent = t("skip");
    hdr.innerHTML =
      '<a class="logo" href="#/"><b>PONOLI</b><span>' + t("tag") + '</span></a>' +
      '<nav class="hdr__nav" aria-label="Main">' + NAV.slice(1).map(function (n) {
        return '<a href="#/' + n[0] + '"' + (base === n[0].split("/")[0] ? ' aria-current="page"' : "") + '>' + t(n[1]) + '</a>';
      }).join("") + '</nav>' +
      '<a class="btn btn--acc btn--sm hdr__book" href="#/packages/all">' + t("bookDate") + '</a>' +
      '<button type="button" class="hdr__lang" data-act="lang" lang="' + (lang === "ta" ? "en" : "ta") + '" aria-label="' + t("langLabel") + '">' + t("langBtn") + '</button>' +
      '<button type="button" class="hdr__menu" data-act="menu" aria-expanded="false" aria-controls="menu"><span class="sr">' + t("menu") + '</span><i></i><i></i></button>';
    menu.innerHTML = '<nav aria-label="' + t("menu") + '"><ol>' + NAV.concat([["policies", "policies"]]).map(function (n, i) {
      return '<li><a href="#/' + n[0] + '"><span>' + two(i + 1) + '</span>' + t(n[1]) + '</a></li>';
    }).join("") + '</ol><a class="btn btn--acc btn--block" href="#/packages/all">' + t("bookDate") + '</a></nav>';
    ftr.innerHTML = '<div class="ftr__in"><a class="logo" href="#/"><b>PONOLI</b><span>' + t("tag") + '</span></a>' +
      '<nav aria-label="Footer"><a href="#/portfolio/all">' + t("portfolio") + '</a><a href="#/packages/all">' + t("packages") + '</a><a href="#/track">' + t("track") + '</a><a href="#/about">' + t("about") + '</a><a href="#/faq">' + t("faq") + '</a><a href="#/policies">' + t("policies") + '</a></nav>' +
      '<p>' + t("sampleAddr") + ': ' + t("addr") + '</p></div>';
    document.getElementById("waLabel").textContent = "WhatsApp";
    document.getElementById("wa").setAttribute("aria-label", "WhatsApp: " + t("waNote"));
  }
  function openMenu(open) {
    var b = hdr.querySelector(".hdr__menu");
    menu.hidden = !open; document.body.classList.toggle("menu-open", open);
    if (b) { b.setAttribute("aria-expanded", open ? "true" : "false"); b.querySelector(".sr").textContent = open ? t("close") : t("menu"); }
    if (open) { var a = menu.querySelector("a"); if (a) a.focus(); }
  }

  /* ---------- pages ---------- */
  function home() {
    var S = P.settings(), A = P.addons();
    var featured = ["wed-story", "pre-film", "nb-home"].map(P.pkg).filter(function (p) { return p && !p.hidden; });
    visiblePkgs().forEach(function (p) { if (featured.length < 3 && !featured.some(function (f) { return f.id === p.id; })) featured.push(p); });
    var stories = ["divya-karthik", "swetha-vignesh", "aadhya"].map(P.story);
    return { title: "", html:
      '<section class="hero">' +
        '<div class="slate" aria-hidden="true"><span>Reel 01</span><span>Tiruchirappalli</span><span>10&deg;48&prime;N 78&deg;42&prime;E</span></div>' +
        frame("wHero", "Muhurtham, 7:05 AM", 1, { w: 1200, eager: true, cls: "fr--hero", alt: "A bride and groom in wedding garlands, seated together on the wedding stage" }) +
        '<div class="hero__copy wrap"><p class="kicker">' + t("heroKicker") + '</p><h1 tabindex="-1">' + t("heroTitle") + '</h1>' +
        '<p class="lede">' + t("heroSub", { pct: S.adv }) + '</p>' +
        '<div class="cta-row"><a class="btn btn--acc" href="#/packages/wedding">' + t("ctaCheck") + '</a><a class="btn" href="#/portfolio/all">' + t("ctaWork") + '</a></div></div>' +
      '</section>' +
      '<section class="sec wrap" aria-labelledby="h-ev"><h2 class="h2" id="h-ev"><span class="h2__n">01</span>' + t("secEvents") + '</h2><ol class="reel">' +
        P.EVENTS.map(function (e, i) {
          var m = minPrice(e.id);
          return '<li><a class="reel__row" href="#/portfolio/' + e.id + '"><span class="reel__n">' + two(i + 1) + '</span>' +
            '<img src="' + P.img(e.cover, 400) + '" width="400" height="' + P.imgH(e.cover, 400) + '" alt="" loading="lazy">' +
            '<span class="reel__t"><b>' + esc(lang === "ta" ? e.ta : e.en) + '</b><small>' + esc(tf(e, "line")) + '</small>' +
            (m ? '<small class="mono">' + t("from", { p: money(m) }) + '</small>' : "") + '</span>' + arrow() + '</a></li>';
        }).join("") + '</ol></section>' +
      '<section class="sec wrap" aria-labelledby="h-pk"><h2 class="h2" id="h-pk"><span class="h2__n">02</span>' + t("secPackages") + '</h2><div class="cards">' +
        featured.map(pkgCard).join("") + '</div><p class="more"><a class="link" href="#/packages/all">' + t("allPackages") + arrow() + '</a></p></section>' +
      '<section class="sec sec--band" aria-labelledby="h-how"><div class="wrap"><h2 class="h2" id="h-how"><span class="h2__n">03</span>' + t("secHow") + '</h2><ol class="steps3">' +
        [["how1t", "how1d"], ["how2t", "how2d"], ["how3t", "how3d"]].map(function (s, i) {
          return '<li><span class="steps3__n">' + two(i + 1) + '</span><div><h3>' + t(s[0], { pct: S.adv }) + '</h3><p>' + t(s[1]) + '</p></div></li>';
        }).join("") + '</ol><a class="btn btn--acc" href="#/packages/all">' + t("bookDate") + '</a></div></section>' +
      '<section class="sec" aria-labelledby="h-st"><div class="wrap"><h2 class="h2" id="h-st"><span class="h2__n">04</span>' + t("secStories") + '</h2></div><div class="stories">' +
        stories.map(storyCard).join("") + '</div><p class="more wrap"><a class="link" href="#/portfolio/all">' + t("allStories") + arrow() + '</a></p></section>' +
      '<section class="sec wrap" aria-labelledby="h-vi"><h2 class="h2" id="h-vi"><span class="h2__n">05</span>' + t("secVisit") + '</h2>' + visitBlock(S, A) + '</section>' +
      '<section class="sec wrap" aria-labelledby="h-fq"><h2 class="h2" id="h-fq"><span class="h2__n">06</span>' + t("secFaq") + '</h2>' + faqList(FAQ.slice(0, 4)) +
        '<p class="more"><a class="link" href="#/faq">' + t("allFaq") + arrow() + '</a></p></section>'
    };
  }
  function visitBlock(S, A) {
    return '<div class="visit"><div class="visit__row"><span class="lbl">' + t("sampleAddr") + '</span><p>Ponoli Studio<br>' + t("addr") + '</p></div>' +
      '<div class="visit__row"><span class="lbl">' + t("hoursLbl") + '</span><p>' + t("monSat") + ': ' + esc(S.hoursWeek) + '<br>' + t("sun") + ': ' + esc(S.hoursSun) + '</p></div>' +
      '<div class="visit__row"><span class="lbl">' + t("coverLbl") + '</span><p>' + t("coverTxt", { p: money(A.travel) }) + '</p></div>' +
      '<button type="button" class="btn" data-act="wa">WhatsApp</button></div>';
  }
  function faqList(list) {
    return '<div class="faq">' + list.map(function (f) {
      return '<details><summary>' + esc(lang === "ta" ? f[1] : f[0]) + '</summary><p>' + esc(lang === "ta" ? f[3] : f[2]) + '</p></details>';
    }).join("") + '</div>';
  }
  function pkgCard(p, i) {
    return '<article class="card"><a class="card__a" href="#/package/' + p.id + '">' +
      frame(p.cover, (p.video ? "Photo + video" : "Photo only") + " · " + P.ev(p.ev).en, (i || 0) + 1, { w: 800, alt: "" }) +
      '<div class="card__b"><span class="lbl">' + esc(evName(p.ev)) + ' · ' + (p.video ? t("photoVideo") : t("photoOnly")) + '</span>' +
      '<h3>' + esc(p.name) + '</h3><p>' + esc(tf(p, "blurb")) + '</p>' +
      '<p class="card__p"><span>' + money(p.price) + '</span>' + arrow() + '</p></div></a></article>';
  }
  function storyCard(s) {
    return '<article class="story"><a href="#/story/' + s.id + '">' + frame(s.frames[0][0], s.place + " · " + s.frames[0][1], 1, { alt: "" }) +
      '<div class="story__b wrap"><span class="lbl">' + esc(evName(s.ev)) + ' · ' + t("frames", { n: s.frames.length }) + '</span><h3>' + esc(s.title) + '</h3></div></a></article>';
  }

  function portfolio(evId) {
    var list = P.STORIES.filter(function (s) { return evId === "all" || s.ev === evId; });
    return { title: t("portfolio"), html:
      '<section class="page wrap"><p class="kicker">' + t("portfolio") + '</p><h1 class="h1" tabindex="-1">' + (evId === "all" ? t("portfolio") : esc(evName(evId))) + '</h1>' +
      '<p class="lede">' + t("portfolioSub") + '</p>' +
      '<div class="chips" role="group" aria-label="' + t("filterEvent") + '">' + chip(t("all"), evId === "all", 'data-act="pf" data-ev="all"') +
        P.EVENTS.map(function (e) { return chip(lang === "ta" ? e.ta : e.en, evId === e.id, 'data-act="pf" data-ev="' + e.id + '"'); }).join("") + '</div></section>' +
      '<div class="stories stories--grid">' + list.map(storyCard).join("") + '</div>'
    };
  }

  function storyPage(id) {
    var s = P.story(id); if (!s) return notFound();
    var p = P.pkg(s.pkg), rel = P.STORIES.filter(function (x) { return x.ev === s.ev && x.id !== s.id; });
    if (rel.length < 2) rel = rel.concat(P.STORIES.filter(function (x) { return x.ev !== s.ev; }).slice(0, 2 - rel.length));
    return { title: s.title, html:
      '<article><header class="page wrap"><a class="back" href="#/portfolio/' + s.ev + '">' + t("backPortfolio") + '</a>' +
      '<p class="kicker">' + esc(evName(s.ev)) + ' · ' + esc(s.place) + '</p><h1 class="h1" tabindex="-1">' + esc(s.title) + '</h1><p class="lede">' + esc(tf(s, "text")) + '</p></header>' +
      '<div class="strip">' + s.frames.map(function (f, i) { return frame(f[0], f[1], i + 1, { alt: s.title + ": " + f[1] }); }).join("") + '</div>' +
      (p && !p.hidden ? '<section class="sec wrap"><h2 class="h2"><span class="h2__n">' + t("pkgUsed") + '</span>' + esc(p.name) + '</h2><p class="lede">' + esc(tf(p, "blurb")) + '</p>' +
        '<div class="cta-row"><a class="btn btn--acc" href="#/book/1/' + p.id + '">' + t("bookThis") + '</a><a class="btn" href="#/package/' + p.id + '">' + t("details") + '</a></div></section>' : "") +
      '<section class="sec"><div class="wrap"><h2 class="h2">' + t("moreStories") + '</h2></div><div class="stories stories--grid">' + rel.slice(0, 2).map(storyCard).join("") + '</div></section></article>'
    };
  }

  function packagesPage(evId) {
    var q = query(), cov = q.cov || "any", sort = q.sort || "low";
    var list = visiblePkgs().filter(function (p) {
      return (evId === "all" || p.ev === evId) && (cov === "any" || (cov === "video") === p.video);
    }).sort(function (a, b) { return sort === "high" ? b.price - a.price : a.price - b.price; });
    return { title: t("packages"), html:
      '<section class="page wrap"><p class="kicker">' + t("packages") + '</p><h1 class="h1" tabindex="-1">' + (evId === "all" ? t("packages") : esc(evName(evId))) + '</h1>' +
      '<p class="lede">' + t("pkgSub") + '</p>' +
      '<div class="filters"><div class="chips" role="group" aria-label="' + t("filterEvent") + '">' + chip(t("all"), evId === "all", 'data-act="pk" data-ev="all"') +
        P.EVENTS.map(function (e) { return chip(lang === "ta" ? e.ta : e.en, evId === e.id, 'data-act="pk" data-ev="' + e.id + '"'); }).join("") + '</div>' +
      '<div class="frow"><label class="fld fld--inline"><span>' + t("coverage") + '</span><select id="fCov" data-act="pkf">' +
        [["any", "any"], ["photo", "photoOnly"], ["video", "photoVideo"]].map(function (o) { return '<option value="' + o[0] + '"' + (cov === o[0] ? " selected" : "") + '>' + t(o[1]) + '</option>'; }).join("") +
      '</select></label><label class="fld fld--inline"><span>' + t("sort") + '</span><select id="fSort" data-act="pkf">' +
        [["low", "sortLow"], ["high", "sortHigh"]].map(function (o) { return '<option value="' + o[0] + '"' + (sort === o[0] ? " selected" : "") + '>' + t(o[1]) + '</option>'; }).join("") +
      '</select></label></div></div><p class="count mono" aria-live="polite">' + t("count", { n: list.length }) + '</p>' +
      (list.length ? '<div class="cards">' + list.map(pkgCard).join("") + '</div>' : '<p class="empty">' + t("none") + '</p>') + '</section>'
    };
  }

  function packagePage(id) {
    var p = P.pkg(id); if (!p || p.hidden) return notFound();
    var A = P.addons(), R = P.RULES[p.ev], wed = p.ev === "wedding", pr = P.price(p, P.defaultCfg(p), "");
    var free = P.nextFree(p.ev, 6);
    var rel = visiblePkgs().filter(function (x) { return x.ev === p.ev && x.id !== p.id; });
    visiblePkgs().forEach(function (x) { if (rel.length < 3 && x.ev !== p.ev && x.video === p.video && rel.indexOf(x) < 0) rel.push(x); });
    var ch = [t("chPh", { a: R.ph[0], b: R.ph[1], p: money(wed ? A.phWed : A.phOther) }), t("chHrs", { a: R.hrs[0], b: R.hrs[1], p: money(wed ? A.hrWed : A.hrOther) }),
      t(p.video ? "chVidRm" : "chVidAdd", { p: money(wed ? A.vidWed : A.vidOther) })];
    if (R.drone) ch.push(t(p.drone ? "chDroneRm" : "chDroneAdd", { p: money(A.drone) }));
    ch.push(t("chAlb", { a: money(A.lay), b: money(A.mini) }));
    if (wed) ch.push(t("chFns"));
    return { title: p.name, html:
      '<article><header class="page wrap"><a class="back" href="#/packages/' + p.ev + '">' + t("backPackages") + '</a>' +
      '<p class="kicker">' + esc(evName(p.ev)) + ' · ' + (p.video ? t("photoVideo") : t("photoOnly")) + '</p><h1 class="h1" tabindex="-1">' + esc(p.name) + '</h1>' +
      '<p class="lede">' + esc(tf(p, "blurb")) + '</p><p class="price-big"><span>' + money(p.price) + '</span><small>' + t("advBlocks", { a: money(pr.advance) }) + '</small></p></header>' +
      '<div class="pd-frames">' + p.frames.map(function (k, i) { return frame(k, P.ev(p.ev).en + " · sample", i + 1, { alt: "" }); }).join("") + '</div>' +
      '<div class="wrap pd">' +
        '<section><h2 class="h3">' + t("included") + '</h2><ul class="ticks">' + p.inc.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join("") + '</ul></section>' +
        '<section><h2 class="h3">' + t("canChange") + '</h2><ul class="dash">' + ch.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join("") + '</ul></section>' +
        '<section><h2 class="h3">' + t("nextFree") + '</h2><p class="hint">' + t("nextFreeHint") + '</p><div class="chips">' +
          free.map(function (d) { return '<a class="chip" href="#/book/1/' + p.id + '?date=' + d + '">' + esc(d8(d)) + '</a>'; }).join("") + '</div></section>' +
        '<a class="btn btn--acc btn--block" href="#/book/1/' + p.id + '">' + t("customise") + '</a>' +
      '</div>' +
      (rel.length ? '<section class="sec wrap"><h2 class="h2">' + t("related") + '</h2><div class="cards">' + rel.slice(0, 3).map(pkgCard).join("") + '</div></section>' : "") + '</article>'
    };
  }

  /* ---------- booking ---------- */
  var DKEY = P.KEY + "draft";
  function draft() { try { return JSON.parse(sessionStorage.getItem(DKEY)) || {}; } catch (e) { return {}; } }
  function saveDraft(d) { try { sessionStorage.setItem(DKEY, JSON.stringify(d)); } catch (e) {} }
  var errs = {}, payErr = "", paying = false;

  function startBooking(pkgId) {
    var d = draft(), p = P.pkg(pkgId), q = query();
    if (!p) { location.replace("#/packages/all"); return; }
    if (d.pkg !== pkgId) { d = { pkg: pkgId, cfg: P.defaultCfg(p), det: d.det || {}, plan: null, date: d.date }; }
    if (q.date) d.date = q.date;
    if (d.date && P.dayState(p.ev, d.date) !== "free" && P.dayState(p.ev, d.date) !== "few") d.date = null;
    saveDraft(d); errs = {};
    location.replace("#/book/1");
  }
  function syncPlan(d, p) {
    var old = d.plan || [], plan = P.fnPlan(p, d.cfg, p.ev === "wedding" ? "06:00" : "10:00");
    plan.forEach(function (x) { old.forEach(function (o) { if (o.fn === x.fn) { x.day = o.day; x.t = o.t; } }); });
    d.plan = plan;
  }
  function progress(n) {
    var names = t("stepNames").split("|");
    return '<ol class="prog" aria-label="' + t("stepOf", { n: n }) + '">' + names.map(function (s, i) {
      var k = i + 1, st = k < n ? "done" : k === n ? "now" : "todo";
      return '<li class="prog__' + st + '"' + (k === n ? ' aria-current="step"' : "") + '>' + (k < n ? '<a href="#/book/' + k + '">' : "<span>") +
        '<b>' + two(k) + '</b>' + esc(s) + (k < n ? "</a>" : "</span>") + '</li>';
    }).join("") + '</ol>';
  }
  function bar(pr, btn) {
    return '<div class="bar" id="bar"><div class="bar__in"><div class="bar__p" aria-live="polite"><span class="lbl">' + t("total") + '</span><b>' + money(pr.total) + '</b>' +
      '<small>' + t("advNow") + ' ' + money(pr.advance) + '</small></div>' + btn + '</div></div>';
  }
  function lineLabel(l, p) {
    var n = Math.abs(l.n || 0), plus = (l.n || 0) > 0;
    switch (l.k) {
      case "base": return p.name;
      case "ph": return (plus ? (lang === "ta" ? "கூடுதல் போட்டோகிராபர்" : "Extra photographer") : (lang === "ta" ? "குறைவான போட்டோகிராபர்" : "Fewer photographers")) + " ×" + n;
      case "hrs": return (plus ? (lang === "ta" ? "கூடுதல் நேரம்" : "Extra hours") : (lang === "ta" ? "குறைவான நேரம்" : "Fewer hours")) + " ×" + n;
      case "video": return plus ? (lang === "ta" ? "வீடியோ சேர்க்கப்பட்டது" : "Video coverage added") : (lang === "ta" ? "வீடியோ நீக்கப்பட்டது" : "Video coverage removed");
      case "drone": return plus ? (lang === "ta" ? "ட்ரோன் சேர்க்கப்பட்டது" : "Drone added") : (lang === "ta" ? "ட்ரோன் நீக்கப்பட்டது" : "Drone removed");
      case "lay": return t("layflat") + (plus ? " ×" + n : " " + (lang === "ta" ? "நீக்கம்" : "removed") + " ×" + n);
      case "mini": return t("mini") + (plus ? " ×" + n : " " + (lang === "ta" ? "நீக்கம்" : "removed") + " ×" + n);
      case "fn": var f = P.FNS.filter(function (x) { return x.id === l.id; })[0]; return (lang === "ta" ? f.ta : f.en) + (plus ? "" : " " + (lang === "ta" ? "நீக்கம்" : "removed"));
      case "ex": var x = P.EXTRAS.filter(function (e) { return e.id === l.id; })[0]; return lang === "ta" ? x.ta : x.en;
      case "travel": return lang === "ta" ? "திருச்சிக்கு வெளியே பயணம்" : "Travel outside Trichy";
    }
    return l.k;
  }
  function lines(pr, p) {
    return '<dl class="lines">' + pr.lines.map(function (l) {
      return '<div><dt>' + esc(lineLabel(l, p)) + '</dt><dd>' + (l.amt < 0 ? "−" + money(-l.amt) : money(l.amt)) + '</dd></div>';
    }).join("") + '<div class="lines__t"><dt>' + t("total") + '</dt><dd>' + money(pr.total) + '</dd></div></dl>';
  }
  function stepper(id, label, val, min, max, sub) {
    return '<div class="opt"><div class="opt__l"><span id="' + id + '-l">' + esc(label) + '</span>' + (sub ? '<small>' + esc(sub) + '</small>' : "") + '</div>' +
      '<div class="stp" role="group" aria-labelledby="' + id + '-l"><button type="button" id="' + id + '-m" data-act="stp" data-k="' + id + '" data-d="-1"' + (val <= min ? " disabled" : "") + ' aria-label="' + t("fewer") + ': ' + esc(label) + '">−</button>' +
      '<output aria-live="polite">' + val + '</output><button type="button" id="' + id + '-p" data-act="stp" data-k="' + id + '" data-d="1"' + (val >= max ? " disabled" : "") + ' aria-label="' + t("more") + ': ' + esc(label) + '">+</button></div></div>';
  }
  function toggle(id, label, on, sub, act, extra) {
    return '<label class="opt opt--tog" for="' + id + '"><span class="opt__l"><span>' + esc(label) + '</span>' + (sub ? '<small>' + esc(sub) + '</small>' : "") + '</span>' +
      '<input type="checkbox" class="sw" id="' + id + '" data-act="' + act + '"' + (extra || "") + (on ? " checked" : "") + '></label>';
  }

  function bookPage(step, pkgId) {
    if (pkgId) { startBooking(pkgId.split("?")[0]); return null; }
    var n = +step || 1, d = draft();
    if (!d.pkg || !P.pkg(d.pkg)) { d = { pkg: "wed-story", cfg: P.defaultCfg(P.pkg("wed-story")), det: {} }; saveDraft(d); }
    var p = P.pkg(d.pkg);
    if (!d.cfg) { d.cfg = P.defaultCfg(p); saveDraft(d); }
    d.det = d.det || {};
    if (n >= 3) { var st = d.date ? P.dayState(p.ev, d.date) : "none"; if (st !== "free" && st !== "few") { if (d.date) { d.date = null; saveDraft(d); errs.date = t("dateGone"); } location.replace("#/book/2"); return null; } }
    if (n >= 4 && Object.keys(validate(d, p)).length) { location.replace("#/book/3"); return null; }
    var pr = P.price(p, d.cfg, d.det && d.det.area), body, btn;
    if (n === 1) { body = step1(d, p, pr); btn = '<a class="btn btn--acc" href="#/book/2">' + t("cont") + '</a>'; }
    else if (n === 2) { body = step2(d, p); btn = '<button type="button" class="btn btn--acc" data-act="go3">' + t("cont") + '</button>'; }
    else if (n === 3) { syncPlan(d, p); saveDraft(d); body = step3(d, p); btn = '<button type="button" class="btn btn--acc" data-act="go4">' + t("cont") + '</button>'; }
    else { body = step4(d, p, pr); btn = '<button type="submit" form="payForm" class="btn btn--acc"' + (paying ? " disabled" : "") + '>' + (paying ? t("paying") : t("payBtn", { p: money(pr.advance) })) + '</button>'; }
    var titles = ["s1Title", "s2Title", "s3Title", "s4Title"];
    return { title: t(titles[n - 1]), html:
      '<section class="page wrap book">' + progress(n) + '<p class="kicker">' + t("stepOf", { n: n }) + '</p><h1 class="h1 h1--sm" tabindex="-1">' + t(titles[n - 1]) + '</h1>' + body +
      (n > 1 ? '<p class="backrow"><a class="back" href="#/book/' + (n - 1) + '">' + t("back") + '</a></p>' : '<p class="backrow"><a class="back" href="#/package/' + p.id + '">' + t("details") + '</a></p>') + '</section>' + bar(pr, btn),
      cls: "has-bar"
    };
  }
  function step1(d, p, pr) {
    var A = P.addons(), R = P.RULES[p.ev], wed = p.ev === "wedding", c = d.cfg;
    var groups = P.EVENTS.map(function (e) {
      var l = visiblePkgs().filter(function (x) { return x.ev === e.id; });
      return l.length ? '<optgroup label="' + esc(lang === "ta" ? e.ta : e.en) + '">' + l.map(function (x) { return '<option value="' + x.id + '"' + (x.id === p.id ? " selected" : "") + '>' + esc(x.name) + ' · ' + money(x.price) + '</option>'; }).join("") + '</optgroup>' : "";
    }).join("");
    var h = '<div class="form">' +
      '<label class="fld"><span>' + t("pkgLbl") + '</span><select id="bPkg" data-act="bpkg">' + groups + '</select></label>' +
      '<fieldset class="seg"><legend>' + t("coverage") + '</legend>' +
        '<label><input type="radio" name="cov" id="covP" value="photo" data-act="cov"' + (!c.video ? " checked" : "") + '><span>' + t("photoOnly") + '</span></label>' +
        '<label><input type="radio" name="cov" id="covV" value="video" data-act="cov"' + (c.video ? " checked" : "") + '><span>' + t("photoVideo") + (p.video ? "" : ' <small>+' + money(wed ? A.vidWed : A.vidOther) + '</small>') + '</span></label></fieldset>' +
      stepper("ph", t("photographers"), c.ph, R.ph[0], R.ph[1], t("eachExtra", { p: money(wed ? A.phWed : A.phOther) })) +
      stepper("hrs", t("hoursCov"), c.hrs, R.hrs[0], R.hrs[1], t("perHour", { p: money(wed ? A.hrWed : A.hrOther) })) +
      (R.drone ? toggle("drone", t("drone"), c.drone, (p.drone ? t("included1") : "+" + money(A.drone)) + ". " + t("droneNote"), "tog") : "") +
      '<h2 class="h3">' + t("albums") + '</h2>' +
      stepper("lay", t("layflat"), c.lay, 0, 3, money(A.lay)) + stepper("mini", t("mini"), c.mini, 0, 3, money(A.mini));
    if (wed) {
      h += '<h2 class="h3">' + t("functions") + '</h2><p class="hint">' + t("fnHint") + '</p>' + P.FNS.map(function (f) {
        var inc = p.fns.indexOf(f.id) >= 0;
        return toggle("fn-" + f.id, lang === "ta" ? f.ta : f.en, c.fns.indexOf(f.id) >= 0, inc ? t("included1") : "+" + money(A[f.id]), "fn", ' data-id="' + f.id + '"');
      }).join("") +
      '<h2 class="h3">' + t("extras") + '</h2>' + P.EXTRAS.map(function (x) {
        return toggle("ex-" + x.id, lang === "ta" ? x.ta : x.en, (c.ex || []).indexOf(x.id) >= 0, "+" + money(A[x.id]), "ex", ' data-id="' + x.id + '"');
      }).join("");
    }
    return h + '<h2 class="h3">' + t("priceSum") + '</h2>' + lines(pr, p) + '</div>';
  }

  var calMonth = null;
  function step2(d, p) {
    var S = P.settings(), first = P.parse(P.TODAY); first.setDate(1);
    if (!calMonth) { calMonth = d.date ? P.parse(d.date) : P.parse(P.rel(1)); calMonth.setDate(1); }
    var m = new Date(calMonth), maxM = new Date(first); maxM.setMonth(maxM.getMonth() + 12);
    var y = m.getFullYear(), mo = m.getMonth(), days = new Date(y, mo + 1, 0).getDate(), lead = (m.getDay() + 6) % 7, list = P.bookings();
    var wk = [], mon = P.parse("2024-01-01");
    for (var i = 0; i < 7; i++) { var wd = new Date(mon); wd.setDate(1 + i); wk.push(wd.toLocaleDateString(lang === "ta" ? "ta-IN" : "en-IN", { weekday: "narrow" })); }
    var cells = "";
    for (i = 0; i < lead; i++) cells += '<span class="cal__x" aria-hidden="true"></span>';
    for (var dd = 1; dd <= days; dd++) {
      var iso = y + "-" + two(mo + 1) + "-" + two(dd), st = P.dayState(p.ev, iso, list), ok = st === "free" || st === "few", sel = d.date === iso;
      var lab = { free: "", few: t("stFew"), booked: t("stBooked"), full: t("stFull"), closed: t("stClosed"), past: "" }[st];
      cells += '<button type="button" class="cal__d cal__' + st + (sel ? " is-sel" : "") + '" data-act="pickd" data-d="' + iso + '" id="d-' + iso + '"' + (ok ? "" : " disabled") +
        ' aria-pressed="' + (sel ? "true" : "false") + '" aria-label="' + esc(longDate(iso)) + (lab ? ", " + lab : (ok ? ", " + t("stFree") : "")) + '"><b>' + dd + '</b>' + (lab ? '<small>' + lab + '</small>' : "") + '</button>';
    }
    return '<p class="hint">' + t("dateRule", { n: S.smallPerDay }) + '</p>' +
      '<div class="cal"><div class="cal__h"><button type="button" class="ibtn" data-act="mon" data-d="-1" id="mPrev"' + (m <= first ? " disabled" : "") + ' aria-label="' + t("prevMonth") + '"><span aria-hidden="true">&lsaquo;</span></button>' +
      '<h2 class="cal__m" aria-live="polite">' + m.toLocaleDateString(lang === "ta" ? "ta-IN" : "en-IN", { month: "long", year: "numeric" }) + '</h2>' +
      '<button type="button" class="ibtn" data-act="mon" data-d="1" id="mNext"' + (m >= maxM ? " disabled" : "") + ' aria-label="' + t("nextMonth") + '"><span aria-hidden="true">&rsaquo;</span></button></div>' +
      '<div class="cal__g" role="group" aria-label="' + esc(m.toLocaleDateString("en-IN", { month: "long", year: "numeric" })) + '">' + wk.map(function (w) { return '<span class="cal__w" aria-hidden="true">' + w + '</span>'; }).join("") + cells + '</div>' +
      '<ul class="legend"><li><i class="lg lg--free"></i>' + t("stFree") + '</li><li><i class="lg lg--few"></i>' + t("stFew") + '</li><li><i class="lg lg--booked"></i>' + t("stBooked") + ' / ' + t("stFull") + '</li><li><i class="lg lg--closed"></i>' + t("stClosed") + '</li></ul></div>' +
      '<p class="picked" aria-live="polite">' + (d.date ? '<span class="lbl">' + t("yourDate") + '</span> <b>' + esc(longDate(d.date)) + '</b>' : "") + '</p>' +
      (errs.date ? '<p class="err" role="alert">' + esc(errs.date) + '</p>' : "");
  }

  function field(id, label, val, o) {
    o = o || {};
    var e = errs[id], inp = o.select
      ? '<select id="' + id + '" data-act="det"' + (e ? ' aria-invalid="true" aria-describedby="' + id + '-e"' : "") + '>' + o.select + '</select>'
      : o.area ? '<textarea id="' + id + '" data-act="det" rows="3">' + esc(val) + '</textarea>'
      : '<input id="' + id + '" data-act="det" type="' + (o.type || "text") + '" value="' + esc(val) + '"' + (o.ac ? ' autocomplete="' + o.ac + '"' : "") + (o.im ? ' inputmode="' + o.im + '"' : "") +
        (o.req ? " required" : "") + (e ? ' aria-invalid="true" aria-describedby="' + id + '-e"' : (o.hint ? ' aria-describedby="' + id + '-h"' : "")) + '>';
    return '<div class="fld' + (e ? " fld--err" : "") + '"><label for="' + id + '">' + esc(label) + (o.opt ? ' <small>(' + t("optional") + ')</small>' : "") + '</label>' + inp +
      (o.hint ? '<small class="hint" id="' + id + '-h">' + esc(o.hint) + '</small>' : "") + (e ? '<small class="err" id="' + id + '-e">' + esc(e) + '</small>' : "") + '</div>';
  }
  /* move a function off a day the studio is not free (closed, or another couple's wedding) */
  function fixPlanDays(d) { (d.plan || []).forEach(function (it) { if (it.day && d.date && P.fnDayBusy(P.addDays(d.date, it.day))) it.day = 0; }); }
  function step3(d, p) {
    fixPlanDays(d);
    var x = d.det || {}, wed = p.ev === "wedding", other = wed || p.ev === "prewedding" ? "partner" : (p.ev === "maternity" ? null : "child");
    var areaOpts = '<option value="">' + t("choose") + '</option>' + P.areas().map(function (a) { return '<option' + (x.area === a ? " selected" : "") + '>' + esc(a) + '</option>'; }).join("");
    var plan = d.plan.map(function (it, i) {
      var nm = it.fn === "muhurtham" ? t("muhurtham") : it.fn === "main" ? t("mainShoot") : (function () { var f = P.FNS.filter(function (q) { return q.id === it.fn; })[0]; return lang === "ta" ? f.ta : f.en; })();
      var id = "pt-" + i, e = errs[id];
      return '<div class="plan__row"><span class="plan__n">' + esc(nm) + '</span>' +
        (it.fn === "muhurtham" || it.fn === "main" ? '<span class="plan__day">' + esc(d8(P.addDays(d.date, 0))) + '</span>' :
          '<label class="fld fld--inline"><span class="sr">' + t("day") + ': ' + esc(nm) + '</span><select id="pd-' + i + '" data-act="plan" data-i="' + i + '" data-f="day">' +
          [[-1, "dayM1"], [0, "day0"], [1, "dayP1"]].map(function (o) { var busy = o[0] !== 0 && P.fnDayBusy(P.addDays(d.date, o[0])); return '<option value="' + o[0] + '"' + (it.day === o[0] ? " selected" : "") + (busy ? " disabled" : "") + '>' + t(o[1]) + ' · ' + esc(d8(P.addDays(d.date, o[0]), { day: "numeric", month: "short" })) + (busy ? " · " + t("notFree") : "") + '</option>'; }).join("") + '</select></label>') +
        '<label class="fld fld--inline"><span class="sr">' + t("startTime") + ': ' + esc(nm) + '</span><input type="time" id="' + id + '" data-act="plan" data-i="' + i + '" data-f="t" value="' + esc(it.t) + '"' + (e ? ' aria-invalid="true"' : "") + '></label>' +
        (e ? '<small class="err">' + esc(e) + '</small>' : "") + '</div>';
    }).join("");
    return '<p class="picked"><span class="lbl">' + t("yourDate") + '</span> <b>' + esc(longDate(d.date)) + '</b> · ' + esc(p.name) + '</p>' +
      (errs._ ? '<p class="err" role="alert">' + esc(errs._) + '</p>' : "") +
      '<form class="form" id="detForm" novalidate>' +
      field("name", t("yourName"), x.name, { ac: "name", req: true }) +
      (other ? field("other", t(other), x.other, { opt: true }) : "") +
      field("phone", t("phone"), x.phone, { type: "tel", ac: "tel-national", im: "numeric", req: true }) +
      field("email", t("email"), x.email, { type: "email", ac: "email", opt: true }) +
      field("venue", t("venue"), x.venue, { req: true, hint: t("venueHint") }) +
      field("area", t("area"), x.area, { select: areaOpts }) +
      '<fieldset class="plan"><legend>' + t("timings") + '</legend>' + plan + (wed ? "" : '<p class="hint">' + t("golden") + '</p>') + '</fieldset>' +
      field("notes", t("notes"), x.notes, { area: true, opt: true, hint: t("notesHint") }) + '</form>';
  }
  function validate(d, p) {
    fixPlanDays(d);
    var x = d.det || {}, e = {};
    if (!x.name || x.name.trim().length < 2) e.name = t("errReq");
    if (!/^[6-9]\d{9}$/.test(digits(x.phone)) || String(x.phone || "").replace(/\D/g, "").length < 10) e.phone = t("errPhone");
    if (x.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x.email)) e.email = t("errEmail");
    if (!x.venue || !x.venue.trim()) e.venue = t("errReq");
    if (!x.area) e.area = t("errReq");
    (d.plan || []).forEach(function (it, i) { if (!it.t) e["pt-" + i] = t("errTime"); });
    return e;
  }
  function step4(d, p, pr) {
    var x = d.det, S = P.settings();
    var plan = sortPlan(d.plan).map(function (it) {
      var nm = it.fn === "muhurtham" ? t("muhurtham") : it.fn === "main" ? t("mainShoot") : (function () { var f = P.FNS.filter(function (q) { return q.id === it.fn; })[0]; return lang === "ta" ? f.ta : f.en; })();
      return '<li><span>' + esc(nm) + '</span><span class="mono">' + esc(d8(P.addDays(d.date, it.day))) + ' · ' + esc(P.fmtTime(it.t)) + '</span></li>';
    }).join("");
    return '<div class="review">' +
      '<section class="rv"><h2 class="h3">' + t("pkgLbl") + ' <a class="edit" href="#/book/1">' + t("edit") + '</a></h2>' + lines(pr, p) + '</section>' +
      '<section class="rv"><h2 class="h3">' + t("when") + ' <a class="edit" href="#/book/2">' + t("edit") + '</a></h2><ul class="plist">' + plan + '</ul></section>' +
      '<section class="rv"><h2 class="h3">' + t("where") + ' · ' + t("who") + ' <a class="edit" href="#/book/3">' + t("edit") + '</a></h2><p>' + esc(x.venue) + ', ' + esc(x.area) + '<br>' + esc(x.name) + (x.other ? " & " + esc(x.other) : "") + ' · ' + esc(fmtPhone(x.phone)) + '</p></section>' +
      '<section class="rv rv--money"><dl class="lines"><div><dt>' + t("total") + '</dt><dd>' + money(pr.total) + '</dd></div><div class="lines__t"><dt>' + t("advNow") + ' (' + S.adv + '%)</dt><dd>' + money(pr.advance) + '</dd></div>' +
        '<div><dt>' + t("balance") + '</dt><dd>' + money(pr.balance) + '</dd></div></dl><p class="hint">' + t("balanceNote") + '</p></section>' +
      '<form id="payForm" class="form" novalidate><fieldset class="seg seg--3"><legend>' + t("payWith") + '</legend>' +
        [["upi", "upi"], ["card", "card"], ["netb", "netb"]].map(function (m) { return '<label><input type="radio" name="pm" value="' + m[0] + '" data-act="pm"' + ((d.pm || "upi") === m[0] ? " checked" : "") + '><span>' + t(m[1]) + '</span></label>'; }).join("") + '</fieldset>' +
        '<p class="demo-pay" role="note">' + t("demoPay") + '</p>' +
        '<div class="fld fld--check' + (payErr ? " fld--err" : "") + '"><input type="checkbox" id="agree" data-act="agree"' + (d.agree ? " checked" : "") + (payErr ? ' aria-invalid="true" aria-describedby="agree-e"' : "") + '><label for="agree">' + t("agree") + '</label>' +
        (payErr ? '<small class="err" id="agree-e">' + esc(payErr) + '</small>' : "") + '</div>' +
      '</form></div>';
  }
  function pay() {
    var d = draft(), p = P.pkg(d.pkg);
    if (!d.agree) { payErr = t("errAgree"); rerender(); var a = document.getElementById("agree"); if (a) a.focus(); return; }
    payErr = ""; paying = true; rerender();
    setTimeout(function () {
      var x = d.det, pr = P.price(p, d.cfg, x.area), id = P.newId(), now = new Date();
      var b = { id: id, src: "site", created: P.TODAY + "T" + two(now.getHours()) + ":" + two(now.getMinutes()), name: x.name.trim(), other: (x.other || "").trim(), phone: fmtPhone(x.phone), email: x.email || "",
        ev: p.ev, pkg: p.id, pkgName: p.name, cfg: d.cfg, date: d.date, plan: d.plan, area: x.area, venue: x.venue.trim(), notes: (x.notes || "").trim(),
        total: pr.total, advance: pr.advance, status: 0, log: { 0: P.TODAY }, sel: null, lines: pr.lines,
        payments: [{ amt: pr.advance, date: P.TODAY, kind: "Advance", via: d.pm || "upi" }] };
      P.addBooking(b); saveDraft({}); paying = false; calMonth = null;
      try { sessionStorage.setItem(P.KEY + "last", JSON.stringify({ id: id, phone: b.phone })); } catch (e) {}
      if (window.demoKit) window.demoKit.notifyOwner({ title: "New booking", body: b.name + ", " + P.fmtDate(b.date, "en", { day: "numeric", month: "short" }) + ", " + money(b.advance) + " advance paid" });
      location.replace("#/done/" + id);
    }, 900);
  }

  function donePage(id) {
    var b = P.booking(id); if (!b) return notFound();
    var p = P.pkg(b.pkg) || P.PKGS[0], S = P.settings(), pay0 = b.payments[0] || {};
    var pm = { upi: "UPI", card: t("card"), netb: t("netb") }[pay0.via] || "UPI";
    var plan = sortPlan(b.plan).map(function (it) {
      var nm = it.fn === "muhurtham" ? t("muhurtham") : it.fn === "main" ? t("mainShoot") : (function () { var f = P.FNS.filter(function (q) { return q.id === it.fn; })[0]; return f ? (lang === "ta" ? f.ta : f.en) : it.fn; })();
      return '<div><dt>' + esc(nm) + '</dt><dd>' + esc(d8(P.addDays(b.date, it.day))) + ' · ' + esc(P.fmtTime(it.t)) + '</dd></div>';
    }).join("");
    var pr = { lines: b.lines || [{ k: "base", amt: b.total }], total: b.total };
    return { title: t("receipt"), html:
      '<section class="page wrap"><p class="kicker">' + t("receipt") + '</p><h1 class="h1" tabindex="-1">' + t("doneTitle") + '</h1>' +
      '<div class="rcpt"><div class="rcpt__top"><b>PONOLI STUDIO</b><span>' + t("addr") + '</span></div>' +
        '<dl class="rcpt__kv"><div><dt>' + t("bookingId") + '</dt><dd class="rcpt__id">' + esc(b.id) + '</dd></div><div><dt>' + t("issued") + '</dt><dd>' + esc(d8(b.created.slice(0, 10))) + '</dd></div>' +
        '<div><dt>' + t("who") + '</dt><dd>' + esc(b.name) + (b.other ? " & " + esc(b.other) : "") + '<br>' + esc(b.phone) + '</dd></div>' +
        '<div><dt>' + t("where") + '</dt><dd>' + esc(b.venue) + ', ' + esc(b.area) + '</dd></div></dl>' +
        '<h2 class="rcpt__h">' + esc(evName(b.ev)) + ' · ' + esc(longDate(b.date)) + '</h2><dl class="rcpt__kv">' + plan + '</dl>' +
        '<h2 class="rcpt__h">' + esc(p.name) + '</h2>' + lines(pr, p) +
        '<dl class="lines rcpt__money"><div class="lines__t"><dt>' + t("advPaid") + ' <small>' + t("via", { m: pm }) + '</small></dt><dd>' + money(b.advance) + '</dd></div>' +
        '<div><dt>' + t("balance") + '</dt><dd>' + money(b.total - b.advance) + '</dd></div></dl><p class="rcpt__note">' + t("balanceNote") + '</p></div>' +
      '<section class="sec0"><h2 class="h3">' + t("next") + '</h2><ol class="nextl"><li>' + t("next1") + '</li><li>' + t("next2") + '</li><li>' + t("next3", { d: S[P.RULES[b.ev].gal] }) + '</li><li>' + t("next4") + '</li></ol></section>' +
      '<div class="cta-row"><a class="btn btn--acc" href="#/track/' + b.id + '">' + t("trackBtn") + '</a><a class="btn" href="#/">' + t("homeBtn") + '</a></div></section>'
    };
  }

  var trackErr = "";
  function trackPage(id) {
    if (id) {
      var b = P.booking(id);
      if (!b) return { title: t("trackTitle"), html: '<section class="page wrap"><h1 class="h1" tabindex="-1">' + t("trackTitle") + '</h1><p class="err">' + t("unknownBooking") + '</p><a class="btn" href="#/track">' + t("otherBooking") + '</a></section>' };
      return { title: t("trackTitle"), html: trackView(b) };
    }
    var last = {}; try { last = JSON.parse(sessionStorage.getItem(P.KEY + "last")) || {}; } catch (e) {}
    return { title: t("trackTitle"), html:
      '<section class="page wrap"><p class="kicker">' + t("track") + '</p><h1 class="h1" tabindex="-1">' + t("trackTitle") + '</h1><p class="lede">' + t("trackSub") + '</p>' +
      '<form class="form form--narrow" id="trackForm" novalidate>' +
        '<div class="fld"><label for="tPhone">' + t("phone") + '</label><input id="tPhone" type="tel" inputmode="numeric" autocomplete="tel-national" value="' + esc(last.phone || "") + '"></div>' +
        '<div class="fld"><label for="tId">' + t("bookingId") + '</label><input id="tId" autocapitalize="characters" value="' + esc(last.id || "") + '" placeholder="PN-00000"></div>' +
        (trackErr ? '<p class="err" role="alert">' + esc(trackErr) + '</p>' : "") +
        '<button class="btn btn--acc btn--block" type="submit">' + t("showStatus") + '</button></form>' +
      '<div class="sample"><p>' + t("sampleHint", { id: "PN-24052", ph: "98000 04417" }) + '</p><button type="button" class="btn btn--sm" data-act="fillSample">' + t("fillSample") + '</button></div></section>'
    };
  }
  function trackView(b) {
    var steps = P.steps(b), S = P.settings();
    return '<section class="page wrap"><a class="back" href="#/track">' + t("otherBooking") + '</a><p class="kicker">' + t("trackTitle") + '</p>' +
      '<h1 class="h1 h1--sm" tabindex="-1">' + esc(b.name.split(" ")[0]) + (b.other && b.ev !== "birthday" && b.ev !== "newborn" ? " & " + esc(b.other.split(" ")[0]) : "") + '</h1>' +
      '<p class="mono tline">' + esc(b.id) + ' · ' + esc(evName(b.ev)) + ' · ' + esc(d8(b.date)) + ' · ' + esc(b.pkgName) + '</p>' +
      '<ol class="track">' + steps.map(function (i, k) {
        var s = P.STATUS[i], done = i < b.status, now = i === b.status;
        return '<li class="track__' + (done ? "done" : now ? "now" : "todo") + '"' + (now ? ' aria-current="step"' : "") + '><span class="track__n">' + two(k + 1) + '</span><div><b>' + esc(lang === "ta" ? s.ta : s.en) + '</b>' +
          (b.log[i] && (done || now) ? '<small class="mono">' + esc(d8(b.log[i])) + '</small>' : "") + (now ? '<p>' + esc(lang === "ta" ? s.dTa : s.d) + '</p>' : "") + '</div></li>';
      }).join("") + '</ol>' +
      (b.status >= 3 ? '<a class="btn btn--acc btn--block" href="#/gallery/' + b.id + '">' + t("openGallery") + '</a>' : "") +
      '<dl class="lines tmoney"><div><dt>' + t("total") + '</dt><dd>' + money(b.total) + '</dd></div><div><dt>' + t("paidSoFar") + '</dt><dd>' + money(b.paid) + '</dd></div><div class="lines__t"><dt>' + t("balance") + '</dt><dd>' + money(b.balance) + '</dd></div></dl>' +
      '<button type="button" class="btn btn--block" data-act="wa">WhatsApp</button></section>';
  }

  function galleryPage(id) {
    var b = P.booking(id); if (!b) return notFound();
    var keys = P.galleryKeys(b.ev), lim = P.pickLimit(b), sel = b.sel || { ids: [], sent: false }, sent = sel.sent;
    var who = esc(b.name.split(" ")[0]) + (b.other && (b.ev === "wedding" || b.ev === "prewedding") ? " & " + esc(b.other.split(" ")[0]) : "");
    if (b.status < 3) return { title: t("galTitle"), html: '<section class="page wrap"><a class="back" href="#/track/' + b.id + '">' + t("track") + '</a><h1 class="h1 h1--sm" tabindex="-1">' + t("galTitle") + '</h1><p class="lede">' + t("galLocked", { s: lang === "ta" ? P.STATUS[b.status].ta : P.STATUS[b.status].en }) + '</p></section>' };
    return { title: t("galTitle"), html:
      '<section class="page wrap"><a class="back" href="#/track/' + b.id + '">' + t("track") + '</a><p class="kicker">' + esc(b.id) + ' · ' + esc(evName(b.ev)) + '</p>' +
      '<h1 class="h1 h1--sm" tabindex="-1">' + t("galTitle") + '</h1><p class="lede">' + who + '. ' + (b.album ? t("galSub", { n: lim }) : t("noAlbum")) + '</p><p class="hint">' + t("galDemo") + '</p></section>' +
      '<div class="gsel" id="gsel"></div>' +
      '<ul class="grid" id="grid">' + keys.map(function (k, i) {
        var on = sel.ids.indexOf(i) >= 0;
        return '<li class="gt' + (on ? " is-on" : "") + '"><button type="button" class="gt__img" data-act="lbOpen" data-i="' + i + '" aria-label="' + t("view", { n: two(i + 1) }) + '">' +
          '<img src="' + P.img(k, 400) + '" width="400" height="400" alt="" loading="lazy"></button>' +
          '<div class="gt__bar"><span class="mono">' + two(i + 1) + '</span><button type="button" class="hrt" data-act="hrt" data-i="' + i + '" aria-pressed="' + on + '" aria-label="' + t("addFav", { n: two(i + 1) }) + '">' + heart() + '</button></div></li>';
      }).join("") + '</ul>',
      after: function () { galState(b); }
    };
  }
  var gal = null;
  function galState(b) {
    var sel = b.sel || { ids: [], sent: false }, lim = P.pickLimit(b);
    gal = { b: b, ids: sel.ids.slice(), sent: !!sel.sent, at: sel.at, lim: lim, keys: P.galleryKeys(b.ev), i: 0 };
    paintGal();
  }
  function paintGal() {
    var c = gal.ids.length, full = c >= gal.lim, box = document.getElementById("gsel");
    if (!box) return;
    box.innerHTML = '<div class="gsel__in wrap"><p aria-live="polite"><b class="mono">' + t("picked", { c: c, n: gal.lim }) + '</b>' +
      (gal.sent ? '<small>' + t("selSent", { d: esc(d8(gal.at)) }) + '</small>' : full ? '<small>' + t("limitHit", { n: gal.lim }) + '</small>' : "") + '</p>' +
      (gal.sent ? (gal.b.status < 4 ? '<button type="button" class="btn btn--sm" data-act="selEdit">' + t("changeSel") + '</button>' : "")
        : '<button type="button" class="btn btn--acc btn--sm" data-act="selSend"' + (c ? "" : " disabled") + '>' + t("sendSel") + '</button>') + '</div>';
    document.querySelectorAll("#grid .hrt").forEach(function (h) {
      var i = +h.dataset.i, on = gal.ids.indexOf(i) >= 0;
      h.setAttribute("aria-pressed", on ? "true" : "false");
      h.disabled = gal.sent || (!on && full);
      h.closest(".gt").classList.toggle("is-on", on);
    });
    if (lb.open) paintLb();
  }
  function toggleFav(i) {
    if (gal.sent) return;
    var k = gal.ids.indexOf(i);
    if (k >= 0) gal.ids.splice(k, 1); else if (gal.ids.length < gal.lim) gal.ids.push(i);
    P.setSel(gal.b.id, { ids: gal.ids.slice(), sent: false, at: null });
    paintGal();
  }
  function paintLb() {
    var i = gal.i, k = gal.keys[i], on = gal.ids.indexOf(i) >= 0, full = gal.ids.length >= gal.lim;
    lb.innerHTML = '<div class="lb__in"><button type="button" class="ibtn lb__x" data-act="lbClose" aria-label="' + t("closeV") + '">&times;</button>' +
      '<figure class="fr"><img src="' + P.img(k, 1200) + '" width="1200" height="' + P.imgH(k, 1200) + '" alt="' + t("view", { n: two(i + 1) }) + '">' +
      '<figcaption class="edge"><span class="edge__n">' + two(i + 1) + '</span><span class="edge__s">PONOLI 400</span><span class="edge__c">' + esc(gal.b.id) + '</span><span class="edge__a">' + two(i + 1) + 'A</span></figcaption></figure>' +
      '<div class="lb__nav"><button type="button" class="ibtn" data-act="lbMove" data-d="-1" aria-label="' + t("prev") + '"' + (i ? "" : " disabled") + '>&lsaquo;</button>' +
      '<button type="button" class="hrt hrt--big" data-act="hrt" data-i="' + i + '" aria-pressed="' + on + '" aria-label="' + t("addFav", { n: two(i + 1) }) + '"' + (gal.sent || (!on && full) ? " disabled" : "") + '>' + heart() + '<span class="mono">' + t("picked", { c: gal.ids.length, n: gal.lim }) + '</span></button>' +
      '<button type="button" class="ibtn" data-act="lbMove" data-d="1" aria-label="' + t("nextPh") + '"' + (i < gal.keys.length - 1 ? "" : " disabled") + '>&rsaquo;</button></div></div>';
  }

  function aboutPage() {
    var S = P.settings();
    return { title: t("about"), html:
      '<section class="page wrap"><p class="kicker">' + t("about") + '</p><h1 class="h1" tabindex="-1">' + t("aboutTitle") + '</h1><p class="lede">' + t("aboutP1") + '</p></section>' +
      '<div class="strip strip--2">' + frame("xTemple", "Temple town, 9:40 PM", 1, { alt: "A temple tower lit up at night" }) + frame("xCamera", "Studio kit", 2, { alt: "A camera and lens on a dark table" }) + '</div>' +
      '<section class="sec wrap"><p class="lede">' + t("aboutP2") + '</p><h2 class="h2"><span class="h2__n">01</span>' + t("howTitle") + '</h2><ol class="steps3 steps3--long">' +
        ["hw1", "hw2", "hw3", "hw4", "hw5", "hw6", "hw7"].map(function (k, i) { return '<li><span class="steps3__n">' + two(i + 1) + '</span><div><p>' + t(k, { pct: S.adv }) + '</p></div></li>'; }).join("") + '</ol>' +
        '<a class="btn btn--acc" href="#/packages/all">' + t("bookDate") + '</a></section>' +
      '<section class="sec wrap"><h2 class="h2"><span class="h2__n">02</span>' + t("secVisit") + '</h2>' + visitBlock(S, P.addons()) + '</section>'
    };
  }
  function faqPage() {
    return { title: t("faq"), html: '<section class="page wrap"><p class="kicker">' + t("faq") + '</p><h1 class="h1" tabindex="-1">' + t("faqTitle") + '</h1>' + faqList(FAQ) +
      '<p class="more"><a class="link" href="#/policies">' + t("policies") + arrow() + '</a></p></section>' };
  }
  function policiesPage() {
    var S = P.settings();
    return { title: t("policies"), html: '<section class="page wrap"><p class="kicker">' + t("policies") + '</p><h1 class="h1" tabindex="-1">' + t("polTitle") + '</h1><div class="pol">' +
      POLICIES.map(function (x, i) { return '<section><h2 class="h3"><span class="mono">' + two(i + 1) + '</span> ' + esc(lang === "ta" ? x[1] : x[0]) + '</h2><p>' + esc((lang === "ta" ? x[3] : x[2]).replace("{pct}", S.adv)) + '</p></section>'; }).join("") +
      '</div></section>' };
  }
  function notFound() { return { title: t("nfTitle"), html: '<section class="page wrap"><h1 class="h1" tabindex="-1">' + t("nfTitle") + '</h1><a class="btn" href="#/">' + t("homeBtn") + '</a></section>' }; }

  /* ---------- router ---------- */
  var soft = false;
  function rerender() { soft = true; route(); }
  function route() {
    var h = location.hash.replace(/^#\/?/, ""), path = h.split("?")[0], parts = path.split("/"), r = parts[0] || "", view;
    openMenu(false);
    switch (r) {
      case "": view = home(); break;
      case "portfolio": view = portfolio(parts[1] || "all"); break;
      case "story": view = storyPage(parts[1]); break;
      case "packages": view = packagesPage(parts[1] || "all"); break;
      case "package": view = packagePage(parts[1]); break;
      case "book": view = bookPage(parts[1], parts[2]); break;
      case "done": view = donePage(parts[1]); break;
      case "track": view = trackPage(parts[1]); break;
      case "gallery": view = galleryPage(parts[1]); break;
      case "about": view = aboutPage(); break;
      case "faq": view = faqPage(); break;
      case "policies": view = policiesPage(); break;
      default: view = notFound();
    }
    if (!view) { soft = false; return; }
    var focusId = soft && document.activeElement && document.activeElement.id, y = window.scrollY;
    main.innerHTML = view.html;
    document.body.classList.toggle("has-bar", view.cls === "has-bar");
    document.body.classList.toggle("on-book", r === "book");
    document.title = view.title ? view.title + " · Ponoli Studio" : "Ponoli Studio · Wedding and family photography, Trichy";
    renderChrome(r);
    if (view.after) view.after();
    if (soft) {
      window.scrollTo(0, y);
      var f = focusId && document.getElementById(focusId);
      if (f && f.disabled && f.parentNode) f = f.parentNode.querySelector("button:not([disabled])");
      if (f) f.focus({ preventScroll: true });
    } else {
      window.scrollTo(0, 0);
      var h1 = main.querySelector("h1"); if (h1) h1.focus({ preventScroll: true });
    }
    soft = false;
  }

  /* ---------- events ---------- */
  function upd(fn) { var d = draft(); fn(d); saveDraft(d); rerender(); }
  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-act]"); if (!el) {
      if (!menu.hidden && !e.target.closest("#menu") && !e.target.closest(".hdr__menu")) openMenu(false);
      return;
    }
    var a = el.dataset.act;
    if (a === "lang") { lang = lang === "ta" ? "en" : "ta"; P.setLang(lang); rerender(); var lb2 = hdr.querySelector(".hdr__lang"); if (lb2) lb2.focus(); return; }
    if (a === "menu") { openMenu(menu.hidden); return; }
    if (a === "wa") { showNote(t("waNote")); return; }
    if (a === "pf") { soft = true; location.replace("#/portfolio/" + el.dataset.ev); return; }
    if (a === "pk") { var q = query(); soft = true; location.replace("#/packages/" + el.dataset.ev + (q.cov || q.sort ? "?cov=" + (q.cov || "any") + "&sort=" + (q.sort || "low") : "")); return; }
    if (a === "stp") {
      var k = el.dataset.k, dlt = +el.dataset.d;
      upd(function (d) { var p = P.pkg(d.pkg), R = P.RULES[p.ev], lim = { ph: R.ph, hrs: R.hrs, lay: [0, 3], mini: [0, 3] }[k]; d.cfg[k] = Math.min(lim[1], Math.max(lim[0], d.cfg[k] + dlt)); });
      return;
    }
    if (a === "pickd") { upd(function (d) { d.date = el.dataset.d; }); errs.date = ""; return; }
    if (a === "mon") { calMonth.setMonth(calMonth.getMonth() + +el.dataset.d); rerender(); return; }
    if (a === "go3") {
      var d = draft(); if (!d.date) { errs.date = t("noDate"); rerender(); return; }
      errs.date = ""; location.hash = "#/book/3"; return;
    }
    if (a === "go4") {
      var d2 = draft(), p2 = P.pkg(d2.pkg); errs = validate(d2, p2);
      if (Object.keys(errs).length) { errs._ = t("errFix"); rerender(); var first = main.querySelector("[aria-invalid=true]"); if (first) first.focus(); return; }
      errs = {}; location.hash = "#/book/4"; return;
    }
    if (a === "fillSample") { document.getElementById("tPhone").value = "98000 04417"; document.getElementById("tId").value = "PN-24052"; document.getElementById("tId").focus(); return; }
    if (a === "hrt") { toggleFav(+el.dataset.i); return; }
    if (a === "selSend") {
      gal.sent = true; gal.at = P.TODAY; P.setSel(gal.b.id, { ids: gal.ids.slice(), sent: true, at: P.TODAY }); paintGal();
      if (window.demoKit) window.demoKit.notifyOwner({ title: "Album selection received", body: gal.b.name.split(" ")[0] + " (" + gal.b.id + "): " + gal.ids.length + " photos picked for the album" });
      return;
    }
    if (a === "selEdit") { gal.sent = false; P.setSel(gal.b.id, { ids: gal.ids.slice(), sent: false, at: null }); paintGal(); return; }
    if (a === "lbOpen") { gal.i = +el.dataset.i; paintLb(); lb.showModal(); return; }
    if (a === "lbClose") { lb.close(); return; }
    if (a === "lbMove") { gal.i = Math.max(0, Math.min(gal.keys.length - 1, gal.i + +el.dataset.d)); paintLb(); var nb = lb.querySelector('[data-act="lbMove"][data-d="' + el.dataset.d + '"]'); if (nb && !nb.disabled) nb.focus(); else lb.querySelector(".hrt").focus(); return; }
  });
  lb.addEventListener("close", function () { var b = document.querySelector('#grid [data-act="lbOpen"][data-i="' + (gal && gal.i) + '"]'); if (b) b.focus(); });
  lb.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") { gal.i = Math.max(0, Math.min(gal.keys.length - 1, gal.i + (e.key === "ArrowRight" ? 1 : -1))); paintLb(); }
  });
  lb.addEventListener("click", function (e) { if (e.target === lb) lb.close(); });

  document.addEventListener("change", function (e) {
    var el = e.target, a = el.dataset && el.dataset.act; if (!a) return;
    if (a === "pkf") { var ev = (location.hash.split("?")[0].split("/")[2]) || "all"; soft = true; location.replace("#/packages/" + ev + "?cov=" + document.getElementById("fCov").value + "&sort=" + document.getElementById("fSort").value); return; }
    if (a === "bpkg") { var p = P.pkg(el.value); upd(function (d) { d.pkg = p.id; d.cfg = P.defaultCfg(p); d.plan = null; if (d.date && ["free", "few"].indexOf(P.dayState(p.ev, d.date)) < 0) d.date = null; }); return; }
    if (a === "cov") { upd(function (d) { d.cfg.video = el.value === "video"; }); return; }
    if (a === "tog") { upd(function (d) { d.cfg[el.id] = el.checked; }); return; }
    if (a === "fn" || a === "ex") {
      var key = a === "fn" ? "fns" : "ex", id = el.dataset.id;
      upd(function (d) { var l = d.cfg[key] = d.cfg[key] || [], i = l.indexOf(id); if (el.checked && i < 0) l.push(id); if (!el.checked && i >= 0) l.splice(i, 1); });
      return;
    }
    if (a === "det" && el.tagName === "SELECT") { var d = draft(); d.det = d.det || {}; d.det[el.id] = el.value; saveDraft(d); if (el.id === "area") { delete errs.area; rerender(); } return; }
    if (a === "plan") { var d3 = draft(), it = d3.plan[+el.dataset.i]; if (el.dataset.f === "day") it.day = +el.value; else it.t = el.value; saveDraft(d3); if (el.dataset.f === "day" || errs[el.id]) { delete errs[el.id]; rerender(); } return; }
    if (a === "pm") { var d4 = draft(); d4.pm = el.value; saveDraft(d4); return; }
    if (a === "agree") { var d5 = draft(); d5.agree = el.checked; saveDraft(d5); if (el.checked && payErr) { payErr = ""; rerender(); } return; }
  });
  document.addEventListener("input", function (e) {
    var el = e.target; if (!el.dataset || el.dataset.act !== "det" || el.tagName === "SELECT") return;
    var d = draft(); d.det = d.det || {}; d.det[el.id] = el.value; saveDraft(d);
    if (errs[el.id]) {
      delete errs[el.id]; el.removeAttribute("aria-invalid");
      var f = el.closest(".fld"), m = document.getElementById(el.id + "-e");
      if (f) f.classList.remove("fld--err"); if (m) m.remove();
      if (document.getElementById(el.id + "-h")) el.setAttribute("aria-describedby", el.id + "-h"); else el.removeAttribute("aria-describedby");
    }
  });
  document.addEventListener("submit", function (e) {
    if (e.target.id === "payForm") { e.preventDefault(); if (!paying) pay(); return; }
    if (e.target.id === "trackForm") {
      e.preventDefault();
      var ph = digits(document.getElementById("tPhone").value), id = document.getElementById("tId").value.trim().toUpperCase(), b = P.booking(id);
      if (b && digits(b.phone) === ph) { trackErr = ""; location.hash = "#/track/" + b.id; }
      else { trackErr = t("notFound"); rerender(); }
    }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) { openMenu(false); hdr.querySelector(".hdr__menu").focus(); } });
  window.addEventListener("hashchange", route);
  window.addEventListener("storage", function (e) { if (e.key && e.key.indexOf(P.KEY) === 0) rerender(); });
  route();
})();
