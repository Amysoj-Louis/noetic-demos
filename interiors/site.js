/* Maap Kitchens & Interiors demo: customer site. Hash routes (#/...), no framework. */
(function () {
  "use strict";
  var M = window.MAAP, esc = M.esc, inr = M.inr;
  var app = document.getElementById("app");
  var db = M.load();
  var K = { lang: "maap-lang", est: "maap-est", bk: "maap-bk", mine: "maap-mine", ok: "maap-ok" };
  function lget(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function lset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function sget(k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } }
  function sset(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var lang = lget(K.lang) === "hi" ? "hi" : "en";

  /* ---------- words (English / Hindi) ---------- */
  var STR = {
    nav_home: ["Home", "होम"], nav_projects: ["Projects", "प्रोजेक्ट्स"], nav_materials: ["Materials", "मटीरियल"], nav_estimate: ["Estimate cost", "खर्च का अंदाज़ा"],
    nav_book: ["Book a visit", "विज़िट बुक करें"], nav_track: ["Track project", "प्रोजेक्ट ट्रैक करें"], nav_about: ["About us", "हमारे बारे में"],
    nav_faq: ["FAQ", "सवाल-जवाब"], nav_policies: ["Policies", "नियम और शर्तें"], menu: ["Menu", "मेन्यू"], close: ["Close", "बंद करें"],
    wa: ["WhatsApp us", "WhatsApp करें"], wa_note: ["On your own site this opens your WhatsApp.", "आपकी अपनी साइट पर यह आपका WhatsApp खोलेगा।"],
    hero_eyebrow: ["Modular kitchens · Wardrobes · Interiors · Jaipur", "मॉड्यूलर किचन · वार्डरोब · इंटीरियर · जयपुर"],
    hero_h1: ["Made to the measure of your home.", "आपके घर के नाप से बना।"],
    hero_p: ["We measure your site, draw your design, make it in our own Sitapura factory and fit it. See a cost range in two minutes, then book a free measurement visit.",
      "हम आपकी साइट नापते हैं, डिज़ाइन बनाते हैं, अपनी सीतापुरा फ़ैक्ट्री में तैयार करके फ़िट करते हैं। दो मिनट में खर्च का अंदाज़ा देखें, फिर फ्री नाप विज़िट बुक करें।"],
    btn_estimate: ["Estimate my kitchen", "किचन का खर्च देखें"], est_w: ["Estimate a wardrobe", "वार्डरोब का खर्च देखें"], btn_book: ["Book free measurement", "फ्री नाप बुक करें"],
    next_free: ["Next free measurement slot", "अगला खाली नाप स्लॉट"],
    h_make: ["What we make", "हम क्या बनाते हैं"], make_k: ["Modular kitchens", "मॉड्यूलर किचन"], make_w: ["Wardrobes", "वार्डरोब"], make_f: ["Full home interiors", "पूरे घर का इंटीरियर"],
    make_k_p: ["Straight, L, U and parallel kitchens on BWP ply, in laminate, acrylic or PU.", "सीधा, L, U और पैरेलल किचन, BWP प्लाई पर, लैमिनेट, एक्रेलिक या PU में।"],
    make_w_p: ["Hinged, sliding and walk-in wardrobes with lofts, drawers and lights.", "हिंज्ड, स्लाइडिंग और वॉक-इन वार्डरोब, लॉफ़्ट, ड्रॉअर और लाइट के साथ।"],
    make_f_p: ["Kitchen, wardrobes, TV wall, beds and panelling for the whole flat or villa.", "पूरे फ़्लैट या विला के लिए किचन, वार्डरोब, TV वॉल, बेड और पैनलिंग।"],
    from: ["From", "शुरुआत"], per_rft: ["per running ft", "प्रति रनिंग फ़ुट"], per_sqft: ["per sq ft", "प्रति स्क्वेयर फ़ुट"], quoted_after: ["Quoted after measurement", "नाप के बाद कोटेशन"],
    h_how: ["How it works", "काम कैसे होता है"],
    how1_t: ["Estimate online", "ऑनलाइन अंदाज़ा"], how1_p: ["Pick your layout, type your wall lengths, choose a finish. You see a price range at once.", "लेआउट चुनें, दीवार की लंबाई डालें, फ़िनिश चुनें। खर्च का अंदाज़ा तुरंत दिखेगा।"],
    how2_t: ["Free site measurement", "फ्री साइट नाप"], how2_p: ["Our measurer visits at the slot you pick and measures every wall, window and point.", "हमारा मेज़रर आपके चुने हुए समय पर आकर हर दीवार, खिड़की और पॉइंट नापता है।"],
    how3_t: ["Approve the design, we make and fit", "डिज़ाइन पास करें, हम बनाकर फ़िट करेंगे"], how3_p: ["Approve the 2D design on this site. We make it in our factory and install it. Track every step here.", "2D डिज़ाइन इसी साइट पर पास करें। हम फ़ैक्ट्री में बनाकर फ़िट करेंगे। हर स्टेप यहीं ट्रैक करें।"],
    pay_line: ["Pay in three parts: {a}% booking · {b}% at production · {c}% at handover", "तीन हिस्सों में पेमेंट: {a}% बुकिंग · {b}% प्रोडक्शन पर · {c}% हैंडओवर पर"],
    h_projects: ["Recent projects", "हाल के प्रोजेक्ट्स"], see_all: ["See all projects", "सभी प्रोजेक्ट्स देखें"],
    h_materials: ["Finishes and materials", "फ़िनिश और मटीरियल"], see_lib: ["Open the materials library", "मटीरियल लाइब्रेरी देखें"],
    h_areas: ["Areas we serve", "हम कहाँ काम करते हैं"], areas_p: ["Free measurement visits in these areas of Jaipur. Somewhere else? Ask us on WhatsApp.", "जयपुर के इन इलाकों में फ्री नाप विज़िट। कहीं और हैं? WhatsApp पर पूछें।"],
    h_visit: ["Showroom and factory", "शोरूम और फ़ैक्ट्री"], sample_addr: ["Sample address", "सैंपल पता"], showroom: ["Showroom", "शोरूम"], factory: ["Factory", "फ़ैक्ट्री"],
    hours: ["Hours", "समय"], mon_sat: ["Mon – Sat", "सोम – शनि"], sun: ["Sunday", "रविवार"], sun_note: ["showroom only", "सिर्फ़ शोरूम"],
    book_showroom: ["Book a showroom visit", "शोरूम विज़िट बुक करें"], h_faq: ["Common questions", "अक्सर पूछे जाने वाले सवाल"], all_faq: ["All questions", "सभी सवाल"],
    h_all_projects: ["Projects", "प्रोजेक्ट्स"], f_room: ["Room", "कमरा"], f_style: ["Style", "स्टाइल"], f_sort: ["Sort", "क्रम"], all: ["All", "सभी"],
    sort_new: ["Newest first", "नए पहले"], sort_lo: ["Budget: low to high", "बजट: कम से ज़्यादा"], sort_hi: ["Budget: high to low", "बजट: ज़्यादा से कम"],
    n_projects: ["{n} projects", "{n} प्रोजेक्ट्स"], about_val: ["about", "लगभग"],
    what_made: ["What we made", "हमने क्या बनाया"], value: ["Project value", "प्रोजेक्ट वैल्यू"], days: ["Approval to handover", "डिज़ाइन पास से हैंडओवर"],
    est_like: ["Estimate one like this", "ऐसे का अंदाज़ा निकालें"], related: ["More like this", "ऐसे और प्रोजेक्ट्स"], drawing: ["Drawing", "ड्रॉइंग"],
    good_for: ["Good for", "किसके लिए अच्छा"], watch_for: ["Keep in mind", "ध्यान रखें"], care: ["Care", "देखभाल"], colours: ["Colours", "रंग"],
    use_in_est: ["Use in kitchen estimate", "किचन अंदाज़े में लें"], use_in_west: ["Use in wardrobe estimate", "वार्डरोब अंदाज़े में लें"],
    not_offered: ["Not offered right now", "अभी उपलब्ध नहीं"], hw_levels: ["Hardware levels", "हार्डवेयर लेवल"], included: ["Included in every kitchen and wardrobe", "हर किचन और वार्डरोब में शामिल"],
    h_est: ["Estimate your cost", "अपना खर्च जानें"], tab_k: ["Kitchen", "किचन"], tab_w: ["Wardrobe", "वार्डरोब"],
    layout: ["Layout", "लेआउट"], walls: ["Wall lengths in feet", "दीवार की लंबाई (फ़ीट में)"], finish: ["Finish", "फ़िनिश"], colour: ["Colour (optional)", "रंग (ज़रूरी नहीं)"],
    hardware: ["Hardware", "हार्डवेयर"], addons: ["Add-ons", "एक्स्ट्रा"], dtype: ["Door type", "दरवाज़े का प्रकार"], size: ["Size in feet", "साइज़ (फ़ीट में)"],
    width: ["Width", "चौड़ाई"], height: ["Height", "ऊँचाई"], est_range: ["Estimate range", "अंदाज़न खर्च"], final_note: ["Final quote after site measurement.", "फ़ाइनल कोटेशन साइट नाप के बाद।"],
    breakdown: ["How we got this", "हिसाब"], decide_later: ["Decide later", "बाद में तय करेंगे"], wall: ["Wall", "दीवार"], counter: ["Counter", "काउंटर"],
    lay_straight: ["Straight", "सीधा"], lay_l: ["L-shape", "एल-शेप"], lay_u: ["U-shape", "यू-शेप"], lay_parallel: ["Parallel", "पैरेलल"],
    wt_hinged: ["Hinged doors", "खुलने वाले दरवाज़े"], wt_sliding: ["Sliding doors", "स्लाइडिंग दरवाज़े"], wt_open: ["Open / walk-in", "ओपन / वॉक-इन"],
    h_book: ["Book a visit", "विज़िट बुक करें"], st_visit: ["Visit", "विज़िट"], st_date: ["Date", "तारीख"], st_details: ["Details", "जानकारी"], st_confirm: ["Confirm", "कन्फ़र्म"],
    step_of: ["Step {a} of 4", "स्टेप {a} / 4"],
    v_type: ["Type of visit", "विज़िट का प्रकार"], v_site: ["Free site measurement at home", "घर पर फ्री नाप"], v_site_p: ["Our measurer comes to your home. About 45 minutes.", "हमारा मेज़रर आपके घर आएगा। लगभग 45 मिनट।"],
    v_show: ["Showroom visit", "शोरूम विज़िट"], slot_site: ["Measurer visit", "माप के लिए विज़िट"], nf: ["Page not found", "यह पेज नहीं मिला"], slot_show: ["At the showroom", "शोरूम में"], v_show_p: ["See finishes and hardware, sit with a designer.", "फ़िनिश और हार्डवेयर देखें, डिज़ाइनर से मिलें।"],
    planning: ["What are you planning?", "आप क्या बनवाना चाहते हैं?"], property: ["Your home is", "आपका घर"],
    prop_new: ["New, possession soon", "नया, पज़ेशन जल्दी"], prop_ready: ["Ready, we live here", "तैयार, हम रहते हैं"], prop_reno: ["Old one to replace", "पुराना बदलना है"],
    est_att: ["Your estimate", "आपका अंदाज़ा"], remove: ["Remove", "हटाएँ"], no_est: ["No estimate yet? You can still book. We measure first anyway.", "अभी अंदाज़ा नहीं निकाला? कोई बात नहीं, बुक करें। नाप तो पहले होगा ही।"],
    get_est: ["Get an estimate first", "पहले अंदाज़ा निकालें"],
    pick_date: ["Pick a date", "तारीख चुनें"], pick_slot: ["Pick a time slot", "समय चुनें"], full: ["Full", "भरा"], closed: ["Closed", "बंद"],
    name: ["Your name", "आपका नाम"], phone: ["Mobile number", "मोबाइल नंबर"], area: ["Area", "इलाका"], choose: ["Choose", "चुनें"],
    address: ["Address (house no., society)", "पता (मकान नं., सोसाइटी)"], upload: ["Floor plan or photos (optional)", "नक्शा या फ़ोटो (ज़रूरी नहीं)"],
    upload_btn: ["Add floor plan or photos", "नक्शा या फ़ोटो जोड़ें"], upload_p: ["A builder's floor plan or photos of the walls help our designer prepare.", "बिल्डर का नक्शा या दीवारों की फ़ोटो से डिज़ाइनर को तैयारी में मदद मिलती है।"],
    note: ["Anything we should know? (optional)", "कुछ और बताना है? (ज़रूरी नहीं)"], next: ["Next", "आगे"], back: ["Back", "पीछे"], confirm: ["Confirm visit", "विज़िट कन्फ़र्म करें"],
    summary: ["Your booking", "आपकी बुकिंग"], visit_fee: ["Visit fee", "विज़िट फ़ीस"], free: ["Free", "फ्री"], edit: ["Edit", "बदलें"],
    no_pay_now: ["No payment for the visit. You pay only after you approve your design.", "विज़िट का कोई पैसा नहीं। पेमेंट डिज़ाइन पास करने के बाद ही।"],
    booked: ["Your visit is booked", "आपकी विज़िट बुक हो गई"], booking_id: ["Booking ID", "बुकिंग ID"], booked_on: ["Booked on", "बुकिंग की तारीख"],
    paid_now: ["Paid now", "अभी दिया"], balance: ["Balance", "बाकी"], q_after: ["Quote after measurement", "नाप के बाद कोटेशन"],
    next_h: ["What happens next", "आगे क्या होगा"], next1: ["We call you today to confirm the time.", "हम आज कॉल करके समय कन्फ़र्म करेंगे।"],
    next2: ["Our measurer visits and measures every wall, window and point.", "हमारा मेज़रर आकर हर दीवार, खिड़की और पॉइंट नापेगा।"],
    next2s: ["You see the finishes and sit with a designer. We book your measurement from there.", "आप फ़िनिश देखेंगे और डिज़ाइनर से बात करेंगे। वहीं से नाप बुक होगा।"],
    next3: ["Your 2D design and quote appear on your tracking page in 3 to 5 working days.", "3 से 5 कामकाजी दिनों में आपका 2D डिज़ाइन और कोटेशन ट्रैकिंग पेज पर आ जाएगा।"],
    track_btn: ["Track your project", "प्रोजेक्ट ट्रैक करें"], save_id: ["Keep your ID and mobile number to open this page later.", "बाद में यह पेज खोलने के लिए अपनी ID और मोबाइल नंबर रखें।"],
    h_track: ["Track your project", "अपना प्रोजेक्ट ट्रैक करें"], pid: ["Project or booking ID", "प्रोजेक्ट या बुकिंग ID"], show_proj: ["Show my project", "मेरा प्रोजेक्ट दिखाएँ"],
    try_sample: ["Fill in the sample project", "सैंपल प्रोजेक्ट भरें"], your_booking: ["Fill in my booking", "मेरी बुकिंग भरें"],
    not_found: ["We could not find a project with this ID and mobile number. Check both and try again.", "इस ID और मोबाइल नंबर से कोई प्रोजेक्ट नहीं मिला। दोनों दोबारा देखें।"],
    approve: ["Approve design", "डिज़ाइन पास करें"], approve_yes: ["Yes, approve this design", "हाँ, यह डिज़ाइन पास है"], req_change: ["Request a change", "बदलाव चाहिए"],
    send_change: ["Send to designer", "डिज़ाइनर को भेजें"], what_change: ["What should change?", "क्या बदलना है?"], cancel: ["Cancel", "रद्द करें"],
    payments: ["Payments", "पेमेंट"], pay: ["Pay", "पेमेंट करें"], due_now: ["Due now", "अभी देना है"], paid: ["Paid", "दिया गया"], later: ["Later", "बाद में"],
    total: ["Total", "कुल"], quote: ["Quote", "कोटेशन"], h_design: ["Your 2D design", "आपका 2D डिज़ाइन"],
    s0: ["Measurement", "नाप"], s1: ["Design shared", "डिज़ाइन भेजा"], s2: ["Design approved", "डिज़ाइन पास"], s3: ["Production", "प्रोडक्शन"], s4: ["Installation", "फ़िटिंग"], s5: ["Handover", "हैंडओवर"],
    m0: ["Booking", "बुकिंग"], m1: ["Production", "प्रोडक्शन"], m2: ["Handover", "हैंडओवर"],
    want_kitchen: ["Kitchen", "किचन"], want_wardrobe: ["Wardrobes", "वार्डरोब"], want_tv: ["TV unit", "TV यूनिट"], want_full: ["Full home", "पूरा घर"],
    req: ["Required", "ज़रूरी"], err_phone: ["Enter a 10-digit mobile number", "10 अंकों का मोबाइल नंबर डालें"], err_name: ["Enter your name", "अपना नाम डालें"],
    err_pick: ["Pick one", "एक चुनें"], err_want: ["Pick at least one", "कम से कम एक चुनें"], err_date: ["Pick a date and a time slot", "तारीख और समय चुनें"],
    err_len: ["Enter 3 to 24 ft", "3 से 24 फ़ीट डालें"], err_addr: ["Enter your house number and society", "मकान नंबर और सोसाइटी डालें"]
  };
  function t(k, v) { var s = STR[k]; if (!s) return k; var x = lang === "hi" && s[1] ? s[1] : s[0]; if (v) x = x.replace(/\{(\w+)\}/g, function (m, n) { return v[n]; }); return x; }
  function wantName(w) { return t("want_" + w); }
  function stepName(i) { return t("s" + i); }

  /* ---------- shared bits ---------- */
  function img(id, alt, w, h, eager, cls) {
    return '<img src="' + M.img(id) + '" alt="' + esc(alt) + '" width="' + w + '" height="' + h + '"' + (eager ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async"' + (cls ? ' class="' + cls + '"' : "") + ">";
  }
  function dimLabel(p) {
    if (p.room === "kitchen") return layoutName(p.layout) + " · " + p.dims.map(function (d) { return d + "′"; }).join(" + ");
    return p.dims[0] + "′ × " + p.dims[1] + "′";
  }
  function layoutName(id) { return t("lay_" + id); }
  function photo(p, eager, big) {
    var h = '<figure class="ph' + (big ? " ph--big" : "") + '">' + img(p.img, p.alt, 1200, 900, eager);
    h += '<div class="ph-h" aria-hidden="true"><span>' + M.ft(p.dims[0]) + "</span></div>";
    if (p.dims[1]) h += '<div class="ph-v" aria-hidden="true"><span>' + M.ft(p.dims[1]) + "</span></div>";
    return h + "</figure>";
  }
  function dim(label) { return '<div class="dim" aria-hidden="true"><span>' + esc(label) + "</span></div>"; }
  function secHead(n, title, link) {
    return '<div class="sh"><span class="sh-n" aria-hidden="true">' + n + '</span><h2>' + title + "</h2>" + (link || "") + "</div>";
  }
  function pageHead(n, title, lede) {
    return '<header class="ph-head"><p class="sheet-no" aria-hidden="true">Sheet ' + n + '</p><h1 tabindex="-1">' + title + "</h1>" + (lede ? '<p class="lede">' + lede + "</p>" : "") + "</header>";
  }
  function minOffered(map) { var m = Infinity; Object.keys(map).forEach(function (k) { if (!db.rates.off[k] && map[k] < m) m = map[k]; }); return m === Infinity ? 0 : m; }
  function offered() { return M.FINISHES.filter(function (f) { return !f.carcass && !db.rates.off[f.id]; }); }
  function nextSlotLine() {
    var n = M.nextFree(db, "site");
    return n ? t("next_free") + ": <b>" + M.fmtDate(n.date, true) + ", " + M.slotText(n.slot) + "</b>" : "";
  }
  function waBtn(cls) { return '<button type="button" class="btn ' + (cls || "") + '" data-act="wa">' + waIcon() + "<span>" + t("wa") + "</span></button>"; }
  function waIcon() { return '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z"/><path d="M9 9.5c.3 1.8 1.8 3.6 3.8 4.4l1.2-1.1 1.8.8-.4 1.6c-3 .3-6.6-3.1-6.9-6l1.5-.6.9 1.7z" stroke-width="1.2"/></svg>'; }
  function projectCard(p) {
    return '<a class="pcard" href="#/project/' + p.id + '">' + '<figure class="ph ph--card">' + img(p.img, p.alt, 600, 450) + "</figure>" + dim(dimLabel(p)) +
      '<div class="pcard-b"><p class="kicker">' + esc(M.ROOMS[p.room]) + " · " + esc(M.STYLES[p.style]) + "</p><h3>" + esc(p.t) + '</h3><p class="meta">' + esc(p.area) + " · " + esc(M.finish(p.fin).name) + '</p><p class="val">' + t("about_val") + " " + M.lakh(p.val) + "</p></div></a>";
  }
  function swatches(f, n) { return '<span class="sw-row" aria-hidden="true">' + f.colours.slice(0, n || 6).map(function (c) { return '<i style="background:' + c[1] + '"></i>'; }).join("") + "</span>"; }

  var FAQ = [
    ["How close is the online estimate to the final price?", "For most kitchens the final quote lands inside the range. It moves when the site measurement changes the running feet, or when you change the finish or hardware. The quote after measurement is fixed for 15 days."],
    ["Is the measurement visit really free?", "Yes, in the areas we serve in Jaipur. Our measurer brings a laser meter and tape, notes plumbing and electrical points and takes photos for the designer. There is no obligation to order."],
    ["How long does a kitchen take?", "Usually 3 to 5 weeks from design approval: about 3 weeks in our factory and 2 to 4 days to install. Your tracking page shows the planned installation date."],
    ["What is included in the price?", "Cabinet boxes in BWP ply, shutters in your finish, hardware, handles, delivery and installation. Not included: the countertop (granite or quartz), sink, tap, appliances other than the chimney add-on, tiles, and civil, plumbing or electrical work. We can suggest people for these."],
    ["Can I see the finishes before deciding?", "Yes. Book a showroom visit to see every laminate, acrylic and PU sample and the three hardware levels side by side."],
    ["How do payments work?", "{a}% when you approve the design (booking), {b}% when production starts and {c}% at handover. Pay by UPI, card or bank transfer from your tracking page, and get a receipt for each."],
    ["Can I change the design after approving it?", "Small changes (handles, a shelf, a colour) are free until production starts. Once cutting starts, changes are charged at cost."],
    ["Do you work outside Jaipur?", "We measure and install in the Jaipur areas listed on the home page. For towns nearby, ask on WhatsApp; travel is charged at cost."],
    ["What warranty do I get?", "5 years on cabinet boxes and shutters against manufacturing defects, plus the hardware maker's warranty on hinges and channels. Details are in Policies."]
  ];
  function faqList(items) {
    var mi = db.settings.miles;
    return '<div class="faq">' + items.map(function (f) { return "<details><summary>" + esc(f[0]) + "</summary><p>" + esc(f[1]).replace("{a}", mi[0]).replace("{b}", mi[1]).replace("{c}", mi[2]) + "</p></details>"; }).join("") + "</div>";
  }
  function visitBlock() {
    var h = db.settings.hours;
    return '<div class="visit">' +
      '<div class="vcell"><h3>' + t("showroom") + '</h3><p class="tag">' + t("sample_addr") + '</p><p>Plot 14, Tonk Road, near Durgapura flyover, Jaipur</p></div>' +
      '<div class="vcell"><h3>' + t("factory") + '</h3><p class="tag">' + t("sample_addr") + '</p><p>Road 9, Sitapura Industrial Area, Jaipur</p></div>' +
      '<div class="vcell"><h3>' + t("hours") + "</h3><p>" + t("mon_sat") + ": " + esc(h.wk) + "<br>" + t("sun") + ": " + esc(h.sun) + " (" + t("sun_note") + ")</p></div>" +
      '<div class="vcell vcell--map">' + sitePlan() + "</div></div>";
  }
  function sitePlan() {
    return '<svg class="sv" viewBox="0 0 320 170" role="img" aria-label="Sketch of the showroom location on Tonk Road">' +
      '<rect x="0" y="0" width="320" height="170" class="sv-paper"/>' +
      '<path d="M0 98 H320 M0 120 H320" class="sv-road"/><path d="M196 0 V170 M218 0 V170" class="sv-road"/>' +
      '<text x="12" y="114" class="sv-lt sv-left">TONK ROAD</text><text x="226" y="20" class="sv-lt sv-left">TO DURGAPURA</text>' +
      '<rect x="150" y="62" width="34" height="28" class="sv-mark"/><text x="167" y="54" class="sv-lt">Showroom</text>' +
      '<rect x="40" y="30" width="60" height="44" class="sv-ctr"/><rect x="236" y="130" width="54" height="30" class="sv-ctr"/>' +
      M.dimH(150, 184, 82 + 30, "", null).replace(/<text[^>]*><\/text>/, "") + "</svg>";
  }

  /* ---------- views ---------- */
  function home() {
    var r = db.rates, mi = db.settings.miles, hero = M.project("mansarovar-grey-l");
    var feat = ["vaishali-blue-acrylic", "pratap-teak-wardrobe", "cscheme-white-island", "banipark-walkin"].map(M.project);
    var mk = minOffered(r.k), mw = minOffered(r.w);
    return '<section class="hero">' +
      '<div class="hero-ph">' + photo(hero, true, true) + '<span class="sheet" aria-hidden="true">Sheet 01 · Mansarovar L-kitchen</span></div>' +
      '<div class="hero-tx"><p class="eyebrow">' + t("hero_eyebrow") + '</p><h1 tabindex="-1">' + t("hero_h1") + '</h1><p class="lede">' + t("hero_p") + "</p>" +
      '<div class="cta-row"><a class="btn btn--p" href="#/estimate">' + t("btn_estimate") + '</a><a class="btn" href="#/book/1">' + t("btn_book") + "</a></div>" +
      '<p class="hero-note">' + nextSlotLine() + "</p></div></section>" +

      '<section class="sec"><div class="wrap">' + secHead("01", t("h_make")) + '<div class="make">' +
      makeCard("1588854337236-6889d631faa8", "Glossy blue acrylic kitchen", t("make_k"), t("make_k_p"), mk ? t("from") + " " + inr(mk) + " " + t("per_rft") : t("quoted_after"), "#/estimate", t("btn_estimate")) +
      makeCard("1558997519-83ea9252edf8", "Two-door teak finish wardrobe", t("make_w"), t("make_w_p"), mw ? t("from") + " " + inr(mw) + " " + t("per_sqft") : t("quoted_after"), "#/estimate/wardrobe", t("est_w")) +
      makeCard("1600210491892-03d54c0aaf87", "White living room with arched windows", t("make_f"), t("make_f_p"), t("quoted_after"), "#/projects", t("nav_projects") + " →") +
      "</div></div></section>" +

      '<section class="sec sec--stone"><div class="wrap">' + secHead("02", t("h_how")) + '<ol class="how">' +
      [1, 2, 3].map(function (i) { return '<li><span class="how-n" aria-hidden="true">0' + i + "</span><div><h3>" + t("how" + i + "_t") + "</h3><p>" + t("how" + i + "_p") + "</p></div></li>"; }).join("") +
      '</ol><p class="payline">' + t("pay_line", { a: mi[0], b: mi[1], c: mi[2] }) + "</p></div></section>" +

      '<section class="sec"><div class="wrap">' + secHead("03", t("h_projects"), '<a class="sh-link" href="#/projects">' + t("see_all") + "</a>") +
      '<div class="pgrid pgrid--home">' + feat.map(projectCard).join("") + "</div></div></section>" +

      '<section class="sec sec--stone"><div class="wrap">' + secHead("04", t("h_materials"), '<a class="sh-link" href="#/materials">' + t("see_lib") + "</a>") +
      '<div class="mats">' + M.FINISHES.map(function (f) {
        return '<a class="mat" href="#/material/' + f.id + '">' + swatches(f) + "<h3>" + esc(f.name) + (lang === "hi" ? ' <span lang="hi">' + f.hi + "</span>" : "") + '</h3><p class="kicker">' + esc(f.kind) + "</p><p>" + esc(f.line) + "</p></a>";
      }).join("") + "</div></div></section>" +

      '<section class="sec"><div class="wrap">' + secHead("05", t("h_areas")) + '<p class="lede-s">' + t("areas_p") + '</p><ul class="areas">' +
      db.settings.areas.map(function (a) { return "<li>" + esc(a) + "</li>"; }).join("") + "</ul></div></section>" +

      '<section class="sec sec--stone"><div class="wrap">' + secHead("06", t("h_visit")) + visitBlock() +
      '<div class="cta-row"><a class="btn btn--p" href="#/book/1?v=showroom">' + t("book_showroom") + "</a>" + waBtn() + "</div></div></section>" +

      '<section class="sec"><div class="wrap">' + secHead("07", t("h_faq"), '<a class="sh-link" href="#/faq">' + t("all_faq") + "</a>") + faqList(FAQ.slice(0, 4)) + "</div></section>";
  }
  function makeCard(id, alt, title, p, price, href, link) {
    return '<article class="mk"><figure class="ph ph--card">' + img(id, alt, 600, 450) + '</figure><div class="mk-b"><h3>' + title + "</h3><p>" + p + '</p><p class="price">' + price + '</p><a class="tlink" href="' + href + '">' + link + "</a></div></article>";
  }

  /* projects */
  var pf = { room: "all", style: "all", sort: "new" };
  function projects(q) {
    if (q.room && (M.ROOMS[q.room] || q.room === "all")) pf.room = q.room;
    var rooms = [["all", t("all")]].concat(Object.keys(M.ROOMS).map(function (k) { return [k, M.ROOMS[k]]; }));
    return '<section class="sec sec--top"><div class="wrap">' + pageHead("02", t("h_all_projects"), "Kitchens, wardrobes and rooms we measured, made and fitted across Jaipur. Each one shows its size, finish and what it cost.") +
      '<div class="filters"><div class="chips" role="group" aria-label="' + t("f_room") + '">' +
      rooms.map(function (r) { return '<button type="button" class="chip" data-act="room" data-v="' + r[0] + '" aria-pressed="' + (pf.room === r[0]) + '">' + esc(r[1]) + "</button>"; }).join("") + "</div>" +
      '<div class="selrow"><div class="fld"><label for="fStyle">' + t("f_style") + '</label><select id="fStyle" class="inp" data-f="style"><option value="all">' + t("all") + "</option>" +
      Object.keys(M.STYLES).map(function (k) { return '<option value="' + k + '"' + (pf.style === k ? " selected" : "") + ">" + M.STYLES[k] + "</option>"; }).join("") + "</select></div>" +
      '<div class="fld"><label for="fSort">' + t("f_sort") + '</label><select id="fSort" class="inp" data-f="sort">' +
      [["new", t("sort_new")], ["lo", t("sort_lo")], ["hi", t("sort_hi")]].map(function (o) { return '<option value="' + o[0] + '"' + (pf.sort === o[0] ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select></div></div></div>" +
      '<p class="count" id="pcount" aria-live="polite"></p><div class="pgrid" id="pgrid"></div></div></section>';
  }
  function drawProjects() {
    var list = M.PROJECTS.filter(function (p) { return (pf.room === "all" || p.room === pf.room) && (pf.style === "all" || p.style === pf.style); });
    if (pf.sort === "lo") list.sort(function (a, b) { return a.val - b.val; });
    if (pf.sort === "hi") list.sort(function (a, b) { return b.val - a.val; });
    var g = document.getElementById("pgrid"), c = document.getElementById("pcount");
    if (!g) return;
    c.textContent = t("n_projects", { n: list.length });
    g.innerHTML = list.length ? list.map(projectCard).join("") : '<p class="empty">No projects match. Try another style.</p>';
    document.querySelectorAll('[data-act="room"]').forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.v === pf.room)); });
  }

  function projectDetail(id) {
    var p = M.project(id); if (!p) return notFound();
    var f = M.finish(p.fin), isK = p.room === "kitchen", isW = p.room === "wardrobe";
    var rel = M.PROJECTS.filter(function (x) { return x.room === p.room && x.id !== p.id; }).concat(M.PROJECTS.filter(function (x) { return x.room !== p.room; })).slice(0, 3);
    var draw = isK ? M.planSVG(p.layout, p.dims, { tall: p.add.indexOf("tall") >= 0, loft: p.add.indexOf("loft") >= 0, chimney: p.add.indexOf("chimney") >= 0 })
      : isW ? M.wardSVG(p.wtype, p.dims[0], p.dims[1], { loft: p.add.indexOf("loft") >= 0, lights: p.add.indexOf("lights") >= 0 }) : "";
    var size = isK ? layoutName(p.layout) + ", " + p.dims.map(M.ft).join(" + ") : M.ft(p.dims[0]) + " × " + M.ft(p.dims[1]) + (isW ? "" : " wall");
    var nf = M.nextFree(db, "site");
    var estHref = isK || isW ? (isK ? "#/estimate?from=" : "#/estimate/wardrobe?from=") + p.id : "#/book/1";
    return '<article class="sec sec--top"><div class="wrap">' +
      '<nav class="crumbs" aria-label="Breadcrumb"><a href="#/projects">' + t("nav_projects") + '</a><span aria-hidden="true">/</span><a href="#/projects?room=' + p.room + '">' + esc(M.ROOMS[p.room]) + "</a></nav>" +
      '<h1 tabindex="-1" class="pd-title">' + esc(p.t) + '</h1><p class="meta">' + esc(p.area) + " · " + esc(p.home) + " · " + esc(M.STYLES[p.style]) + "</p>" +
      '<div class="pd">' + '<div class="pd-media">' + photo(p, true, true) + (draw ? '<figure class="drawing"><figcaption><span>' + t("drawing") + "</span><span>" + (isK ? "Plan, 1:50" : "Elevation, 1:30") + "</span></figcaption>" + draw + "</figure>" : "") + "</div>" +
      '<div class="pd-info"><dl class="tb">' +
      "<div><dt>Size</dt><dd>" + esc(size) + "</dd></div>" +
      "<div><dt>" + t("finish") + '</dt><dd><a href="#/material/' + f.id + '">' + esc(f.name) + "</a>, " + esc(p.col) + "</dd></div>" +
      (p.hw ? "<div><dt>" + t("hardware") + "</dt><dd>" + esc(M.hw(p.hw).name) + "</dd></div>" : "") +
      "<div><dt>Carcass</dt><dd>BWP ply</dd></div>" +
      "<div><dt>" + t("value") + "</dt><dd>" + t("about_val") + " " + M.lakh(p.val) + "</dd></div>" +
      "<div><dt>" + t("days") + "</dt><dd>" + p.days + " days</dd></div></dl>" +
      "<h2 class='h3'>" + t("what_made") + '</h2><ul class="ticks">' + p.inc.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul>" +
      '<div class="box"><p class="kicker">' + t("next_free") + "</p><p class='big'>" + (nf ? M.fmtDate(nf.date, true) + ", " + M.slotText(nf.slot) : "Call us") + "</p>" +
      '<div class="cta-col"><a class="btn btn--p btn--block" href="' + estHref + '">' + (isK || isW ? t("est_like") : t("btn_book")) + '</a><a class="btn btn--block" href="#/book/1">' + t("btn_book") + "</a></div></div>" +
      "</div></div>" +
      '<section class="rel">' + secHead("+", t("related")) + '<div class="pgrid">' + rel.map(projectCard).join("") + "</div></section></div></article>";
  }

  /* materials */
  function materials() {
    return '<section class="sec sec--top"><div class="wrap">' + pageHead("03", t("h_materials"), "Three shutter finishes on one carcass we never change: BWP ply. Tap a finish to see its colours, its layers and where it works best.") +
      '<div class="mlist">' + M.FINISHES.map(function (f) {
        var off = !f.carcass && db.rates.off[f.id];
        var price = f.carcass ? t("included") : off ? t("not_offered") : t("tab_k") + ": " + t("from") + " " + inr(db.rates.k[f.id]) + " " + t("per_rft") + "<br>" + t("tab_w") + ": " + t("from") + " " + inr(db.rates.w[f.id]) + " " + t("per_sqft");
        return '<a class="mrow' + (off ? " is-off" : "") + '" href="#/material/' + f.id + '">' + swatches(f) +
          '<div><p class="kicker">' + esc(f.kind) + "</p><h2 class='h3'>" + esc(f.name) + ' <span lang="hi" class="hi">' + f.hi + "</span></h2><p>" + esc(f.line) + '</p><p class="price">' + price + "</p></div></a>";
      }).join("") + "</div>" +
      secHead("+", t("hw_levels")) + '<div class="hwl">' + M.HW.map(function (h) {
        return '<div class="hwc"><h3>' + esc(h.name) + "</h3><p>" + esc(h.line) + '</p><p class="price">' + (db.rates.hwK[h.id] ? "+ " + inr(db.rates.hwK[h.id]) + " " + t("per_rft") : "Included") + "</p></div>";
      }).join("") + "</div></div></section>";
  }
  var matCol = {};
  function material(id) {
    var f = M.finish(id); if (f.id !== id) return notFound();
    var sel = matCol[id] || f.colours[0][0], off = !f.carcass && db.rates.off[f.id];
    return '<article class="sec sec--top"><div class="wrap">' +
      '<nav class="crumbs" aria-label="Breadcrumb"><a href="#/materials">' + t("nav_materials") + '</a><span aria-hidden="true">/</span><span>' + esc(f.name) + "</span></nav>" +
      '<h1 tabindex="-1" class="pd-title">' + esc(f.name) + ' <span lang="hi" class="hi">' + f.hi + '</span></h1><p class="meta">' + esc(f.kind) + (off ? " · " + t("not_offered") : "") + "</p>" +
      '<div class="pd"><div class="pd-media"><figure class="ph ph--big">' + img(f.img, f.name + " sample", 1200, 900, true) + '</figure><figure class="drawing"><figcaption><span>Section</span><span>not to scale</span></figcaption>' + M.layersSVG(f.layers) + "</figure></div>" +
      '<div class="pd-info"><p class="lede-s">' + esc(f.about) + "</p>" +
      "<h2 class='h3'>" + t("colours") + '</h2><div class="swatches" role="group" aria-label="' + t("colours") + '">' + f.colours.map(function (c) {
        return '<button type="button" class="swb" data-act="swatch" data-f="' + f.id + '" data-c="' + esc(c[0]) + '" aria-pressed="' + (c[0] === sel) + '"><i style="background:' + c[1] + '"></i><span>' + esc(c[0]) + "</span></button>";
      }).join("") + '</div><p class="hint">Shown colours are close; see the real sample in the showroom.</p>' +
      '<div class="two"><div><h2 class="h3">' + t("good_for") + '</h2><ul class="ticks">' + f.good.map(function (g) { return "<li>" + esc(g) + "</li>"; }).join("") + "</ul></div>" +
      '<div><h2 class="h3">' + t("watch_for") + '</h2><ul class="dashes">' + f.watch.map(function (g) { return "<li>" + esc(g) + "</li>"; }).join("") + "</ul></div></div>" +
      "<h2 class='h3'>" + t("care") + "</h2><p>" + esc(f.care) + "</p>" +
      (f.carcass ? '<p class="box">' + t("included") + ".</p>" : off ? '<p class="box">' + t("not_offered") + ". " + t("wa") + ".</p>" :
        '<div class="cta-col"><a class="btn btn--p btn--block" id="useK" href="#/estimate?fin=' + f.id + "&col=" + encodeURIComponent(sel) + '">' + t("use_in_est") + '</a><a class="btn btn--block" id="useW" href="#/estimate/wardrobe?fin=' + f.id + "&col=" + encodeURIComponent(sel) + '">' + t("use_in_west") + "</a></div>") +
      "</div></div></div></article>";
  }

  /* ---------- estimator ---------- */
  function defEst() { return { k: { layout: "l", walls: [10, 8, 8], fin: "lam", col: "", hw: "soft", add: { tall: false, loft: true, chimney: true } }, w: { type: "sliding", w: 7, h: 8, fin: "lam", col: "", hw: "soft", add: { loft: true, mirror: false, drawers: true, lights: false } } }; }
  var est = lget(K.est) || defEst();
  function fixFin(o) { var ok = offered(); if (!ok.length) return; if (!ok.some(function (f) { return f.id === o.fin; })) { o.fin = ok[0].id; o.col = ""; } }
  function estimate(kind, q) {
    var isK = kind !== "wardrobe";
    if (q.from) {
      var p = M.project(q.from);
      if (p && p.room === "kitchen") { est.k = { layout: p.layout, walls: p.dims.concat([8, 8, 8]).slice(0, 3), fin: p.fin, col: p.col, hw: p.hw || "soft", add: { tall: p.add.indexOf("tall") >= 0, loft: p.add.indexOf("loft") >= 0, chimney: p.add.indexOf("chimney") >= 0 } }; }
      if (p && p.room === "wardrobe") { est.w = { type: p.wtype === "open" ? "open" : p.wtype, w: p.dims[0], h: p.dims[1], fin: p.fin, col: p.col, hw: p.hw || "soft", add: { loft: p.add.indexOf("loft") >= 0, mirror: false, drawers: p.add.indexOf("drawers") >= 0, lights: p.add.indexOf("lights") >= 0 } }; }
    }
    if (q.fin && M.finish(q.fin).id === q.fin) { var o = isK ? est.k : est.w; o.fin = q.fin; o.col = q.col || ""; }
    fixFin(est.k); fixFin(est.w); lset(K.est, est);
    var o2 = isK ? est.k : est.w;
    var h = '<section class="sec sec--top"><div class="wrap">' + pageHead("04", t("h_est"), isK ? "Type the length of each wall where the counter will run. The drawing and the range update as you go." : "Set the wardrobe size and the doors you want. The drawing and the range update as you go.") +
      '<nav class="seg" aria-label="Estimate for"><a href="#/estimate"' + (isK ? ' aria-current="page"' : "") + ">" + t("tab_k") + '</a><a href="#/estimate/wardrobe"' + (!isK ? ' aria-current="page"' : "") + ">" + t("tab_w") + "</a></nav>" +
      '<div class="est-grid"><form id="estForm" class="est" data-kind="' + (isK ? "k" : "w") + '" novalidate>';
    if (isK) {
      h += fs(1, t("layout"), '<div class="opts opts--4">' + M.LAYOUTS.map(function (l) { return radioCard("layout", l.id, o2.layout === l.id, layIcon(l.id) + "<b>" + layoutName(l.id) + "</b>"); }).join("") + "</div>");
      h += fs(2, t("walls"), '<div class="walls">' + [0, 1, 2].map(function (i) {
        return '<div class="fld" data-wall="' + i + '"><label for="w' + i + '" id="wl' + i + '"></label><div class="unit"><input class="inp" id="w' + i + '" name="w' + i + '" type="number" inputmode="decimal" min="3" max="24" step="0.5" value="' + esc(o2.walls[i]) + '" aria-describedby="we' + i + '"><span aria-hidden="true">ft</span></div><p class="err" id="we' + i + '" hidden>' + t("err_len") + "</p></div>";
      }).join("") + "</div>");
    } else {
      h += fs(1, t("dtype"), '<div class="opts opts--3">' + M.WTYPES.map(function (w) { return radioCard("type", w.id, o2.type === w.id, wIcon(w.id) + "<b>" + t("wt_" + w.id) + "</b>"); }).join("") + "</div>");
      h += fs(2, t("size"), '<div class="walls">' +
        '<div class="fld"><label for="ww">' + t("width") + '</label><div class="unit"><input class="inp" id="ww" name="ww" type="number" inputmode="decimal" min="2" max="14" step="0.5" value="' + esc(o2.w) + '" aria-describedby="wwe"><span aria-hidden="true">ft</span></div><p class="err" id="wwe" hidden>2 – 14 ft</p></div>' +
        '<div class="fld"><label for="wh">' + t("height") + '</label><div class="unit"><input class="inp" id="wh" name="wh" type="number" inputmode="decimal" min="6" max="10" step="0.5" value="' + esc(o2.h) + '" aria-describedby="whe"><span aria-hidden="true">ft</span></div><p class="err" id="whe" hidden>6 – 10 ft</p></div></div>');
    }
    h += '<figure class="drawing drawing--live" aria-live="off"><figcaption><span>' + t("drawing") + '</span><span id="drawCap"></span></figcaption><div id="estDraw"></div></figure>';
    h += fs(3, t("finish"), '<div class="opts opts--3">' + offered().map(function (f) {
      return radioCard("fin", f.id, o2.fin === f.id, swatches(f, 4) + "<b>" + esc(f.name) + '</b><small>' + inr(isK ? db.rates.k[f.id] : db.rates.w[f.id]) + " " + (isK ? t("per_rft") : t("per_sqft")) + "</small>");
    }).join("") + '</div><p class="lbl" id="colLbl">' + t("colour") + '</p><div class="swatches" id="colBox" role="radiogroup" aria-labelledby="colLbl"></div>');
    h += fs(4, t("hardware"), '<div class="opts opts--3">' + M.HW.map(function (x) {
      var add = isK ? db.rates.hwK[x.id] : db.rates.hwW[x.id];
      return radioCard("hw", x.id, o2.hw === x.id, "<b>" + (lang === "hi" ? x.hi : x.name) + "</b><small>" + esc(x.line) + "</small><small class='p'>" + (add ? "+ " + inr(add) + " " + (isK ? t("per_rft") : t("per_sqft")) : "Included") + "</small>");
    }).join("") + "</div>");
    var ad = db.rates.add;
    var adds = isK ? [["tall", "Tall unit (oven, microwave, pantry)", inr(ad.tall)], ["loft", "Loft above wall units", inr(ad.loft) + " " + t("per_rft")], ["chimney", "Chimney, 60 cm auto-clean", inr(ad.chimney)]]
      : [["loft", "Loft above", inr(ad.wloft) + " per ft of width"], ["mirror", "Full-length mirror on one shutter", inr(ad.mirror)], ["drawers", "Inner drawer set (2 drawers)", inr(ad.drawers)], ["lights", "Profile lights with sensor", inr(ad.lights)]];
    h += fs(5, t("addons"), '<div class="checks">' + adds.map(function (a) {
      return '<label class="check"><input type="checkbox" name="add_' + a[0] + '"' + (o2.add[a[0]] ? " checked" : "") + '><span><b>' + a[1] + "</b><small>" + a[2] + "</small></span></label>";
    }).join("") + "</div>");
    h += "</form>";
    h += '<section class="res" aria-labelledby="resH"><p class="kicker" id="resH">' + t("est_range") + '</p><p class="res-v" id="resV"></p><p class="res-n">' + t("final_note") + "</p>" +
      '<div class="res-spec" id="resSpec"></div><h2 class="h3">' + t("breakdown") + '</h2><table class="tbl" id="resT"></table>' +
      '<p class="hint">' + (isK ? "Includes BWP ply carcass, shutters, hardware, handles, delivery and installation. Not included: countertop, sink, tap, other appliances, civil and electrical work." : "Includes BWP ply carcass, shutters, hardware, handles, delivery and installation.") + "</p>" +
      '<button type="button" class="btn btn--p btn--block" data-act="est-book">' + t("book_with_est") + "</button></section></div>" +
      '<div class="estbar" id="estBar"><div><span class="kicker">' + t("est_range") + '</span><b id="barV"></b></div><button type="button" class="btn btn--p" data-act="est-book">' + t("btn_book") + "</button></div>" +
      "</div></section>";
    return h;
  }
  STR.book_with_est = ["Book a free measurement with this estimate", "इस अंदाज़े के साथ फ्री नाप बुक करें"];
  function fs(n, legend, body) { return '<fieldset class="blk"><legend><span class="n" aria-hidden="true">' + n + "</span>" + legend + "</legend>" + body + "</fieldset>"; }
  function radioCard(name, v, on, body) { return '<label class="opt"><input type="radio" name="' + name + '" value="' + v + '"' + (on ? " checked" : "") + '><span class="opt-b">' + body + "</span></label>"; }
  function layIcon(id) {
    var p = { straight: "M6 8h32", l: "M6 8h32M6 8v20", u: "M6 28V8h32v20", parallel: "M6 8h32M6 26h32" }[id];
    return '<svg class="ico" viewBox="0 0 44 34" aria-hidden="true"><path d="' + p + '" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="square"/></svg>';
  }
  function wIcon(id) {
    var b = '<rect x="8" y="3" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6"/>';
    if (id === "hinged") b += '<path d="M22 3v28M19 15v5M25 15v5" stroke="currentColor" stroke-width="1.6"/>';
    if (id === "sliding") b += '<path d="M20 3v28M24 3v28" stroke="currentColor" stroke-width="1.6"/>';
    if (id === "open") b += '<path d="M8 12h28M8 20h28M12 7h20" stroke="currentColor" stroke-width="1.4"/>';
    return '<svg class="ico" viewBox="0 0 44 34" aria-hidden="true">' + b + "</svg>";
  }
  var WALL_LABELS = { straight: ["A"], l: ["A", "B"], u: ["A", "B", "C"], parallel: ["A", "B"] };
  var WALL_HINT = { straight: [""], l: [" (long side)", " (side wall)"], u: [" (left)", " (back)", " (right)"], parallel: ["", ""] };
  function readEst() {
    var f = document.getElementById("estForm"); if (!f) return null;
    var isK = f.dataset.kind === "k", o = isK ? est.k : est.w, ok = true;
    var v = function (n) { var el = f.elements[n]; return el ? el.value : ""; };
    if (isK) {
      o.layout = (f.querySelector('input[name="layout"]:checked') || {}).value || o.layout;
      var n = WALL_LABELS[o.layout].length;
      for (var i = 0; i < 3; i++) {
        var inp = f.elements["w" + i], val = parseFloat(inp.value), bad = i < n && (!(val >= 3) || val > 24);
        inp.setAttribute("aria-invalid", String(bad)); document.getElementById("we" + i).hidden = !bad;
        if (!bad && val) o.walls[i] = val; if (bad) ok = false;
      }
    } else {
      o.type = (f.querySelector('input[name="type"]:checked') || {}).value || o.type;
      var ww = parseFloat(v("ww")), wh = parseFloat(v("wh")), b1 = !(ww >= 2 && ww <= 14), b2 = !(wh >= 6 && wh <= 10);
      f.elements.ww.setAttribute("aria-invalid", String(b1)); document.getElementById("wwe").hidden = !b1;
      f.elements.wh.setAttribute("aria-invalid", String(b2)); document.getElementById("whe").hidden = !b2;
      if (!b1) o.w = ww; if (!b2) o.h = wh; if (b1 || b2) ok = false;
    }
    var fin = (f.querySelector('input[name="fin"]:checked') || {}).value; if (fin && fin !== o.fin) { o.fin = fin; o.col = ""; }
    var col = f.querySelector('input[name="col"]:checked'); if (col) o.col = col.value;
    o.hw = (f.querySelector('input[name="hw"]:checked') || {}).value || o.hw;
    Object.keys(o.add).forEach(function (k) { var c = f.elements["add_" + k]; if (c) o.add[k] = c.checked; });
    lset(K.est, est);
    return { isK: isK, o: o, ok: ok };
  }
  function estResult(isK, o) { return isK ? M.kitchenEst(db.rates, o) : M.wardEst(db.rates, o); }
  function estSpec(isK, o) {
    var f = M.finish(o.fin), extras = [];
    if (o.hw !== "std") extras.push(M.hw(o.hw).name.toLowerCase());
    Object.keys(o.add).forEach(function (k) { if (o.add[k]) extras.push({ tall: "tall unit", loft: "loft", chimney: "chimney", mirror: "mirror", drawers: "inner drawers", lights: "profile lights" }[k]); });
    var head = isK ? M.LAYOUTS.filter(function (l) { return l.id === o.layout; })[0].t + " kitchen " + o.walls.slice(0, WALL_LABELS[o.layout].length).map(function (w) { return w + "′"; }).join(" + ")
      : ({ hinged: "Hinged", sliding: "Sliding", open: "Open" })[o.type] + " wardrobe " + o.w + "′ × " + o.h + "′";
    return head + ", " + f.name + (o.col ? " (" + o.col + ")" : "") + (extras.length ? ", " + extras.join(", ") : "");
  }
  function updEst(first) {
    var st = readEst(); if (!st) return;
    var isK = st.isK, o = st.o, f = document.getElementById("estForm");
    if (isK) {
      var labs = WALL_LABELS[o.layout];
      [0, 1, 2].forEach(function (i) {
        var box = f.querySelector('[data-wall="' + i + '"]'); box.hidden = i >= labs.length;
        if (i < labs.length) document.getElementById("wl" + i).textContent = (o.layout === "parallel" ? t("counter") : t("wall")) + " " + labs[i] + (lang === "en" ? WALL_HINT[o.layout][i] : "");
      });
    }
    var fin = M.finish(o.fin), cb = document.getElementById("colBox");
    if (first || cb.dataset.fin !== o.fin) {
      cb.dataset.fin = o.fin;
      cb.innerHTML = [["", t("decide_later"), "transparent"]].concat(fin.colours.map(function (c) { return [c[0], c[0], c[1]]; })).map(function (c) {
        return '<label class="swb"><input type="radio" name="col" value="' + esc(c[0]) + '"' + ((o.col || "") === c[0] ? " checked" : "") + '><i style="background:' + c[2] + '"' + (c[0] ? "" : ' class="none"') + '></i><span>' + esc(c[1]) + "</span></label>";
      }).join("");
    }
    if (!isK) { var mir = f.elements.add_mirror; if (mir) { mir.disabled = o.type === "open"; if (mir.disabled) { mir.checked = false; o.add.mirror = false; } } }
    document.getElementById("estDraw").innerHTML = isK ? M.planSVG(o.layout, o.walls, { tall: o.add.tall, loft: o.add.loft, chimney: o.add.chimney }) : M.wardSVG(o.type, o.w, o.h, { loft: o.add.loft, mirror: o.add.mirror, lights: o.add.lights });
    document.getElementById("drawCap").textContent = isK ? "Plan view, live" : "Elevation, live";
    var r = estResult(isK, o), txt = M.range(r.lo, r.hi);
    document.getElementById("resV").textContent = st.ok ? txt : "—";
    document.getElementById("barV").textContent = st.ok ? txt : "—";
    document.getElementById("resSpec").textContent = estSpec(isK, o);
    document.getElementById("resT").innerHTML = "<tbody>" + r.lines.map(function (l) { return "<tr><td>" + esc(l[0]) + "</td><td>" + inr(l[1]) + "</td></tr>"; }).join("") +
      '</tbody><tfoot><tr><td>Mid estimate</td><td>' + inr(r.total) + "</td></tr></tfoot>";
  }
  function estBook() {
    var st = readEst(); if (!st) return;
    if (!st.ok) { var bad = document.querySelector('#estForm [aria-invalid="true"]'); if (bad) bad.focus(); return; }
    var r = estResult(st.isK, st.o), bk = getBk();
    bk.est = { kind: st.isK ? "kitchen" : "wardrobe", spec: estSpec(st.isK, st.o), lo: r.lo, hi: r.hi, kw: st.isK ? st.o.walls[0] : 0, ww: st.isK ? 0 : st.o.w };
    if (bk.want.indexOf(bk.est.kind) < 0) bk.want.push(bk.est.kind);
    sset(K.bk, bk); location.hash = "#/book/1";
  }

  /* ---------- booking ---------- */
  function getBk() { var b = sget(K.bk); return b && b.want ? b : { visit: "site", want: [], prop: "", est: null, date: "", slot: "", name: "", phone: "", area: "", addr: "", note: "", files: [] }; }
  var bkErr = {};
  function stepOk(bk, s) {
    if (s === 1) return !!(bk.visit && bk.want.length && bk.prop);
    if (s === 2) return !!(bk.date && bk.slot && M.slotsFor(db, bk.date, bk.visit).some(function (x) { return x.id === bk.slot && x.ok; }));
    if (s === 3) return !!(bk.name.trim().length > 1 && /^[6-9]\d{9}$/.test(M.digits(bk.phone)) && bk.area && (bk.visit !== "site" || bk.addr.trim().length > 3));
    return true;
  }
  function book(step, q) {
    var bk = getBk();
    if (q.v === "showroom" || q.v === "site") { bk.visit = q.v; sset(K.bk, bk); }
    step = Math.min(4, Math.max(1, step || 1));
    for (var s = 1; s < step; s++) if (!stepOk(bk, s)) { location.replace("#/book/" + s); return ""; }
    var steps = [t("st_visit"), t("st_date"), t("st_details"), t("st_confirm")];
    var h = '<section class="sec sec--top"><div class="wrap narrow">' + pageHead("05", t("h_book")) +
      '<ol class="prog" aria-label="' + t("step_of", { a: step }) + '">' + steps.map(function (n, i) {
        return '<li class="' + (i + 1 < step ? "done" : i + 1 === step ? "now" : "") + '"' + (i + 1 === step ? ' aria-current="step"' : "") + '><span class="pn">' + (i + 1) + '</span><span class="pl">' + n + "</span></li>";
      }).join("") + "</ol>" +
      '<div class="bk"><form id="bkForm" class="bk-form" data-step="' + step + '" novalidate>' + bkStep(step, bk) +
      '<div class="bk-nav">' + (step > 1 ? '<a class="btn" href="#/book/' + (step - 1) + '">' + t("back") + "</a>" : "<span></span>") +
      '<button class="btn btn--p" type="submit">' + (step === 4 ? t("confirm") : t("next")) + "</button></div></form>" +
      '<aside class="bk-sum" aria-labelledby="sumH" id="bkSum">' + bkSummary(bk) + "</aside></div></div></section>";
    return h;
  }
  function errP(k) { return bkErr[k] ? '<p class="err" id="e_' + k + '">' + bkErr[k] + "</p>" : ""; }
  function inv(k) { return bkErr[k] ? ' aria-invalid="true" aria-describedby="e_' + k + '"' : ""; }
  function bkStep(step, bk) {
    if (step === 1) {
      return '<fieldset class="blk"' + (bkErr.visit ? ' aria-describedby="e_visit"' : "") + '><legend>' + t("v_type") + '</legend><div class="opts opts--2">' +
        radioCard("visit", "site", bk.visit === "site", "<b>" + t("v_site") + "</b><small>" + t("v_site_p") + "</small><small class='p'>" + t("free") + "</small>") +
        radioCard("visit", "showroom", bk.visit === "showroom", "<b>" + t("v_show") + "</b><small>" + t("v_show_p") + "</small><small class='p'>" + t("free") + "</small>") + "</div>" + errP("visit") + "</fieldset>" +
        '<fieldset class="blk"' + (bkErr.want ? ' aria-describedby="e_want"' : "") + "><legend>" + t("planning") + '</legend><div class="checks checks--2">' +
        ["kitchen", "wardrobe", "tv", "full"].map(function (w) { return '<label class="check"><input type="checkbox" name="want" value="' + w + '"' + (bk.want.indexOf(w) >= 0 ? " checked" : "") + "><span><b>" + wantName(w) + "</b></span></label>"; }).join("") + "</div>" + errP("want") + "</fieldset>" +
        '<fieldset class="blk"' + (bkErr.prop ? ' aria-describedby="e_prop"' : "") + "><legend>" + t("property") + '</legend><div class="opts opts--3">' +
        ["new", "ready", "reno"].map(function (p) { return radioCard("prop", p, bk.prop === p, "<b>" + t("prop_" + p) + "</b>"); }).join("") + "</div>" + errP("prop") + "</fieldset>" +
        '<div class="blk"><p class="lbl">' + t("est_att") + "</p>" + (bk.est ? '<div class="att"><p><b>' + M.range(bk.est.lo, bk.est.hi) + "</b><br>" + esc(bk.est.spec) + '</p><button type="button" class="btn btn--sm" data-act="rmest">' + t("remove") + "</button></div>"
          : '<p class="hint">' + t("no_est") + ' <a href="#/estimate">' + t("get_est") + "</a></p>") + "</div>";
    }
    if (step === 2) {
      var days = [], i, d;
      for (i = 1; i <= 14; i++) { d = M.D(i); days.push(d); }
      if (!bk.date) { for (i = 0; i < days.length; i++) if (M.slotsFor(db, days[i], bk.visit).some(function (x) { return x.ok; })) { bk.date = days[i]; sset(K.bk, bk); break; } }
      var sl = bk.date ? M.slotsFor(db, bk.date, bk.visit) : [];
      return '<div class="blk"><p class="lbl" id="dLbl">' + t("pick_date") + " · " + M.MONTHS[M.parse(days[0]).getMonth()] + '</p><div class="days" role="group" aria-labelledby="dLbl">' + days.map(function (x) {
        var dt = M.parse(x), open = M.slotsFor(db, x, bk.visit).some(function (s) { return s.ok; });
        return '<button type="button" class="day" data-act="day" data-d="' + x + '" aria-pressed="' + (bk.date === x) + '"' + (open ? "" : " disabled") + ' aria-label="' + M.fmtLong(x) + (open ? "" : ", " + t("closed")) + '"><span>' + M.DOW[dt.getDay()] + "</span><b>" + dt.getDate() + "</b></button>";
      }).join("") + "</div></div>" +
        '<fieldset class="blk"' + (bkErr.slot ? ' aria-describedby="e_slot"' : "") + "><legend>" + t("pick_slot") + (bk.date ? " · " + M.fmtLong(bk.date) : "") + '</legend><div class="slots">' + sl.map(function (s) {
          return '<label class="slot' + (s.ok ? "" : " is-off") + '"><input type="radio" name="slot" value="' + s.id + '"' + (bk.slot === s.id && s.ok ? " checked" : "") + (s.ok ? "" : " disabled") + "><span><b>" + s.t + "</b><small>" + (s.ok ? (bk.visit === "site" ? t("slot_site") : t("slot_show")) : t(s.why)) + "</small></span></label>";
        }).join("") + "</div>" + errP("slot") + "</fieldset>";
    }
    if (step === 3) {
      return '<div class="fld"><label for="bName">' + t("name") + '</label><input class="inp" id="bName" name="name" autocomplete="name" value="' + esc(bk.name) + '"' + inv("name") + ">" + errP("name") + "</div>" +
        '<div class="fld"><label for="bPhone">' + t("phone") + '</label><input class="inp" id="bPhone" name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="98xxx xxxxx" value="' + esc(bk.phone) + '"' + inv("phone") + ">" + errP("phone") + "</div>" +
        '<div class="fld"><label for="bArea">' + t("area") + '</label><select class="inp" id="bArea" name="area"' + inv("area") + '><option value="">' + t("choose") + "</option>" +
        db.settings.areas.map(function (a) { return '<option' + (bk.area === a ? " selected" : "") + ">" + esc(a) + "</option>"; }).join("") + "</select>" + errP("area") + "</div>" +
        (bk.visit === "site" ? '<div class="fld"><label for="bAddr">' + t("address") + '</label><input class="inp" id="bAddr" name="addr" autocomplete="street-address" value="' + esc(bk.addr) + '"' + inv("addr") + ">" + errP("addr") + "</div>" : "") +
        '<div class="blk"><p class="lbl" id="upLbl">' + t("upload") + '</p><p class="hint">' + t("upload_p") + '</p><label class="btn upl"><input type="file" id="bFiles" accept="image/*,application/pdf" multiple aria-labelledby="upLbl"><span>' + t("upload_btn") + '</span></label><ul class="files" id="fileList">' + fileItems(bk) + "</ul></div>" +
        '<div class="fld"><label for="bNote">' + t("note") + '</label><textarea class="inp" id="bNote" name="note" rows="3">' + esc(bk.note) + "</textarea></div>";
    }
    return '<div class="review">' +
      revRow(t("v_type"), bk.visit === "site" ? t("v_site") : t("v_show"), 1) +
      revRow(t("planning"), bk.want.map(wantName).join(", ") + " · " + t("prop_" + bk.prop), 1) +
      (bk.est ? revRow(t("est_att"), M.range(bk.est.lo, bk.est.hi) + "<br><small>" + esc(bk.est.spec) + "</small>", 1, true) : "") +
      revRow(t("st_date"), M.fmtLong(bk.date) + ", " + M.slotText(bk.slot), 2) +
      revRow(t("st_details"), esc(bk.name) + ", " + esc(bk.phone) + "<br>" + (bk.addr ? esc(bk.addr) + ", " : "") + esc(bk.area) + ", Jaipur" + (bk.files.length ? "<br>" + bk.files.length + " file(s) attached" : ""), 3, true) +
      '</div><p class="box">' + t("no_pay_now") + "</p>";
  }
  function revRow(k, v, step, raw) { return '<div class="rv"><div><p class="kicker">' + k + "</p><p>" + (raw ? v : esc(v)) + '</p></div><a class="tlink" href="#/book/' + step + '">' + t("edit") + "</a></div>"; }
  function fileItems(bk) {
    return bk.files.map(function (f, i) {
      return '<li class="file">' + (f.thumb ? '<img src="' + f.thumb + '" alt="" width="64" height="64">' : '<span class="file-doc" aria-hidden="true">PDF</span>') + '<span class="file-n">' + esc(f.name) + '</span><button type="button" class="btn btn--sm" data-act="rmfile" data-i="' + i + '" aria-label="' + t("remove") + " " + esc(f.name) + '">' + t("remove") + "</button></li>";
    }).join("");
  }
  function bkSummary(bk) {
    var rows = [];
    rows.push([t("v_type"), bk.visit === "site" ? t("v_site") : t("v_show")]);
    if (bk.want.length) rows.push([t("planning"), bk.want.map(wantName).join(", ")]);
    if (bk.date) rows.push([t("st_date"), M.fmtDate(bk.date, true) + (bk.slot ? ", " + M.slotText(bk.slot) : "")]);
    if (bk.area) rows.push([t("area"), bk.area]);
    if (bk.est) rows.push([t("est_att"), M.range(bk.est.lo, bk.est.hi)]);
    if (bk.files.length) rows.push(["Files", String(bk.files.length)]);
    return '<h2 class="h3" id="sumH">' + t("summary") + '</h2><dl class="sum">' + rows.map(function (r) { return "<div><dt>" + r[0] + "</dt><dd>" + esc(r[1]) + "</dd></div>"; }).join("") +
      '<div class="sum-tot"><dt>' + t("visit_fee") + "</dt><dd>" + inr(0) + " · " + t("free") + "</dd></div></dl>";
  }
  function captureBk(form) {
    var bk = getBk(), s = +form.dataset.step, el = form.elements;
    if (s === 1) {
      bk.visit = (form.querySelector('input[name="visit"]:checked') || {}).value || "";
      bk.want = [].slice.call(form.querySelectorAll('input[name="want"]:checked')).map(function (c) { return c.value; });
      bk.prop = (form.querySelector('input[name="prop"]:checked') || {}).value || "";
    }
    if (s === 2) bk.slot = (form.querySelector('input[name="slot"]:checked') || {}).value || "";
    if (s === 3) { bk.name = el.name.value; bk.phone = el.phone.value; bk.area = el.area.value; bk.addr = el.addr ? el.addr.value : ""; bk.note = el.note.value; }
    sset(K.bk, bk);
    var sum = document.getElementById("bkSum"); if (sum) sum.innerHTML = bkSummary(bk);
    return bk;
  }
  /* once a flagged field is fixed, drop its message at once instead of waiting for the next submit */
  function clearFixed(bk, k) {
    if (!k || !bkErr[k]) return;
    var ok = { name: bk.name.trim().length > 1, phone: /^[6-9]\d{9}$/.test(M.digits(bk.phone)), area: !!bk.area, addr: bk.addr.trim().length > 3, visit: !!bk.visit, want: bk.want.length > 0, prop: !!bk.prop }[k];
    if (!ok) return;
    delete bkErr[k];
    var p = document.getElementById("e_" + k); if (p) p.remove();
    document.querySelectorAll('#bkForm [name="' + k + '"]').forEach(function (el) { el.removeAttribute("aria-invalid"); el.removeAttribute("aria-describedby"); });
    var fs = document.querySelector('#bkForm fieldset[aria-describedby="e_' + k + '"]'); if (fs) fs.removeAttribute("aria-describedby");
  }
  function bkSubmit(form) {
    var bk = captureBk(form), s = +form.dataset.step;
    bkErr = {};
    if (s === 1) { if (!bk.visit) bkErr.visit = t("err_pick"); if (!bk.want.length) bkErr.want = t("err_want"); if (!bk.prop) bkErr.prop = t("err_pick"); }
    if (s === 2 && !stepOk(bk, 2)) bkErr.slot = t("err_date");
    if (s === 3) {
      if (bk.name.trim().length < 2) bkErr.name = t("err_name");
      if (!/^[6-9]\d{9}$/.test(M.digits(bk.phone))) bkErr.phone = t("err_phone");
      if (!bk.area) bkErr.area = t("err_pick");
      if (bk.visit === "site" && bk.addr.trim().length < 4) bkErr.addr = t("err_addr");
    }
    if (s === 4) {
      for (var i = 1; i <= 3; i++) if (!stepOk(bk, i)) { if (i === 2) bkErr.slot = t("err_date"); location.hash = "#/book/" + i; return; }
      return confirmBooking(bk);
    }
    if (Object.keys(bkErr).length) {
      route(true);
      var first = document.querySelector('#bkForm [aria-invalid="true"], #bkForm .err');
      if (first) { var target = first.matches(".err") ? (first.closest("fieldset") || first).querySelector("input:not([disabled])") : first; (target || first).focus(); }
      return;
    }
    location.hash = "#/book/" + (s + 1);
  }
  function confirmBooking(bk) {
    db = M.load();
    var id = M.nextId(db), d = M.digits(bk.phone), now = new Date();
    var r = {
      id: id, name: bk.name.trim(), phone: d.slice(0, 5) + " " + d.slice(5), area: bk.area, addr: bk.addr.trim(), want: bk.want.slice(),
      spec: bk.est ? bk.est.spec : bk.want.map(function (w) { return M.WANTS[w]; }).join(" + "), est: bk.est ? [bk.est.lo, bk.est.hi] : null,
      visit: bk.visit, date: bk.date, slot: bk.slot, who: "", stage: "new", step: 0, done: [], value: 0, design: { s: "none", v: 0, note: "", at: "" },
      pays: [null, null, null], created: M.iso(now) + "T" + ("0" + now.getHours()).slice(-2) + ":" + ("0" + now.getMinutes()).slice(-2), src: "site", mine: true,
      files: bk.files.map(function (f) { return { name: f.name, thumb: f.thumb || "" }; }), cnote: bk.note.trim(), notes: "", install: "", prop: bk.prop, why: "",
      kw: bk.est && bk.est.kw || 0, ww: bk.est && bk.est.ww || 0
    };
    db.recs.push(r);
    if (!M.save(db)) { r.files = r.files.map(function (f) { return { name: f.name, thumb: "" }; }); M.save(db); }
    lset(K.mine, { id: id, phone: r.phone });
    var ok = sget(K.ok) || []; ok.push(id); sset(K.ok, ok);
    try { sessionStorage.removeItem(K.bk); } catch (e) {}
    if (window.demoKit) window.demoKit.notifyOwner({ title: bk.visit === "site" ? "New site visit booked" : "New showroom visit booked", body: r.name + ", " + M.wantText(r) + ", " + M.fmtDate(r.date, true) + " " + M.slotText(r.slot) + ", " + r.area });
    location.hash = "#/done/" + id;
  }
  function addFiles(input) {
    var bk = getBk(), files = [].slice.call(input.files || []).slice(0, Math.max(0, 6 - bk.files.length));
    Promise.all(files.map(function (f) {
      return new Promise(function (res) {
        if (!/^image\//.test(f.type)) return res({ name: f.name, thumb: "" });
        var url = URL.createObjectURL(f), im = new Image();
        im.onload = function () { var s = 160 / Math.max(im.width, im.height), c = document.createElement("canvas"); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res({ name: f.name, thumb: c.toDataURL("image/jpeg", 0.7) }); };
        im.onerror = function () { URL.revokeObjectURL(url); res({ name: f.name, thumb: "" }); };
        im.src = url;
      });
    })).then(function (list) {
      bk = getBk(); bk.files = bk.files.concat(list); sset(K.bk, bk);
      document.getElementById("fileList").innerHTML = fileItems(bk);
      document.getElementById("bkSum").innerHTML = bkSummary(bk);
      input.value = "";
    });
  }

  /* receipt */
  function done(id) {
    var r = M.rec(db, id); if (!r) return notFound();
    var c = r.created.split("T");
    return '<section class="sec sec--top"><div class="wrap narrow">' +
      '<div class="ok-head"><span class="ok-mark" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12l5 5 9-10"/></svg></span><h1 tabindex="-1">' + t("booked") + "</h1></div>" +
      '<div class="receipt"><div class="rc-top"><div><p class="kicker">' + t("booking_id") + '</p><p class="rc-id">' + esc(r.id) + '</p></div><div class="rc-r"><p class="kicker">' + t("booked_on") + "</p><p>" + M.fmtDate(c[0]) + ", " + esc(c[1] || "") + "</p></div></div>" +
      '<dl class="rc-l">' +
      "<div><dt>" + t("v_type") + "</dt><dd>" + (r.visit === "site" ? t("v_site") : t("v_show")) + "</dd></div>" +
      "<div><dt>" + t("st_date") + "</dt><dd>" + M.fmtLong(r.date) + "<br>" + M.slotText(r.slot) + "</dd></div>" +
      "<div><dt>" + (r.visit === "site" ? t("address") : t("showroom")) + "</dt><dd>" + (r.visit === "site" ? esc(r.addr) + ", " + esc(r.area) : "Tonk Road, near Durgapura (" + t("sample_addr").toLowerCase() + ")") + "</dd></div>" +
      "<div><dt>" + t("planning") + "</dt><dd>" + esc(r.want.map(wantName).join(", ")) + "</dd></div>" +
      (r.est ? "<div><dt>" + t("est_att") + "</dt><dd>" + M.range(r.est[0], r.est[1]) + "<br><small>" + esc(r.spec) + "</small></dd></div>" : "") +
      (r.files.length ? "<div><dt>Files</dt><dd>" + r.files.length + " attached</dd></div>" : "") +
      '</dl><dl class="rc-m"><div><dt>' + t("visit_fee") + "</dt><dd>" + inr(0) + "</dd></div><div><dt>" + t("paid_now") + "</dt><dd>" + inr(0) + "</dd></div><div><dt>" + t("balance") + "</dt><dd>" + t("q_after") + "</dd></div></dl>" +
      '<p class="rc-foot">Maap Kitchens &amp; Interiors · Jaipur · ' + t("sample_addr").toLowerCase() + "</p></div>" +
      "<h2 class='h3'>" + t("next_h") + '</h2><ol class="nx"><li>' + t("next1") + "</li><li>" + (r.visit === "site" ? t("next2") : t("next2s")) + "</li><li>" + t("next3") + "</li></ol>" +
      '<p class="hint">' + t("save_id") + "</p>" +
      '<div class="cta-col"><a class="btn btn--p btn--block" href="#/track/' + r.id + '">' + t("track_btn") + "</a>" + waBtn("btn--block") + "</div></div></section>";
  }

  /* tracking */
  var trackMsg = "", trackVals = { id: "", ph: "" }, showChange = false, showApprove = false;
  function verified(id) { return (sget(K.ok) || []).indexOf(id) >= 0; }
  function track(id) {
    var r = id ? M.rec(db, id) : null;
    if (r && verified(r.id)) return trackView(r);
    var mine = lget(K.mine); if (mine && !M.rec(db, mine.id)) mine = null;
    return '<section class="sec sec--top"><div class="wrap narrow">' + pageHead("06", t("h_track"), "Enter your ID and the mobile number you booked with. You will see each step, your design and your payments.") +
      '<form id="trackForm" class="box box--form" novalidate>' + (trackMsg ? '<p class="err" id="tErr" role="alert">' + trackMsg + "</p>" : "") +
      '<div class="fld"><label for="tId">' + t("pid") + '</label><input class="inp" id="tId" name="pid" autocapitalize="characters" placeholder="MK-0000" value="' + esc(id || trackVals.id) + '"' + (trackMsg ? ' aria-invalid="true" aria-describedby="tErr"' : "") + "></div>" +
      '<div class="fld"><label for="tPh">' + t("phone") + '</label><input class="inp" id="tPh" name="phone" type="tel" inputmode="numeric" placeholder="98xxx xxxxx" value="' + esc(trackVals.ph) + '"' + (trackMsg ? ' aria-invalid="true" aria-describedby="tErr"' : "") + "></div>" +
      '<button class="btn btn--p btn--block" type="submit">' + t("show_proj") + "</button></form>" +
      '<div class="try"><p class="kicker">Demo</p><p>Sample project: <b>MK-2428</b>, mobile <b>98100 01001</b>. Its design is waiting for approval.</p><div class="cta-col">' +
      '<button type="button" class="btn btn--block" data-act="sample">' + t("try_sample") + "</button>" +
      (mine ? '<button type="button" class="btn btn--block" data-act="mine">' + t("your_booking") + " (" + esc(mine.id) + ")</button>" : "") + "</div></div></div></section>";
  }
  function trackSubmit(form) {
    var id = form.elements.pid.value.trim().toUpperCase().replace(/^MK(\d)/, "MK-$1"), ph = M.digits(form.elements.phone.value), r = M.rec(db, id);
    if (r && M.digits(r.phone) === ph && ph.length === 10) {
      trackMsg = ""; trackVals = { id: "", ph: "" }; var ok = sget(K.ok) || []; if (ok.indexOf(r.id) < 0) ok.push(r.id); sset(K.ok, ok);
      if (location.hash === "#/track/" + r.id) route(); else location.hash = "#/track/" + r.id;
    } else { trackMsg = t("not_found"); trackVals = { id: form.elements.pid.value, ph: form.elements.phone.value }; route(true); var e = document.getElementById("tId"); if (e) e.focus(); }
  }
  function trackView(r) {
    var mi = db.settings.miles, due = M.dueIdx(r);
    var h = '<section class="sec sec--top"><div class="wrap narrow">' + pageHead("06", t("h_track")) +
      '<div class="tk-head"><div><p class="kicker">' + esc(r.id) + '</p><h2 class="h2">' + esc(r.name.split(" ")[0]) + ", " + esc(r.want.map(wantName).join(" + ").toLowerCase()) + '</h2><p class="meta">' + esc(r.spec) + " · " + esc(r.area) + "</p></div></div>";
    if (r.stage === "lost") return h + '<p class="box">This enquiry is closed. Message us on WhatsApp to start again.</p>' + waBtn() + "</div></section>";
    h += '<ol class="tl">';
    for (var i = 0; i < 6; i++) {
      var st = r.step > i ? "done" : r.step === i ? "now" : "next";
      h += '<li class="tl-' + st + '"' + (st === "now" ? ' aria-current="step"' : "") + '><span class="tl-dot" aria-hidden="true">' + (st === "done" ? '<svg width="14" height="14" viewBox="0 0 14 14"><path d="M2 7.5l3.2 3L12 3.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>' : i + 1) + '</span><div class="tl-b"><p class="tl-t">' + stepName(i) +
        '<span class="tl-s">' + (st === "done" ? M.fmtDate(r.done[i]) : st === "now" ? "Now" : "") + "</span></p>" + (st === "now" ? stepBody(r, i, due) : "") + "</div></li>";
    }
    h += "</ol>";
    if (r.step >= 6) h += '<p class="box">Handed over on ' + M.fmtDate(r.done[5]) + ". Your warranty card is in the kitchen drawer manual. For any service, message us on WhatsApp.</p>";
    if (r.value) {
      h += '<section class="pays" aria-labelledby="payH"><h2 class="h3" id="payH">' + t("payments") + '</h2><table class="tbl"><tbody>' + [0, 1, 2].map(function (k) {
        var p = r.pays[k], amt = M.mileAmt(db, r, k);
        var stt = p ? '<span class="badge badge--ok">' + t("paid") + " " + M.fmtDate(p.d) + "</span><small>" + esc(p.m) + "</small>" : k === due ? '<button type="button" class="btn btn--p btn--sm" data-act="pay" data-i="' + k + '">' + t("pay") + " " + inr(amt) + "</button>" : '<span class="badge">' + t("later") + "</span>";
        return "<tr><td><b>" + t("m" + k) + "</b> " + mi[k] + "%<br><small>" + (k === 0 ? "At design approval" : k === 1 ? "When production starts" : "At handover") + "</small></td><td>" + inr(amt) + '</td><td class="st">' + stt + "</td></tr>";
      }).join("") + "</tbody><tfoot><tr><td>" + t("total") + "</td><td>" + inr(r.value) + '</td><td class="st">' + t("paid") + " " + inr(M.paid(db, r)) + "</td></tr></tfoot></table></section>";
    }
    return h + '<div class="cta-col">' + waBtn("btn--block") + "</div></div></section>";
  }
  function stepBody(r, i, due) {
    if (i === 0) {
      if (r.visit === "showroom") return "<p>Showroom visit on <b>" + M.fmtLong(r.date) + ", " + M.slotText(r.slot) + "</b>. We book your site measurement after you see the finishes.</p>";
      return "<p>Measurement visit on <b>" + M.fmtLong(r.date) + ", " + M.slotText(r.slot) + "</b> at " + esc(r.area) + ".</p><p class='hint'>" + (r.stage === "new" ? "We will call you to confirm the time." : "Confirmed. " + (r.who ? esc(r.who) + " from our team will come." : "Our measurer will call when on the way.")) + "</p>";
    }
    if (i === 1) return "<p>Measured on " + M.fmtDate(r.done[0]) + ". Our designer is drawing your 2D layout. It will appear here within 3 to 5 working days.</p>" + (r.design.s === "change" ? "" : "");
    if (i === 2) {
      var s = '<figure class="drawing drawing--sheet"><figcaption><span>' + t("h_design") + "</span><span>R" + (r.design.v || 1) + ", " + M.fmtDate(r.design.at) + "</span></figcaption>" + M.designSVG(r) + "</figure>" +
        '<dl class="qt"><div><dt>' + t("quote") + "</dt><dd>" + inr(r.value) + '</dd></div><div><dt>' + t("m0") + " " + db.settings.miles[0] + "%</dt><dd>" + inr(M.mileAmt(db, r, 0)) + "</dd></div></dl>";
      if (r.design.s === "change") return s + '<p class="box">You asked: “' + esc(r.design.note) + "” Our designer is revising the drawing. The new revision will appear here.</p>";
      s += '<div class="cta-col" id="apr">' + (showApprove ? '<p class="box">Approve revision R' + (r.design.v || 1) + " for production? Small changes stay free until cutting starts.</p>" +
        '<button type="button" class="btn btn--p btn--block" data-act="approve-yes">' + t("approve_yes") + '</button><button type="button" class="btn btn--block" data-act="approve-no">' + t("cancel") + "</button>"
        : '<button type="button" class="btn btn--p btn--block" data-act="approve">' + t("approve") + '</button><button type="button" class="btn btn--block" data-act="change" aria-expanded="' + showChange + '">' + t("req_change") + "</button>") + "</div>";
      if (showChange) s += '<form id="chgForm" class="box box--form" novalidate><div class="fld"><label for="chg">' + t("what_change") + '</label><textarea class="inp" id="chg" name="chg" rows="3" placeholder="e.g. Move the tall unit to the left of the fridge"></textarea><p class="err" id="chgErr" hidden>' + t("req") + '</p></div><button class="btn btn--p btn--block" type="submit">' + t("send_change") + "</button></form>";
      return s;
    }
    if (i === 3) {
      if (due === 0) return "<p>Design approved on " + M.fmtDate(r.done[2]) + ". Pay the booking amount to lock your production slot.</p>" + payBtn(r, 0);
      if (due === 1) return "<p>Booking received. Pay the production amount and cutting starts in our Sitapura factory.</p>" + payBtn(r, 1);
      return "<p>Being made in our Sitapura factory: cutting, edge banding" + (/PU/i.test(r.spec) ? ", PU spraying" : "") + " and a dry fit.</p>" + (r.install ? "<p>Planned installation: <b>" + M.fmtLong(r.install) + "</b></p>" : "");
    }
    if (i === 4) return "<p>Installation planned on <b>" + (r.install ? M.fmtLong(r.install) : "a date we confirm by call") + "</b>.</p><p class='hint'>Please keep tiles, plaster, electrical and plumbing points ready as per the drawing.</p>";
    if (i === 5) return "<p>Installed on " + M.fmtDate(r.done[4]) + ". We check every shutter and drawer with you, then hand over.</p>" + (due === 2 ? payBtn(r, 2) : "");
    return "";
  }
  function payBtn(r, k) { return '<button type="button" class="btn btn--p btn--block" data-act="pay" data-i="' + k + '">' + t("pay") + " " + inr(M.mileAmt(db, r, k)) + " (" + t("m" + k) + ")</button>"; }
  function curTrackRec() { var m = location.hash.match(/^#\/track\/([A-Z0-9-]+)/i); return m ? M.rec(db, m[1]) : null; }
  function approve() {
    db = M.load(); var r = curTrackRec(); if (!r) return;
    r.design.s = "approved"; r.done[2] = M.today(); r.step = 3; r.stage = "won"; M.save(db); showApprove = false;
    if (window.demoKit) window.demoKit.notifyOwner({ title: "Design approved", body: r.name + " approved R" + (r.design.v || 1) + " for " + r.id + ". Booking " + inr(M.mileAmt(db, r, 0)) + " due." });
    route(true); focusSel(".tl-now .tl-t");
  }
  function sendChange(form) {
    var v = form.elements.chg.value.trim();
    if (v.length < 3) { document.getElementById("chgErr").hidden = false; form.elements.chg.setAttribute("aria-invalid", "true"); form.elements.chg.focus(); return; }
    db = M.load(); var r = curTrackRec(); if (!r) return;
    r.design.s = "change"; r.design.note = v; r.design.cd = M.today(); M.save(db); showChange = false;
    if (window.demoKit) window.demoKit.notifyOwner({ title: "Design change requested", body: r.name + " (" + r.id + "): " + v.slice(0, 70) });
    route(true); focusSel(".tl-now .box");
  }
  var payFor = null;
  function openPay(k) {
    var r = curTrackRec(); if (!r) return; payFor = { id: r.id, k: k };
    var dlg = document.getElementById("paydlg"), amt = M.mileAmt(db, r, k);
    dlg.innerHTML = '<form method="dialog" id="payForm" class="pay"><h2 id="payTitle">' + t("pay") + " " + inr(amt) + "</h2><p>" + t("m" + k) + " (" + db.settings.miles[k] + "%) · " + esc(r.id) + "</p>" +
      '<fieldset class="blk"><legend>Pay with</legend><div class="opts opts--3">' + radioCard("pm", "UPI", true, "<b>UPI</b>") + radioCard("pm", "Card", false, "<b>Card</b>") + radioCard("pm", "Net banking", false, "<b>Net banking</b>") + "</div></fieldset>" +
      '<p class="demo-note" role="note">Demo: no payment is taken. On your own site this is a real UPI or card payment.</p>' +
      '<div class="cta-col"><button class="btn btn--p btn--block" type="submit" value="pay" id="payGo">' + t("pay") + " " + inr(amt) + '</button><button class="btn btn--block" type="button" data-act="payclose">' + t("cancel") + "</button></div></form>";
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
  }
  function doPay(form) {
    var btn = document.getElementById("payGo"), m = (form.querySelector('input[name="pm"]:checked') || {}).value || "UPI";
    btn.disabled = true; btn.textContent = "Processing…";
    setTimeout(function () {
      db = M.load(); var r = M.rec(db, payFor.id), k = payFor.k;
      r.pays[k] = { d: M.today(), m: m }; M.save(db);
      var dlg = document.getElementById("paydlg"); if (dlg.close) dlg.close(); else dlg.removeAttribute("open");
      if (window.demoKit) window.demoKit.notifyOwner({ title: "Payment received", body: r.name + ", " + inr(M.mileAmt(db, r, k)) + " " + M.MILES[k].toLowerCase() + " (" + db.settings.miles[k] + "%) by " + m + ", " + r.id });
      route(true); focusSel(".pays h2");
    }, 900);
  }

  /* content pages */
  function about() {
    var mi = db.settings.miles;
    return '<section class="sec sec--top"><div class="wrap narrow">' + pageHead("07", t("nav_about"), "Maap means measurement. Every kitchen and wardrobe we make starts with a tape on your wall, not a catalogue size.") +
      '<h2 class="h3">One team from measurement to handover</h2><dl class="tb tb--wide">' +
      "<div><dt>Showroom, Tonk Road</dt><dd>Every laminate, acrylic and PU sample, the three hardware levels, and a working kitchen to open and close.</dd></div>" +
      "<div><dt>Factory, Sitapura</dt><dd>Panel saw, edge bander and a spray booth for PU. Your kitchen is cut, banded and dry-fitted here before it comes home.</dd></div>" +
      "<div><dt>Measurement team</dt><dd>Two-person visits with a laser meter and tape. They mark plumbing, electrical points, windows and beams for the designer.</dd></div>" +
      "<div><dt>Installation team</dt><dd>Our own fitters install and hand over. The same team comes back for any service.</dd></div></dl>" +
      '<h2 class="h3">How a project runs</h2><ol class="nx">' +
      "<li><b>Estimate online.</b> A range from your wall lengths, finish and hardware.</li>" +
      "<li><b>Free measurement.</b> At your home, at a slot you pick.</li>" +
      "<li><b>2D design and quote.</b> On your tracking page in 3 to 5 working days. Ask for changes there.</li>" +
      "<li><b>Approve and book.</b> " + mi[0] + "% booking amount locks your production slot.</li>" +
      "<li><b>Production.</b> " + mi[1] + "% when cutting starts, about 3 weeks in the factory.</li>" +
      "<li><b>Installation and handover.</b> 2 to 4 days on site, a check of every shutter with you, then " + mi[2] + "% at handover.</li></ol>" +
      '<h2 class="h3">What we do not do</h2><ul class="dashes"><li>No particle board in kitchens. Every box is BWP ply.</li><li>No extras added after the quote unless you change the design.</li><li>No payment before you approve a design.</li></ul>' +
      '<div class="cta-col"><a class="btn btn--p btn--block" href="#/book/1">' + t("btn_book") + "</a></div></div></section>";
  }
  function faq() {
    return '<section class="sec sec--top"><div class="wrap narrow">' + pageHead("08", t("nav_faq")) + faqList(FAQ) +
      '<div class="cta-col">' + waBtn("btn--block") + "</div></div></section>";
  }
  function policies() {
    var mi = db.settings.miles;
    var P = [
      ["Measurement and showroom visits", "Visits are free in the areas we serve. Reschedule or cancel up to 2 hours before your slot by WhatsApp or from your tracking page. If a visit is missed twice, we call before booking again."],
      ["Quotes", "Your quote is based on the site measurement and is valid for 15 days. It changes only if the measurements or your choices change."],
      ["Payment milestones", mi[0] + "% booking when you approve the design, " + mi[1] + "% when production starts, " + mi[2] + "% at handover. Each payment gets a receipt and a GST invoice."],
      ["Changes after approval", "Small changes are free until production starts. Once cutting starts, changes are charged at cost and may move the installation date."],
      ["Cancellation and refunds", "Cancel within 48 hours of paying the booking amount and before production starts: full refund of the booking amount within 7 working days. After production starts: refund minus materials already cut and labour, shown item by item. After installation, cancellation is not possible; the warranty applies."],
      ["Delivery and installation", "Delivery and installation are included inside Jaipur service areas. The site must be ready: tiles and plaster done, electrical and plumbing points as per our drawing. If the site is not ready, installation moves to the next free slot."],
      ["Warranty", "5 years on cabinet boxes and shutters against manufacturing defects. Hinges, channels and lift-ups carry their maker's warranty. Not covered: damage from plumbing leaks, misuse, or changes made by others."]
    ];
    return '<section class="sec sec--top"><div class="wrap narrow">' + pageHead("09", t("nav_policies")) + '<div class="pol">' +
      P.map(function (p, i) { return '<section><h2 class="h3"><span class="sh-n" aria-hidden="true">' + (i + 1) + "</span>" + p[0] + "</h2><p>" + p[1] + "</p></section>"; }).join("") + "</div></div></section>";
  }
  function notFound() { return '<section class="sec sec--top"><div class="wrap narrow">' + pageHead("00", t("nf")) + '<a class="btn" href="#/">' + t("nav_home") + "</a></div></section>"; }

  /* ---------- chrome: header, nav, footer, language ---------- */
  var NAV = [["#/", "nav_home"], ["#/projects", "nav_projects"], ["#/materials", "nav_materials"], ["#/estimate", "nav_estimate"], ["#/book/1", "nav_book"], ["#/track", "nav_track"], ["#/about", "nav_about"], ["#/faq", "nav_faq"], ["#/policies", "nav_policies"]];
  function chrome() {
    document.documentElement.lang = lang === "hi" ? "hi" : "en";
    var lb = document.getElementById("langBtn");
    lb.textContent = lang === "hi" ? "EN" : "हिंदी"; lb.lang = lang === "hi" ? "en" : "hi";
    lb.setAttribute("aria-label", lang === "hi" ? "EN, switch to English" : "हिंदी में देखें");
    document.getElementById("menuLbl").textContent = t("menu");
    document.getElementById("nav").innerHTML = '<ol>' + NAV.map(function (n, i) { return '<li><a href="' + n[0] + '"><span aria-hidden="true">' + ("0" + (i + 1)).slice(-2) + "</span>" + t(n[1]) + "</a></li>"; }).join("") + "</ol>";
    document.getElementById("hdBook").textContent = t("nav_estimate");
    var h = db.settings.hours;
    document.getElementById("ft").innerHTML = '<div class="wrap ft-grid"><div><p class="brand-m">maap</p><p>Modular kitchens, wardrobes and home interiors. Measured, designed, made and fitted by one team in Jaipur.</p>' + waBtn("btn--light") + "</div>" +
      '<div><h2>' + t("showroom") + ' <small>(' + t("sample_addr").toLowerCase() + ')</small></h2><p>Plot 14, Tonk Road, near Durgapura flyover, Jaipur</p><h2>' + t("hours") + "</h2><p>" + t("mon_sat") + ": " + esc(h.wk) + "<br>" + t("sun") + ": " + esc(h.sun) + "</p></div>" +
      '<nav aria-label="Footer"><ul>' + NAV.slice(1).map(function (n) { return '<li><a href="' + n[0] + '">' + t(n[1]) + "</a></li>"; }).join("") + "</ul></nav></div>";
    document.querySelector(".wa-fab").setAttribute("aria-label", t("wa"));
  }
  function setNav(open) {
    var nav = document.getElementById("nav"), b = document.getElementById("menuBtn");
    nav.hidden = !open; b.setAttribute("aria-expanded", String(open));
    if (open) { var a = nav.querySelector("a"); if (a) a.focus(); }
  }
  var noteT;
  function note(msg) { var n = document.getElementById("note"); n.textContent = msg; n.classList.add("show"); clearTimeout(noteT); noteT = setTimeout(function () { n.classList.remove("show"); }, 3200); }
  function focusSel(sel) { var e = document.querySelector(sel); if (e) { if (!e.hasAttribute("tabindex")) e.setAttribute("tabindex", "-1"); e.focus({ preventScroll: false }); } }

  /* ---------- router ---------- */
  var first = true;
  function route(keep) {
    db = M.load();
    var raw = location.hash.replace(/^#\/?/, ""), q = {}, qi = raw.indexOf("?");
    if (qi >= 0) { raw.slice(qi + 1).split("&").forEach(function (p) { var kv = p.split("="); if (kv[0]) q[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || ""); }); raw = raw.slice(0, qi); }
    var parts = raw.split("/").filter(Boolean), p0 = parts[0] || "", html = "", title = "Maap Kitchens & Interiors, Jaipur";
    if (!keep) { showChange = false; showApprove = false; if (p0 !== "book") bkErr = {}; if (p0 !== "track") trackMsg = ""; }
    switch (p0) {
      case "": html = home(); break;
      case "projects": html = projects(q); title = "Projects · " + title; break;
      case "project": html = projectDetail(parts[1]); title = ((M.project(parts[1]) || {}).t || "Project") + " · Maap"; break;
      case "materials": html = materials(); title = "Materials · " + title; break;
      case "material": html = material(parts[1]); title = M.finish(parts[1]).name + " · Maap"; break;
      case "estimate": html = estimate(parts[1], q); title = "Estimate · " + title; break;
      case "book": html = book(+parts[1] || 1, q); title = "Book a visit · " + title; break;
      case "done": html = done(parts[1]); title = "Visit booked · Maap"; break;
      case "track": html = track(parts[1]); title = "Track your project · Maap"; break;
      case "about": html = about(); title = "About · " + title; break;
      case "faq": html = faq(); title = "FAQ · " + title; break;
      case "policies": html = policies(); title = "Policies · " + title; break;
      default: html = notFound();
    }
    if (html === "") return; /* redirected */
    var y = window.scrollY;
    app.innerHTML = html; document.title = title;
    if (p0 === "projects") drawProjects();
    if (p0 === "estimate") updEst(true);
    var bar = p0 === "estimate";
    document.body.classList.toggle("has-bar", bar);
    document.querySelector(".wa-fab").hidden = bar || p0 === "book";
    document.querySelectorAll("#nav a").forEach(function (a) { var on = a.getAttribute("href").split("/")[1] === (parts[0] || "") || (a.getAttribute("href") === "#/" && !p0); if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    setNav(false);
    if (keep) { window.scrollTo(0, y); }
    else { window.scrollTo(0, 0); if (!first) { var h1 = app.querySelector("h1"); if (h1) h1.focus({ preventScroll: true }); } }
    first = false;
  }

  /* ---------- events ---------- */
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-act]"); if (!a) return;
    var act = a.dataset.act;
    if (act === "wa") { note(t("wa_note")); return; }
    if (act === "menu") { setNav(document.getElementById("nav").hidden); return; }
    if (act === "lang") { lang = lang === "hi" ? "en" : "hi"; lset(K.lang, lang); chrome(); route(true); return; }
    if (act === "room") { pf.room = a.dataset.v; drawProjects(); return; }
    if (act === "swatch") { matCol[a.dataset.f] = a.dataset.c; document.querySelectorAll('[data-act="swatch"]').forEach(function (b) { b.setAttribute("aria-pressed", String(b === a)); });
      var uk = document.getElementById("useK"), uw = document.getElementById("useW"); if (uk) uk.href = "#/estimate?fin=" + a.dataset.f + "&col=" + encodeURIComponent(a.dataset.c); if (uw) uw.href = "#/estimate/wardrobe?fin=" + a.dataset.f + "&col=" + encodeURIComponent(a.dataset.c); return; }
    if (act === "est-book") { estBook(); return; }
    if (act === "rmest") { var b0 = getBk(); b0.est = null; sset(K.bk, b0); route(true); focusSel("#bkForm a[href='#/estimate']"); return; }
    if (act === "day") { var form = document.getElementById("bkForm"); var b1 = captureBk(form); b1.date = a.dataset.d; b1.slot = ""; sset(K.bk, b1); route(true); var d = document.querySelector('[data-act="day"][data-d="' + a.dataset.d + '"]'); if (d) d.focus(); return; }
    if (act === "rmfile") { var b2 = getBk(); b2.files.splice(+a.dataset.i, 1); sset(K.bk, b2); document.getElementById("fileList").innerHTML = fileItems(b2); document.getElementById("bkSum").innerHTML = bkSummary(b2); focusSel("#bFiles"); return; }
    if (act === "sample" || act === "mine") { var f = document.getElementById("trackForm"), m = act === "mine" ? lget(K.mine) : { id: "MK-2428", phone: "98100 01001" }; f.elements.pid.value = m.id; f.elements.phone.value = m.phone; f.querySelector("button[type=submit]").focus(); return; }
    if (act === "approve") { showApprove = true; showChange = false; route(true); focusSel('[data-act="approve-yes"]'); return; }
    if (act === "approve-no") { showApprove = false; route(true); focusSel('[data-act="approve"]'); return; }
    if (act === "approve-yes") { approve(); return; }
    if (act === "change") { showChange = !showChange; route(true); if (showChange) focusSel("#chg"); return; }
    if (act === "pay") { openPay(+a.dataset.i); return; }
    if (act === "payclose") { var dl = document.getElementById("paydlg"); if (dl.close) dl.close(); else dl.removeAttribute("open"); return; }
  });
  document.addEventListener("submit", function (e) {
    var f = e.target, fid = f.getAttribute("id"); /* getAttribute: a field named "id" would shadow form.id */
    if (fid === "estForm") { e.preventDefault(); updEst(false); }
    if (fid === "bkForm") { e.preventDefault(); bkSubmit(f); }
    if (fid === "trackForm") { e.preventDefault(); trackSubmit(f); }
    if (fid === "chgForm") { e.preventDefault(); sendChange(f); }
    if (fid === "payForm") { e.preventDefault(); doPay(f); }
  });
  function onField(e) {
    var f = e.target.form;
    if (f && f.id === "estForm") updEst(false);
    if (f && f.id === "bkForm") { if (e.target.id === "bFiles") { if (e.type === "change") addFiles(e.target); return; } clearFixed(captureBk(f), e.target.name); }
    if (e.target.dataset && e.target.dataset.f && e.type === "change") { pf[e.target.dataset.f] = e.target.value; drawProjects(); }
  }
  document.addEventListener("input", onField);
  document.addEventListener("change", onField);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !document.getElementById("nav").hidden) { setNav(false); document.getElementById("menuBtn").focus(); } });
  window.addEventListener("hashchange", function () { trackMsg = ""; trackVals = { id: "", ph: "" }; route(false); });
  /* another tab (the owner view) changed data: refresh read-only pages, never a form being filled in */
  window.addEventListener("storage", function (e) { if (e.key === "maap-db-v1" && /^#\/(track\/|projects|materials|material\/)/.test(location.hash)) route(true); });

  /* the floating WhatsApp button steps aside where the footer and closing section have their own */
  function watchFab() {
    if (!("IntersectionObserver" in window)) return;
    var fab = document.querySelector(".wa-fab"), seen = new Set();
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) seen.add(en.target); else seen.delete(en.target); });
      fab.classList.toggle("is-away", seen.size > 0);
    });
    [document.getElementById("ft"), document.querySelector(".dk-cta")].forEach(function (el) { if (el) io.observe(el); });
  }
  if (document.readyState === "complete") watchFab(); else window.addEventListener("load", watchFab);

  chrome();
  route(false);
})();
