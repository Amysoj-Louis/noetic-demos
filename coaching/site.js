/* Sopaan Classes customer site: hash router, English / Hindi text, courses, demo class booking,
   4-step admission with payment, receipt and the student / parent portal. */
(function () {
  "use strict";
  var S = window.SOP;
  var L = S.lang();

  var D = {
    en: {
      skip: "Skip to content", menu: "Menu", close: "Close menu", loc: "Aliganj, Lucknow", lang_btn: "हिंदी", lang_aria: "हिंदी में देखें (switch to Hindi)",
      nav_home: "Home", nav_courses: "Courses and batches", nav_demo: "Free demo class", nav_enrol: "Admission", nav_portal: "Student portal", nav_about: "About", nav_faq: "FAQ", nav_pol: "Fees and rules",
      hero_eye: "CBSE and UP Board · Aliganj, Lucknow and online", hero_a: "Maths and Science for Class 9 to 12,", hero_b: "one step at a time.",
      hero_p: "Small batches on alternate days, a test every second Sunday, and a portal where parents see attendance, marks and fee dates. Plus Spoken English and a computer course.",
      btn_batches: "See batches and fees", btn_demo: "Book a free demo class",
      soon_h: "Batches starting soon", soon_all: "All batches and timetable", th_batch: "Batch", th_when: "Days and time", th_starts: "Starts", th_seats: "Seats left",
      classes_h: "Choose your class", cls_n: "Class {n}", cls_skill: "Spoken English and Computer", cls_other: "College or other", from_fee: "from {x}", n_batches: "{n} batches",
      steps_h: "How admission works", st1_h: "Sit in a free demo class", st1_p: "Pick a day and time. The student sits in a real class of the batch. No fee.",
      st2_h: "Pick a batch", st2_p: "Choose days, timing, offline or online. Seats left are shown live on every batch.",
      st3_h: "Pay the first instalment", st3_p: "Pay online, get the receipt and enrolment ID, then follow everything in the student portal.",
      inc_h: "Every course includes", inc1: "Printed notes for every chapter", inc2: "A test every second Sunday, checked copies returned", inc3: "Sunday doubt class", inc4: "Monthly update to parents on WhatsApp", inc5: "Student portal: timetable, attendance, marks and fees",
      notice_h: "Notice board", teach_h: "Teachers", visit_h: "Visit the centre", addr_label: "Sample address", addr: "Sector H, Aliganj, Lucknow", hours_h: "Office hours",
      areas_h: "Students come from", areas_on: "Online batches: from anywhere in UP", wa_btn: "WhatsApp us", call_btn: "Call the office",
      faq_h: "Questions parents ask", faq_all: "All questions",
      courses_h: "Courses and batches", courses_p: "Every batch with its days, timing, mode, start date, seats left and fee.", f_class: "Class", all: "All", skills: "Skills",
      f_subject: "Subject", any: "Any", maths: "Maths", science: "Science", physics: "Physics", chemistry: "Chemistry", english: "Spoken English", computer: "Computer",
      f_board: "Board", cbse: "CBSE", up: "UP Board", f_mode: "Mode", off: "Offline", on: "Online", f_days: "Days", MWF: "Mon, Wed, Fri", TTS: "Tue, Thu, Sat", SS: "Sat, Sun",
      sort: "Sort", sort_start: "Starting soonest", sort_fee: "Fee: low to high", sort_seats: "Most seats left", view: "View", view_list: "List", view_tt: "Timetable",
      results: "{n} courses, {b} batches", none: "No batch matches these filters.", clear: "Clear filters", time: "Time",
      running: "Running since {d}, join any day", starts: "Starts {d}", seats_left: "{n} seats left", few_left: "Only {n} seats left", full: "Batch full",
      type_session: "Full session", type_revision: "Board revision, 8 weeks", type_skill: "3 months", up_hindi: "UP Board, Hindi medium", both_boards: "CBSE and UP Board",
      view_course: "View course and batches", taught_by: "Taught by", batches_h: "Batches", covers_h: "What we cover", includes_h: "What is included", fee_h: "Fee and instalments",
      inc_rev: "Chapter-wise revision of the full syllabus and 4 full board-pattern mock papers, checked and discussed.", inc_skill: "Practice material, small groups and a completion certificate from the institute.",
      full_pay: "Pay in full", inst_pay: "{n} instalments", save_x: "save {x}", first_now: "{x} at admission", then_x: "then {x} every 30 days",
      enrol_btn: "Enrol in this batch", demo_short: "Free demo", related_h: "Related courses", days: "Days", mode: "Mode", room: "Room", starts_h: "Starts", fee: "Fee",
      or_inst: "or {n} instalments, {x} at admission", not_found: "That page was not found.", go_home: "Go to home",
      demo_h: "Book a free demo class", demo_p: "The student sits in a regular class of the batch. No fee, nothing to sign.", d1: "Course", d2: "Day and time", d3: "Student details", day: "Day", choose: "Choose",
      f_name: "Student's name", f_parent: "Parent's name", f_phone: "Parent's mobile number", f_cls: "Class", f_board2: "Board", f_school: "School or college", board_other: "Other or not in school",
      confirm_demo: "Confirm free demo class", demo_done: "Demo class booked", booking_id: "Booking ID", bring_h: "What to bring",
      bring: "A notebook and a pen. Please come 10 minutes early. The parent can meet the teacher after the class.", call_conf: "We will call {p} the day before to confirm.", online_note: "For online batches the class link comes on WhatsApp.",
      err_name: "Please enter the student's name.", err_parent: "Please enter the parent's name.", err_phone: "Enter a 10-digit mobile number.", err_cls: "Please choose the class.", err_board: "Please choose the board.", err_school: "Please enter the school or college.",
      err_batch: "Please choose a batch.", err_day: "Please pick a day.", err_time: "Please pick a time.", err_course: "Please choose a course.", fix: "Please fix the fields marked in red.",
      enrol_h: "Admission", step1: "Student", step2: "Batch", step3: "Fee plan", step4: "Pay", step_of: "Step {n} of 4", back: "Back", cont: "Continue",
      batch_for: "Batches for {c}", skill_h: "Skill courses (any class)", not_for: "The batch you picked ({b}) is not for {c}. Choose one below.",
      plan_full: "Full fee now", plan_full_p: "One payment. {x} off on full-session courses.", plan_full_p2: "One payment.", plan_inst: "Instalments", plan_inst_p: "{n} parts: {x} now, the rest every 30 days.",
      sched_h: "Payment schedule", inst_n: "Instalment {n}", today: "Today", review_h: "Check and pay", pay_method: "Payment method", upi: "UPI (GPay, PhonePe, Paytm)", card: "Debit or credit card", netb: "Net banking",
      pay_x: "Pay {x}", pay_now: "Pay now", course_fee: "Course fee", discount: "Full payment discount", bal_later: "Balance later", no_batch: "No batch chosen yet", change: "Change", student: "Student", parent: "Parent", mobile: "Mobile", class_board: "Class and board", school: "School",
      rcpt_h: "Fee receipt", paid_ok: "Payment received", enrol_id: "Enrolment ID", rcpt_no: "Receipt no.", date: "Date", course: "Course", batch: "Batch", first_class: "First class", next_class: "Next class",
      paid_now: "Paid now", inst_of: "Instalment {a} of {b}", full_fee: "Full fee", balance: "Balance", next_due: "Next due", none_due: "Nothing more to pay", status: "Status", paid: "Paid", via: "via",
      next_h: "What happens next", nx1: "Today: we check the payment and add {n} to the batch WhatsApp group.", nx2: "{w}: {d}, {t}, {r}. Notes are given on the first day.",
      nx3: "Track attendance, marks and fee dates in the student portal with the enrolment ID and the parent's mobile.", open_portal: "Track admission in the student portal", print: "Print or save receipt", home: "Back to home",
      portal_h: "Student portal", portal_p: "For parents and students. Log in with the parent's mobile number and the enrolment ID on the fee receipt.", f_eid: "Enrolment ID", login: "Open portal", sample: "Try a sample student",
      bad_login: "No student found with that mobile number and enrolment ID. Please check the receipt.", logout: "Log out", status_h: "Admission status",
      s_new: "Admission received", s_verified: "Fee verified", s_added: "Added to batch", s_started: "Classes started", s_cancelled: "Admission cancelled",
      tab_tt: "Timetable", tab_fee: "Fees", tab_att: "Attendance", tab_marks: "Marks", tab_notice: "Notices", total_fee: "Total fee", fee_paid: "Paid", fee_due: "Due", overdue: "Overdue", no_dues: "No fee due.",
      pay_inst: "Pay {x} now", att_none: "Attendance shows after the first class on {d}.", present: "Present", absent: "Absent", att_of: "{p} of {h} classes", last_n: "Last {n} classes",
      marks_none: "No tests yet. Tests are held every second Sunday.", test: "Test", marks: "Marks", notice_none: "No notices right now.", for_all: "All students", fee_paid_note: "Payment saved. On your own site the receipt also goes to the parent on WhatsApp.",
      about_h: "About Sopaan Classes", about_p: "Sopaan means steps. We teach one chapter at a time, check it with a test, and only then move on. Classes 9 to 12 Maths and Science for CBSE and UP Board, Spoken English and a computer course, at our centre in Aliganj and online.",
      how_h: "How a session runs", how1: "Free demo class in the batch you are considering.", how2: "Admission online or at the office, first instalment paid.", how3: "Classes three days a week with printed notes for every chapter.", how4: "A test every second Sunday; checked copies come back the next class.", how5: "Monthly update to parents, and the portal any time.",
      centre_h: "The centre", centre_p: "Three classrooms with whiteboards, a computer lab with 15 computers, and a small library of reference books and past board papers for students to use.",
      faq_page: "Frequently asked questions", pol_h: "Fees and rules", sample_biz: "Sopaan Classes is a sample business for a website demo.", footer_links: "Pages"
    },
    hi: {
      skip: "सीधे कंटेंट पर जाएं", menu: "मेनू", close: "मेनू बंद करें", loc: "अलीगंज, लखनऊ", lang_btn: "English", lang_aria: "Switch to English",
      nav_home: "होम", nav_courses: "कोर्स और बैच", nav_demo: "फ्री डेमो क्लास", nav_enrol: "एडमिशन", nav_portal: "स्टूडेंट पोर्टल", nav_about: "हमारे बारे में", nav_faq: "सवाल-जवाब", nav_pol: "फीस और नियम",
      hero_eye: "CBSE और UP Board · अलीगंज, लखनऊ और ऑनलाइन", hero_a: "कक्षा 9 से 12 की मैथ्स और साइंस,", hero_b: "एक-एक सीढ़ी करके।",
      hero_p: "हफ्ते में तीन दिन छोटे बैच, हर दूसरे रविवार टेस्ट, और पोर्टल पर पेरेंट्स देखें हाज़िरी, मार्क्स और फीस की तारीख। साथ में स्पोकन इंग्लिश और कंप्यूटर कोर्स भी।",
      btn_batches: "बैच और फीस देखें", btn_demo: "फ्री डेमो क्लास बुक करें",
      soon_h: "जल्द शुरू होने वाले बैच", soon_all: "सभी बैच और टाइम टेबल", th_batch: "बैच", th_when: "दिन और समय", th_starts: "शुरू", th_seats: "सीटें बाकी",
      classes_h: "अपनी क्लास चुनें", cls_n: "कक्षा {n}", cls_skill: "स्पोकन इंग्लिश और कंप्यूटर", cls_other: "कॉलेज या अन्य", from_fee: "{x} से", n_batches: "{n} बैच",
      steps_h: "एडमिशन कैसे होता है", st1_h: "फ्री डेमो क्लास में बैठें", st1_p: "दिन और समय चुनें। स्टूडेंट बैच की असली क्लास में बैठेगा। कोई फीस नहीं।",
      st2_h: "बैच चुनें", st2_p: "दिन, टाइमिंग, ऑफलाइन या ऑनलाइन चुनें। हर बैच की बची सीटें यहीं दिखती हैं।",
      st3_h: "पहली किस्त जमा करें", st3_p: "ऑनलाइन पे करें, रसीद और एनरोलमेंट ID पाएं, फिर सब कुछ स्टूडेंट पोर्टल में देखें।",
      inc_h: "हर कोर्स में शामिल", inc1: "हर चैप्टर के प्रिंटेड नोट्स", inc2: "हर दूसरे रविवार टेस्ट, चेक की हुई कॉपी वापस", inc3: "रविवार को डाउट क्लास", inc4: "पेरेंट्स को हर महीने WhatsApp पर अपडेट", inc5: "स्टूडेंट पोर्टल: टाइम टेबल, हाज़िरी, मार्क्स और फीस",
      notice_h: "नोटिस बोर्ड", teach_h: "हमारे टीचर्स", visit_h: "सेंटर पर आइए", addr_label: "सैंपल पता", addr: "सेक्टर H, अलीगंज, लखनऊ", hours_h: "ऑफिस टाइमिंग",
      areas_h: "स्टूडेंट्स यहाँ से आते हैं", areas_on: "ऑनलाइन बैच: UP में कहीं से भी", wa_btn: "WhatsApp करें", call_btn: "ऑफिस में कॉल करें",
      faq_h: "पेरेंट्स के सवाल", faq_all: "सभी सवाल",
      courses_h: "कोर्स और बैच", courses_p: "हर बैच के दिन, टाइमिंग, मोड, शुरू होने की तारीख, बची सीटें और फीस।", f_class: "क्लास", all: "सभी", skills: "स्किल कोर्स",
      f_subject: "विषय", any: "कोई भी", maths: "मैथ्स", science: "साइंस", physics: "फिज़िक्स", chemistry: "केमिस्ट्री", english: "स्पोकन इंग्लिश", computer: "कंप्यूटर",
      f_board: "बोर्ड", cbse: "CBSE", up: "UP Board", f_mode: "मोड", off: "ऑफलाइन", on: "ऑनलाइन", f_days: "दिन", MWF: "सोम, बुध, शुक्र", TTS: "मंगल, गुरु, शनि", SS: "शनि, रवि",
      sort: "क्रम", sort_start: "जल्दी शुरू होने वाले", sort_fee: "फीस: कम से ज़्यादा", sort_seats: "सबसे ज़्यादा सीटें", view: "देखें", view_list: "लिस्ट", view_tt: "टाइम टेबल",
      results: "{n} कोर्स, {b} बैच", none: "इन फ़िल्टर से कोई बैच नहीं मिला।", clear: "फ़िल्टर हटाएं", time: "समय",
      running: "{d} से चल रहा है, कभी भी जुड़ें", starts: "{d} से शुरू", seats_left: "{n} सीटें बाकी", few_left: "सिर्फ {n} सीटें बाकी", full: "बैच फुल",
      type_session: "पूरा सेशन", type_revision: "बोर्ड रिवीज़न, 8 हफ्ते", type_skill: "3 महीने", up_hindi: "UP Board, हिंदी मीडियम", both_boards: "CBSE और UP Board",
      view_course: "कोर्स और बैच देखें", taught_by: "पढ़ाते हैं", batches_h: "बैच", covers_h: "क्या पढ़ाया जाएगा", includes_h: "क्या-क्या मिलेगा", fee_h: "फीस और किस्तें",
      inc_rev: "पूरे सिलेबस का चैप्टर-वाइज़ रिवीज़न और बोर्ड पैटर्न के 4 पूरे मॉक पेपर, चेक करके समझाए जाएंगे।", inc_skill: "प्रैक्टिस मटीरियल, छोटे ग्रुप और इंस्टिट्यूट का कोर्स पूरा होने का सर्टिफिकेट।",
      full_pay: "पूरी फीस एक साथ", inst_pay: "{n} किस्तों में", save_x: "{x} की बचत", first_now: "एडमिशन पर {x}", then_x: "फिर हर 30 दिन में {x}",
      enrol_btn: "इस बैच में एडमिशन लें", demo_short: "फ्री डेमो", related_h: "मिलते-जुलते कोर्स", days: "दिन", mode: "मोड", room: "रूम", starts_h: "शुरू", fee: "फीस",
      or_inst: "या {n} किस्तों में, एडमिशन पर {x}", not_found: "यह पेज नहीं मिला।", go_home: "होम पर जाएं",
      demo_h: "फ्री डेमो क्लास बुक करें", demo_p: "स्टूडेंट बैच की रेगुलर क्लास में बैठेगा। न कोई फीस, न कुछ साइन करना।", d1: "कोर्स", d2: "दिन और समय", d3: "स्टूडेंट की जानकारी", day: "दिन", choose: "चुनें",
      f_name: "स्टूडेंट का नाम", f_parent: "पेरेंट का नाम", f_phone: "पेरेंट का मोबाइल नंबर", f_cls: "क्लास", f_board2: "बोर्ड", f_school: "स्कूल या कॉलेज", board_other: "अन्य या स्कूल में नहीं",
      confirm_demo: "फ्री डेमो क्लास कन्फर्म करें", demo_done: "डेमो क्लास बुक हो गई", booking_id: "बुकिंग ID", bring_h: "साथ लाएं",
      bring: "एक कॉपी और पेन। 10 मिनट पहले आ जाएं। क्लास के बाद पेरेंट टीचर से मिल सकते हैं।", call_conf: "एक दिन पहले {p} पर कॉल करके कन्फर्म करेंगे।", online_note: "ऑनलाइन बैच के लिए क्लास का लिंक WhatsApp पर आएगा।",
      err_name: "स्टूडेंट का नाम लिखें।", err_parent: "पेरेंट का नाम लिखें।", err_phone: "10 अंकों का मोबाइल नंबर लिखें।", err_cls: "क्लास चुनें।", err_board: "बोर्ड चुनें।", err_school: "स्कूल या कॉलेज का नाम लिखें।",
      err_batch: "बैच चुनें।", err_day: "दिन चुनें।", err_time: "समय चुनें।", err_course: "कोर्स चुनें।", fix: "लाल निशान वाले फील्ड ठीक करें।",
      enrol_h: "एडमिशन", step1: "स्टूडेंट", step2: "बैच", step3: "फीस प्लान", step4: "पेमेंट", step_of: "स्टेप {n} / 4", back: "पीछे", cont: "आगे बढ़ें",
      batch_for: "{c} के बैच", skill_h: "स्किल कोर्स (कोई भी क्लास)", not_for: "आपका चुना बैच ({b}) {c} के लिए नहीं है। नीचे से चुनें।",
      plan_full: "पूरी फीस अभी", plan_full_p: "एक बार में। पूरे सेशन वाले कोर्स पर {x} कम।", plan_full_p2: "एक बार में।", plan_inst: "किस्तों में", plan_inst_p: "{n} हिस्से: अभी {x}, बाकी हर 30 दिन में।",
      sched_h: "पेमेंट शेड्यूल", inst_n: "किस्त {n}", today: "आज", review_h: "चेक करें और पे करें", pay_method: "पेमेंट का तरीका", upi: "UPI (GPay, PhonePe, Paytm)", card: "डेबिट या क्रेडिट कार्ड", netb: "नेट बैंकिंग",
      pay_x: "{x} पे करें", pay_now: "अभी देना है", course_fee: "कोर्स फीस", discount: "पूरी फीस पर छूट", bal_later: "बाकी बाद में", no_batch: "अभी बैच नहीं चुना", change: "बदलें", student: "स्टूडेंट", parent: "पेरेंट", mobile: "मोबाइल", class_board: "क्लास और बोर्ड", school: "स्कूल",
      rcpt_h: "फीस रसीद", paid_ok: "पेमेंट मिल गया", enrol_id: "एनरोलमेंट ID", rcpt_no: "रसीद नं.", date: "तारीख", course: "कोर्स", batch: "बैच", first_class: "पहली क्लास", next_class: "अगली क्लास",
      paid_now: "अभी जमा", inst_of: "किस्त {a} / {b}", full_fee: "पूरी फीस", balance: "बाकी", next_due: "अगली किस्त", none_due: "अब कुछ बाकी नहीं", status: "स्टेटस", paid: "जमा", via: "से",
      next_h: "आगे क्या होगा", nx1: "आज: हम पेमेंट चेक करके {n} को बैच के WhatsApp ग्रुप में जोड़ेंगे।", nx2: "{w}: {d}, {t}, {r}। नोट्स पहले दिन मिलेंगे।",
      nx3: "एनरोलमेंट ID और पेरेंट के मोबाइल से स्टूडेंट पोर्टल में हाज़िरी, मार्क्स और फीस की तारीख देखें।", open_portal: "स्टूडेंट पोर्टल में एडमिशन देखें", print: "रसीद प्रिंट या सेव करें", home: "होम पर जाएं",
      portal_h: "स्टूडेंट पोर्टल", portal_p: "पेरेंट्स और स्टूडेंट्स के लिए। फीस रसीद पर लिखी एनरोलमेंट ID और पेरेंट के मोबाइल नंबर से लॉग इन करें।", f_eid: "एनरोलमेंट ID", login: "पोर्टल खोलें", sample: "सैंपल स्टूडेंट से देखें",
      bad_login: "इस मोबाइल नंबर और एनरोलमेंट ID से कोई स्टूडेंट नहीं मिला। रसीद देखें।", logout: "लॉग आउट", status_h: "एडमिशन स्टेटस",
      s_new: "एडमिशन मिला", s_verified: "फीस वेरिफाई हुई", s_added: "बैच में जोड़ा गया", s_started: "क्लास शुरू", s_cancelled: "एडमिशन कैंसल",
      tab_tt: "टाइम टेबल", tab_fee: "फीस", tab_att: "हाज़िरी", tab_marks: "मार्क्स", tab_notice: "नोटिस", total_fee: "कुल फीस", fee_paid: "जमा", fee_due: "देना है", overdue: "तारीख निकल गई", no_dues: "कोई फीस बाकी नहीं।",
      pay_inst: "अभी {x} पे करें", att_none: "{d} की पहली क्लास के बाद हाज़िरी दिखेगी।", present: "हाज़िर", absent: "गैरहाज़िर", att_of: "{h} में से {p} क्लास", last_n: "पिछली {n} क्लास",
      marks_none: "अभी कोई टेस्ट नहीं हुआ। टेस्ट हर दूसरे रविवार होता है।", test: "टेस्ट", marks: "मार्क्स", notice_none: "अभी कोई नोटिस नहीं।", for_all: "सभी स्टूडेंट्स", fee_paid_note: "पेमेंट सेव हो गया। आपकी अपनी साइट पर रसीद पेरेंट को WhatsApp पर भी जाती है।",
      about_h: "सोपान क्लासेस के बारे में", about_p: "सोपान यानी सीढ़ी। हम एक बार में एक चैप्टर पढ़ाते हैं, टेस्ट से चेक करते हैं, फिर आगे बढ़ते हैं। CBSE और UP Board के लिए कक्षा 9 से 12 मैथ्स और साइंस, स्पोकन इंग्लिश और कंप्यूटर कोर्स, अलीगंज के सेंटर पर और ऑनलाइन।",
      how_h: "सेशन कैसे चलता है", how1: "जिस बैच में जाना है, उसमें फ्री डेमो क्लास।", how2: "ऑनलाइन या ऑफिस में एडमिशन, पहली किस्त जमा।", how3: "हफ्ते में तीन दिन क्लास, हर चैप्टर के प्रिंटेड नोट्स।", how4: "हर दूसरे रविवार टेस्ट; चेक की हुई कॉपी अगली क्लास में वापस।", how5: "पेरेंट्स को हर महीने अपडेट, और पोर्टल कभी भी।",
      centre_h: "सेंटर", centre_p: "व्हाइटबोर्ड वाले तीन क्लासरूम, 15 कंप्यूटर वाली लैब, और रेफरेंस बुक्स व पुराने बोर्ड पेपर की छोटी लाइब्रेरी।",
      faq_page: "अक्सर पूछे जाने वाले सवाल", pol_h: "फीस और नियम", sample_biz: "सोपान क्लासेस एक वेबसाइट डेमो का सैंपल बिज़नेस है।", footer_links: "पेज"
    }
  };
  function t(k, v) { var s = D[L][k] != null ? D[L][k] : D.en[k]; if (s == null) return k; if (v) for (var x in v) s = s.split("{" + x + "}").join(v[x]); return s; }
  function tx(o) { return o ? (o[L] || o.en) : ""; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var money = S.money, fmt = function (d, o) { o = o || {}; o.lang = L; return S.fmt(d, o); };
  var $ = function (q, r) { return (r || document).querySelector(q); }, $$ = function (q, r) { return Array.prototype.slice.call((r || document).querySelectorAll(q)); };
  var app = $("#app");

  var FAQ = [
    [{ en: "Is the demo class really free?", hi: "क्या डेमो क्लास सच में फ्री है?" }, { en: "Yes. One free class per course. The student sits in a regular class of the batch; there is nothing to pay and nothing to sign.", hi: "हाँ। हर कोर्स की एक क्लास फ्री। स्टूडेंट बैच की रेगुलर क्लास में बैठेगा; न कुछ देना है, न कुछ साइन करना है।" }],
    [{ en: "Do you teach UP Board students in Hindi?", hi: "क्या UP Board वालों को हिंदी में पढ़ाते हैं?" }, { en: "Yes. Class 10 has separate UP Board Hindi-medium batches for Maths and Science. In the other batches teachers explain in Hindi and English, and notes give Hindi terms next to the English ones.", hi: "हाँ। कक्षा 10 में मैथ्स और साइंस के अलग UP Board हिंदी मीडियम बैच हैं। बाकी बैचों में टीचर हिंदी और इंग्लिश दोनों में समझाते हैं, और नोट्स में इंग्लिश के साथ हिंदी शब्द भी होते हैं।" }],
    [{ en: "Can we pay the fee in instalments?", hi: "क्या फीस किस्तों में दे सकते हैं?" }, { en: "Yes. {pct}% at admission and the rest in equal parts every 30 days. Paying a full-session fee at once saves {disc}.", hi: "हाँ। एडमिशन पर {pct}% और बाकी हर 30 दिन में बराबर किस्तों में। पूरे सेशन की फीस एक साथ देने पर {disc} की बचत।" }],
    [{ en: "What if my child misses a class?", hi: "बच्चा क्लास मिस कर दे तो?" }, { en: "Notes for that class go on the batch WhatsApp group the same evening, and the topic can be asked in the Sunday doubt class.", hi: "उस क्लास के नोट्स उसी शाम बैच के WhatsApp ग्रुप पर आ जाते हैं, और रविवार की डाउट क्लास में वो टॉपिक पूछ सकते हैं।" }],
    [{ en: "How will we know attendance and marks?", hi: "हाज़िरी और मार्क्स कैसे पता चलेंगे?" }, { en: "In the student portal on this website, with the parent's mobile and the enrolment ID. Attendance is marked in every class and test marks go up within a week.", hi: "इसी वेबसाइट के स्टूडेंट पोर्टल में, पेरेंट के मोबाइल और एनरोलमेंट ID से। हर क्लास में हाज़िरी लगती है और टेस्ट के मार्क्स एक हफ्ते में आ जाते हैं।" }],
    [{ en: "Can my child switch between offline and online?", hi: "क्या ऑफलाइन से ऑनलाइन बदल सकते हैं?" }, { en: "Yes, within the same course if the other batch has a seat. Any fee difference is adjusted in the next instalment.", hi: "हाँ, उसी कोर्स में अगर दूसरे बैच में सीट हो। फीस का फर्क अगली किस्त में एडजस्ट हो जाता है।" }],
    [{ en: "How many students are in a batch?", hi: "एक बैच में कितने स्टूडेंट होते हैं?" }, { en: "Every batch shows its seats: 15 in the computer lab, 18 to 24 in most classes, 30 to 40 in revision and online batches.", hi: "हर बैच की सीटें लिखी हैं: कंप्यूटर लैब में 15, ज़्यादातर क्लास में 18 से 24, रिवीज़न और ऑनलाइन बैच में 30 से 40।" }],
    [{ en: "Is there a refund if we change our mind?", hi: "मन बदल जाए तो पैसे वापस मिलेंगे?" }, { en: "Full refund before the batch starts. The rest is on the Fees and rules page.", hi: "बैच शुरू होने से पहले पूरा रिफंड। बाकी नियम \"फीस और नियम\" पेज पर।" }]
  ];
  var POL = [
    [{ en: "Fees and instalments", hi: "फीस और किस्तें" }, { en: "The fee is per course for the batch length shown. Instalments: {pct}% at admission, the rest in equal parts every 30 days. A receipt is sent for every payment. No late fee for 7 days after a due date; after that, ₹100 per week.", hi: "फीस हर कोर्स की, बैच की अवधि के लिए है। किस्तें: एडमिशन पर {pct}%, बाकी हर 30 दिन में बराबर हिस्सों में। हर पेमेंट की रसीद मिलती है। तारीख के बाद 7 दिन तक कोई लेट फीस नहीं; उसके बाद ₹100 प्रति हफ्ता।" }],
    [{ en: "Refunds", hi: "रिफंड" }, { en: "Before the batch starts: full refund. In the first 2 weeks of classes: the fee paid minus the weeks attended and notes given. After 2 weeks: no refund, but you can move to another batch or course. Refunds go back to the same UPI or bank account within 7 working days.", hi: "बैच शुरू होने से पहले: पूरा रिफंड। क्लास के पहले 2 हफ्तों में: जमा फीस में से अटेंड किए हफ्ते और नोट्स घटाकर। 2 हफ्ते बाद: रिफंड नहीं, पर दूसरे बैच या कोर्स में जा सकते हैं। रिफंड 7 वर्किंग दिनों में उसी UPI या बैंक अकाउंट में।" }],
    [{ en: "Changing batch", hi: "बैच बदलना" }, { en: "One free change per session within the same course, if the other batch has a seat. Ask at the office or on WhatsApp.", hi: "उसी कोर्स में सेशन में एक बार बैच फ्री में बदल सकते हैं, अगर दूसरे बैच में सीट हो। ऑफिस में या WhatsApp पर बताएं।" }],
    [{ en: "Missed classes and leave", hi: "छुट्टी और मिस हुई क्लास" }, { en: "Tell the batch teacher on WhatsApp. Missed classes are not refunded or carried forward; notes are shared and doubts are taken on Sunday.", hi: "बैच टीचर को WhatsApp पर बताएं। मिस हुई क्लास का पैसा वापस या आगे नहीं जुड़ता; नोट्स मिल जाते हैं और डाउट रविवार को।" }],
    [{ en: "Demo classes", hi: "डेमो क्लास" }, { en: "One free class per course, booked in advance on this site or by phone. Parents can meet the teacher after the class.", hi: "हर कोर्स की एक क्लास फ्री, इस साइट से या फोन पर पहले बुक करें। क्लास के बाद पेरेंट टीचर से मिल सकते हैं।" }],
    [{ en: "Online classes", hi: "ऑनलाइन क्लास" }, { en: "The class link comes on WhatsApp 15 minutes before the class. Camera on during tests. Recordings are kept for 7 days.", hi: "क्लास का लिंक क्लास से 15 मिनट पहले WhatsApp पर आता है। टेस्ट में कैमरा ऑन रखें। रिकॉर्डिंग 7 दिन तक रहती है।" }],
    [{ en: "In class", hi: "क्लास में" }, { en: "Phones on silent and in the bag. After two warnings parents are called.", hi: "फोन साइलेंट पर और बैग में। दो बार टोकने के बाद पेरेंट्स को बुलाया जाता है।" }]
  ];

  /* ---------- helpers ---------- */
  function clsName(c) { return c === "skill" || c === "other" ? t("cls_other") : t("cls_n", { n: c }); }
  function courseTitle(c) { return tx(c.title); }
  function timeRange(b) { return S.t12(b.t) + (L === "hi" ? " से " : " to ") + S.t12(S.tEnd(b.t, b.m)); }
  function typeLabel(b) { return t("type_" + b.type); }
  function boardLabel(b, c) { return c.cls === "skill" ? "" : b.board === "UP" ? t("up_hindi") : t("both_boards"); }
  function startLabel(b) { return b.started ? t("running", { d: fmt(b.start) }) : t("starts", { d: fmt(b.start, { wd: true }) }); }
  function seatText(b) { if (b.left <= 0) return t("full"); if (b.left <= 3) return t("few_left", { n: b.left }); return t("seats_left", { n: b.left }); }
  function seatCls(b) { return b.left <= 0 ? "seat seat--full" : b.left <= 3 ? "seat seat--few" : "seat"; }
  function visible(b) { return b.state !== "hidden" && !b.ended; }
  function batchesOf(cid) { return S.data().batches.filter(function (b) { return b.c === cid && visible(b); }); }
  function planInfo(b) { var set = S.data().set, sc = S.schedule(b.fee, "inst", b.type, S.TODAY, set); return { n: sc.length, first: sc[0].amt, each: sc.length > 1 ? sc[1].amt : 0 }; }
  function nextClass(b) { var now = new Date(), mins = now.getHours() * 60 + now.getMinutes(), p = b.t.split(":"), st = +p[0] * 60 + +p[1], o0 = Math.max(0, S.diff(b.start)); for (var o = o0; o < o0 + 14; o++) { var d = S.off(o); if (o === 0 && mins >= st) continue; if (S.meetsOn(b, d)) return d; } return b.start; }
  function img(id, alt, w, h, lazy, cls) { return '<img' + (cls ? ' class="' + cls + '"' : "") + ' src="' + S.img(id, 800) + '" alt="' + esc(alt) + '" width="' + (w || 800) + '" height="' + (h || 450) + '"' + (lazy === false ? "" : ' loading="lazy"') + ' decoding="async">'; }
  function validPhone(p) { var d = S.digits(p); if (d.length === 12 && d.indexOf("91") === 0) d = d.slice(2); return /^[6-9]\d{9}$/.test(d) ? d : ""; }
  function fmtPhone(d) { return d.slice(0, 5) + " " + d.slice(5); }
  function note(msg) { var n = $("#note"); n.textContent = msg; n.classList.add("show"); clearTimeout(note.tm); note.tm = setTimeout(function () { n.classList.remove("show"); }, 4200); }
  function draft() { try { return JSON.parse(sessionStorage.getItem("sopaan.draft")) || {}; } catch (e) { return {}; } }
  function setDraft(d) { try { sessionStorage.setItem("sopaan.draft", JSON.stringify(d)); } catch (e) {} }
  function field(id, label, input, err) { return '<div class="fld" id="w-' + id + '"><label for="' + id + '">' + label + "</label>" + input + '<p class="fld__err" id="e-' + id + '" hidden></p></div>'; }
  function setErr(id, msg) { var w = $("#w-" + id), e = $("#e-" + id), i = $("#" + id); if (!w) return; w.classList.toggle("bad", !!msg); if (e) { e.textContent = msg || ""; e.hidden = !msg; } if (i) { if (msg) { i.setAttribute("aria-invalid", "true"); i.setAttribute("aria-describedby", "e-" + id); } else { i.removeAttribute("aria-invalid"); i.removeAttribute("aria-describedby"); } } }
  function clsOptions(sel, withOther) { var o = '<option value="">' + t("choose") + "</option>"; ["9", "10", "11", "12"].forEach(function (c) { o += '<option value="' + c + '"' + (sel === c ? " selected" : "") + ">" + t("cls_n", { n: c }) + "</option>"; }); if (withOther) o += '<option value="other"' + (sel === "other" ? " selected" : "") + ">" + t("cls_other") + "</option>"; return o; }
  function statusSteps(e) {
    var order = ["new", "verified", "added", "started"], idx = order.indexOf(e.status);
    if (e.status === "cancelled") return '<p class="pill pill--bad">' + t("s_cancelled") + "</p>";
    return '<ol class="track">' + order.map(function (s, i) { return '<li class="' + (i < idx ? "done" : i === idx ? "now" : "") + '"' + (i === idx ? ' aria-current="step"' : "") + '><span class="track__n">' + (i < idx ? '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>' : i + 1) + '</span><span>' + t("s_" + s) + "</span></li>"; }).join("") + "</ol>";
  }

  /* ---------- views ---------- */
  var V = {};

  V.home = function () {
    var c = S.data(), set = c.set;
    var soon = c.batches.filter(function (b) { return visible(b) && !b.started; }).sort(function (a, b) { return a.start < b.start ? -1 : 1; }).slice(0, 4);
    var tiles = ["9", "10", "11", "12", "skill"].map(function (k) {
      var cs = S.COURSES.filter(function (x) { return x.cls === k; }), bs = c.batches.filter(function (b) { return visible(b) && b.course.cls === k; });
      var min = Math.min.apply(null, bs.map(function (b) { return b.fee; }));
      var subj = cs.map(function (x) { return t(x.subj); }).filter(function (v, i, a) { return a.indexOf(v) === i; }).join(" · ");
      return '<li><a class="tile" href="#/courses/' + k + '"><span class="tile__n">' + (k === "skill" ? "+" : k) + '</span><span class="tile__b"><b>' + (k === "skill" ? t("cls_skill") : t("cls_n", { n: k })) + "</b><span>" + subj + '</span><span class="tile__m">' + t("n_batches", { n: bs.length }) + " · " + t("from_fee", { x: money(min) }) + "</span></span></a></li>";
    }).join("");
    var pub = c.ann.filter(function (a) { return a.pub; }).slice(0, 2);
    var faq = FAQ.slice(0, 4).map(faqItem).join("");
    app.innerHTML =
      '<section class="hero"><div class="wrap hero__in">' +
        '<div class="hero__txt"><p class="eyebrow">' + t("hero_eye") + "</p>" +
        "<h1 tabindex=\"-1\">" + t("hero_a") + ' <span class="hl">' + t("hero_b") + "</span></h1>" +
        '<p class="lead">' + t("hero_p") + "</p>" +
        '<div class="btns"><a class="btn btn--gold" href="#/courses">' + t("btn_batches") + '</a><a class="btn btn--ghost" href="#/demo">' + t("btn_demo") + "</a></div></div>" +
        '<figure class="hero__ph">' + img("1571260899304-425eee4c7efc", "Students in a classroom with notebooks", 800, 533, false) + "</figure>" +
      "</div></section>" +
      '<section class="wrap soon"><div class="nb nb--lift"><h2 class="nb__h">' + t("soon_h") + "</h2>" +
        '<table class="tbl"><thead><tr><th scope="col">' + t("th_batch") + '</th><th scope="col">' + t("th_when") + '</th><th scope="col">' + t("th_seats") + "</th></tr></thead><tbody>" +
        soon.map(function (b) { return '<tr><td><a href="#/course/' + b.c + '"><b class="code">' + b.id + "</b><span>" + esc(courseTitle(b.course)) + "</span></a></td><td>" + t(b.days) + "<br>" + S.t12(b.t) + '<br><span class="muted">' + t("starts", { d: fmt(b.start) }) + '</span></td><td><span class="' + seatCls(b) + '">' + b.left + "</span></td></tr>"; }).join("") +
        '</tbody></table><a class="more" href="#/courses">' + t("soon_all") + " &rarr;</a></div></section>" +
      '<section class="wrap sec"><h2>' + t("classes_h") + '</h2><ul class="tiles">' + tiles + "</ul></section>" +
      '<section class="sec sec--tint"><div class="wrap"><h2>' + t("steps_h") + '</h2><ol class="stair">' +
        [1, 2, 3].map(function (n) { return '<li><span class="stair__n">' + n + "</span><div><h3>" + t("st" + n + "_h") + "</h3><p>" + t("st" + n + "_p") + "</p></div></li>"; }).join("") +
        '</ol><div class="btns"><a class="btn btn--navy" href="#/demo">' + t("btn_demo") + "</a></div></div></section>" +
      '<section class="wrap sec"><div class="nb"><h2 class="nb__h">' + t("inc_h") + '</h2><ul class="ruled">' + [1, 2, 3, 4, 5].map(function (n) { return "<li>" + t("inc" + n) + "</li>"; }).join("") + "</ul></div></section>" +
      (pub.length ? '<section class="wrap sec"><h2>' + t("notice_h") + '</h2><div class="notices">' + pub.map(noticeCard).join("") + "</div></section>" : "") +
      '<section class="wrap sec"><h2>' + t("teach_h") + '</h2><ul class="teachers">' + Object.keys(S.TEACHERS).map(teacherCard).join("") + "</ul></section>" +
      visitBlock(set) +
      '<section class="wrap sec"><h2>' + t("faq_h") + '</h2><div class="faq">' + faq + '</div><p><a class="more" href="#/faq">' + t("faq_all") + " &rarr;</a></p></section>";
  };

  function room(r) { return L === "hi" ? r.replace("Room", "रूम").replace("Computer lab", "कंप्यूटर लैब").replace("Online", "ऑनलाइन") : r; }
  function an(a) { return L === "hi" && a.hi ? a.hi : a; }
  function hrs(set) { var en = S.DEF_HOURS || [], hi = ["सोम से शनि, सुबह 7:00 से रात 9:00 बजे", "रविवार, सुबह 9:00 से दोपहर 1:00 बजे (टेस्ट और डाउट क्लास)"]; return [set.hours1, set.hours2].map(function (h, i) { return esc(L === "hi" && h === en[i] ? hi[i] : h); }).join("<br>"); }
  function noticeCard(a) { var x = an(a); return '<article class="notice nb"><p class="notice__d">' + fmt(a.date, { wd: true }) + "</p><h3>" + esc(x.title) + "</h3><p>" + esc(x.body) + "</p></article>"; }
  function teacherCard(k) { var x = S.TEACHERS[k], ini = x.name.split(" ").map(function (p) { return p[0]; }).join(""); return '<li class="teacher nb"><span class="mono" aria-hidden="true">' + ini + '</span><div><h3>' + esc(x.name) + '</h3><p class="teacher__q">' + esc(x.qual) + "</p><p>" + tx(x.role) + '</p><p class="muted">' + tx(x.note) + "</p></div></li>"; }
  function faqItem(f) { var set = S.data().set; return "<details><summary>" + tx(f[0]) + "</summary><p>" + tx(f[1]).replace("{pct}", set.pct).replace("{disc}", money(set.disc)) + "</p></details>"; }
  function visitBlock(set) {
    return '<section class="sec sec--navy" id="visit"><div class="wrap visit"><div><h2>' + t("visit_h") + '</h2><p class="addr"><span class="tag tag--gold">' + t("addr_label") + "</span><br>" + t("addr") + "</p>" +
      "<h3>" + t("hours_h") + '</h3><p class="hours">' + hrs(set) + "</p>" +
      '<div class="btns"><button class="btn btn--wa" type="button" data-wa>' + waIcon() + t("wa_btn") + '</button><button class="btn btn--ghost" type="button" data-call>' + t("call_btn") + "</button></div></div>" +
      "<div><h3>" + t("areas_h") + '</h3><ul class="areas">' + ["Aliganj", "Kapoorthala", "Mahanagar", "Nirala Nagar", "Jankipuram", "Vikas Nagar", "Puraniya", "Daliganj"].map(function (a) { return "<li>" + a + "</li>"; }).join("") + '</ul><p class="muted-on">' + t("areas_on") + "</p></div></div></section>";
  }
  function waIcon() { return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8.8 8.2c.3-.6.6-.6.9-.6h.5c.2 0 .4 0 .6.5l.7 1.6c.1.2 0 .4-.1.6l-.5.6c-.1.1-.2.3 0 .5.6 1 1.4 1.8 2.5 2.4.2.1.4.1.5 0l.6-.7c.2-.2.3-.2.6-.1l1.5.7c.3.1.4.2.4.4 0 .5-.2 1.2-.8 1.5-.5.3-1.3.5-3.3-.4a8.5 8.5 0 0 1-3.6-3.6c-.8-1.5-.6-2.6-.5-2.8z" fill="currentColor"/></svg>'; }

  /* ----- courses ----- */
  var F = { cls: "all", subj: "any", board: "any", mode: "any", days: "any", sort: "start", view: "list" };
  V.courses = function (p) {
    if (p[0]) F.cls = p[0];
    var sel = function (id, label, opts, val) { return '<div class="fld fld--sm"><label for="' + id + '">' + label + '</label><select id="' + id + '" data-f="' + id.slice(2) + '">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === val ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select></div>"; };
    app.innerHTML = '<section class="wrap page"><h1 tabindex="-1">' + t("courses_h") + '</h1><p class="lead-sm">' + t("courses_p") + "</p>" +
      '<div class="filters"><div class="chips" role="group" aria-label="' + t("f_class") + '">' +
      [["all", t("all")], ["9", "9"], ["10", "10"], ["11", "11"], ["12", "12"], ["skill", t("skills")]].map(function (o) { return '<button type="button" class="chip" data-cls="' + o[0] + '" aria-pressed="' + (F.cls === o[0]) + '">' + (o[0] === "all" || o[0] === "skill" ? o[1] : t("cls_n", { n: o[1] })) + "</button>"; }).join("") + "</div>" +
      '<div class="fgrid">' +
      sel("f-subj", t("f_subject"), [["any", t("any")], ["maths", t("maths")], ["science", t("science")], ["physics", t("physics")], ["chemistry", t("chemistry")], ["english", t("english")], ["computer", t("computer")]], F.subj) +
      sel("f-board", t("f_board"), [["any", t("any")], ["CBSE", t("cbse")], ["UP", t("up")]], F.board) +
      sel("f-mode", t("f_mode"), [["any", t("any")], ["off", t("off")], ["on", t("on")]], F.mode) +
      sel("f-days", t("f_days"), [["any", t("any")], ["MWF", t("MWF")], ["TTS", t("TTS")], ["SS", t("SS")]], F.days) +
      sel("f-sort", t("sort"), [["start", t("sort_start")], ["fee", t("sort_fee")], ["seats", t("sort_seats")]], F.sort) +
      '</div><div class="seg" role="group" aria-label="' + t("view") + '"><button type="button" data-view="list" aria-pressed="' + (F.view === "list") + '">' + t("view_list") + '</button><button type="button" data-view="tt" aria-pressed="' + (F.view === "tt") + '">' + t("view_tt") + "</button></div></div>" +
      '<p class="count" id="count" aria-live="polite"></p><div id="results"></div></section>';
    $$(".chip[data-cls]").forEach(function (b) { b.addEventListener("click", function () { F.cls = b.dataset.cls; $$(".chip[data-cls]").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); history.replaceState(null, "", "#/courses" + (F.cls === "all" ? "" : "/" + F.cls)); results(); }); });
    $$("select[data-f]").forEach(function (s) { s.addEventListener("change", function () { F[s.dataset.f] = s.value; results(); }); });
    $$(".seg button[data-view]").forEach(function (b) { b.addEventListener("click", function () { F.view = b.dataset.view; $$(".seg button[data-view]").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); results(); }); });
    results();
  };
  function matchB(b) {
    var c = b.course;
    if (!visible(b)) return false;
    if (F.cls !== "all" && c.cls !== F.cls) return false;
    if (F.subj !== "any" && c.subj !== F.subj) return false;
    if (F.board === "CBSE" && (b.board === "UP" || c.cls === "skill")) return false;
    if (F.board === "UP" && c.cls === "skill") return false;
    if (F.mode !== "any" && b.mode !== F.mode) return false;
    if (F.days !== "any" && b.days !== F.days) return false;
    return true;
  }
  function results() {
    var bs = S.data().batches.filter(matchB), byC = {};
    bs.forEach(function (b) { (byC[b.c] = byC[b.c] || []).push(b); });
    var cs = S.COURSES.filter(function (c) { return byC[c.id]; });
    var key = function (c) { var l = byC[c.id]; if (F.sort === "fee") return Math.min.apply(null, l.map(function (b) { return b.fee; })); if (F.sort === "seats") return -Math.max.apply(null, l.map(function (b) { return b.left; })); return Math.min.apply(null, l.map(function (b) { return b.left > 0 ? Math.max(0, S.diff(b.start)) : 999; })); };
    cs.sort(function (a, b) { return key(a) - key(b); });
    $("#count").textContent = t("results", { n: cs.length, b: bs.length });
    var r = $("#results");
    if (!bs.length) { r.innerHTML = '<div class="empty nb"><p>' + t("none") + '</p><button class="btn btn--line" type="button" id="clr">' + t("clear") + "</button></div>"; $("#clr").onclick = function () { F = { cls: "all", subj: "any", board: "any", mode: "any", days: "any", sort: F.sort, view: F.view }; location.hash = "#/courses"; V.courses([]); }; return; }
    if (F.view === "tt") { r.innerHTML = ttGrid(bs); return; }
    r.innerHTML = '<div class="clist">' + cs.map(function (c) {
      var l = byC[c.id].slice().sort(function (a, b) { return a.start < b.start ? -1 : 1; });
      return '<article class="cc nb"><a class="cc__img" href="#/course/' + c.id + '" tabindex="-1" aria-hidden="true">' + img(c.img, "", 800, 450) + '</a><div class="cc__b"><p class="cc__meta">' + (c.cls === "skill" ? t("cls_other") : clsName(c.cls)) + " · " + esc(S.TEACHERS[c.t].name) + "</p>" +
        '<h2 class="cc__h"><a href="#/course/' + c.id + '">' + esc(courseTitle(c)) + "</a></h2>" +
        '<ul class="brows">' + l.map(function (b) { return '<li><a href="#/course/' + c.id + "#b-" + b.id + '"><span class="brows__c"><b class="code">' + b.id + "</b>" + (b.board === "UP" ? '<span class="tag">' + t("up_hindi") + "</span>" : "") + '</span><span class="brows__w">' + t(b.days) + " · " + timeRange(b) + '</span><span class="brows__m">' + t(b.mode) + " · " + startLabel(b) + '</span><span class="brows__f"><b>' + money(b.fee) + '</b><span class="' + seatCls(b) + '">' + seatText(b) + "</span></span></a></li>"; }).join("") + "</ul>" +
        '<a class="btn btn--line btn--sm" href="#/course/' + c.id + '">' + t("view_course") + "</a></div></article>";
    }).join("") + "</div>";
  }
  function ttGrid(bs) {
    var times = bs.map(function (b) { return b.t; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).sort();
    var cols = ["MWF", "TTS", "SS"];
    return '<div class="ttwrap"><table class="ttg"><caption class="sr">' + t("view_tt") + '</caption><thead><tr><th scope="col">' + t("time") + "</th>" + cols.map(function (c) { return '<th scope="col">' + t(c) + "</th>"; }).join("") + "</tr></thead><tbody>" +
      times.map(function (tm) { return '<tr><th scope="row">' + S.t12(tm) + "</th>" + cols.map(function (c) { var here = bs.filter(function (b) { return b.t === tm && b.days === c; }); return "<td>" + here.map(function (b) { return '<a class="slot slot--' + b.course.subj + (b.mode === "on" ? " slot--on" : "") + '" href="#/course/' + b.c + "#b-" + b.id + '"><b>' + b.id + "</b><span>" + esc(courseTitle(b.course)) + "</span><span>" + (b.mode === "on" ? t("on") : room(b.room)) + "</span></a>"; }).join("") + "</td>"; }).join("") + "</tr>"; }).join("") +
      "</tbody></table></div>";
  }

  /* ----- course detail ----- */
  V.course = function (p) {
    var c = S.CMAP[p[0]]; if (!c) return V.notfound();
    var bs = batchesOf(c.id).sort(function (a, b) { return a.start < b.start ? -1 : 1; }), th = S.TEACHERS[c.t], set = S.data().set;
    var main = bs.filter(function (b) { return b.type !== "revision"; })[0] || bs[0];
    var rel = S.COURSES.filter(function (x) { return x.id !== c.id && x.cls === c.cls; });
    if (rel.length < 2) rel = rel.concat(S.COURSES.filter(function (x) { return x.id !== c.id && x.subj === c.subj && rel.indexOf(x) < 0; }));
    rel = rel.slice(0, 3);
    var pi = main ? planInfo(main) : null;
    app.innerHTML = '<article class="wrap page detail">' +
      '<nav class="crumb" aria-label="Breadcrumb"><a href="#/courses">' + t("nav_courses") + '</a> / <a href="#/courses/' + c.cls + '">' + (c.cls === "skill" ? t("skills") : clsName(c.cls)) + "</a></nav>" +
      '<figure class="detail__ph">' + img(c.img, courseTitle(c), 800, 450, false) + "</figure>" +
      '<h1 tabindex="-1">' + esc(courseTitle(c)) + "</h1>" +
      '<p class="detail__meta">' + (c.cls === "skill" ? t("cls_other") : t("both_boards")) + " · " + t("taught_by") + " " + esc(th.name) + "</p>" +
      '<p class="lead-sm">' + tx(c.short) + "</p>" +
      '<div class="btns"><a class="btn btn--gold" href="#b-list">' + t("batches_h") + " (" + bs.length + ')</a><a class="btn btn--line" href="#/demo/' + c.id + '">' + t("btn_demo") + "</a></div>" +
      '<section class="sec" id="b-list"><h2>' + t("batches_h") + "</h2>" + (bs.length ? bs.map(batchCard).join("") : '<p class="empty nb">' + t("none") + "</p>") + "</section>" +
      '<section class="sec"><div class="nb"><h2 class="nb__h">' + t("covers_h") + '</h2><ol class="ruled ruled--num">' + c.units.map(function (u) { return "<li>" + esc(u) + "</li>"; }).join("") + "</ol>" +
        (bs.some(function (b) { return b.type === "revision"; }) ? '<p class="muted small">' + t("type_revision") + ": " + t("inc_rev") + "</p>" : "") + "</div></section>" +
      '<section class="sec"><div class="nb"><h2 class="nb__h">' + t("includes_h") + '</h2><ul class="ruled">' + (c.cls === "skill" ? "<li>" + t("inc_skill") + "</li><li>" + t("inc5") + "</li>" : [1, 2, 3, 4, 5].map(function (n) { return "<li>" + t("inc" + n) + "</li>"; }).join("")) + "</ul></div></section>" +
      (main ? '<section class="sec"><div class="nb"><h2 class="nb__h">' + t("fee_h") + " · " + main.id + '</h2><table class="tbl tbl--fee"><tbody>' +
        "<tr><th scope=\"row\">" + t("full_pay") + "</th><td><b>" + money(main.fee - (main.type === "session" ? set.disc : 0)) + "</b>" + (main.type === "session" ? ' <span class="tag tag--ok">' + t("save_x", { x: money(set.disc) }) + "</span>" : "") + "</td></tr>" +
        "<tr><th scope=\"row\">" + t("inst_pay", { n: pi.n }) + "</th><td><b>" + money(main.fee) + "</b><br><span class=\"muted\">" + t("first_now", { x: money(pi.first) }) + ", " + t("then_x", { x: money(pi.each) }) + "</span></td></tr></tbody></table></div></section>" : "") +
      '<section class="sec"><h2>' + t("taught_by") + '</h2><ul class="teachers">' + teacherCard(c.t) + "</ul></section>" +
      '<section class="sec"><h2>' + t("related_h") + '</h2><ul class="rel">' + rel.map(function (x) { var l = batchesOf(x.id); return '<li><a class="relc nb" href="#/course/' + x.id + '">' + img(x.img, "", 800, 450) + "<b>" + esc(courseTitle(x)) + "</b><span>" + t("n_batches", { n: l.length }) + (l.length ? " · " + t("from_fee", { x: money(Math.min.apply(null, l.map(function (b) { return b.fee; }))) }) : "") + "</span></a></li>"; }).join("") + "</ul></section>" +
      "</article>";
    $$("a[href='#b-list']").forEach(function (a) { a.addEventListener("click", function (ev) { ev.preventDefault(); $("#b-list").scrollIntoView({ behavior: "smooth" }); }); });
    var anchor = location.hash.split("#")[2];
    if (anchor) { var el = document.getElementById(anchor); if (el) setTimeout(function () { el.scrollIntoView(); el.classList.add("flash"); }, 30); }
  };
  function batchCard(b) {
    var pi = planInfo(b), seats = "";
    for (var i = 0; i < b.seats; i++) seats += "<i" + (i < b.taken ? ' class="on"' : "") + "></i>";
    return '<div class="bc nb" id="b-' + b.id + '"><div class="bc__top"><b class="code code--lg">' + b.id + '</b><span class="tag">' + typeLabel(b) + "</span>" + (b.board === "UP" ? '<span class="tag tag--gold">' + t("up_hindi") + "</span>" : "") + "</div>" +
      '<dl class="bc__dl"><div><dt>' + t("days") + "</dt><dd>" + t(b.days) + "</dd></div><div><dt>" + t("time") + "</dt><dd>" + timeRange(b) + "</dd></div><div><dt>" + t("mode") + "</dt><dd>" + t(b.mode) + (b.mode === "off" ? " · " + room(b.room) : "") + "</dd></div><div><dt>" + t("starts_h") + "</dt><dd>" + startLabel(b) + "</dd></div></dl>" +
      '<div class="bc__seats"><div class="benches" aria-hidden="true">' + seats + '</div><span class="' + seatCls(b) + '">' + seatText(b) + "</span></div>" +
      '<div class="bc__fee"><b>' + money(b.fee) + "</b><span>" + t("or_inst", { n: pi.n, x: money(pi.first) }) + "</span></div>" +
      '<div class="btns">' + (b.left > 0 ? '<a class="btn btn--gold" href="#/enrol/start/' + b.id + '">' + t("enrol_btn") + "</a>" : '<span class="btn btn--off" aria-disabled="true">' + t("full") + "</span>") + '<a class="btn btn--line" href="#/demo/' + b.c + '">' + t("demo_short") + "</a></div></div>";
  }

  /* ----- demo class ----- */
  V.demo = function (p) {
    document.body.classList.add("no-wa");
    var set = S.data().set, days = [], o = 1;
    while (days.length < 6) { var d = S.off(o++); if (S.parse(d).getDay() !== 0) days.push(d); }
    var slots = set.slots.slice().sort();
    var pre = p[0] && S.CMAP[p[0]] ? p[0] : "";
    app.innerHTML = '<section class="wrap page narrow"><h1 tabindex="-1">' + t("demo_h") + '</h1><p class="lead-sm">' + t("demo_p") + "</p>" +
      '<form id="dform" class="form" novalidate><p class="form__err" id="ferr" role="alert" hidden></p>' +
      '<fieldset class="nb part"><legend><span class="pnum">1</span>' + t("d1") + "</legend>" +
        field("d-course", t("course"), '<select id="d-course"><option value="">' + t("choose") + "</option>" + S.COURSES.map(function (c) { return '<option value="' + c.id + '"' + (c.id === pre ? " selected" : "") + ">" + esc(courseTitle(c)) + "</option>"; }).join("") + "</select>") + "</fieldset>" +
      '<fieldset class="nb part"><legend><span class="pnum">2</span>' + t("d2") + "</legend>" +
        '<div class="fld" id="w-d-day"><p class="lbl" id="l-day">' + t("day") + '</p><div class="rchips" role="radiogroup" aria-labelledby="l-day">' + days.map(function (d, i) { return '<label class="rchip"><input type="radio" name="dday" value="' + d + '"' + (i === 0 ? ' id="d-day"' : "") + '><span><b>' + S.WD[L][S.parse(d).getDay()] + "</b>" + fmt(d) + "</span></label>"; }).join("") + '</div><p class="fld__err" id="e-d-day" hidden></p></div>' +
        '<div class="fld" id="w-d-time"><p class="lbl" id="l-time">' + t("time") + '</p><div class="rchips" role="radiogroup" aria-labelledby="l-time">' + slots.map(function (s, i) { return '<label class="rchip"><input type="radio" name="dtime" value="' + s + '"' + (i === 0 ? ' id="d-time"' : "") + "><span><b>" + S.t12(s) + "</b></span></label>"; }).join("") + '</div><p class="fld__err" id="e-d-time" hidden></p></div></fieldset>' +
      '<fieldset class="nb part"><legend><span class="pnum">3</span>' + t("d3") + "</legend>" +
        field("d-name", t("f_name"), '<input id="d-name" autocomplete="name" maxlength="60">') +
        field("d-phone", t("f_phone"), '<input id="d-phone" type="tel" inputmode="numeric" autocomplete="tel" maxlength="14" placeholder="98000 0XXXX">') +
        field("d-cls", t("f_cls"), '<select id="d-cls">' + clsOptions("", true) + "</select>") + "</fieldset>" +
      '<button class="btn btn--gold btn--block" type="submit">' + t("confirm_demo") + "</button></form></section>";
    var cs = $("#d-course"), cl = $("#d-cls");
    function syncCls() { var c = S.CMAP[cs.value]; if (c && !cl.value) cl.value = c.cls === "skill" ? "other" : c.cls; }
    cs.addEventListener("change", syncCls); syncCls();
    $("#dform").addEventListener("submit", function (ev) {
      ev.preventDefault();
      var day = ($("input[name=dday]:checked") || {}).value, tm = ($("input[name=dtime]:checked") || {}).value, name = $("#d-name").value.trim(), ph = validPhone($("#d-phone").value), ok = true;
      [["d-course", !cs.value && t("err_course")], ["d-day", !day && t("err_day")], ["d-time", !tm && t("err_time")], ["d-name", name.length < 2 && t("err_name")], ["d-phone", !ph && t("err_phone")], ["d-cls", !cl.value && t("err_cls")]].forEach(function (x) { setErr(x[0], x[1]); if (x[1]) ok = false; });
      var fe = $("#ferr"); fe.hidden = ok; fe.textContent = ok ? "" : t("fix");
      if (!ok) { var first = $(".fld.bad input, .fld.bad select"); if (first) first.focus(); return; }
      var c = S.CMAP[cs.value];
      var id = S.addDemo({ type: "demo", name: name, phone: fmtPhone(ph), cls: cl.value, course: c.id, date: day, time: tm, status: "Booked", src: "Website" });
      if (window.demoKit) window.demoKit.notifyOwner({ title: "New demo class booking", body: name + ", " + c.title.en + ", " + S.fmt(day, { wd: true }) + " " + S.t12(tm) });
      location.hash = "#/demo-done/" + id;
    });
  };
  V["demo-done"] = function (p) {
    var d = S.data().demos.filter(function (x) { return x.id === p[0]; })[0]; if (!d) return V.notfound();
    var c = S.CMAP[d.course];
    app.innerHTML = '<section class="wrap page narrow"><div class="done nb"><span class="done__ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6"/></svg></span>' +
      '<h1 tabindex="-1">' + t("demo_done") + '</h1><p class="bigid"><span>' + t("booking_id") + "</span><b>" + d.id + "</b></p>" +
      '<table class="tbl tbl--kv"><tbody><tr><th scope="row">' + t("course") + "</th><td>" + esc(courseTitle(c)) + '</td></tr><tr><th scope="row">' + t("day") + "</th><td>" + fmt(d.date, { wd: true }) + ", " + S.t12(d.time) + '</td></tr><tr><th scope="row">' + t("student") + "</th><td>" + esc(d.name) + " · " + clsName(d.cls) + '</td></tr><tr><th scope="row">' + t("addr_label") + "</th><td>" + t("addr") + "</td></tr></tbody></table>" +
      "<h2>" + t("bring_h") + "</h2><p>" + t("bring") + "</p><p>" + t("call_conf", { p: esc(d.phone) }) + " " + t("online_note") + "</p>" +
      '<div class="btns"><a class="btn btn--gold" href="#/course/' + c.id + '">' + t("btn_batches") + '</a><a class="btn btn--line" href="#/">' + t("home") + "</a></div></div></section>";
  };

  /* ----- admission (4 steps) ----- */
  V.enrol = function (p) {
    if (p[0] === "start") {
      var b0 = S.batch(p[1]), d0 = draft();
      if (b0) { d0.batch = b0.id; if (!d0.cls) d0.cls = b0.course.cls === "skill" ? "other" : b0.course.cls; if (!d0.board && b0.board === "UP") d0.board = "UP"; }
      setDraft(d0); location.replace("#/enrol/1"); return;
    }
    var step = Math.max(1, Math.min(4, +p[0] || 1)), d = draft();
    var need = !okStudent(d) ? 1 : !okBatch(d) ? 2 : !d.plan ? 3 : 5;
    if (step > need) { location.replace("#/enrol/" + need); return; }
    document.body.classList.add("no-wa");
    var head = '<section class="wrap page narrow enrol"><h1 tabindex="-1">' + t("enrol_h") + '</h1><ol class="prog" aria-label="' + t("step_of", { n: step }) + '">' +
      [1, 2, 3, 4].map(function (n) { return '<li class="' + (n < step ? "done" : n === step ? "now" : "") + '"' + (n === step ? ' aria-current="step"' : "") + '><span class="prog__n">' + n + "</span><span>" + t("step" + n) + "</span></li>"; }).join("") + "</ol>" +
      '<p class="stepof">' + t("step_of", { n: step }) + '</p><form id="eform" class="form" novalidate><p class="form__err" id="ferr" role="alert" hidden></p>';
    var body = "";
    if (step === 1) {
      body = '<fieldset class="nb part"><legend>' + t("step1") + "</legend>" +
        field("e-name", t("f_name"), '<input id="e-name" autocomplete="off" maxlength="60" value="' + esc(d.name || "") + '">') +
        field("e-parent", t("f_parent"), '<input id="e-parent" autocomplete="name" maxlength="60" value="' + esc(d.parent || "") + '">') +
        field("e-phone", t("f_phone"), '<input id="e-phone" type="tel" inputmode="numeric" autocomplete="tel" maxlength="14" placeholder="98000 0XXXX" value="' + esc(d.phone || "") + '">') +
        '<div class="two">' + field("e-cls", t("f_cls"), '<select id="e-cls">' + clsOptions(d.cls || "", true) + "</select>") +
        field("e-board", t("f_board2"), '<select id="e-board"><option value="">' + t("choose") + "</option>" + [["CBSE", "CBSE"], ["UP", "UP Board"], ["other", t("board_other")]].map(function (o) { return '<option value="' + o[0] + '"' + (d.board === o[0] ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select>") + "</div>" +
        field("e-school", t("f_school"), '<input id="e-school" autocomplete="off" maxlength="80" value="' + esc(d.school || "") + '">') + "</fieldset>";
    } else if (step === 2) {
      var all = S.data().batches.filter(function (b) { return visible(b); });
      var first = function (a, b) { return (b.id === d.batch) - (a.id === d.batch); };
      var mine = all.filter(function (b) { return b.course.cls === d.cls && !(d.board === "CBSE" && b.board === "UP"); }).sort(first), skill = all.filter(function (b) { return b.course.cls === "skill"; }).sort(first);
      var picked = d.batch && S.batch(d.batch), warn = picked && mine.concat(skill).indexOf(picked) < 0 ? '<p class="warn">' + t("not_for", { b: picked.id, c: clsName(d.cls) }) + "</p>" : "";
      var group = function (title, list) { return list.length ? '<fieldset class="nb part"><legend>' + title + '</legend><div class="bpick">' + list.map(function (b) { var dis = b.left <= 0 && d.batch !== b.id; return '<label class="bopt' + (dis ? " is-off" : "") + '"><input type="radio" name="bat" value="' + b.id + '"' + (d.batch === b.id ? " checked" : "") + (dis ? " disabled" : "") + '><span class="bopt__b"><span class="bopt__t"><b class="code">' + b.id + "</b> " + esc(courseTitle(b.course)) + "</span><span>" + t(b.days) + " · " + timeRange(b) + "</span><span>" + t(b.mode) + " · " + typeLabel(b) + (b.board === "UP" ? " · " + t("up_hindi") : "") + "</span><span>" + startLabel(b) + '</span><span class="bopt__f"><b>' + money(b.fee) + '</b><span class="' + seatCls(b) + '">' + seatText(b) + "</span></span></span></label>"; }).join("") + "</div></fieldset>" : ""; };
      body = warn + '<div id="w-bat" class="fld"><p class="fld__err" id="e-bat" hidden></p></div>' + (d.cls === "other" ? "" : group(t("batch_for", { c: clsName(d.cls) }), mine)) + group(t("skill_h"), skill);
    } else if (step === 3) {
      var b = S.batch(d.batch), set = S.data().set, full = S.schedule(b.fee, "full", b.type, S.TODAY, set), inst = S.schedule(b.fee, "inst", b.type, S.TODAY, set);
      body = '<fieldset class="nb part"><legend>' + t("step3") + " · " + b.id + '</legend><div class="plans">' +
        '<label class="popt"><input type="radio" name="plan" value="full"' + (d.plan === "full" ? " checked" : "") + '><span><b>' + t("plan_full") + '</b><span class="popt__amt">' + money(full[0].amt) + "</span><span>" + (b.type === "session" ? t("plan_full_p", { x: money(set.disc) }) : t("plan_full_p2")) + "</span></span></label>" +
        '<label class="popt"><input type="radio" name="plan" value="inst"' + (d.plan === "inst" ? " checked" : "") + '><span><b>' + t("plan_inst") + '</b><span class="popt__amt">' + money(inst[0].amt) + ' <small>/ ' + money(b.fee) + "</small></span><span>" + t("plan_inst_p", { n: inst.length, x: money(inst[0].amt) }) + "</span></span></label></div>" +
        '<p class="fld__err" id="e-plan" hidden></p><h3 class="sub">' + t("sched_h") + '</h3><table class="tbl" id="sched"></table></fieldset>';
    } else {
      var b4 = S.batch(d.batch), sc = S.schedule(b4.fee, d.plan, b4.type, S.TODAY, S.data().set);
      body = '<fieldset class="nb part"><legend>' + t("review_h") + '</legend><table class="tbl tbl--kv"><tbody>' +
        '<tr><th scope="row">' + t("student") + "</th><td>" + esc(d.name) + "<br><span class=\"muted\">" + clsName(d.cls) + (d.board && d.board !== "other" ? " · " + (d.board === "UP" ? "UP Board" : d.board) : "") + " · " + esc(d.school) + '</span> <a href="#/enrol/1" class="lnk">' + t("change") + "</a></td></tr>" +
        '<tr><th scope="row">' + t("parent") + "</th><td>" + esc(d.parent) + " · " + esc(d.phone) + "</td></tr>" +
        '<tr><th scope="row">' + t("batch") + '</th><td><b class="code">' + b4.id + "</b> " + esc(courseTitle(b4.course)) + "<br><span class=\"muted\">" + t(b4.days) + " · " + timeRange(b4) + " · " + t(b4.mode) + '</span> <a href="#/enrol/2" class="lnk">' + t("change") + "</a></td></tr>" +
        '<tr><th scope="row">' + t("step3") + "</th><td>" + (d.plan === "full" ? t("full_fee") : t("inst_pay", { n: sc.length })) + ' <a href="#/enrol/3" class="lnk">' + t("change") + "</a></td></tr></tbody></table></fieldset>" +
        '<fieldset class="nb part"><legend>' + t("pay_method") + '</legend><div class="rlist">' + [["upi", t("upi")], ["card", t("card")], ["netb", t("netb")]].map(function (m, i) { return '<label class="ropt"><input type="radio" name="pay" value="' + m[0] + '"' + ((d.pay || "upi") === m[0] ? " checked" : "") + "><span>" + m[1] + "</span></label>"; }).join("") + "</div>" +
        '<p class="demo-note" role="note">Demo: no payment is taken. On your own site this is a real UPI or card payment.</p></fieldset>';
    }
    app.innerHTML = head + body + "</form>" + '<div class="paybar" id="paybar"></div></section>';
    function bar() {
      var dd = draft(), b = dd.batch && S.batch(dd.batch), set = S.data().set, html;
      if (!b) html = '<div class="paybar__s"><span class="muted">' + t("no_batch") + "</span></div>";
      else {
        var plan = dd.plan || "inst", sc = S.schedule(b.fee, plan, b.type, S.TODAY, set), total = sc.reduce(function (a, x) { return a + x.amt; }, 0);
        html = '<div class="paybar__s"><span class="paybar__b"><b class="code">' + b.id + "</b> " + esc(courseTitle(b.course)) + "</span><span>" + t("pay_now") + " <b>" + money(sc[0].amt) + "</b> · " + t("course_fee") + " " + money(total) + (total < b.fee ? ' <span class="tag tag--ok">-' + money(b.fee - total) + "</span>" : "") + "</span></div>";
      }
      var back = step > 1 ? '<button type="button" class="btn btn--line" id="eback">' + t("back") + "</button>" : "";
      var go = step < 4 ? '<button type="submit" form="eform" class="btn btn--gold">' + t("cont") + "</button>" : '<button type="submit" form="eform" class="btn btn--gold">' + t("pay_x", { x: money(S.schedule(b.fee, dd.plan, b.type, S.TODAY, set)[0].amt) }) + "</button>";
      $("#paybar").innerHTML = html + '<div class="paybar__a">' + back + go + "</div>";
      var eb = $("#eback"); if (eb) eb.onclick = function () { if (prevRoute === "#/enrol/" + (step - 1)) history.back(); else location.hash = "#/enrol/" + (step - 1); };
    }
    function schedTable() {
      var dd = draft(), b = S.batch(dd.batch), sc = S.schedule(b.fee, dd.plan || "inst", b.type, S.TODAY, S.data().set);
      $("#sched").innerHTML = "<thead><tr><th scope=\"col\">#</th><th scope=\"col\">" + t("date") + '</th><th scope="col" class="num">' + t("fee") + "</th></tr></thead><tbody>" + sc.map(function (x) { return "<tr><td>" + t("inst_n", { n: x.n }) + "</td><td>" + (x.n === 1 ? t("today") : fmt(x.due, { wd: true })) + '</td><td class="num">' + money(x.amt) + "</td></tr>"; }).join("") + "</tbody>";
    }
    bar();
    if (step === 1) {
      $("#e-cls").addEventListener("change", function () { var bo = $("#e-board"); if ($("#e-cls").value === "other") bo.value = "other"; else if (bo.value === "other") bo.value = ""; });
    }
    if (step === 2) $$("input[name=bat]").forEach(function (r) { r.addEventListener("change", function () { var dd = draft(); dd.batch = r.value; setDraft(dd); setErr("bat", ""); bar(); }); });
    if (step === 3) { schedTable(); $$("input[name=plan]").forEach(function (r) { r.addEventListener("change", function () { var dd = draft(); dd.plan = r.value; setDraft(dd); setErr("plan", ""); schedTable(); bar(); }); }); }
    if (step === 4) $$("input[name=pay]").forEach(function (r) { r.addEventListener("change", function () { var dd = draft(); dd.pay = r.value; setDraft(dd); }); });
    $("#eform").addEventListener("submit", function (ev) {
      ev.preventDefault();
      var dd = draft(), fe = $("#ferr"), ok = true;
      if (step === 1) {
        var v = { name: $("#e-name").value.trim(), parent: $("#e-parent").value.trim(), phone: $("#e-phone").value.trim(), cls: $("#e-cls").value, board: $("#e-board").value, school: $("#e-school").value.trim() };
        var ph = validPhone(v.phone);
        [["e-name", v.name.length < 2 && t("err_name")], ["e-parent", v.parent.length < 2 && t("err_parent")], ["e-phone", !ph && t("err_phone")], ["e-cls", !v.cls && t("err_cls")], ["e-board", !v.board && t("err_board")], ["e-school", v.school.length < 2 && t("err_school")]].forEach(function (x) { setErr(x[0], x[1]); if (x[1]) ok = false; });
        if (ok) { if (ph) v.phone = fmtPhone(ph); for (var k in v) dd[k] = v[k]; setDraft(dd); }
      } else if (step === 2) { ok = okBatch(dd); setErr("bat", ok ? "" : t("err_batch")); }
      else if (step === 3) { ok = !!dd.plan; setErr("plan", ok ? "" : t("err_batch").replace(/batch|बैच/, t("step3"))); }
      fe.hidden = ok; fe.textContent = ok ? "" : t("fix");
      if (!ok) { var first = $(".fld.bad input, .fld.bad select") || $("input[name=bat], input[name=plan]"); if (first) first.focus(); return; }
      if (step < 4) { location.hash = "#/enrol/" + (step + 1); return; }
      pay(dd);
    });
  };
  function okStudent(d) { return d.name && d.parent && validPhone(d.phone) && d.cls && d.board && d.school; }
  function okBatch(d) { var b = d.batch && S.batch(d.batch); if (!b || !visible(b) || b.left <= 0) return false; if (b.course.cls === "skill") return true; return b.course.cls === d.cls && !(d.board === "CBSE" && b.board === "UP"); }
  function pay(d) {
    var b = S.batch(d.batch), sc = S.schedule(b.fee, d.plan, b.type, S.TODAY, S.data().set), m = { upi: "UPI", card: "Card", netb: "Net banking" }[d.pay || "upi"];
    sc[0].paid = true; sc[0].on = S.TODAY; sc[0].mode = m + " (site)";
    var id = S.addEnrol({ name: d.name, parent: d.parent, phone: d.phone, cls: d.cls, board: d.board === "other" ? "" : d.board, school: d.school, area: "", batch: b.id, date: S.TODAY, plan: d.plan, sched: sc, status: "new", src: "Website" });
    if (window.demoKit) window.demoKit.notifyOwner({ title: "New admission", body: d.name + ", " + b.id + " " + b.course.title.en + ", " + money(sc[0].amt) + " paid" });
    try { sessionStorage.removeItem("sopaan.draft"); sessionStorage.setItem("sopaan.portal", id); } catch (e) {}
    location.hash = "#/receipt/" + id;
  }

  /* ----- receipt ----- */
  V.receipt = function (p) {
    var e = S.enrolment(p[0]); if (!e) return V.notfound();
    var b = S.batch(e.batch), c = b.course, first = e.sched[0], next = e.next, nd = nextClass(b);
    var nowStr = new Date(e.at || Date.now());
    app.innerHTML = '<section class="wrap page narrow"><div class="rcpt" id="rcpt">' +
      '<header class="rcpt__h"><div><b>Sopaan Classes</b><span>' + t("addr_label") + ": " + t("addr") + '</span></div><span class="pill pill--ok">' + t("paid_ok") + "</span></header>" +
      '<h1 tabindex="-1">' + t("rcpt_h") + '</h1><p class="bigid"><span>' + t("enrol_id") + "</span><b>" + e.id + "</b></p>" +
      '<p class="rcpt__meta">' + t("rcpt_no") + " R-" + e.id.slice(4) + "-1 · " + t("date") + " " + fmt(e.date, { y: true }) + ", " + nowStr.toTimeString().slice(0, 5) + "</p>" +
      '<table class="tbl tbl--kv"><tbody>' +
      '<tr><th scope="row">' + t("student") + "</th><td>" + esc(e.name) + "</td></tr>" +
      '<tr><th scope="row">' + t("parent") + "</th><td>" + esc(e.parent) + " · " + esc(e.phone) + "</td></tr>" +
      '<tr><th scope="row">' + t("class_board") + "</th><td>" + clsName(e.cls) + (e.board ? " · " + (e.board === "UP" ? "UP Board" : e.board) : "") + " · " + esc(e.school) + "</td></tr>" +
      '<tr><th scope="row">' + t("course") + "</th><td>" + esc(courseTitle(c)) + "</td></tr>" +
      '<tr><th scope="row">' + t("batch") + '</th><td><b class="code">' + b.id + "</b> · " + t(b.days) + " · " + timeRange(b) + "<br>" + t(b.mode) + (b.mode === "off" ? " · " + room(b.room) : "") + "</td></tr>" +
      '<tr><th scope="row">' + (b.started ? t("next_class") : t("first_class")) + "</th><td>" + fmt(nd, { wd: true }) + ", " + S.t12(b.t) + "</td></tr></tbody></table>" +
      '<table class="tbl tbl--money"><tbody>' +
      '<tr><th scope="row">' + t("course_fee") + '</th><td class="num">' + money(b.fee) + "</td></tr>" +
      (e.total < b.fee ? '<tr><th scope="row">' + t("discount") + '</th><td class="num">-' + money(b.fee - e.total) + "</td></tr>" : "") +
      '<tr class="em"><th scope="row">' + t("paid_now") + "<br><span class=\"muted\">" + (e.plan === "full" ? t("full_fee") : t("inst_of", { a: 1, b: e.sched.length })) + " · " + t("via") + " " + esc(first.mode || "UPI") + '</span></th><td class="num">' + money(first.amt) + "</td></tr>" +
      '<tr><th scope="row">' + t("balance") + '</th><td class="num">' + money(e.total - e.paidAmt) + "</td></tr>" +
      '<tr><th scope="row">' + t("next_due") + '</th><td class="num">' + (next ? money(next.amt) + "<br><span class=\"muted\">" + fmt(next.due, { wd: true, y: true }) + "</span>" : t("none_due")) + "</td></tr></tbody></table>" +
      '<p class="demo-note" role="note">Demo: no payment was taken. On your own site this is a real UPI or card payment.</p>' +
      "<h2>" + t("next_h") + '</h2><ol class="stair stair--sm"><li><span class="stair__n">1</span><div><p>' + t("nx1", { n: esc(e.name.split(" ")[0]) }) + '</p></div></li><li><span class="stair__n">2</span><div><p>' + t("nx2", { w: b.started ? t("next_class") : t("first_class"), d: fmt(nd, { wd: true }), t: S.t12(b.t), r: b.mode === "off" ? room(b.room) + ", " + t("addr") : t("on") }) + '</p></div></li><li><span class="stair__n">3</span><div><p>' + t("nx3") + "</p></div></li></ol>" +
      '<div class="btns no-print"><a class="btn btn--gold" href="#/portal" id="toPortal">' + t("open_portal") + '</a><button class="btn btn--line" type="button" onclick="window.print()">' + t("print") + '</button><a class="btn btn--line" href="#/">' + t("home") + "</a></div></div></section>";
    $("#toPortal").addEventListener("click", function () { try { sessionStorage.setItem("sopaan.portal", e.id); } catch (x) {} });
  };

  /* ----- portal ----- */
  var ptab = "tt", pcur = 0;
  V.portal = function () {
    var sid = ""; try { sid = sessionStorage.getItem("sopaan.portal") || ""; } catch (x) {}
    var me = sid && S.enrolment(sid);
    if (!me) { document.title = t("portal_h") + " | Sopaan Classes, Aliganj, Lucknow"; return portalLogin(); }
    var fam = S.family(me.phone).filter(function (e) { return e.name === me.name; });
    fam.sort(function (a, b) { return a.id === me.id ? -1 : b.id === me.id ? 1 : 0; });
    if (pcur >= fam.length) pcur = 0;
    var e = fam[pcur], b = S.batch(e.batch);
    document.title = e.name + " | Sopaan Classes, Aliganj, Lucknow";
    var tabs = [["tt", t("tab_tt")], ["fee", t("tab_fee")], ["att", t("tab_att")], ["marks", t("tab_marks")], ["notice", t("tab_notice")]];
    app.innerHTML = '<section class="wrap page portal"><div class="pt-head nb"><div><p class="eyebrow eyebrow--dark">' + t("portal_h") + '</p><h1 tabindex="-1">' + esc(e.name) + '</h1><p class="muted">' + clsName(e.cls) + (e.board ? " · " + (e.board === "UP" ? "UP Board" : e.board) : "") + " · " + esc(e.school) + '</p></div><button class="btn btn--line btn--sm" type="button" id="logout">' + t("logout") + "</button></div>" +
      (fam.length > 1 ? '<div class="chips" role="group" aria-label="' + t("course") + '">' + fam.map(function (x, i) { return '<button type="button" class="chip" data-i="' + i + '" aria-pressed="' + (i === pcur) + '">' + x.batch + " · " + esc(courseTitle(S.batch(x.batch).course)) + "</button>"; }).join("") + "</div>" : "") +
      '<div class="nb"><h2 class="nb__h">' + t("status_h") + '</h2><p class="small muted">' + t("enrol_id") + " " + e.id + " · " + t("batch") + " " + b.id + "</p>" + statusSteps(e) + "</div>" +
      '<div class="ptabs" role="tablist" aria-label="' + t("portal_h") + '">' + tabs.map(function (x) { return '<button type="button" role="tab" id="tab-' + x[0] + '" aria-controls="panel" aria-selected="' + (ptab === x[0]) + '" tabindex="' + (ptab === x[0] ? 0 : -1) + '" data-tab="' + x[0] + '">' + x[1] + "</button>"; }).join("") + "</div>" +
      '<div class="nb panel" id="panel" role="tabpanel" aria-labelledby="tab-' + ptab + '">' + panel(ptab, e, fam) + "</div></section>";
    $("#logout").onclick = function () { try { sessionStorage.removeItem("sopaan.portal"); } catch (x) {} pcur = 0; V.portal(); };
    $$(".chip[data-i]").forEach(function (c) { c.onclick = function () { pcur = +c.dataset.i; V.portal(); }; });
    var tl = $$("[role=tab]");
    tl.forEach(function (tb, i) {
      tb.onclick = function () { ptab = tb.dataset.tab; V.portal(); var n = $("#tab-" + ptab); if (n) n.focus(); };
      tb.onkeydown = function (ev) { var k = ev.key === "ArrowRight" ? 1 : ev.key === "ArrowLeft" ? -1 : 0; if (!k) return; ev.preventDefault(); var nx = tl[(i + k + tl.length) % tl.length]; nx.click(); };
    });
    var pb = $("#payNext");
    if (pb) pb.onclick = function () {
      var nx = e.next; S.markPaid(nx.key, "UPI (site)");
      if (window.demoKit) window.demoKit.notifyOwner({ title: "Fee paid", body: e.name + ", " + e.batch + ", instalment " + nx.n + ", " + money(nx.amt) });
      V.portal(); note(t("fee_paid_note"));
    };
  };
  function portalLogin() {
    app.innerHTML = '<section class="wrap page narrow"><h1 tabindex="-1">' + t("portal_h") + '</h1><p class="lead-sm">' + t("portal_p") + "</p>" +
      '<form id="pform" class="form nb part" novalidate><p class="form__err" id="ferr" role="alert" hidden></p>' +
      field("p-phone", t("f_phone"), '<input id="p-phone" type="tel" inputmode="numeric" autocomplete="tel" maxlength="14" placeholder="98000 0XXXX">') +
      field("p-id", t("f_eid"), '<input id="p-id" autocomplete="off" maxlength="12" placeholder="SOP-0000" autocapitalize="characters">') +
      '<button class="btn btn--gold btn--block" type="submit">' + t("login") + '</button><button class="btn btn--line btn--block" type="button" id="psample">' + t("sample") + "</button></form>" +
      '<div class="pt-preview">' + img("1606326608606-aa0b62935f2b", "A test answer sheet being filled in", 800, 450) + "</div></section>";
    $("#psample").onclick = function () { $("#p-phone").value = "98000 00427"; $("#p-id").value = "SOP-4127"; $("#pform").requestSubmit(); };
    $("#pform").addEventListener("submit", function (ev) {
      ev.preventDefault();
      var ph = validPhone($("#p-phone").value), id = $("#p-id").value.trim().toUpperCase(), e = S.enrolment(id);
      setErr("p-phone", ph ? "" : t("err_phone"));
      var ok = ph && e && S.digits(e.phone) === ph;
      var fe = $("#ferr"); fe.hidden = !!ok; fe.textContent = ok ? "" : (ph ? t("bad_login") : t("fix"));
      if (!ok) { (ph ? $("#p-id") : $("#p-phone")).focus(); return; }
      try { sessionStorage.setItem("sopaan.portal", e.id); } catch (x) {}
      pcur = 0; ptab = "tt"; V.portal();
    });
  }
  function panel(tab, e, fam) {
    var b = S.batch(e.batch);
    if (tab === "tt") {
      var nd = nextClass(b), rows = [1, 2, 3, 4, 5, 6, 0].map(function (wd) {
        var cls = fam.filter(function (x) { return x.status !== "cancelled" && S.DAYS[S.batch(x.batch).days].indexOf(wd) >= 0; }).map(function (x) { return S.batch(x.batch); }).sort(function (a, c) { return a.t < c.t ? -1 : 1; });
        return '<tr><th scope="row">' + S.WDL[L][wd] + "</th><td>" + (cls.length ? cls.map(function (x) { return '<span class="ttl"><b>' + timeRange(x) + "</b> " + esc(courseTitle(x.course)) + ' <span class="muted">' + x.id + " · " + (x.mode === "on" ? t("on") : room(x.room)) + "</span></span>"; }).join("") : '<span class="muted">-</span>') + "</td></tr>";
      }).join("");
      return '<p class="callout"><b>' + (b.started ? t("next_class") : t("first_class")) + ":</b> " + fmt(nd, { wd: true }) + ", " + S.t12(b.t) + " · " + esc(courseTitle(b.course)) + '</p><table class="tbl tbl--week"><tbody>' + rows + "</tbody></table>";
    }
    if (tab === "fee") {
      return fam.map(function (x) {
        var bb = S.batch(x.batch), nx = x.next;
        return '<h3 class="sub">' + bb.id + " · " + esc(courseTitle(bb.course)) + '</h3><table class="tbl"><thead><tr><th scope="col">#</th><th scope="col">' + t("date") + '</th><th scope="col" class="num">' + t("fee") + '</th><th scope="col">' + t("status") + "</th></tr></thead><tbody>" +
          x.sched.map(function (i) { var od = !i.paid && S.diff(i.due) < 0; return "<tr><td>" + i.n + "</td><td>" + fmt(i.due, { y: S.parse(i.due).getFullYear() !== new Date().getFullYear() }) + '</td><td class="num">' + money(i.amt) + "</td><td>" + (i.paid ? '<span class="pill pill--ok">' + t("fee_paid") + "</span>" : od ? '<span class="pill pill--bad">' + t("overdue") + "</span>" : '<span class="pill">' + t("fee_due") + "</span>") + "</td></tr>"; }).join("") +
          '</tbody><tfoot><tr><th scope="row" colspan="2">' + t("total_fee") + '</th><td class="num">' + money(x.total) + '</td><td></td></tr><tr><th scope="row" colspan="2">' + t("balance") + '</th><td class="num">' + money(x.total - x.paidAmt) + "</td><td></td></tr></tfoot></table>" +
          (nx && x === e ? '<p class="callout">' + t("next_due") + ": <b>" + money(nx.amt) + "</b> · " + fmt(nx.due, { wd: true }) + '</p><button class="btn btn--gold" type="button" id="payNext">' + t("pay_inst", { x: money(nx.amt) }) + '</button><p class="demo-note" role="note">Demo: no payment is taken. On your own site this is a real UPI or card payment.</p>' : !nx ? '<p class="muted">' + t("no_dues") + "</p>" : "");
      }).join("");
    }
    if (tab === "att") {
      return fam.map(function (x) {
        var bb = S.batch(x.batch), a = S.attendance(x);
        if (!a.held) return '<h3 class="sub">' + bb.id + " · " + esc(courseTitle(bb.course)) + '</h3><p class="muted">' + t("att_none", { d: fmt(nextClass(bb), { wd: true }) }) + "</p>";
        return '<h3 class="sub">' + bb.id + " · " + esc(courseTitle(bb.course)) + '</h3><div class="att"><p class="att__pct"><b>' + a.pct + '%</b><span>' + t("att_of", { p: a.present, h: a.held }) + '</span></p><div><p class="small muted">' + t("last_n", { n: a.last.length }) + '</p><ul class="dots">' + a.last.map(function (r) { return '<li class="' + (r.p ? "p" : "a") + '" title="' + fmt(r.d) + '"><span class="sr">' + fmt(r.d) + ": </span>" + (r.p ? "P" : "A") + '<small aria-hidden="true">' + S.parse(r.d).getDate() + "</small></li>"; }).join("") + "</ul></div></div>";
      }).join("");
    }
    if (tab === "marks") {
      return fam.map(function (x) {
        var bb = S.batch(x.batch), m = S.marks(x);
        return '<h3 class="sub">' + bb.id + " · " + esc(courseTitle(bb.course)) + "</h3>" + (m.length ? '<table class="tbl"><thead><tr><th scope="col">' + t("date") + '</th><th scope="col">' + t("test") + '</th><th scope="col" class="num">' + t("marks") + "</th></tr></thead><tbody>" + m.map(function (r) { var pc = Math.round(r.got * 100 / r.max); return "<tr><td>" + fmt(r.d) + "</td><td>" + esc(r.topic) + '<span class="mbar" aria-hidden="true"><i style="width:' + pc + '%"></i></span></td><td class="num"><b>' + r.got + "</b>/" + r.max + "</td></tr>"; }).join("") + "</tbody></table>" : '<p class="muted">' + t("marks_none") + "</p>");
      }).join("");
    }
    var ids = fam.map(function (x) { return x.batch; });
    var list = S.data().ann.filter(function (a) { return a.to === "all" || ids.indexOf(a.to) >= 0; });
    return list.length ? list.map(function (a) { return '<article class="notice"><p class="notice__d">' + fmt(a.date, { wd: true }) + " · " + (a.to === "all" ? t("for_all") : a.to) + "</p><h3>" + esc(an(a).title) + "</h3><p>" + esc(an(a).body) + "</p></article>"; }).join("") : '<p class="muted">' + t("notice_none") + "</p>";
  }

  /* ----- about / faq / policies ----- */
  V.about = function () {
    app.innerHTML = '<section class="wrap page"><h1 tabindex="-1">' + t("about_h") + '</h1><p class="lead-sm">' + t("about_p") + "</p>" +
      '<figure class="detail__ph">' + img("1434030216411-0b793f4b4173", "A student writing notes in a notebook", 800, 533) + "</figure>" +
      '<section class="sec"><h2>' + t("how_h") + '</h2><ol class="stair stair--sm">' + [1, 2, 3, 4, 5].map(function (n) { return '<li><span class="stair__n">' + n + "</span><div><p>" + t("how" + n) + "</p></div></li>"; }).join("") + "</ol></section>" +
      '<section class="sec"><div class="nb"><h2 class="nb__h">' + t("centre_h") + "</h2><p>" + t("centre_p") + "</p></div></section>" +
      '<section class="sec"><h2>' + t("teach_h") + '</h2><ul class="teachers">' + Object.keys(S.TEACHERS).map(teacherCard).join("") + "</ul></section>" +
      '<div class="btns"><a class="btn btn--gold" href="#/courses">' + t("btn_batches") + '</a><a class="btn btn--line" href="#/demo">' + t("btn_demo") + "</a></div></section>" + visitBlock(S.data().set);
  };
  V.faq = function () { app.innerHTML = '<section class="wrap page narrow"><h1 tabindex="-1">' + t("faq_page") + '</h1><div class="faq">' + FAQ.map(faqItem).join("") + "</div></section>" + visitBlock(S.data().set); };
  V.policies = function () {
    var set = S.data().set;
    app.innerHTML = '<section class="wrap page narrow"><h1 tabindex="-1">' + t("pol_h") + "</h1>" + POL.map(function (p) { return '<section class="nb pol"><h2 class="nb__h">' + tx(p[0]) + "</h2><p>" + tx(p[1]).replace("{pct}", set.pct) + "</p></section>"; }).join("") + "</section>";
  };
  V.notfound = function () { app.innerHTML = '<section class="wrap page narrow"><h1 tabindex="-1">' + t("not_found") + '</h1><a class="btn btn--gold" href="#/">' + t("go_home") + "</a></section>"; };

  /* ---------- shell ---------- */
  function shell() {
    document.documentElement.lang = L === "hi" ? "hi" : "en";
    $$("[data-t]").forEach(function (n) { n.textContent = t(n.dataset.t); });
    var lb = $("#lang"); lb.textContent = t("lang_btn"); lb.setAttribute("lang", L === "hi" ? "en" : "hi"); lb.setAttribute("aria-label", t("lang_aria"));
    var set = S.data().set;
    $("#ftr").innerHTML = '<div class="wrap ftr__in"><div><p class="ftr__brand"><b>Sopaan</b> Classes</p><p>' + t("addr_label") + ": " + t("addr") + "</p><p>" + hrs(set) + "</p></div>" +
      '<nav aria-label="' + t("footer_links") + '"><ul>' + [["#/courses", "nav_courses"], ["#/demo", "nav_demo"], ["#/enrol/1", "nav_enrol"], ["#/portal", "nav_portal"], ["#/about", "nav_about"], ["#/faq", "nav_faq"], ["#/policies", "nav_pol"]].map(function (x) { return '<li><a href="' + x[0] + '">' + t(x[1]) + "</a></li>"; }).join("") + "</ul></nav>" +
      '<p class="ftr__note">' + t("sample_biz") + "</p></div>";
  }
  var prevRoute = "", curRoute = "";
  function route(first) {
    var h = location.hash || "#/";
    if (h.indexOf("#/") !== 0) return;
    prevRoute = curRoute; curRoute = h;
    var parts = h.slice(2).split("#")[0].split("/"), r = parts[0] || "home";
    document.body.classList.remove("no-wa");
    closeMenu();
    (V[r] || V.notfound)(parts.slice(1));
    $$("#nav a").forEach(function (a) { var on = a.dataset.r === r || (r === "course" && a.dataset.r === "courses") || (r === "demo-done" && a.dataset.r === "demo") || (r === "receipt" && a.dataset.r === "portal"); if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    var h1 = $("#app h1"); document.title = (h1 && r !== "home" ? h1.textContent + " | " : "") + "Sopaan Classes, Aliganj, Lucknow";
    if (!first && h.indexOf("#b-") < 0) { window.scrollTo(0, 0); if (h1) h1.focus({ preventScroll: true }); }
  }
  function closeMenu() { var n = $("#nav"), b = $("#menuBtn"); if (n) n.classList.remove("open"); if (b) b.setAttribute("aria-expanded", "false"); }

  document.addEventListener("click", function (ev) {
    var w = ev.target.closest("[data-wa], #wa"); if (w) { ev.preventDefault(); note("On your own site this opens your WhatsApp."); return; }
    var c = ev.target.closest("[data-call]"); if (c) { ev.preventDefault(); note("On your own site this calls your office number."); }
  });
  $("#menuBtn").addEventListener("click", function () { var n = $("#nav"), open = !n.classList.contains("open"); n.classList.toggle("open", open); this.setAttribute("aria-expanded", open); });
  document.addEventListener("keydown", function (ev) { if (ev.key === "Escape") closeMenu(); });
  $("#lang").addEventListener("click", function () { L = L === "en" ? "hi" : "en"; try { localStorage.setItem("sopaan.lang", L); } catch (e) {} shell(); route(true); });
  window.addEventListener("hashchange", function () { route(false); });
  window.addEventListener("storage", function (e) { if (e.key === "sopaan.v1" && /portal|courses|course/.test(location.hash)) route(true); });
  shell(); route(true);
})();
