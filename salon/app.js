/* Customer site: gallery filter, WhatsApp note, booking flow. */
(function () {
  'use strict';
  var I = window.Ilavam;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* Gallery filter */
  $$('.chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.dataset.filter;
      $$('.chip').forEach(function (c) { c.setAttribute('aria-pressed', c === chip ? 'true' : 'false'); });
      $$('.gallery li').forEach(function (li) { li.hidden = f !== 'all' && li.dataset.event !== f; });
    });
  });

  /* WhatsApp note */
  var toast = $('#wa-note'), toastTimer, hideTimer;
  $('#wa-btn').addEventListener('click', function () {
    clearTimeout(hideTimer);
    toast.hidden = false;
    requestAnimationFrame(function () { toast.classList.add('show'); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('show');
      hideTimer = setTimeout(function () { toast.hidden = true; }, 250);
    }, 3200);
  });

  /* Booking dialog */
  var dlg = $('#book'), form = $('#book-form');
  var titles = ['Choose your package', 'Pick your event date', 'Your details', 'Pay advance to block your date', 'Booking confirmed'];
  var state = { step: 1, date: '', month: I.today() };
  var opener = null;

  // Package choices
  $('#pkg-choices').innerHTML = I.PACKAGES.map(function (p, i) {
    return '<label class="choice"><input type="radio" name="pkg" value="' + p.id + '"' + (i === 0 ? '' : '') + '>' +
      '<span class="choice-main"><b>' + p.name + '</b><small>' + p.note + '</small></span>' +
      '<span class="choice-price">' + I.rupee(p.price) + '</span></label>';
  }).join('');

  function current() {
    var p = form.querySelector('input[name="pkg"]:checked');
    return {
      pkg: p ? p.value : '',
      addons: $$('input[name="addon"]:checked', form).map(function (a) { return a.value; }),
      date: state.date,
      time: form.time.value,
      trial: form.trial.checked,
      name: form.name.value.trim(),
      phone: form.phone.value.trim(),
      venue: form.venue.value.trim(),
      payMethod: (form.querySelector('input[name="pay"]:checked') || {}).value || 'UPI'
    };
  }

  function busy() { return I.busyMap(); }

  function renderCal() {
    var map = busy(), t = I.key(I.today());
    I.calendar($('#book-cal'), {
      month: state.month, selected: state.date, minMonth: I.today(), label: 'Event date',
      status: function (k) {
        if (k < t) return { state: 'past', disabled: true, label: 'past' };
        if (map[k]) return { state: 'booked', disabled: true, label: 'already booked' };
        return { state: 'open', label: 'open' };
      },
      onPick: function (k) {
        state.date = k;
        $('#err-date').hidden = true;
        $('#picked-date').textContent = 'Your date: ' + I.niceDate(k, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + '. It is open.';
        renderCal();
        var sel = $('#book-cal .is-selected'); if (sel) sel.focus();
      },
      onMonth: function (m) { state.month = m; renderCal(); }
    });
  }

  function dl(rows) {
    return rows.map(function (r) { return '<div' + (r[2] ? ' class="' + r[2] + '"' : '') + '><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('');
  }

  function summaryRows(b) {
    var p = I.pkg(b.pkg), t = I.totals(b);
    var rows = [['Package', p.name], ['Date', I.niceDate(b.date)], ['Time', b.time]];
    b.addons.forEach(function (a) { rows.push(['Add-on', I.addon(a).name]); });
    if (b.trial) rows.push(['Trial', I.rupee(I.TRIAL_FEE) + ', paid at the trial']);
    rows.push(['Total', I.rupee(t.total)]);
    rows.push(['Advance now (30%)', I.rupee(t.advance), 'is-strong']);
    rows.push(['Balance on the day', I.rupee(t.balance)]);
    return rows;
  }

  function show(step) {
    state.step = step;
    $$('.step', form).forEach(function (s) { s.hidden = +s.dataset.step !== step; });
    $('#book-title').textContent = titles[step - 1];
    $('#book-step-label').textContent = step <= 4 ? 'Step ' + step + ' of 4' : 'Done';
    $$('.progress li', form).forEach(function (li, i) {
      if (i + 1 === step) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
      li.classList.toggle('is-done', i + 1 < step);
    });
    $('.progress', form).hidden = step > 4;
    $('#book-foot').hidden = step > 4;
    $('#back').hidden = step === 1;
    var b = current();
    if (step === 4) {
      $('#summary').innerHTML = dl(summaryRows(b));
      $('#next').textContent = 'Pay ' + I.rupee(I.totals(b).advance) + ' advance';
    } else {
      $('#next').textContent = 'Continue';
    }
    if (step === 2) renderCal();
    $('.book-body', form).scrollTop = 0;
    var focusEl = step === 5 ? $('#done-title') : $('#book-title');
    if (step === 5) focusEl.focus();
  }

  function validateDetails() {
    var ok = true;
    [['name', 'err-name'], ['phone', 'err-phone']].forEach(function (f) {
      var el = form[f[0]], good = el.checkValidity();
      el.setAttribute('aria-invalid', good ? 'false' : 'true');
      $('#' + f[1]).hidden = good;
      if (!good && ok) { el.focus(); ok = false; }
    });
    return ok;
  }
  ['name', 'phone'].forEach(function (n) {
    form[n].addEventListener('input', function () {
      if (form[n].getAttribute('aria-invalid') === 'true' && form[n].checkValidity()) {
        form[n].setAttribute('aria-invalid', 'false');
        $('#err-' + n).hidden = true;
      }
    });
    form[n].addEventListener('blur', function () {
      if (form[n].value && !form[n].checkValidity()) {
        form[n].setAttribute('aria-invalid', 'true');
        $('#err-' + n).hidden = false;
      }
    });
  });
  form.addEventListener('change', function (e) { if (e.target.name === 'pkg') $('#err-pkg').hidden = true; });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var b = current();
    if (state.step === 1) {
      if (!b.pkg) { $('#err-pkg').hidden = false; return; }
      return show(2);
    }
    if (state.step === 2) {
      if (!b.date || busy()[b.date]) { $('#err-date').hidden = false; return; }
      return show(3);
    }
    if (state.step === 3) {
      if (!validateDetails()) return;
      return show(4);
    }
    if (state.step === 4) {
      var btn = $('#next');
      btn.disabled = true; btn.textContent = 'Processing (demo)...';
      setTimeout(function () {
        var t = I.totals(b);
        var booking = {
          id: 'IB-' + (3000 + Math.floor(Math.random() * 900)), name: b.name, phone: b.phone, pkg: b.pkg, addons: b.addons,
          venue: b.venue || 'Not given', time: b.time, trial: b.trial, date: b.date, advance: 'received',
          payMethod: b.payMethod, created: new Date().toISOString(), isNew: true
        };
        I.saveBooking(booking);
        $('#done-text').textContent = 'Thank you, ' + b.name.split(' ')[0] + '. ' + I.niceDate(b.date, { weekday: 'long', day: 'numeric', month: 'long' }) +
          ' is now held for you. Booking ' + booking.id + '.';
        $('#done-summary').innerHTML = dl([
          ['Package', I.pkg(b.pkg).name], ['Advance paid (' + b.payMethod + ')', I.rupee(t.advance), 'is-strong'],
          ['Balance on the day', I.rupee(t.balance)]
        ]);
        btn.disabled = false;
        show(5);
      }, 900);
    }
  });

  $('#back').addEventListener('click', function () { if (state.step > 1) show(state.step - 1); });

  function openBooking(pkgId, addonId) {
    form.reset();
    state.date = ''; state.month = I.today();
    $('#picked-date').textContent = 'No date picked yet.';
    $$('.field-error', form).forEach(function (x) { x.hidden = true; });
    $$('[aria-invalid]', form).forEach(function (x) { x.setAttribute('aria-invalid', 'false'); });
    if (pkgId) { var r = form.querySelector('input[name="pkg"][value="' + pkgId + '"]'); if (r) r.checked = true; }
    if (addonId) { var a = form.querySelector('input[name="addon"][value="' + addonId + '"]'); if (a) a.checked = true; }
    show(pkgId ? 2 : 1);
    dlg.showModal();
  }

  $$('[data-book]').forEach(function (b) {
    b.addEventListener('click', function () { opener = b; openBooking(b.dataset.book, b.dataset.addon); });
  });
  $$('[data-close]', dlg).forEach(function (b) { b.addEventListener('click', function () { dlg.close(); }); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', function () { if (opener) opener.focus(); });
})();
