/* Neythal Physio & Dental (sample business): customer site. Hash routes, English / Tamil, booking, receipt, My appointments. */
(function () {
  'use strict';
  var N = window.ND, esc = N.esc, ic = N.icon, C = N.CLINIC;
  var LANG = N.load('lang', 'en') === 'ta' ? 'ta' : 'en';
  var view = document.getElementById('view');

  /* ---------------- words ---------------- */
  var T = {
    en: {
      home: 'Home', treatments: 'Treatments', doctors: 'Doctors', my: 'My appointments', about: 'About', faq: 'FAQ', policies: 'Policies',
      book: 'Book appointment', bookShort: 'Book appointment', menu: 'Menu', brandSub: 'Physio & Dental · Velachery', whatsapp: 'WhatsApp', call: 'Call',
      heroEyebrow: 'Physiotherapy and dental clinic, Velachery',
      heroTitle: 'Book a physio or dental visit in a minute',
      heroSub: 'See the free 30-minute slots for each doctor, pick one and get your confirmation straight away. Physiotherapy home visits in nearby areas.',
      seeTreatments: 'Treatments and fees', nextFree: 'Next free slot', noFree: 'No free slot in the next 2 weeks',
      deptTitle: 'Two departments, one front desk', physio: 'Physiotherapy', dental: 'Dental care', seeAll: 'See all',
      howTitle: 'How booking works',
      how1t: 'Choose the doctor and treatment', how1d: 'Each treatment page shows what happens, the usual number of sessions and the fee.',
      how2t: 'Pick a free 30-minute slot', how2d: 'Only free slots can be picked, so there is no double booking and no waiting for a callback.',
      how3t: 'Get your confirmation', how3d: 'Add it to your calendar, pay the consultation fee now or at the clinic, and reschedule online if plans change.',
      doctorsTitle: 'Doctors', homeVisitTitle: 'Physiotherapy at home',
      homeVisitSub: 'For patients who find it hard to travel. A home visit takes an hour of the physiotherapist’s day including travel, so there is a charge by area on top of the session fee.',
      feesTitle: 'Fees at a glance', consultFee: 'Consultation fee', visitTitle: 'Location and hours', sampleAddr: 'Sample address',
      hours: 'Hours', sundayClosed: 'Sunday closed', directions: 'Directions', faqTitle: 'Common questions', allFaq: 'All questions',
      trTitle: 'Treatments and fees', trSub: 'The number of sessions is decided by the doctor after the first assessment. The ranges below are typical, not a promise.',
      all: 'All', homeOnly: 'Home visit available', sort: 'Sort by', sortRec: 'Suggested', sortFee: 'Fee: low to high', sortVisits: 'Fewer visits first',
      shown: '{n} treatments', noMatch: 'No treatment matches these filters.', clinicVisit: 'At the clinic', homeVisit: 'Home visit',
      sessions: '{a} to {b} sessions', visitsN: '{a} to {b} visits', oneVisit: '1 visit', nextFreeShort: 'Next free', details: 'Details',
      fee: 'Fee', sessionsL: 'Visits', eachVisit: 'Each visit', doctorL: 'Doctor', expect: 'What to expect', included: 'Included', bring: 'Please bring',
      options: 'Fee by type', avail: 'Free slots in the next 3 days', tapSlot: 'Tap a time to start booking with it.', related: 'Related treatments',
      bookThis: 'Book this treatment', more: '+{n} more', paused: 'Online booking for this treatment is paused. Please call or WhatsApp the clinic.',
      quals: 'Qualifications', langs: 'Languages', days: 'Days and hours', treats: 'Sees patients for', bookWith: 'Book with {name}', profile: 'Profile',
      step1: 'Doctor and treatment', step2: 'Date and time', step3: 'Patient details', step4: 'Review and pay', stepOf: 'Step {n} of 4',
      chooseDoc: 'Choose a doctor', chooseTr: 'What is the visit for?', visitType: 'Where should the visit be?',
      homeVisitD: 'The physiotherapist comes to your home. Charge by area.', area: 'Your area', areaPick: 'Choose your area',
      areaMissing: 'Area not listed? WhatsApp us to check.', pickDate: 'Pick a date', pickTime: 'Pick a free time',
      free: 'Free', booked: 'Booked', selected: 'Selected', blocked: 'Not available', past: 'Closed', short: 'Clinic only', yours: 'Your slot',
      morning: 'Morning', afternoon: 'Afternoon and evening', lunch: 'Lunch break', freeN: 'free',
      closedSun: 'The clinic is closed on Sundays.', docOff: '{name} does not see patients on this day.', docLeave: '{name} is on leave on this day.',
      noSlotsDay: 'No free slots left on this day. Please try another date.', homeRule: 'A home visit needs two free slots in a row (visit and travel). Slots marked “Clinic only” are too short.',
      closedLbl: 'Closed', leaveLbl: 'Leave', offLbl: 'Not in', fullLbl: 'Full', nFree: '{n} free',
      name: 'Patient’s full name', phone: 'Mobile number', phoneHint: 'Confirmation and reminders go to this number.', age: 'Age',
      gender: 'Gender (optional)', female: 'Female', male: 'Male', other: 'Prefer not to say', who: 'Booking for', self: 'Myself', family: 'A family member',
      reason: 'What is the problem? (optional)', reasonHint: 'One line is enough. It helps the doctor prepare.', addr: 'Home address for the visit', addrHint: 'House or flat number, street and a landmark.',
      errName: 'Please enter the patient’s name.', errPhone: 'Enter a 10-digit mobile number.', errAge: 'Enter the age in years.',
      errAddr: 'Enter the address with a landmark.', errArea: 'Choose your area for the home visit.', errTr: 'Choose what the visit is for.', errSlot: 'Pick a free time to continue.',
      next: 'Next', back: 'Back', summary: 'Your booking',
      payNowT: 'Pay {amt} now', payNowD: 'By UPI or card. Your slot is confirmed straight away.', payClinic: 'Pay at the clinic', payClinicD: 'Cash, UPI or card when you come in.',
      payClinicHome: 'Pay at the visit', payClinicHomeD: 'Cash or UPI to the physiotherapist at your home.',
      method: 'Pay with', upi: 'UPI app', card: 'Debit or credit card',
      confirmPay: 'Pay {amt} and confirm', confirmBook: 'Confirm appointment', processing: 'Processing…',
      consult: 'Consultation fee', followup: 'Follow-up visit: no consultation fee', homeCharge: 'Home visit charge ({area})',
      treatFee: 'Treatment fee', treatFeeD: 'Paid at the visit, after the doctor explains the plan', payNowL: 'To pay now', payLaterL: 'To pay at the visit',
      slotGone: 'Sorry, that slot was just taken. Please pick another time.', policyAgree: 'By confirming you agree to the', policyLink: 'reschedule and cancellation policy',
      change: 'Change', welcomeBack: 'Welcome back. Follow-up visits have no consultation fee.',
      doneTitle: 'Your appointment is booked', doneSub: 'Show this booking ID at the front desk.', bookingId: 'Booking ID', patient: 'Patient',
      when: 'Date and time', where: 'Visit', paidOnline: 'Paid online', payAtVisit: 'To pay at the visit', status: 'Status',
      nextSteps: 'What happens next', ns1: 'You get a reminder the evening before your visit.', ns2: 'Please come 10 minutes early and bring any reports or X-rays.',
      ns2home: 'The physiotherapist calls you 30 minutes before reaching your home.', ns3: 'Need to change it? Reschedule or cancel online up to 2 hours before.',
      addCal: 'Add to calendar', reschedule: 'Reschedule', cancel: 'Cancel', track: 'Track this appointment', rescheduleOrCancel: 'Reschedule or cancel',
      myTitle: 'My appointments', mySub: 'Enter the mobile number you booked with to see your upcoming and past visits.', find: 'Show my appointments',
      sample: 'Use the sample patient', upcoming: 'Upcoming', pastV: 'Past and cancelled', docsT: 'Exercise plans and prescriptions',
      noneFound: 'No appointments found for this number.', noUpcoming: 'No upcoming appointments.', open: 'Open', exercise: 'Exercise plan', rx: 'Prescription',
      changeNumber: 'Use another number', forNum: 'Appointments for {p}', cancelTitle: 'Cancel this appointment?', keep: 'Keep it', cancelYes: 'Yes, cancel',
      cancelRefund: 'The {amt} you paid online goes back to the same UPI or card in 5 to 7 working days.', cancelledMsg: 'Your appointment is cancelled.',
      tooLate: 'Less than 2 hours to go. Please call the clinic to change this appointment.',
      movedByClinic: 'The clinic moved this appointment. The time above is the new time.',
      reTitle: 'Reschedule', reSub: 'Pick a new free slot with {doc}. Your current slot is marked “Your slot”.', current: 'Current slot', newSlot: 'New slot',
      saveRe: 'Move my appointment', reDone: 'Done. Your appointment is now on {when}.', stBooked: 'Booked', stConfirmed: 'Confirmed by clinic', stChecked: 'Checked in', stDone: 'Visit done',
      missed: 'Missed visit', cancelledSt: 'Cancelled', print: 'Print or save as PDF', backMy: 'Back to my appointments',
      aboutTitle: 'About the clinic', howVisit: 'How a visit works', facilities: 'The clinic', faqPage: 'Questions and answers', policiesTitle: 'Clinic policies',
      notFound: 'This page was not found.', goHome: 'Go to the home page', firstConsult: 'First consultation', notSure: 'Not sure? Choose this.',
      perVisitHome: 'plus home visit charge'
    },
    ta: {
      home: 'முகப்பு', treatments: 'சிகிச்சைகள்', doctors: 'டாக்டர்கள்', my: 'என் appointments', about: 'எங்களைப் பற்றி', faq: 'கேள்வி பதில்', policies: 'விதிமுறைகள்',
      book: 'Appointment புக் செய்ய', bookShort: 'புக் செய்ய', menu: 'மெனு', brandSub: 'பிசியோ & பல் கிளினிக் · வேளச்சேரி', whatsapp: 'WhatsApp', call: 'Call',
      heroEyebrow: 'வேளச்சேரியில் பிசியோதெரபி & பல் கிளினிக்',
      heroTitle: 'Physio அல்லது பல் டாக்டர் appointment, ஒரே நிமிடத்தில்',
      heroSub: 'ஒவ்வொரு டாக்டருக்கும் காலியாக உள்ள 30 நிமிட slot-களைப் பாருங்க, ஒன்றைத் தேர்ந்தெடுங்க, உடனே confirmation கிடைக்கும். அருகிலுள்ள பகுதிகளுக்கு physio home visit வசதியும் உண்டு.',
      seeTreatments: 'சிகிச்சைகள் & கட்டணம்', nextFree: 'அடுத்த காலி slot', noFree: 'அடுத்த 2 வாரங்களில் காலி slot இல்லை',
      deptTitle: 'இரண்டு பிரிவுகள், ஒரே இடம்', physio: 'பிசியோதெரபி', dental: 'பல் சிகிச்சை', seeAll: 'எல்லாம் பார்க்க',
      howTitle: 'புக்கிங் எப்படி?',
      how1t: 'டாக்டர் & சிகிச்சையைத் தேர்ந்தெடுங்க', how1d: 'ஒவ்வொரு சிகிச்சையிலும் என்ன நடக்கும், பொதுவாக எத்தனை sessions, கட்டணம் எல்லாம் இருக்கு.',
      how2t: 'காலியான 30 நிமிட slot-ஐத் தேர்ந்தெடுங்க', how2d: 'காலி slot-களை மட்டுமே தேர்வு செய்ய முடியும். Double booking இல்லை, call-க்காகக் காத்திருக்கவும் வேண்டாம்.',
      how3t: 'உடனே confirmation', how3d: 'Calendar-ல் சேர்க்கலாம், consultation fee-ஐ இப்போதோ கிளினிக்கிலோ கட்டலாம், தேவைப்பட்டால் online-லேயே நேரத்தை மாற்றலாம்.',
      doctorsTitle: 'டாக்டர்கள்', homeVisitTitle: 'வீட்டுக்கே வந்து physiotherapy',
      homeVisitSub: 'பயணம் செய்ய கஷ்டமாக இருப்பவர்களுக்கு. பயண நேரம் சேர்த்து ஒரு மணி நேரம் ஆகும், அதனால் session கட்டணத்துடன் உங்கள் பகுதிக்கான கட்டணமும் உண்டு.',
      feesTitle: 'கட்டணங்கள் ஒரே பார்வையில்', consultFee: 'Consultation கட்டணம்', visitTitle: 'முகவரி & நேரம்', sampleAddr: 'மாதிரி முகவரி',
      hours: 'நேரம்', sundayClosed: 'ஞாயிறு விடுமுறை', directions: 'வழி காட்டு', faqTitle: 'பொதுவான கேள்விகள்', allFaq: 'எல்லா கேள்விகளும்',
      trTitle: 'சிகிச்சைகள் & கட்டணம்', trSub: 'எத்தனை sessions தேவை என்பதை முதல் பரிசோதனைக்குப் பிறகு டாக்டர் சொல்வார். கீழே உள்ளவை பொதுவான அளவுகள் மட்டுமே.',
      all: 'எல்லாம்', homeOnly: 'Home visit உண்டு', sort: 'வரிசைப்படுத்த', sortRec: 'பரிந்துரை', sortFee: 'கட்டணம்: குறைவு முதல்', sortVisits: 'குறைந்த visits முதல்',
      shown: '{n} சிகிச்சைகள்', noMatch: 'இந்த filter-க்கு சிகிச்சை இல்லை.', clinicVisit: 'கிளினிக்கில்', homeVisit: 'Home visit',
      sessions: '{a} முதல் {b} sessions', visitsN: '{a} முதல் {b} visits', oneVisit: '1 visit', nextFreeShort: 'அடுத்த காலி', details: 'விவரம்',
      fee: 'கட்டணம்', sessionsL: 'Visits', eachVisit: 'ஒரு visit நேரம்', doctorL: 'டாக்டர்', expect: 'என்ன நடக்கும்', included: 'இதில் அடங்கும்', bring: 'கொண்டு வர வேண்டியவை',
      options: 'வகைப்படி கட்டணம்', avail: 'அடுத்த 3 நாட்களில் காலி slots', tapSlot: 'ஒரு நேரத்தைத் தட்டினால் அதோடு புக்கிங் தொடங்கும்.', related: 'தொடர்புடைய சிகிச்சைகள்',
      bookThis: 'இதற்கு புக் செய்ய', more: '+{n} இன்னும்', paused: 'இந்த சிகிச்சைக்கு online booking தற்போது இல்லை. கிளினிக்குக்கு call அல்லது WhatsApp செய்யுங்க.',
      quals: 'படிப்பு', langs: 'பேசும் மொழிகள்', days: 'நாட்கள் & நேரம்', treats: 'பார்க்கும் சிகிச்சைகள்', bookWith: '{name}-இடம் புக் செய்ய', profile: 'Profile',
      step1: 'டாக்டர் & சிகிச்சை', step2: 'தேதி & நேரம்', step3: 'நோயாளி விவரம்', step4: 'சரிபார்த்து pay செய்ய', stepOf: 'படி {n} / 4',
      chooseDoc: 'டாக்டரைத் தேர்ந்தெடுங்க', chooseTr: 'எதற்காக visit?', visitType: 'Visit எங்கே?',
      homeVisitD: 'Physiotherapist உங்கள் வீட்டுக்கே வருவார். பகுதிக்கேற்ப கட்டணம்.', area: 'உங்கள் பகுதி', areaPick: 'பகுதியைத் தேர்ந்தெடுங்க',
      areaMissing: 'உங்கள் பகுதி இல்லையா? WhatsApp-ல் கேளுங்க.', pickDate: 'தேதியைத் தேர்ந்தெடுங்க', pickTime: 'காலியான நேரத்தைத் தேர்ந்தெடுங்க',
      free: 'காலி', booked: 'புக் ஆனது', selected: 'தேர்வு', blocked: 'கிடைக்காது', past: 'முடிந்தது', short: 'கிளினிக் மட்டும்', yours: 'உங்கள் slot',
      morning: 'காலை', afternoon: 'மதியம் & மாலை', lunch: 'மதிய இடைவேளை', freeN: 'காலி',
      closedSun: 'ஞாயிறு அன்று கிளினிக் விடுமுறை.', docOff: 'இந்த நாளில் {name} இல்லை.', docLeave: 'இந்த நாளில் {name} விடுப்பில் இருக்கிறார்.',
      noSlotsDay: 'இந்த நாளில் காலி slot இல்லை. வேறு தேதியைப் பாருங்க.', homeRule: 'Home visit-க்கு அடுத்தடுத்து இரண்டு காலி slots வேண்டும் (visit + பயணம்). “கிளினிக் மட்டும்” என்ற slot-கள் போதாது.',
      closedLbl: 'விடுமுறை', leaveLbl: 'விடுப்பு', offLbl: 'இல்லை', fullLbl: 'நிரம்பியது', nFree: '{n} காலி',
      name: 'நோயாளியின் முழு பெயர்', phone: 'மொபைல் எண்', phoneHint: 'Confirmation & reminder இந்த எண்ணுக்கு வரும்.', age: 'வயது',
      gender: 'பாலினம் (விருப்பம்)', female: 'பெண்', male: 'ஆண்', other: 'சொல்ல விரும்பவில்லை', who: 'யாருக்காக?', self: 'எனக்கு', family: 'குடும்பத்தினருக்கு',
      reason: 'என்ன பிரச்சனை? (விருப்பம்)', reasonHint: 'ஒரு வரி போதும். டாக்டர் தயாராக உதவும்.', addr: 'Visit-க்கான வீட்டு முகவரி', addrHint: 'வீடு / flat எண், தெரு, அடையாளம்.',
      errName: 'நோயாளியின் பெயரை எழுதுங்க.', errPhone: '10 இலக்க மொபைல் எண்ணை எழுதுங்க.', errAge: 'வயதை எழுதுங்க.',
      errAddr: 'அடையாளத்துடன் முகவரியை எழுதுங்க.', errArea: 'Home visit-க்கு பகுதியைத் தேர்ந்தெடுங்க.', errTr: 'Visit எதற்கு என்று தேர்ந்தெடுங்க.', errSlot: 'தொடர ஒரு காலி நேரத்தைத் தேர்ந்தெடுங்க.',
      next: 'அடுத்து', back: 'பின்செல்', summary: 'உங்கள் booking',
      payNowT: '{amt} இப்போதே pay செய்ய', payNowD: 'UPI அல்லது card மூலம். Slot உடனே உறுதி.', payClinic: 'கிளினிக்கில் pay செய்ய', payClinicD: 'வரும்போது cash, UPI அல்லது card.',
      payClinicHome: 'Visit-ல் pay செய்ய', payClinicHomeD: 'வீட்டில் physiotherapist-இடம் cash அல்லது UPI.',
      method: 'எதில் pay?', upi: 'UPI app', card: 'Debit / Credit card',
      confirmPay: '{amt} pay செய்து உறுதி செய்', confirmBook: 'Appointment-ஐ உறுதி செய்', processing: 'செயலாக்கம்…',
      consult: 'Consultation கட்டணம்', followup: 'Follow-up visit: consultation கட்டணம் இல்லை', homeCharge: 'Home visit கட்டணம் ({area})',
      treatFee: 'சிகிச்சை கட்டணம்', treatFeeD: 'டாக்டர் திட்டத்தை விளக்கிய பின், visit-ல் செலுத்தலாம்', payNowL: 'இப்போது செலுத்த', payLaterL: 'Visit-ல் செலுத்த',
      slotGone: 'மன்னிக்கவும், அந்த slot இப்போதுதான் புக் ஆனது. வேறு நேரம் தேர்ந்தெடுங்க.', policyAgree: 'உறுதி செய்வதன் மூலம் இவற்றை ஏற்கிறீர்கள்:', policyLink: 'reschedule & cancellation விதிமுறைகள்',
      change: 'மாற்ற', welcomeBack: 'மீண்டும் வருக. Follow-up visit-க்கு consultation கட்டணம் இல்லை.',
      doneTitle: 'உங்கள் appointment புக் ஆகிவிட்டது', doneSub: 'இந்த booking ID-ஐ reception-ல் காட்டுங்க.', bookingId: 'Booking ID', patient: 'நோயாளி',
      when: 'தேதி & நேரம்', where: 'Visit', paidOnline: 'Online-ல் செலுத்தியது', payAtVisit: 'Visit-ல் செலுத்த', status: 'நிலை',
      nextSteps: 'அடுத்து என்ன?', ns1: 'Visit-க்கு முந்தைய நாள் மாலை reminder வரும்.', ns2: '10 நிமிடம் முன்னதாக வாருங்க. Reports அல்லது X-ray இருந்தால் கொண்டு வாருங்க.',
      ns2home: 'வீட்டுக்கு வருவதற்கு 30 நிமிடம் முன் physiotherapist call செய்வார்.', ns3: 'மாற்ற வேண்டுமா? 2 மணி நேரம் முன்பு வரை online-லேயே நேரம் மாற்றலாம் அல்லது ரத்து செய்யலாம்.',
      addCal: 'Calendar-ல் சேர்', reschedule: 'நேரம் மாற்ற', cancel: 'ரத்து செய்', track: 'Appointment நிலையைப் பார்க்க', rescheduleOrCancel: 'நேரம் மாற்ற / ரத்து செய்ய',
      myTitle: 'என் appointments', mySub: 'புக் செய்த மொபைல் எண்ணை எழுதுங்க. வரவிருக்கும் & முந்தைய visits தெரியும்.', find: 'என் appointments காட்டு',
      sample: 'மாதிரி நோயாளியைப் பயன்படுத்த', upcoming: 'வரவிருக்கும்', pastV: 'முடிந்தவை, ரத்தானவை', docsT: 'பயிற்சி திட்டம் & மருந்துச் சீட்டு',
      noneFound: 'இந்த எண்ணுக்கு appointments இல்லை.', noUpcoming: 'வரவிருக்கும் appointments இல்லை.', open: 'திற', exercise: 'பயிற்சி திட்டம்', rx: 'மருந்துச் சீட்டு',
      changeNumber: 'வேறு எண்', forNum: '{p} எண்ணுக்கான appointments', cancelTitle: 'இந்த appointment-ஐ ரத்து செய்யவா?', keep: 'வேண்டாம்', cancelYes: 'ஆம், ரத்து செய்',
      cancelRefund: 'Online-ல் செலுத்திய {amt} அதே UPI / card-க்கு 5 முதல் 7 வேலை நாட்களில் திரும்ப வரும்.', cancelledMsg: 'உங்கள் appointment ரத்து செய்யப்பட்டது.',
      tooLate: '2 மணி நேரத்துக்கும் குறைவாக உள்ளது. மாற்ற கிளினிக்குக்கு call செய்யுங்க.',
      movedByClinic: 'Clinic இந்த appointment நேரத்தை மாற்றியிருக்கு. மேலே இருப்பதுதான் புதிய நேரம்.',
      reTitle: 'நேரம் மாற்ற', reSub: '{doc}-உடன் புதிய காலி slot-ஐத் தேர்ந்தெடுங்க. தற்போதைய நேரம் “உங்கள் slot” என்று காட்டப்படும்.', current: 'தற்போதைய slot', newSlot: 'புதிய slot',
      saveRe: 'Appointment-ஐ மாற்று', reDone: 'சரி. உங்கள் appointment இப்போது {when}.', stBooked: 'புக் ஆனது', stConfirmed: 'உறுதி ஆனது', stChecked: 'Check-in ஆனது', stDone: 'Visit முடிந்தது',
      missed: 'வரவில்லை', cancelledSt: 'ரத்து', print: 'Print / PDF ஆக சேமி', backMy: 'என் appointments-க்குத் திரும்ப',
      aboutTitle: 'கிளினிக் பற்றி', howVisit: 'Visit எப்படி நடக்கும்', facilities: 'கிளினிக்', faqPage: 'கேள்வி பதில்', policiesTitle: 'கிளினிக் விதிமுறைகள்',
      notFound: 'இந்த பக்கம் இல்லை.', goHome: 'முகப்புக்குச் செல்ல', firstConsult: 'முதல் ஆலோசனை', notSure: 'உறுதியாகத் தெரியவில்லையா? இதைத் தேர்ந்தெடுங்க.',
      perVisitHome: '+ home visit கட்டணம்'
    }
  };
  function t(k) { var v = T[LANG][k]; return v != null ? v : (T.en[k] != null ? T.en[k] : k); }
  function tf(k, o) { return t(k).replace(/\{(\w+)\}/g, function (_, x) { return o[x]; }); }
  function tname(tr) { return LANG === 'ta' && tr.ta ? tr.ta : tr.name; }
  function dname(d) { return d.short; }
  function rs(n) { return N.rs(n); }
  function fdate(ds) { return N.fmtDate(ds, LANG); }
  function ftime(tm) { return N.fmtTime(tm, LANG); }
  function L() {
    return { free: t('free'), booked: t('booked'), selected: t('selected'), blocked: t('blocked'), past: t('past'), short: t('short'), yours: t('yours'),
      morning: t('morning'), afternoon: t('afternoon'), lunch: t('lunch'), freeN: t('freeN') };
  }

  /* ---------------- small helpers ---------------- */
  var noteTimer;
  function note(msg) {
    var el = document.getElementById('noteToast');
    el.innerHTML = ic('info') + '<span>' + esc(msg) + '</span>';
    el.classList.add('on'); clearTimeout(noteTimer);
    noteTimer = setTimeout(function () { el.classList.remove('on'); }, 4200);
  }
  var flash = '';
  function feeLine(tr) {
    var f = tr.opts || tr.from ? N.fromFee(tr.id) : N.fee(tr.id);
    var amt = (tr.opts || tr.from) ? (LANG === 'ta' ? rs(f) + ' முதல்' : 'from ' + rs(f)) : rs(f);
    return amt + ' <span>' + esc(LANG === 'ta' ? tr.unitTa : tr.unit) + '</span>';
  }
  function visitsText(tr) {
    if (!tr.visits) return LANG === 'ta' ? tr.visitTextTa : tr.visitText;
    if (tr.visits[0] === 1 && tr.visits[1] === 1) return t('oneVisit');
    return tf(tr.dept === 'physio' ? 'sessions' : 'visitsN', { a: tr.visits[0], b: tr.visits[1] });
  }
  function visible() { return N.TREATMENTS.filter(function (x) { return !N.hidden(x.id); }); }
  function avatar(d, big) { return '<span class="avatar' + (big ? ' big' : '') + '" aria-hidden="true">' + esc(d.initials) + '</span>'; }
  function hoursText(docId) {
    var h = N.cfg().hours[docId], days = h.days.slice().sort().map(function (d) { return N.DAY[LANG][d]; }).join(', ');
    var am = ftime(h.am[0]) + ' – ' + ftime(h.am[1]), pm = ftime(h.pm[0]) + ' – ' + ftime(h.pm[1]);
    var sat = h.satHalf && h.days.indexOf(6) > -1 ? (LANG === 'ta' ? ' (சனி: காலை மட்டும்)' : ' (Saturday: mornings only)') : '';
    return { days: days, times: am + ', ' + pm + sat };
  }
  function nextFreeHtml(docId, mode) {
    var nf = N.nextFree(docId, mode);
    return nf ? fdate(nf.date) + ' · ' + ftime(nf.time) : t('noFree');
  }
  function nextFreeTwoLine(docId) { var nf = N.nextFree(docId); return nf ? esc(fdate(nf.date)) + '<small>' + esc(ftime(nf.time)) + '</small>' : esc(t('noFree')); }
  function stepsHtml(a) {
    if (a.status === 'cancelled' || a.status === 'noshow') {
      return '<p class="st-line ' + (a.status === 'cancelled' ? 'is-cancel' : 'is-missed') + '">' + ic(a.status === 'cancelled' ? 'x' : 'alert') + '<span>' + esc(a.status === 'cancelled' ? t('cancelledSt') : t('missed')) + '</span></p>';
    }
    var order = ['booked', 'confirmed', 'checkedin', 'done'], labels = [t('stBooked'), t('stConfirmed'), t('stChecked'), t('stDone')], idx = order.indexOf(a.status);
    return '<ol class="tl" aria-label="' + esc(t('status')) + '">' + order.map(function (s, i) {
      var cls = i < idx ? 'is-done' : i === idx ? 'is-cur' : '';
      return '<li class="' + cls + '"' + (i === idx ? ' aria-current="step"' : '') + '><span class="tl-dot">' + (i <= idx ? ic('check') : '') + '</span><span>' + esc(labels[i]) + '</span></li>';
    }).join('') + '</ol>';
  }
  function page(cls, inner) { return '<div class="page ' + cls + '">' + (flash ? '<p class="flash" role="status">' + ic('check') + '<span>' + esc(flash) + '</span></p>' : '') + inner + '</div>'; }
  function back(href, label) { return '<a class="crumb" href="' + href + '">' + ic('left') + '<span>' + esc(label) + '</span></a>'; }
  function trImg(tr, w, h, lazy, cls) {
    return '<img class="' + (cls || '') + '" src="' + N.img(tr.img, w, h) + '" width="' + w + '" height="' + h + '" alt="' + esc(tr.alt) + '"' + (lazy ? ' loading="lazy" decoding="async"' : ' fetchpriority="high"') + '>';
  }

  /* ---------------- home ---------------- */
  function pHome() {
    var phys = visible().filter(function (x) { return x.dept === 'physio'; }), dent = visible().filter(function (x) { return x.dept === 'dental'; });
    function deptCard(key, list, docId, photo, alt) {
      return '<article class="dept">' +
        '<img src="' + N.img(photo, 640, 400) + '" width="640" height="400" alt="' + esc(alt) + '" loading="lazy" decoding="async">' +
        '<div class="dept-b"><h3>' + esc(t(key)) + '</h3><p class="muted">' + esc(N.doctor(docId).name) + ' · ' + esc(LANG === 'ta' ? N.doctor(docId).roleTa : N.doctor(docId).role) + '</p>' +
        '<ul class="dept-l">' + list.map(function (x) { return '<li><a href="#/treatment/' + x.id + '">' + ic(x.icon) + '<span>' + esc(tname(x)) + '</span><b>' + feeLine(x) + '</b></a></li>'; }).join('') + '</ul></div></article>';
    }
    var areas = N.areas(true), h1 = hoursText('meera'), h2 = hoursText('karthik');
    return page('home',
      '<section class="hero wrap">' +
        '<div class="hero-copy"><p class="eyebrow">' + ic('wave') + esc(t('heroEyebrow')) + '</p>' +
        '<h1 tabindex="-1">' + esc(t('heroTitle')) + '</h1><p class="lead">' + esc(t('heroSub')) + '</p>' +
        '<div class="hero-cta"><a class="btn" href="#/book">' + ic('cal') + esc(t('book')) + '</a><a class="btn ghost" href="#/treatments">' + esc(t('seeTreatments')) + '</a></div></div>' +
        '<div class="hero-media"><img src="' + N.img('1777331903190-341a3dd0441b', 800, 600) + '" width="800" height="600" fetchpriority="high" alt="A dentist talking with a patient in a bright treatment room">' +
        '<div class="hero-card"><p class="hc-title">' + ic('clock') + esc(t('nextFree')) + '</p>' +
        N.DOCTORS.map(function (d) {
          return '<a class="hc-row" href="#/book?doc=' + d.id + '">' + avatar(d) + '<span><b>' + esc(d.short) + '</b><small>' + esc(t(d.dept)) + '</small></span><span class="hc-slot">' + nextFreeTwoLine(d.id) + '</span>' + ic('right') + '</a>';
        }).join('') + '</div></div>' +
      '</section>' +
      '<section class="sec wrap" aria-labelledby="h-dept"><div class="sec-head"><h2 id="h-dept">' + esc(t('deptTitle')) + '</h2><a href="#/treatments">' + esc(t('seeAll')) + ' ' + ic('right') + '</a></div>' +
        '<div class="depts">' + deptCard('physio', phys, 'meera', '1645005513713-9e2b92a687d3', 'A physiotherapist guiding a patient through an arm exercise with light dumbbells') +
        deptCard('dental', dent, 'karthik', '1629909615184-74f495363b67', 'A bright, clean dental treatment room with a dental chair') + '</div></section>' +
      '<section class="sec band" aria-labelledby="h-how"><div class="wrap"><h2 id="h-how">' + esc(t('howTitle')) + '</h2><ol class="how">' +
        [['list', 'how1t', 'how1d'], ['cal', 'how2t', 'how2d'], ['check', 'how3t', 'how3d']].map(function (s, i) {
          return '<li><span class="how-n">' + (i + 1) + '</span><div><h3>' + esc(t(s[1])) + '</h3><p>' + esc(t(s[2])) + '</p></div></li>';
        }).join('') + '</ol>' + slotPreview() + '</div></section>' +
      '<section class="sec wrap" aria-labelledby="h-docs"><div class="sec-head"><h2 id="h-docs">' + esc(t('doctorsTitle')) + '</h2></div><div class="docs">' +
        N.DOCTORS.map(docCard).join('') + '</div></section>' +
      '<section class="sec wrap" aria-labelledby="h-home"><div class="homevisit"><div><h2 id="h-home">' + ic('home') + esc(t('homeVisitTitle')) + '</h2><p>' + esc(t('homeVisitSub')) + '</p></div>' +
        '<ul class="areas">' + areas.map(function (a) { return '<li><span>' + esc(a.name) + '</span><b>' + rs(a.charge) + '</b></li>'; }).join('') + '</ul>' +
        '<a class="btn ghost" href="#/book?doc=meera&mode=home">' + ic('home') + esc(t('book')) + '</a></div></section>' +
      '<section class="sec wrap" aria-labelledby="h-fees"><h2 id="h-fees">' + esc(t('feesTitle')) + '</h2>' + feeTable() + '</section>' +
      visitBlock(h1, h2) +
      '<section class="sec wrap" aria-labelledby="h-faq"><div class="sec-head"><h2 id="h-faq">' + esc(t('faqTitle')) + '</h2><a href="#/faq">' + esc(t('allFaq')) + ' ' + ic('right') + '</a></div>' + faqList(FAQ.slice(0, 4)) + '</section>'
    );
  }
  function slotPreview() {
    var d = N.nextFree('meera'), date = d ? d.date : N.today(), res = N.slots('meera', date, {});
    res.list = res.list.filter(function (x) { return x.sess === 0; }).slice(0, 6);
    res.info = { state: 'open', sessions: [res.info.sessions[0] || [480, 780]] };
    return '<div class="preview" aria-hidden="true"><p class="preview-cap">' + esc(N.doctor('meera').short) + ' · ' + fdate(date) + '</p>' +
      '<div class="slot-grid">' + res.list.map(function (x) {
        var free = x.s === 'free';
        return '<span class="slot ' + (free ? 'is-free' : x.s === 'booked' || x.s === 'blocked' ? 'is-booked' : 'is-past') + '"><span class="slot-t">' + (free ? '' : '<s>') + ftime(x.t) + (free ? '' : '</s>') + '</span><span class="slot-s">' + esc(free ? t('free') : x.s === 'booked' ? t('booked') : t('past')) + '</span></span>';
      }).join('') + '</div></div>';
  }
  function docCard(d) {
    var h = hoursText(d.id);
    return '<article class="doc-card">' + avatar(d, true) + '<div><h3><a href="#/doctor/' + d.id + '">' + esc(d.name) + '</a></h3><p class="role">' + esc(LANG === 'ta' ? d.roleTa : d.role) + '</p>' +
      '<ul class="quals">' + d.quals.map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') + '</ul>' +
      '<p class="muted small">' + ic('cal') + esc(h.days) + '</p>' +
      '<p class="nf">' + esc(t('nextFreeShort')) + ': <b>' + esc(nextFreeHtml(d.id)) + '</b></p>' +
      '<div class="row"><a class="btn small" href="#/book?doc=' + d.id + '">' + esc(tf('bookWith', { name: d.short })) + '</a><a class="btn small quiet" href="#/doctor/' + d.id + '">' + esc(t('profile')) + '</a></div></div></article>';
  }
  function feeTable() {
    var rows = N.DOCTORS.map(function (d) {
      return '<tr class="grp"><th colspan="2" scope="rowgroup">' + esc(t(d.dept)) + ' · ' + esc(d.short) + '</th></tr>' +
        '<tr><th scope="row">' + esc(t('consultFee')) + '</th><td>' + rs(N.consultFee(d.id)) + '</td></tr>' +
        visible().filter(function (x) { return x.doc === d.id; }).map(function (x) { return '<tr><th scope="row"><a href="#/treatment/' + x.id + '">' + esc(tname(x)) + '</a></th><td>' + feeLine(x) + '</td></tr>'; }).join('');
    }).join('');
    return '<table class="fees"><caption class="vh">' + esc(t('feesTitle')) + '</caption><tbody>' + rows + '</tbody></table>';
  }
  function visitBlock(h1, h2) {
    return '<section class="sec wrap" aria-labelledby="h-visit"><h2 id="h-visit">' + esc(t('visitTitle')) + '</h2><div class="visit">' +
      '<div class="mapcard" aria-hidden="true"><svg viewBox="0 0 320 180" width="320" height="180"><rect width="320" height="180" fill="#EAF0F5"/>' +
      '<path d="M0 120 C80 110 140 140 320 96" stroke="#fff" stroke-width="14" fill="none"/><path d="M110 0 L150 180" stroke="#fff" stroke-width="10"/><path d="M0 40 L320 70" stroke="#fff" stroke-width="8"/>' +
      '<path d="M230 0 C220 60 250 120 236 180" stroke="#CFE9E1" stroke-width="16" fill="none"/>' +
      '<circle cx="152" cy="88" r="22" fill="#0E7C66" opacity=".16"/><path d="M152 100s-12-10-12-20a12 12 0 0 1 24 0c0 10-12 20-12 20z" fill="#0E7C66"/><circle cx="152" cy="80" r="4.5" fill="#fff"/></svg></div>' +
      '<div class="visit-info"><p class="lbl">' + esc(t('sampleAddr')) + '</p><p class="addr">' + esc(C.name) + '<br>' + esc(C.addr) + '</p>' +
      '<dl class="hrs"><div><dt>' + esc(N.doctor('meera').short) + ' · ' + esc(t('physio')) + '</dt><dd>' + esc(h1.days) + '<br>' + esc(h1.times) + '</dd></div>' +
      '<div><dt>' + esc(N.doctor('karthik').short) + ' · ' + esc(t('dental')) + '</dt><dd>' + esc(h2.days) + '<br>' + esc(h2.times) + '</dd></div>' +
      '<div><dt>' + esc(t('sundayClosed')) + '</dt><dd></dd></div></dl>' +
      '<div class="row"><button type="button" class="btn small" data-act="wa">' + ic('wa') + esc(t('whatsapp')) + '</button><button type="button" class="btn small ghost" data-act="call">' + ic('phone') + esc(t('call')) + '</button><button type="button" class="btn small quiet" data-act="map">' + ic('pin') + esc(t('directions')) + '</button></div></div></div></section>';
  }

  /* ---------------- FAQ, about, policies ---------------- */
  var FAQ = [
    ['Do I need a doctor’s referral for physiotherapy?', 'No. You can book directly. If you have scans, reports or a surgeon’s notes, please bring them to the first visit.'],
    ['How many sessions will I need?', 'It depends on your problem and is decided by the physiotherapist after the first assessment. The ranges shown on each treatment page are typical, not a promise.'],
    ['What does the consultation fee cover?', 'The first visit with the doctor: questions, examination and an explanation of the plan and fee. Treatment fees are separate and are always explained before anything starts. Follow-up visits have no consultation fee.'],
    ['Can I pay online?', 'Yes. You can pay the consultation fee by UPI or card while booking, or pay at the clinic. Treatment fees are paid at the visit by cash, UPI or card.'],
    ['Which areas do you cover for home visits?', 'Physiotherapy home visits cover the areas listed on the home page, each with its own charge. If your area is not listed, WhatsApp us and we will tell you if we can come.'],
    ['Can I reschedule or cancel online?', 'Yes, up to 2 hours before your slot, from My appointments. Within 2 hours, please call the clinic.'],
    ['Do you see children?', 'Dental: yes, for check-ups, cleaning, fillings and braces, with a parent or guardian. Physiotherapy: patients aged 12 and above.'],
    ['Do you give bills for insurance?', 'Yes. You get a detailed bill and receipt for every visit that you can submit to your insurer. We do not offer cashless treatment.'],
    ['Which languages do the doctors speak?', 'Both doctors speak Tamil and English. Dr. Karthik also speaks Hindi.']
  ];
  function faqList(list) { return '<div class="faq">' + list.map(function (q) { return '<details><summary>' + esc(q[0]) + ic('down') + '</summary><p>' + esc(q[1]) + '</p></details>'; }).join('') + '</div>'; }
  function pFaq() { return page('textpage wrap', back('#/', t('home')) + '<h1 tabindex="-1">' + esc(t('faqPage')) + '</h1>' + faqList(FAQ) + '<p class="cta-line"><a class="btn" href="#/book">' + esc(t('book')) + '</a></p>'); }
  function pAbout() {
    return page('textpage wrap', back('#/', t('home')) + '<h1 tabindex="-1">' + esc(t('aboutTitle')) + '</h1>' +
      '<p class="lead">' + esc(C.name) + ' is a small neighbourhood clinic in Velachery with two departments under one roof: physiotherapy with Dr. Meera Ilango and dental care with Dr. Karthik Venu. One front desk, one booking system and one place for your records.</p>' +
      '<div class="pics"><img src="' + N.img('1629909615184-74f495363b67', 640, 420) + '" width="640" height="420" loading="lazy" decoding="async" alt="The dental treatment room">' +
      '<img src="' + N.img('1645005513713-9e2b92a687d3', 640, 420) + '" width="640" height="420" loading="lazy" decoding="async" alt="A guided exercise session in the physiotherapy room"></div>' +
      '<h2>' + esc(t('howVisit')) + '</h2><ol class="how plain">' +
      [['Book a slot', 'Online, by phone or at the front desk. Every slot is 30 minutes; home visits take two.'],
        ['Check in', 'Give your booking ID or mobile number at the front desk. We call you in at your slot time.'],
        ['See the doctor', 'Questions, examination and a plan. The fee for any treatment is explained before anything starts.'],
        ['Pay and plan the next visit', 'Pay by cash, UPI or card. The next session can be booked before you leave or online later.']].map(function (s, i) {
        return '<li><span class="how-n">' + (i + 1) + '</span><div><h3>' + esc(s[0]) + '</h3><p>' + esc(s[1]) + '</p></div></li>';
      }).join('') + '</ol>' +
      '<h2>' + esc(t('facilities')) + '</h2><ul class="ticks">' +
      ['Separate physiotherapy and dental rooms', 'Ground floor with a step-free entrance', 'Instruments sterilised after every patient', 'Digital dental X-ray in the clinic', 'Two-wheeler parking in front'].map(function (x) { return '<li>' + ic('check') + esc(x) + '</li>'; }).join('') + '</ul>' +
      '<h2>' + esc(t('doctorsTitle')) + '</h2><div class="docs">' + N.DOCTORS.map(docCard).join('') + '</div>' +
      visitBlock(hoursText('meera'), hoursText('karthik')));
  }
  function pPolicies() {
    var s = N.cfg().settings, sec = [
      ['Booking and payment', ['Every slot is 30 minutes. Home visits use two slots in a row to allow for travel.', 'You can pay the consultation fee online while booking, or at the clinic. Treatment fees are paid at the visit.', 'Online bookings open ' + s.windowDays + ' days ahead.']],
      ['Rescheduling and cancelling', ['Reschedule or cancel online from My appointments up to 2 hours before your slot.', 'Within 2 hours of the slot, please call the clinic.', 'If you are more than 15 minutes late, we may move you to the next free slot that day.']],
      ['Refunds', ['If you cancel at least 2 hours before, a consultation fee paid online is refunded to the same UPI or card in 5 to 7 working days.', 'If you miss a visit without telling us, a fee paid online is kept as credit for one visit in the next 30 days.']],
      ['Home visits', ['Available for physiotherapy only, in the listed areas, with a charge by area.', 'The physiotherapist calls 30 minutes before arriving. For older patients, please have a family member at home for the first visit.']],
      ['Records and privacy', ['Your records stay with the clinic and are shared only with you or with your consent.', 'Exercise plans and prescriptions are available in My appointments for your own number only.']],
      ['Children', ['Patients under 18 must come with a parent or guardian.']]
    ];
    return page('textpage wrap', back('#/', t('home')) + '<h1 tabindex="-1">' + esc(t('policiesTitle')) + '</h1>' +
      sec.map(function (x) { return '<section class="pol"><h2>' + esc(x[0]) + '</h2><ul>' + x[1].map(function (y) { return '<li>' + esc(y) + '</li>'; }).join('') + '</ul></section>'; }).join(''));
  }

  /* ---------------- treatments ---------------- */
  var F = { dept: 'all', home: false, sort: 'rec' };
  function trCard(x) {
    var d = N.doctor(x.doc);
    return '<article class="tr-card"><a class="tr-link" href="#/treatment/' + x.id + '">' + trImg(x, 640, 420, true) +
      '<div class="tr-b"><p class="tr-dept">' + ic(x.icon) + esc(t(x.dept)) + '</p><h3>' + esc(tname(x)) + '</h3><p class="tr-sum">' + esc(x.summary) + '</p>' +
      '<p class="tr-fee">' + feeLine(x) + '</p><ul class="tr-meta"><li>' + ic('cal') + esc(visitsText(x)) + '</li><li>' + ic('user') + esc(d.short) + '</li>' +
      (x.home ? '<li class="hv">' + ic('home') + esc(t('homeOnly')) + '</li>' : '') + '</ul>' +
      '<p class="nf">' + esc(t('nextFreeShort')) + ': <b>' + esc(nextFreeHtml(x.doc)) + '</b></p></div></a></article>';
  }
  function pTreatments() { return page('listing wrap', '<h1 tabindex="-1">' + esc(t('trTitle')) + '</h1><p class="lead">' + esc(t('trSub')) + '</p><div id="trList">' + trListHtml() + '</div>'); }
  function trListHtml() {
    var list = visible().filter(function (x) { return (F.dept === 'all' || x.dept === F.dept) && (!F.home || x.home); });
    if (F.sort === 'fee') list.sort(function (a, b) { return N.fromFee(a.id) - N.fromFee(b.id); });
    if (F.sort === 'visits') list.sort(function (a, b) { return (a.visits ? a.visits[0] : 12) - (b.visits ? b.visits[0] : 12); });
    return '<div class="filters"><div class="chips" role="group" aria-label="Department">' +
      ['all', 'physio', 'dental'].map(function (k) { return '<button type="button" class="chip" data-act="fdept" data-v="' + k + '" aria-pressed="' + (F.dept === k) + '">' + esc(t(k)) + '</button>'; }).join('') + '</div>' +
      '<div class="frow"><label class="check"><input type="checkbox" data-act="fhome"' + (F.home ? ' checked' : '') + '><span>' + ic('home') + esc(t('homeOnly')) + '</span></label>' +
      '<label class="sortsel"><span>' + esc(t('sort')) + '</span><select class="input" data-act="fsort">' +
      [['rec', 'sortRec'], ['fee', 'sortFee'], ['visits', 'sortVisits']].map(function (o) { return '<option value="' + o[0] + '"' + (F.sort === o[0] ? ' selected' : '') + '>' + esc(t(o[1])) + '</option>'; }).join('') + '</select></label></div>' +
      '<p class="count" role="status">' + esc(tf('shown', { n: list.length })) + '</p></div>' +
      (list.length ? '<div class="trs">' + list.map(trCard).join('') + '</div>' : '<p class="empty">' + esc(t('noMatch')) + '</p>');
  }
  function pTreatment(id) {
    var x = N.tr(id); if (!x || !x.img) return p404();
    var d = N.doctor(x.doc), off = N.hidden(id);
    var days = N.windowDays().filter(function (ds) { return N.freeCount(x.doc, ds) > 0; }).slice(0, 3);
    var avail = days.map(function (ds) {
      var fr = N.slots(x.doc, ds, {}).list.filter(function (s) { return s.s === 'free'; });
      return '<div class="av-day"><h3>' + esc(fdate(ds)) + '</h3><div class="mini">' + fr.slice(0, 6).map(function (s) {
        return '<button type="button" class="mslot" data-act="quick" data-tr="' + x.id + '" data-date="' + ds + '" data-time="' + s.t + '">' + ftime(s.t) + '</button>';
      }).join('') + (fr.length > 6 ? '<a class="mslot more" href="#/book?tr=' + x.id + '&date=' + ds + '">' + esc(tf('more', { n: fr.length - 6 })) + '</a>' : '') + '</div></div>';
    }).join('');
    var rel = visible().filter(function (y) { return y.dept === x.dept && y.id !== x.id; }).slice(0, 3);
    return page('detail',
      '<div class="wrap">' + back('#/treatments', t('treatments')) + '</div>' +
      '<div class="wrap det-grid"><div class="det-media">' + trImg(x, 800, 560, false) + '</div>' +
      '<div class="det-head"><p class="tr-dept">' + ic(x.icon) + esc(t(x.dept)) + '</p><h1 tabindex="-1">' + esc(tname(x)) + '</h1><p class="lead">' + esc(x.summary) + '</p>' +
      '<dl class="facts"><div><dt>' + esc(t('fee')) + '</dt><dd>' + feeLine(x) + '</dd></div><div><dt>' + esc(t('sessionsL')) + '</dt><dd>' + esc(visitsText(x)) + '</dd></div>' +
      '<div><dt>' + esc(t('eachVisit')) + '</dt><dd>' + esc(x.each) + '</dd></div><div><dt>' + esc(t('doctorL')) + '</dt><dd><a href="#/doctor/' + d.id + '">' + esc(d.short) + '</a></dd></div></dl>' +
      '<p class="consult-line">' + ic('info') + '<span>' + esc(t('consultFee')) + ' (' + esc(t('firstConsult').toLowerCase()) + '): <b>' + rs(N.consultFee(d.id)) + '</b>' + (x.home ? ' · ' + esc(t('homeOnly')) : '') + '</span></p>' +
      (off ? '<p class="warnbox">' + ic('alert') + esc(t('paused')) + '</p>' : '<a class="btn block det-book" href="#/book?tr=' + x.id + '">' + ic('cal') + esc(t('bookThis')) + '</a>') + '</div></div>' +
      '<div class="wrap det-body"><section aria-labelledby="h-exp"><h2 id="h-exp">' + esc(t('expect')) + '</h2><ol class="expect">' +
      x.expect.map(function (e) { return '<li><h3>' + esc(e[0]) + '</h3><p>' + esc(e[1]) + '</p></li>'; }).join('') + '</ol></section>' +
      (x.opts ? '<section aria-labelledby="h-opt"><h2 id="h-opt">' + esc(t('options')) + '</h2><table class="fees opt"><tbody>' + x.opts.map(function (o) { return '<tr><th scope="row">' + esc(o.name) + '</th><td>' + rs(N.optFee(x.id, o)) + '</td></tr>'; }).join('') + '</tbody></table>' + (x.note ? '<p class="muted small">' + esc(x.note) + '</p>' : '') + '</section>' : '') +
      '<div class="two"><section aria-labelledby="h-inc"><h2 id="h-inc">' + esc(t('included')) + '</h2><ul class="ticks">' + x.includes.map(function (i) { return '<li>' + ic('check') + esc(i) + '</li>'; }).join('') + '</ul></section>' +
      '<section aria-labelledby="h-br"><h2 id="h-br">' + esc(t('bring')) + '</h2><ul class="ticks">' + x.bring.map(function (i) { return '<li>' + ic('file') + esc(i) + '</li>'; }).join('') + '</ul></section></div>' +
      (off ? '' : '<section class="avail" aria-labelledby="h-av"><h2 id="h-av">' + esc(t('avail')) + '</h2><p class="muted">' + esc(t('tapSlot')) + ' ' + esc(d.short) + '.</p>' + avail + '</section>') +
      (rel.length ? '<section aria-labelledby="h-rel"><h2 id="h-rel">' + esc(t('related')) + '</h2><div class="trs rel">' + rel.map(trCard).join('') + '</div></section>' : '') + '</div>');
  }

  /* ---------------- doctors ---------------- */
  function pDoctors() { return page('wrap', '<h1 tabindex="-1">' + esc(t('doctors')) + '</h1><div class="docs">' + N.DOCTORS.map(docCard).join('') + '</div>'); }
  function pDoctor(id) {
    var d = N.doctor(id); if (!d) return p404();
    var h = hoursText(id), list = visible().filter(function (x) { return x.doc === id; });
    var days = N.windowDays().filter(function (ds) { return N.freeCount(id, ds) > 0; }).slice(0, 3);
    return page('wrap docpage', back('#/doctors', t('doctors')) +
      '<div class="doc-hero">' + avatar(d, true) + '<div><h1 tabindex="-1">' + esc(d.name) + '</h1><p class="role">' + esc(LANG === 'ta' ? d.roleTa : d.role) + '</p></div></div>' +
      '<p class="lead">' + esc(d.about) + '</p>' +
      '<dl class="facts"><div><dt>' + esc(t('quals')) + '</dt><dd>' + d.quals.map(esc).join('<br>') + '</dd></div><div><dt>' + esc(t('langs')) + '</dt><dd>' + esc(d.langs.join(', ')) + '</dd></div>' +
      '<div><dt>' + esc(t('days')) + '</dt><dd>' + esc(h.days) + '<br>' + esc(h.times) + '</dd></div><div><dt>' + esc(t('consultFee')) + '</dt><dd>' + rs(N.consultFee(id)) + '</dd></div></dl>' +
      '<h2>' + esc(t('treats')) + '</h2><div class="trs">' + list.map(trCard).join('') + '</div>' +
      '<section class="avail"><h2>' + esc(t('avail')) + '</h2>' + days.map(function (ds) {
        var fr = N.slots(id, ds, {}).list.filter(function (s) { return s.s === 'free'; });
        return '<div class="av-day"><h3>' + esc(fdate(ds)) + '</h3><div class="mini">' + fr.slice(0, 6).map(function (s) {
          return '<button type="button" class="mslot" data-act="quick" data-doc="' + id + '" data-date="' + ds + '" data-time="' + s.t + '">' + ftime(s.t) + '</button>';
        }).join('') + '</div></div>';
      }).join('') + '</section>' +
      '<p class="cta-line"><a class="btn" href="#/book?doc=' + id + '">' + esc(tf('bookWith', { name: d.short })) + '</a></p>');
  }

  /* ---------------- booking ---------------- */
  var B = (function () { try { return JSON.parse(sessionStorage.getItem('nd-bk')) || {}; } catch (e) { return {}; } })();
  function saveB() { try { sessionStorage.setItem('nd-bk', JSON.stringify(B)); } catch (e) {} }
  function resetB() { B = { mode: 'clinic', who: 'self', pay: 'now', method: 'upi' }; saveB(); }
  if (!B.mode) resetB();
  function bTr() { return B.tr ? N.tr(B.tr) : null; }
  function canHome() { var x = bTr(); return B.doc === 'meera' && (!x || x.home || x.id === 'consult-physio'); }
  function isFirst() {
    var d = N.digits(B.phone); if (!N.validPhone(d)) return true;
    return !N.all().some(function (a) { return N.digits(a.phone) === d && a.doc === B.doc && a.status === 'done'; });
  }
  function money() {
    var first = isFirst(), consult = first ? N.consultFee(B.doc) : 0, home = B.mode === 'home' && B.area ? N.areaCharge(B.area) : 0, x = bTr();
    var online = N.cfg().settings.payOnline, nowAmt = consult + home;
    var canPay = online !== 'off' && nowAmt > 0, payNow = canPay && (online === 'required' || B.pay === 'now');
    return { first: first, consult: consult, home: home, nowAmt: nowAmt, canPay: canPay, payNow: payNow, required: online === 'required', tr: x };
  }
  function slotStillFree() { if (!B.date || !B.time) return false; var r = N.slots(B.doc, B.date, { mode: B.mode }).list.filter(function (s) { return s.t === B.time; })[0]; return !!r && r.s === 'free'; }
  function progress(n) {
    var labels = [t('step1'), t('step2'), t('step3'), t('step4')];
    return '<div class="prog-wrap"><p class="prog-txt"><b>' + esc(tf('stepOf', { n: n })) + '</b> · ' + esc(labels[n - 1]) + '</p><ol class="prog" aria-label="Booking steps">' + labels.map(function (l, i) {
      var k = i + 1, st = k < n ? 'done' : k === n ? 'cur' : '';
      var inner = '<span class="pn">' + (k < n ? ic('check') : k) + '</span><span class="pl">' + esc(l) + '</span>';
      return '<li class="' + st + '"' + (k === n ? ' aria-current="step"' : '') + '>' + (k < n ? '<a href="#/book/' + k + '">' + inner + '</a>' : inner) + '</li>';
    }).join('') + '</ol></div>';
  }
  function sumBar(n) {
    var d = B.doc ? N.doctor(B.doc) : null, x = bTr(), m = money(), parts = [];
    if (d) parts.push(d.short + (x ? ' · ' + tname(x) : ''));
    if (B.date && B.time && n > 2) parts.push(fdate(B.date) + ', ' + ftime(B.time));
    else if (B.date && B.time) parts.push(fdate(B.date) + ', ' + ftime(B.time));
    var amt = m.nowAmt ? (m.payNow ? t('payNowL') + ': ' + rs(m.nowAmt) : t('payLaterL') + ': ' + rs(m.nowAmt)) : '';
    var btn = n < 4 ? '<button type="button" class="btn" data-act="bnext">' + esc(t('next')) + ic('right') + '</button>'
      : '<button type="button" class="btn" data-act="bconfirm" id="confirmBtn">' + esc(m.payNow ? tf('confirmPay', { amt: rs(m.nowAmt) }) : t('confirmBook')) + '</button>';
    return '<div class="bk-bar" role="region" aria-label="' + esc(t('summary')) + '"><div class="bk-sum" aria-live="polite">' +
      (parts.length ? '<b>' + esc(parts[0]) + '</b>' + (parts[1] ? '<span>' + esc(parts[1]) + '</span>' : '') : '<span>' + esc(t('summary')) + '</span>') + (amt ? '<span class="amt">' + esc(amt) + '</span>' : '') + '</div>' + btn + '</div>';
  }
  function pBook(n) {
    var body = n === 1 ? bStep1() : n === 2 ? bStep2() : n === 3 ? bStep3() : bStep4();
    return '<div class="page bk wrap">' + (n > 1 ? '<a class="crumb" href="#/book/' + (n - 1) + '">' + ic('left') + '<span>' + esc(t('back')) + '</span></a>' : back('#/', t('home'))) +
      progress(n) + '<div class="bk-body">' + body + '</div>' + sumBar(n) + '</div>';
  }
  function bStep1() {
    var docs = N.DOCTORS.map(function (d) {
      return '<label class="rcard doc-r"><input type="radio" name="bdoc" value="' + d.id + '"' + (B.doc === d.id ? ' checked' : '') + '><span class="dot"></span>' + avatar(d) +
        '<span><b>' + esc(d.name) + '</b><small>' + esc(LANG === 'ta' ? d.roleTa : d.role) + ' · ' + esc(t('nextFreeShort')) + ': ' + esc(nextFreeHtml(d.id)) + '</small></span></label>';
    }).join('');
    var trs = '';
    if (B.doc) {
      var list = [N.CONSULT[B.doc]].concat(visible().filter(function (x) { return x.doc === B.doc; }));
      trs = '<fieldset class="fs"><legend><h2>' + esc(t('chooseTr')) + '</h2></legend><div class="rlist" id="trChoices">' + list.map(function (x) {
        var isC = x.id.indexOf('consult') === 0;
        return '<label class="rcard"><input type="radio" name="btr" value="' + x.id + '"' + (B.tr === x.id ? ' checked' : '') + '><span class="dot"></span>' +
          '<span><b>' + ic(x.icon) + esc(tname(x)) + '</b><small>' + esc(isC ? t('notSure') : visitsText(x)) + '</small></span><span class="amt">' + (isC ? rs(N.consultFee(B.doc)) : feeLine(x)) + '</span></label>';
      }).join('') + '</div><p class="err" id="e-tr">' + ic('alert') + esc(t('errTr')) + '</p></fieldset>';
      if (canHome()) {
        trs += '<fieldset class="fs"><legend><h2>' + esc(t('visitType')) + '</h2></legend><div class="rlist">' +
          '<label class="rcard"><input type="radio" name="bmode" value="clinic"' + (B.mode !== 'home' ? ' checked' : '') + '><span class="dot"></span><span><b>' + ic('clinic') + esc(t('clinicVisit')) + '</b><small>' + esc(C.addr.split(',').slice(0, 2).join(',')) + '</small></span></label>' +
          '<label class="rcard"><input type="radio" name="bmode" value="home"' + (B.mode === 'home' ? ' checked' : '') + '><span class="dot"></span><span><b>' + ic('home') + esc(t('homeVisit')) + '</b><small>' + esc(t('homeVisitD')) + '</small></span></label></div>' +
          (B.mode === 'home' ? '<div class="field area-f"><label for="barea">' + esc(t('area')) + '</label><select class="input" id="barea" data-error="e-area" aria-invalid="false"><option value="">' + esc(t('areaPick')) + '</option>' +
            N.areas(true).map(function (a) { return '<option value="' + esc(a.name) + '"' + (B.area === a.name ? ' selected' : '') + '>' + esc(a.name) + ' · ' + rs(a.charge) + '</option>'; }).join('') +
            '</select><p class="err" id="e-area">' + ic('alert') + esc(t('errArea')) + '</p><p class="hint"><button type="button" class="linkbtn" data-act="wa">' + esc(t('areaMissing')) + '</button></p></div>' : '') + '</fieldset>';
      }
    }
    return '<h1 tabindex="-1">' + esc(t('step1')) + '</h1><fieldset class="fs"><legend><h2>' + esc(t('chooseDoc')) + '</h2></legend><div class="rlist">' + docs + '</div><p class="err" id="e-doc">' + ic('alert') + esc(t('chooseDoc')) + '</p></fieldset>' + trs;
  }
  function dateStrip(docId, mode, sel, ignoreAppt) {
    return '<div class="dstrip" role="group" aria-label="' + esc(t('pickDate')) + '">' + N.windowDays().map(function (ds) {
      var info = N.dayInfo(docId, ds), d = N.parse(ds), lab, closed = info.state !== 'open';
      if (info.state === 'sunday') lab = t('closedLbl'); else if (info.state === 'leave') lab = t('leaveLbl'); else if (info.state === 'off') lab = t('offLbl');
      else { var r = N.slots(docId, ds, { mode: mode, ignore: ignoreAppt }); var c = r.list.filter(function (s) { return s.s === 'free'; }).length; lab = c ? tf('nFree', { n: c }) : t('fullLbl'); if (!c) closed = true; }
      return '<button type="button" class="dchip' + (closed ? ' closed' : '') + '" data-date="' + ds + '" aria-pressed="' + (sel === ds) + '"' + (info.state !== 'open' ? ' disabled' : '') +
        ' aria-label="' + esc(N.fmtLong(ds) + ', ' + lab) + '"><span class="dw">' + esc(N.DAY[LANG][d.getDay()]) + '</span><span class="dd">' + d.getDate() + '</span><span class="dw">' + N.MON[d.getMonth()] + '</span><span class="df">' + esc(lab) + '</span></button>';
    }).join('') + '</div>';
  }
  function legend() {
    return '<p class="slot-legend" aria-hidden="true"><span><i class="lf"></i>' + esc(t('free')) + '</span><span><i class="ls"></i>' + esc(t('selected')) + '</span><span><i class="lb"></i>' + esc(t('booked')) + '</span></p>';
  }
  function slotArea(docId, ds, mode, sel, mine) {
    var d = N.doctor(docId), info = N.dayInfo(docId, ds);
    if (info.state === 'sunday') return '<p class="slot-closed">' + ic('info') + esc(t('closedSun')) + '</p>';
    if (info.state === 'off') return '<p class="slot-closed">' + ic('info') + esc(tf('docOff', { name: d.short })) + '</p>';
    if (info.state === 'leave') return '<p class="slot-closed">' + ic('info') + esc(tf('docLeave', { name: d.short })) + '</p>';
    var res = N.slots(docId, ds, { mode: mode, ignore: mine ? mine.id : null }), lab = L();
    if (mine && mine.date === ds) res.list.forEach(function (s) { if (s.t === mine.time) { s.s = 'booked'; s.appt = mine; } });
    lab.mine = mine ? mine.id : null;
    var any = res.list.some(function (s) { return s.s === 'free'; });
    return legend() + (mode === 'home' ? '<p class="hint-box">' + ic('home') + esc(t('homeRule')) + '</p>' : '') +
      (any ? '' : '<p class="slot-closed">' + ic('info') + esc(t('noSlotsDay')) + '</p>') + N.slotGrid(res, sel, lab, LANG);
  }
  function bStep2() {
    if (!B.date || N.dayInfo(B.doc, B.date).state !== 'open' || N.windowDays().indexOf(B.date) < 0) {
      B.date = (N.windowDays().filter(function (ds) { return N.freeCount(B.doc, ds, B.mode) > 0; })[0]) || N.today(); saveB();
    }
    return '<h1 tabindex="-1">' + esc(t('step2')) + '</h1><h2 class="h-sub">' + esc(t('pickDate')) + '</h2>' + dateStrip(B.doc, B.mode, B.date) +
      '<h2 class="h-sub">' + esc(t('pickTime')) + ' · ' + esc(fdate(B.date)) + '</h2><div id="slotArea">' + slotArea(B.doc, B.date, B.mode, B.time) + '</div><p class="err" id="e-slot">' + ic('alert') + esc(t('errSlot')) + '</p>';
  }
  function fld(id, label, input, err, hint) {
    return '<div class="field"><label for="' + id + '">' + esc(label) + '</label>' + (hint ? '<p class="hint" id="h-' + id + '">' + esc(hint) + '</p>' : '') + input + (err ? '<p class="err" id="e-' + id + '">' + ic('alert') + esc(err) + '</p>' : '') + '</div>';
  }
  function bStep3() {
    var v = function (k) { return esc(B[k] || ''); };
    return '<h1 tabindex="-1">' + esc(t('step3')) + '</h1><form id="pform" novalidate>' +
      '<fieldset class="fs"><legend><h2 class="h-sub">' + esc(t('who')) + '</h2></legend><div class="rlist two-col">' +
      '<label class="rcard"><input type="radio" name="bwho" value="self"' + (B.who !== 'family' ? ' checked' : '') + '><span class="dot"></span><span><b>' + esc(t('self')) + '</b></span></label>' +
      '<label class="rcard"><input type="radio" name="bwho" value="family"' + (B.who === 'family' ? ' checked' : '') + '><span class="dot"></span><span><b>' + esc(t('family')) + '</b></span></label></div></fieldset>' +
      fld('bname', t('name'), '<input class="input" id="bname" name="name" autocomplete="name" value="' + v('name') + '" data-error="e-bname" aria-invalid="false">', t('errName')) +
      fld('bphone', t('phone'), '<input class="input" id="bphone" name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" value="' + v('phone') + '" data-error="e-bphone" aria-invalid="false" aria-describedby="h-bphone" placeholder="98000 01234">', t('errPhone'), t('phoneHint')) +
      '<div class="two-col">' + fld('bage', t('age'), '<input class="input" id="bage" name="age" type="number" inputmode="numeric" min="1" max="110" value="' + v('age') + '" data-error="e-bage" aria-invalid="false">', t('errAge')) +
      fld('bgender', t('gender'), '<select class="input" id="bgender"><option value=""></option><option value="F"' + (B.gender === 'F' ? ' selected' : '') + '>' + esc(t('female')) + '</option><option value="M"' + (B.gender === 'M' ? ' selected' : '') + '>' + esc(t('male')) + '</option><option value="X"' + (B.gender === 'X' ? ' selected' : '') + '>' + esc(t('other')) + '</option></select>') + '</div>' +
      (B.mode === 'home' ? fld('baddr', t('addr') + ' (' + B.area + ')', '<textarea class="input" id="baddr" autocomplete="street-address" data-error="e-baddr" aria-invalid="false" aria-describedby="h-baddr">' + v('addr') + '</textarea>', t('errAddr'), t('addrHint')) : '') +
      fld('bnote', t('reason'), '<textarea class="input" id="bnote" aria-describedby="h-bnote">' + v('note') + '</textarea>', null, t('reasonHint')) + '</form>';
  }
  function bStep4() {
    var d = N.doctor(B.doc), x = bTr(), m = money(), isC = x.id.indexOf('consult') === 0;
    var rows = [
      [t('doctorL'), d.name, 1], [t('treatments'), tname(x), 1], [t('when'), N.fmtLong(B.date) + ', ' + ftime(B.time) + (B.mode === 'home' ? ' (60 min)' : ' (30 min)'), 2],
      [t('where'), B.mode === 'home' ? t('homeVisit') + ': ' + B.addr : t('clinicVisit') + ': ' + C.addr, B.mode === 'home' ? 3 : 1],
      [t('patient'), B.name + ', ' + B.age + (B.gender && B.gender !== 'X' ? ' ' + B.gender : '') + ' · ' + N.fmtPhone(B.phone), 3]
    ];
    var fees = '<table class="bill"><tbody>' +
      (m.first ? '<tr><th scope="row">' + esc(t('consult')) + '</th><td>' + rs(m.consult) + '</td></tr>' : '<tr><th scope="row" colspan="2">' + esc(t('followup')) + '</th></tr>') +
      (m.home ? '<tr><th scope="row">' + esc(tf('homeCharge', { area: B.area })) + '</th><td>' + rs(m.home) + '</td></tr>' : '') +
      (!isC ? '<tr class="sub"><th scope="row">' + esc(t('treatFee')) + '<small>' + esc(t('treatFeeD')) + '</small></th><td>' + feeLine(x) + '</td></tr>' : '') +
      '</tbody></table>';
    var pay = '';
    if (m.canPay) {
      var lblClinic = B.mode === 'home' ? t('payClinicHome') : t('payClinic'), dClinic = B.mode === 'home' ? t('payClinicHomeD') : t('payClinicD');
      pay = '<fieldset class="fs"><legend><h2 class="h-sub">' + esc(t('payNowL')) + '?</h2></legend><div class="rlist">' +
        '<label class="rcard"><input type="radio" name="bpay" value="now"' + (m.payNow ? ' checked' : '') + '><span class="dot"></span><span><b>' + esc(tf('payNowT', { amt: rs(m.nowAmt) })) + '</b><small>' + esc(t('payNowD')) + '</small></span></label>' +
        (m.required ? '' : '<label class="rcard"><input type="radio" name="bpay" value="clinic"' + (!m.payNow ? ' checked' : '') + '><span class="dot"></span><span><b>' + esc(lblClinic) + '</b><small>' + esc(dClinic) + '</small></span></label>') + '</div></fieldset>' +
        (m.payNow ? '<fieldset class="fs"><legend><h2 class="h-sub">' + esc(t('method')) + '</h2></legend><div class="rlist two-col">' +
          '<label class="rcard"><input type="radio" name="bmethod" value="upi"' + (B.method !== 'card' ? ' checked' : '') + '><span class="dot"></span><span><b>' + esc(t('upi')) + '</b></span></label>' +
          '<label class="rcard"><input type="radio" name="bmethod" value="card"' + (B.method === 'card' ? ' checked' : '') + '><span class="dot"></span><span><b>' + esc(t('card')) + '</b></span></label></div></fieldset>' +
          '<p class="demo-pay">' + ic('lock') + '<span>Demo: no payment is taken. On your own site this is a real UPI or card payment.</span></p>' : '');
    }
    return '<h1 tabindex="-1">' + esc(t('step4')) + '</h1>' + (m.first ? '' : '<p class="flash">' + ic('check') + '<span>' + esc(t('welcomeBack')) + '</span></p>') +
      '<dl class="review">' + rows.map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd><a href="#/book/' + r[2] + '" class="chg">' + esc(t('change')) + '<span class="vh"> ' + esc(r[0]) + '</span></a></div>'; }).join('') + '</dl>' +
      fees + pay + '<p class="muted small">' + esc(t('policyAgree')) + ' <a href="#/policies">' + esc(t('policyLink')) + '</a>.</p>';
  }
  function showErr(id, on) {
    var e = document.getElementById(id); if (!e) return;
    e.classList.toggle('on', on);
    var f = document.querySelector('[data-error="' + id + '"]');
    if (f) {
      f.setAttribute('aria-invalid', on ? 'true' : 'false');
      var ids = (f.getAttribute('aria-describedby') || '').split(/\s+/).filter(function (x) { return x && x !== id; });
      if (on) ids.push(id);
      if (ids.length) f.setAttribute('aria-describedby', ids.join(' ')); else f.removeAttribute('aria-describedby');
    }
  }
  function readForm() {
    ['name', 'phone', 'age', 'gender', 'addr', 'note'].forEach(function (k) { var el = document.getElementById('b' + k); if (el) B[k] = el.value.trim(); });
    saveB();
  }
  function validStep(n, focus) {
    var bad = [];
    if (n >= 1) {
      if (!B.doc) bad.push('e-doc');
      else if (!B.tr || !N.tr(B.tr) || N.tr(B.tr).doc !== B.doc) bad.push('e-tr');
      if (B.mode === 'home' && !B.area) bad.push('e-area');
    }
    if (n >= 2 && bad.length === 0 && !slotStillFree()) bad.push('e-slot');
    if (n >= 3 && bad.length === 0) {
      if (!B.name || B.name.length < 2) bad.push('e-bname');
      if (!N.validPhone(B.phone)) bad.push('e-bphone');
      var ag = +B.age; if (!ag || ag < 1 || ag > 110) bad.push('e-bage');
      if (B.mode === 'home' && (!B.addr || B.addr.length < 10)) bad.push('e-baddr');
    }
    if (focus) {
      ['e-doc', 'e-tr', 'e-area', 'e-slot', 'e-bname', 'e-bphone', 'e-bage', 'e-baddr'].forEach(function (id) { showErr(id, bad.indexOf(id) > -1); });
      var first = bad.filter(Boolean)[0];
      if (first) {
        var f = document.querySelector('[data-error="' + first + '"]') || (first === 'e-tr' ? document.querySelector('input[name="btr"]') : first === 'e-doc' ? document.querySelector('input[name="bdoc"]') : null) || document.getElementById(first);
        if (f) { f.focus(); if (f.scrollIntoView) f.scrollIntoView({ block: 'center' }); }
      }
    }
    return bad.length === 0;
  }
  function stepNeeded(n) { for (var k = 1; k < n; k++) if (!validStep(k, false)) return k; return n; }
  function confirmBooking(btn) {
    if (!slotStillFree()) { flash = t('slotGone'); B.time = null; saveB(); location.hash = '#/book/2'; return; }
    var m = money();
    btn.disabled = true; btn.textContent = t('processing');
    setTimeout(function () {
      var a = N.add({ doc: B.doc, tr: B.tr, date: B.date, time: B.time, mode: B.mode, area: B.mode === 'home' ? B.area : '', addr: B.mode === 'home' ? B.addr : '',
        name: B.name, phone: N.digits(B.phone), age: +B.age, gender: B.gender || '', who: B.who || 'self', note: B.note || '', status: 'booked',
        paid: m.payNow ? m.nowAmt : 0, method: m.payNow ? B.method : '', collected: 0, src: 'site', first: m.first, fresh: true, lang: LANG });
      var d = N.doctor(a.doc);
      if (window.demoKit) window.demoKit.notifyOwner({ title: 'New appointment', body: a.name + ', ' + d.short + ', ' + N.fmtDate(a.date) + ' ' + N.fmtTime(a.time) + (a.mode === 'home' ? ', home visit ' + a.area : '') + ', ' + (a.paid ? N.rs(a.paid) + ' paid online' : 'pay at clinic') });
      try { localStorage.setItem('nd-myphone', a.phone); } catch (e) {}
      resetB();
      location.hash = '#/done/' + a.id;
    }, 900);
  }

  /* ---------------- receipt ---------------- */
  function receipt(a, full) {
    var d = N.doctor(a.doc), x = N.tr(a.tr), isC = a.tr.indexOf('consult') === 0, due = N.dueAt(a);
    return '<div class="receipt"><div class="rc-head"><span class="brand-mark sm" aria-hidden="true">' + ic('wave') + '</span><div><b>' + esc(C.name) + '</b><small>' + esc(C.addr) + '</small></div></div>' +
      '<p class="rc-id"><span>' + esc(t('bookingId')) + '</span><b class="num">' + esc(a.id) + '</b></p>' +
      '<dl class="rc-rows"><div><dt>' + esc(t('patient')) + '</dt><dd>' + esc(a.name) + ' · ' + esc(N.fmtPhone(a.phone)) + '</dd></div>' +
      '<div><dt>' + esc(t('doctorL')) + '</dt><dd>' + esc(d.name) + '</dd></div><div><dt>' + esc(t('treatments')) + '</dt><dd>' + esc(tname(x)) + '</dd></div>' +
      '<div><dt>' + esc(t('when')) + '</dt><dd><b>' + esc(N.fmtLong(a.date)) + '<br>' + ftime(a.time) + ' – ' + ftime(N.toT(N.toM(a.time) + (a.mode === 'home' ? 60 : 30))) + '</b></dd></div>' +
      '<div><dt>' + esc(t('where')) + '</dt><dd>' + (a.mode === 'home' ? esc(t('homeVisit')) + ': ' + esc(a.addr) : esc(t('clinicVisit')) + ': ' + esc(C.addr)) + '</dd></div></dl>' +
      '<table class="bill"><tbody>' + (a.paid ? '<tr><th scope="row">' + esc(t('paidOnline')) + ' (' + esc(a.method === 'card' ? t('card') : t('upi')) + ')</th><td>' + rs(a.paid) + '</td></tr>' : '') +
      (due ? '<tr><th scope="row">' + esc(t('payAtVisit')) + (isC ? '' : '<small>' + esc(t('treatFeeD')) + '</small>') + '</th><td>' + rs(due) + '</td></tr>' : '') + '</tbody></table>' +
      (full ? '<div class="rc-status"><p class="lbl">' + esc(t('status')) + '</p>' + stepsHtml(a) + '</div>' : '') + '</div>';
  }
  function pDone(id) {
    var a = N.get(id); if (!a) return p404();
    return page('done wrap', '<div class="done-head">' + '<span class="done-ic">' + ic('check') + '</span><h1 tabindex="-1">' + esc(t('doneTitle')) + '</h1><p class="lead">' + esc(t('doneSub')) + '</p></div>' +
      receipt(a, true) +
      '<section class="next"><h2>' + esc(t('nextSteps')) + '</h2><ol class="how plain small">' + [t('ns1'), a.mode === 'home' ? t('ns2home') : t('ns2'), t('ns3')].map(function (s, i) { return '<li><span class="how-n">' + (i + 1) + '</span><p>' + esc(s) + '</p></li>'; }).join('') + '</ol></section>' +
      '<div class="actions"><button type="button" class="btn" data-act="ics" data-id="' + a.id + '">' + ic('download') + esc(t('addCal')) + '</button>' +
      '<a class="btn ghost" href="#/my?phone=' + a.phone + '&id=' + a.id + '">' + ic('clock') + esc(t('track')) + '</a>' +
      '<a class="btn quiet" href="#/reschedule/' + a.id + '">' + esc(t('rescheduleOrCancel')) + '</a>' +
      '<button type="button" class="btn quiet" data-act="wa">' + ic('wa') + esc(t('whatsapp')) + '</button></div>');
  }
  function icsEsc(s) { return String(s).replace(/\\/g, '\\\\').replace(/[,;]/g, function (c) { return '\\' + c; }).replace(/\n/g, '\\n'); }
  function downloadIcs(a) {
    var d = N.parse(a.date), m = N.toM(a.time), dur = a.mode === 'home' ? 60 : 30;
    var start = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), 0, m) - 330 * 60000;
    var f = function (ms) { return new Date(ms).toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z'; };
    var x = N.tr(a.tr), doc = N.doctor(a.doc);
    var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Neythal Physio and Dental (demo)//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT',
      'UID:' + a.id + '@neythal-demo', 'DTSTAMP:' + f(Date.now()), 'DTSTART:' + f(start), 'DTEND:' + f(start + dur * 60000),
      'SUMMARY:' + icsEsc(x.name + ' with ' + doc.short + ' (' + C.short + ')'),
      'LOCATION:' + icsEsc(a.mode === 'home' ? a.addr : C.name + ', ' + C.addr),
      'DESCRIPTION:' + icsEsc('Booking ID ' + a.id + '. Please arrive 10 minutes early. Sample appointment from a demo website.'),
      'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEsc('Appointment at ' + C.short), 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'];
    var url = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar' }));
    var link = document.createElement('a'); link.href = url; link.download = 'neythal-' + a.id + '.ics';
    document.body.appendChild(link); link.click(); link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }

  /* ---------------- My appointments ---------------- */
  function upcomingFor(list) {
    var t0 = N.today(), nm = N.nowM();
    return list.filter(function (a) { return ['booked', 'confirmed', 'checkedin'].indexOf(a.status) > -1 && (a.date > t0 || (a.date === t0 && N.toM(a.time) + 30 > nm)); })
      .sort(function (x, y) { return (x.date + x.time).localeCompare(y.date + y.time); });
  }
  function canChange(a) {
    if (['booked', 'confirmed'].indexOf(a.status) < 0) return false;
    var d = N.parse(a.date); d.setMinutes(N.toM(a.time));
    return d.getTime() - Date.now() >= 2 * 3600 * 1000;
  }
  function apptCard(a, hl) {
    var d = N.doctor(a.doc), x = N.tr(a.tr), ok = canChange(a);
    return '<article class="appt' + (hl ? ' hl' : '') + '" id="a-' + a.id + '"><div class="appt-top"><div class="appt-when"><b>' + esc(fdate(a.date)) + '</b><span>' + ftime(a.time) + '</span></div>' +
      '<div><h3>' + esc(tname(x)) + '</h3><p class="muted">' + esc(d.short) + ' · ' + esc(a.mode === 'home' ? t('homeVisit') + ', ' + a.area : t('clinicVisit')) + '</p><p class="muted small num">' + esc(t('bookingId')) + ': ' + esc(a.id) + '</p></div></div>' +
      (a.changed && a.changed.indexOf('Moved by clinic') === 0 && a.status !== 'cancelled' ? '<p class="hint-box moved">' + ic('info') + '<span>' + esc(t('movedByClinic')) + '</span></p>' : '') +
      stepsHtml(a) +
      '<div class="row">' + (ok ? '<a class="btn small" href="#/reschedule/' + a.id + '">' + esc(t('reschedule')) + '</a><button type="button" class="btn small danger" data-act="cancel" data-id="' + a.id + '">' + esc(t('cancel')) + '</button>' : '<p class="muted small">' + (['booked', 'confirmed'].indexOf(a.status) > -1 ? esc(t('tooLate')) : '') + '</p>') +
      '<button type="button" class="btn small quiet" data-act="ics" data-id="' + a.id + '">' + ic('download') + esc(t('addCal')) + '</button></div></article>';
  }
  function pMy(q) {
    var ph = N.digits(q.phone || '');
    if (!ph) {
      var last = ''; try { last = localStorage.getItem('nd-myphone') || ''; } catch (e) {}
      return page('wrap my', '<h1 tabindex="-1">' + esc(t('myTitle')) + '</h1><p class="lead">' + esc(t('mySub')) + '</p>' +
        '<form class="lookup" id="lookup" novalidate><div class="field"><label for="lphone">' + esc(t('phone')) + '</label><input class="input" id="lphone" type="tel" inputmode="numeric" autocomplete="tel-national" value="' + esc(last ? N.fmtPhone(last) : '') + '" data-error="e-lphone" aria-invalid="false" placeholder="98000 01234">' +
        '<p class="err" id="e-lphone">' + ic('alert') + esc(t('errPhone')) + '</p></div><button class="btn block" type="submit">' + esc(t('find')) + '</button></form>' +
        '<p class="demo-note">' + ic('info') + '<span>On a live site, patients confirm their number with a one-time SMS code before seeing their records.</span></p>' +
        '<button type="button" class="btn quiet block" data-act="sample">' + ic('user') + esc(t('sample')) + ': 98000 01001</button>');
    }
    var mine = N.all().filter(function (a) { return N.digits(a.phone) === ph; });
    var up = upcomingFor(mine), upIds = up.map(function (a) { return a.id; });
    var past = mine.filter(function (a) { return upIds.indexOf(a.id) < 0; }).sort(function (x, y) { return (y.date + y.time).localeCompare(x.date + x.time); });
    var docs = N.docsFor(ph), name = mine.length ? mine.sort(function (x, y) { return (y.created || '').localeCompare(x.created || ''); })[0].name : '';
    return page('wrap my', '<h1 tabindex="-1">' + esc(t('myTitle')) + '</h1><p class="who-line"><span>' + esc(tf('forNum', { p: N.fmtPhone(ph) })) + (name ? ' · <b>' + esc(name) + '</b>' : '') + '</span><a href="#/my" class="linkbtn">' + esc(t('changeNumber')) + '</a></p>' +
      (!mine.length ? '<p class="empty">' + esc(t('noneFound')) + '</p><p class="cta-line"><a class="btn" href="#/book">' + esc(t('book')) + '</a></p>' :
        '<section aria-labelledby="h-up"><h2 id="h-up">' + esc(t('upcoming')) + ' <span class="cnt">' + up.length + '</span></h2>' + (up.length ? up.map(function (a) { return apptCard(a, a.id === q.id); }).join('') : '<p class="empty">' + esc(t('noUpcoming')) + '</p>') +
        '<p class="cta-line"><a class="btn ghost" href="#/book">' + ic('plus') + esc(t('book')) + '</a></p></section>' +
        (docs.length ? '<section aria-labelledby="h-docs"><h2 id="h-docs">' + esc(t('docsT')) + '</h2><ul class="doclist">' + docs.map(function (x) {
          return '<li><a href="#/doc/' + x.id + '?phone=' + ph + '">' + ic('file') + '<span><b>' + esc(x.type === 'rx' ? t('rx') : t('exercise')) + '</b><small>' + esc(x.title.split(': ')[1] || x.title) + ' · ' + esc(fdate(x.date)) + ' · ' + esc(N.doctor(x.doc).short) + '</small></span>' + ic('right') + '</a></li>';
        }).join('') + '</ul></section>' : '') +
        '<section aria-labelledby="h-past"><h2 id="h-past">' + esc(t('pastV')) + ' <span class="cnt">' + past.length + '</span></h2><ul class="past">' + past.map(function (a) {
          var x = N.tr(a.tr), st = N.STATUS[a.status];
          return '<li id="a-' + a.id + '" class="' + (a.id === q.id ? 'hl' : '') + '"><div><b>' + esc(fdate(a.date)) + '</b> · ' + ftime(a.time) + '<br><span>' + esc(tname(x)) + ' · ' + esc(N.doctor(a.doc).short) + '</span></div><span class="st st-' + a.status + '">' + esc(st[LANG]) + '</span></li>';
        }).join('') + '</ul></section>'));
  }
  function pDoc(id, q) {
    var x = N.docs().filter(function (d) { return d.id === id; })[0]; if (!x) return p404();
    var d = N.doctor(x.doc), p = N.all().filter(function (a) { return a.id === x.appt; })[0] || {};
    return page('wrap docview', '<div class="noprint">' + back('#/my?phone=' + (q.phone || x.phone), t('backMy')) + '</div>' +
      '<article class="paper" aria-labelledby="doc-title"><header class="paper-h"><span class="brand-mark" aria-hidden="true">' + ic('wave') + '</span><div><b>' + esc(C.name) + '</b><small>' + esc(C.addr) + ' (' + esc(t('sampleAddr').toLowerCase()) + ') · ' + esc(C.phone) + '</small></div><span class="paper-type">' + esc(x.type === 'rx' ? 'Rx' : 'Plan') + '</span></header>' +
      '<dl class="paper-meta"><div><dt>Patient</dt><dd>' + esc(p.name || '') + (p.age ? ', ' + p.age : '') + (p.gender ? ' ' + p.gender : '') + '</dd></div><div><dt>Date</dt><dd>' + esc(N.fmtLong(x.date)) + '</dd></div>' +
      '<div><dt>Doctor</dt><dd>' + esc(d.name) + ', ' + esc(d.quals.map(function (q2) { return q2.split(',')[0]; }).join(', ')) + '</dd></div><div><dt>Ref.</dt><dd class="num">' + esc(x.id) + ' / ' + esc(x.appt) + '</dd></div></dl>' +
      '<h1 id="doc-title" tabindex="-1">' + esc(x.title) + '</h1>' +
      '<ol class="paper-items">' + x.items.map(function (it, i) { return '<li><span class="pi-n">' + (i + 1) + '</span><div><b>' + esc(it[0]) + '</b><p>' + esc(it[1]) + '</p><p class="pi-dose">' + ic('clock') + esc(it[2]) + '</p></div></li>'; }).join('') + '</ol>' +
      '<h2>Advice</h2><ul class="ticks">' + x.advice.map(function (a2) { return '<li>' + ic('check') + esc(a2) + '</li>'; }).join('') + '</ul>' +
      '<p class="paper-review">' + ic('cal') + esc(x.review) + '</p>' +
      '<footer class="paper-f"><div class="sig"><span>' + esc(d.name) + '</span><small>' + esc(d.role) + '</small></div><p>Sample document for a demo website. Not medical advice.</p></footer></article>' +
      '<div class="actions noprint"><button type="button" class="btn" data-act="print">' + ic('print') + esc(t('print')) + '</button></div>');
  }
  function pResched(id) {
    var a = N.get(id); if (!a) return p404();
    var d = N.doctor(a.doc);
    if (!canChange(a)) return page('wrap', back('#/my?phone=' + a.phone + '&id=' + a.id, t('backMy')) + '<h1 tabindex="-1">' + esc(t('reTitle')) + '</h1><p class="warnbox">' + ic('alert') + esc(t('tooLate')) + '</p>');
    if (!R || R.id !== id) R = { id: id, date: a.date, time: null };
    return page('wrap bk resched', back('#/my?phone=' + a.phone + '&id=' + a.id, t('backMy')) + '<h1 tabindex="-1">' + esc(t('reTitle')) + '</h1>' +
      '<p class="lead">' + esc(tf('reSub', { doc: d.short })) + '</p>' +
      '<div class="cur-slot"><p class="lbl">' + esc(t('current')) + '</p><p><b>' + esc(N.fmtLong(a.date)) + ', ' + ftime(a.time) + '</b><br><span class="muted">' + esc(tname(N.tr(a.tr))) + ' · ' + esc(a.mode === 'home' ? t('homeVisit') : t('clinicVisit')) + '</span></p></div>' +
      '<h2 class="h-sub">' + esc(t('pickDate')) + '</h2>' + dateStrip(a.doc, a.mode, R.date, a.id) +
      '<h2 class="h-sub">' + esc(t('pickTime')) + ' · ' + esc(fdate(R.date)) + '</h2><div id="slotArea">' + slotArea(a.doc, R.date, a.mode, R.time, a) + '</div>' +
      '<div class="actions"><button type="button" class="btn" data-act="resave"' + (R.time ? '' : ' disabled') + '>' + esc(t('saveRe')) + (R.time ? ': ' + esc(fdate(R.date)) + ', ' + ftime(R.time) : '') + '</button>' +
      '<button type="button" class="btn danger" data-act="cancel" data-id="' + a.id + '">' + esc(t('cancel')) + '</button></div>');
  }
  var R = null;
  function p404() { return page('wrap', '<h1 tabindex="-1">' + esc(t('notFound')) + '</h1><p class="cta-line"><a class="btn" href="#/">' + esc(t('goHome')) + '</a></p>'); }

  /* ---------------- dialog ---------------- */
  var dlg = document.getElementById('dlg');
  if (dlg && !('closedBy' in HTMLDialogElement.prototype)) {
    var outside = function (e) { var r = dlg.getBoundingClientRect(); return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom; };
    var pressedOut = false;
    dlg.addEventListener('pointerdown', function (e) { pressedOut = outside(e); });
    dlg.addEventListener('pointerup', function (e) { if (pressedOut && outside(e)) dlg.close(); });
  }
  function askCancel(id) {
    var a = N.get(id); if (!a) return;
    dlg.innerHTML = '<div class="sheet-in"><div class="sheet-head"><h1 id="dlgTitle">' + esc(t('cancelTitle')) + '</h1><form method="dialog"><button class="iconbtn" value="" aria-label="Close">' + ic('x') + '</button></form></div>' +
      '<p><b>' + esc(N.fmtLong(a.date)) + ', ' + ftime(a.time) + '</b><br>' + esc(tname(N.tr(a.tr))) + ' · ' + esc(N.doctor(a.doc).short) + '</p>' +
      (a.paid ? '<p class="hint-box">' + ic('info') + esc(tf('cancelRefund', { amt: rs(a.paid) })) + '</p>' : '') +
      '<form method="dialog" class="dlg-actions"><button class="btn quiet" value="keep" autofocus>' + esc(t('keep')) + '</button><button class="btn danger" value="cancel">' + esc(t('cancelYes')) + '</button></form></div>';
    dlg.returnValue = '';
    dlg.onclose = function () {
      var v = dlg.returnValue; dlg.returnValue = '';
      if (v !== 'cancel') return;
      N.update(id, { status: 'cancelled', changed: 'Cancelled by patient', changeSeen: false, changedAt: new Date().toISOString().slice(0, 16) });
      if (window.demoKit) window.demoKit.notifyOwner({ title: 'Appointment cancelled', body: a.name + ', ' + N.doctor(a.doc).short + ', ' + N.fmtDate(a.date) + ' ' + N.fmtTime(a.time) + '. The slot is free again.' });
      flash = t('cancelledMsg'); R = null;
      var target = '#/my?phone=' + N.digits(a.phone);
      if (location.hash === target) route(); else location.hash = target;
    };
    dlg.showModal();
  }

  /* ---------------- events ---------------- */
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act], [data-slot], [data-date]'); if (!el) return;
    var act = el.getAttribute('data-act'), parts = parseHash().parts;
    if (el.hasAttribute('data-slot') && !act) {
      if (parts[0] === 'book') { B.time = el.getAttribute('data-slot'); saveB(); rerenderSlots(B.doc, B.date, B.mode, B.time, null, el.getAttribute('data-slot')); showErr('e-slot', false); refreshBar(2); }
      else if (parts[0] === 'reschedule' && R) { R.time = el.getAttribute('data-slot'); route(true, '[data-slot="' + R.time + '"]'); }
      return;
    }
    if (el.classList.contains('dchip') && !act) {
      var ds = el.getAttribute('data-date');
      if (parts[0] === 'book') { if (B.date !== ds) { B.date = ds; B.time = null; saveB(); } route(true, '.dchip[data-date="' + ds + '"]'); }
      else if (parts[0] === 'reschedule' && R) { if (R.date !== ds) { R.date = ds; R.time = null; } route(true, '.dchip[data-date="' + ds + '"]'); }
      return;
    }
    switch (act) {
      case 'wa': note('On your own site this opens your WhatsApp.'); break;
      case 'call': note('On your own site this calls the clinic’s number.'); break;
      case 'map': note('On your own site this opens Google Maps at your clinic.'); break;
      case 'print': window.print(); break;
      case 'fdept': F.dept = el.getAttribute('data-v'); listRerender('[data-act="fdept"][data-v="' + F.dept + '"]'); break;
      case 'quick':
        var tq = el.getAttribute('data-tr'), dq = el.getAttribute('data-doc');
        resetB(); B.tr = tq || (dq === 'meera' ? 'consult-physio' : 'consult-dental'); B.doc = N.tr(B.tr).doc; B.date = el.getAttribute('data-date'); B.time = el.getAttribute('data-time'); saveB();
        location.hash = '#/book/2'; break;
      case 'bnext':
        var n = +(parts[1] || 1); if (n === 3) readForm();
        if (validStep(n, true)) location.hash = '#/book/' + (n + 1);
        break;
      case 'bconfirm': if (validStep(3, true)) confirmBooking(el); else location.hash = '#/book/' + stepNeeded(4); break;
      case 'ics': var ia = N.get(el.getAttribute('data-id')); if (ia) downloadIcs(ia); break;
      case 'cancel': askCancel(el.getAttribute('data-id')); break;
      case 'resave':
        var ra = N.get(R.id); if (!ra || !R.time) break;
        var still = N.slots(ra.doc, R.date, { mode: ra.mode, ignore: ra.id }).list.filter(function (s) { return s.t === R.time; })[0];
        if (!still || still.s !== 'free') { flash = t('slotGone'); R.time = null; route(true); break; }
        N.update(ra.id, { date: R.date, time: R.time, status: 'booked', fresh: true, changeSeen: false, changed: 'Rescheduled by patient from ' + N.fmtDate(ra.date) + ' ' + N.fmtTime(ra.time), changedAt: new Date().toISOString().slice(0, 16) });
        if (window.demoKit) window.demoKit.notifyOwner({ title: 'Appointment rescheduled', body: ra.name + ', ' + N.doctor(ra.doc).short + ': now ' + N.fmtDate(R.date) + ' ' + N.fmtTime(R.time) + ' (was ' + N.fmtDate(ra.date) + ' ' + N.fmtTime(ra.time) + ')' });
        flash = tf('reDone', { when: fdate(R.date) + ', ' + ftime(R.time) }); var rid = R.id; R = null;
        location.hash = '#/my?phone=' + N.digits(ra.phone) + '&id=' + rid; break;
      case 'sample': location.hash = '#/my?phone=9800001001'; break;
    }
  });
  document.addEventListener('change', function (e) {
    var el = e.target, act = el.getAttribute('data-act');
    if (act === 'fhome') { F.home = el.checked; listRerender('[data-act="fhome"]'); return; }
    if (act === 'fsort') { F.sort = el.value; listRerender('[data-act="fsort"]'); return; }
    if (el.name === 'bdoc') { B.doc = el.value; if (B.tr && N.tr(B.tr).doc !== B.doc) B.tr = null; if (B.doc !== 'meera') B.mode = 'clinic'; B.time = null; saveB(); route(true, 'input[name="bdoc"][value="' + B.doc + '"]'); }
    else if (el.name === 'btr') { B.tr = el.value; if (!canHome()) B.mode = 'clinic'; saveB(); showErr('e-tr', false); route(true, 'input[name="btr"][value="' + B.tr + '"]'); }
    else if (el.name === 'bmode') { B.mode = el.value; B.time = null; saveB(); route(true, 'input[name="bmode"][value="' + B.mode + '"]'); }
    else if (el.id === 'barea') { B.area = el.value; saveB(); showErr('e-area', !el.value); refreshBar(1); }
    else if (el.name === 'bpay') { B.pay = el.value; saveB(); route(true, 'input[name="bpay"][value="' + B.pay + '"]'); }
    else if (el.name === 'bmethod') { B.method = el.value; saveB(); }
    else if (el.name === 'bwho') { B.who = el.value; saveB(); }
    else if (el.id === 'bgender') { B.gender = el.value; saveB(); }
  });
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (el.closest && el.closest('#pform')) { readForm(); if (el.getAttribute('aria-invalid') === 'true') showErr(el.getAttribute('data-error'), false); }
    if (el.id === 'lphone' && el.getAttribute('aria-invalid') === 'true') showErr('e-lphone', false);
  });
  document.addEventListener('submit', function (e) {
    if (e.target.id === 'lookup') {
      e.preventDefault();
      var v = document.getElementById('lphone').value;
      if (!N.validPhone(v)) { showErr('e-lphone', true); document.getElementById('lphone').focus(); return; }
      location.hash = '#/my?phone=' + N.digits(v);
    }
    if (e.target.id === 'pform') e.preventDefault();
  });
  function listRerender(focusSel) { var box = document.getElementById('trList'); if (!box) return; box.innerHTML = trListHtml(); var f = focusSel && box.querySelector(focusSel); if (f) f.focus(); }
  function rerenderSlots(doc, ds, mode, sel, mine, focusT) {
    var box = document.getElementById('slotArea'); if (!box) return;
    box.innerHTML = slotArea(doc, ds, mode, sel, mine);
    var f = box.querySelector('[data-slot="' + focusT + '"]'); if (f) f.focus();
  }
  function refreshBar(n) { var bar = document.querySelector('.bk-bar'); if (bar) bar.outerHTML = sumBar(n); }

  /* ---------------- router ---------------- */
  function parseHash() {
    var h = location.hash.replace(/^#\/?/, ''), q = {}, qi = h.indexOf('?');
    if (qi > -1) { h.slice(qi + 1).split('&').forEach(function (kv) { var p = kv.split('='); if (p[0]) q[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || ''); }); h = h.slice(0, qi); }
    return { parts: h.split('/').filter(Boolean), q: q };
  }
  var lastKey = null;
  function route(keepScroll, focusSel) {
    var r = parseHash(), p = r.parts, html, key = p.join('/');
    if (p[0] === 'book' && !p[1]) {
      resetB();
      if (r.q.tr && N.tr(r.q.tr)) { B.tr = r.q.tr; B.doc = N.tr(r.q.tr).doc; }
      if (r.q.doc && N.doctor(r.q.doc)) { B.doc = r.q.doc; if (B.tr && N.tr(B.tr).doc !== B.doc) B.tr = null; }
      if (r.q.mode === 'home' && B.doc === 'meera') B.mode = 'home';
      if (r.q.date) B.date = r.q.date;
      saveB();
      location.replace('#/book/' + (B.tr && B.date ? 2 : 1)); return;
    }
    if (p[0] === 'book') {
      var n = Math.min(4, Math.max(1, +p[1] || 1)), need = stepNeeded(n);
      if (need < n) { location.replace('#/book/' + need); return; }
      html = pBook(n);
    } else if (!p[0]) html = pHome();
    else if (p[0] === 'treatments') html = pTreatments();
    else if (p[0] === 'treatment') html = pTreatment(p[1]);
    else if (p[0] === 'doctors') html = pDoctors();
    else if (p[0] === 'doctor') html = pDoctor(p[1]);
    else if (p[0] === 'done') html = pDone(p[1]);
    else if (p[0] === 'my') html = pMy(r.q);
    else if (p[0] === 'reschedule') html = pResched(p[1]);
    else if (p[0] === 'doc') html = pDoc(p[1], r.q);
    else if (p[0] === 'about') html = pAbout();
    else if (p[0] === 'faq') html = pFaq();
    else if (p[0] === 'policies') html = pPolicies();
    else html = p404();
    var y = window.scrollY;
    view.innerHTML = html; flash = '';
    document.body.setAttribute('data-page', p[0] || 'home');
    document.body.classList.toggle('has-bar', p[0] === 'book');
    updateChrome(p[0] || 'home', p);
    if (keepScroll) { window.scrollTo(0, y); var f = focusSel && view.querySelector(focusSel); if (f) f.focus(); }
    else {
      window.scrollTo(0, 0);
      if (lastKey !== null) { var h1 = view.querySelector('h1'); if (h1) h1.focus({ preventScroll: true }); }
      if (r.q.id) { var hl = document.getElementById('a-' + r.q.id); if (hl) hl.scrollIntoView({ block: 'center' }); }
    }
    lastKey = key;
    var h1t = view.querySelector('h1');
    document.title = (h1t && p[0] ? h1t.textContent + ' · ' : '') + C.name + ', Velachery (demo website)';
  }

  /* ---------------- header, nav, language, action bar ---------------- */
  var NAV = [['#/', 'home'], ['#/treatments', 'treatments'], ['#/doctors', 'doctors'], ['#/my', 'my'], ['#/about', 'about'], ['#/faq', 'faq'], ['#/policies', 'policies']];
  function updateChrome(pg, parts) {
    var nav = document.getElementById('navList'), cur = pg === 'home' ? '#/' : pg === 'treatment' ? '#/treatments' : pg === 'doctor' ? '#/doctors' : ['reschedule', 'doc'].indexOf(pg) > -1 ? '#/my' : '#/' + pg;
    nav.innerHTML = NAV.map(function (n) { return '<li' + (n[0] === '#/' || n[0] === '#/policies' ? ' class="nav-minor"' : '') + '><a href="' + n[0] + '"' + (n[0] === cur ? ' aria-current="page"' : '') + '>' + esc(t(n[1])) + '</a></li>'; }).join('') +
      '<li class="nav-book"><a class="btn" href="#/book">' + ic('cal') + esc(t('book')) + '</a></li>';
    closeMenu();
    var bar = document.getElementById('actbar'), hideBar = ['book', 'done', 'doc', 'reschedule'].indexOf(pg) > -1;
    bar.hidden = hideBar; document.body.classList.toggle('has-act', !hideBar);
    var bookHref = '#/book', label = t('bookShort');
    if (pg === 'treatment' && parts[1] && N.tr(parts[1]) && !N.hidden(parts[1])) { bookHref = '#/book?tr=' + parts[1]; label = t('bookThis'); }
    if (pg === 'doctor' && parts[1]) bookHref = '#/book?doc=' + parts[1];
    bar.innerHTML = '<button type="button" class="btn quiet wa" data-act="wa">' + ic('wa') + '<span>' + esc(t('whatsapp')) + '</span></button><a class="btn" href="' + bookHref + '">' + ic('cal') + '<span class="ab-lbl">' + esc(label) + '</span></a>';
    document.querySelectorAll('[data-i]').forEach(function (el) { el.textContent = t(el.getAttribute('data-i')); });
    var lb = document.getElementById('langBtn');
    lb.innerHTML = ic('globe') + (LANG === 'en' ? '<span lang="ta">தமிழ்</span>' : '<span lang="en">English</span>');
    lb.setAttribute('aria-label', LANG === 'en' ? 'தமிழில் பார்க்க (switch to Tamil)' : 'Switch to English');
    document.documentElement.lang = LANG;
    document.getElementById('menuBtn').setAttribute('aria-label', t('menu'));
    var foot = document.getElementById('footNav');
    foot.innerHTML = NAV.map(function (n) { return '<li><a href="' + n[0] + '">' + esc(t(n[1])) + '</a></li>'; }).join('');
  }
  function closeMenu() { var b = document.getElementById('menuBtn'), n = document.getElementById('nav'); b.setAttribute('aria-expanded', 'false'); n.classList.remove('open'); }
  document.getElementById('menuBtn').addEventListener('click', function () {
    var b = this, n = document.getElementById('nav'), open = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', String(open)); n.classList.toggle('open', open);
    if (open) { var a = n.querySelector('a'); if (a) a.focus(); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.getElementById('nav').classList.contains('open')) { closeMenu(); document.getElementById('menuBtn').focus(); } });
  document.getElementById('langBtn').addEventListener('click', function () {
    LANG = LANG === 'en' ? 'ta' : 'en'; N.save('lang', LANG); route(true, '#langBtn'); document.getElementById('langBtn').focus();
  });
  window.addEventListener('hashchange', function () { route(false); });
  window.addEventListener('storage', function (e) { if (e.key && e.key.indexOf('nd-') === 0 && e.key !== 'nd-lang' && !document.querySelector('input:focus, textarea:focus')) route(true); });
  route(false);
})();
