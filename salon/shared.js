/* Shared data and helpers for the Ilavam demo (customer site + owner view). */
(function () {
  'use strict';

  var LS_BOOKINGS = 'ilavam-demo-bookings';
  var LS_BLOCKED = 'ilavam-demo-blocked';
  var ADVANCE_RATE = 0.3;
  var TRIAL_FEE = 2500;

  var PACKAGES = [
    { id: 'hd', name: 'Bridal HD makeup', price: 18000, event: 'Wedding',
      note: 'Muhurtham look with hairstyle, saree draping and jewellery setting.' },
    { id: 'airbrush', name: 'Bridal airbrush makeup', price: 25000, event: 'Wedding',
      note: 'Light, even finish that stays through a long day. Hairstyle, draping and jewellery setting included.' },
    { id: 'reception', name: 'Engagement or reception look', price: 12000, event: 'Reception',
      note: 'Evening glam or soft look, hairstyle and draping included.' },
    { id: 'party', name: 'Party makeup', price: 4500, event: 'Party',
      note: 'For family members, bridesmaids and functions. Simple hairstyle included.' },
    { id: 'draping', name: 'Saree draping', price: 1500, event: 'Function',
      note: 'Pleating and draping for silk, Kanjeevaram or pre-pleated sarees.' }
  ];
  var ADDONS = [
    { id: 'mehendi', name: 'Bridal mehendi, hands and feet', price: 6000 }
  ];

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function key(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function fromKey(k) { var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function today() { var d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  function addDays(n) { var d = today(); d.setDate(d.getDate() + n); return d; }
  function rupee(n) { return '₹' + Math.round(n).toLocaleString('en-IN'); }
  function niceDate(k, opts) {
    return fromKey(k).toLocaleDateString('en-IN', opts || { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  }
  function pkg(id) { for (var i = 0; i < PACKAGES.length; i++) if (PACKAGES[i].id === id) return PACKAGES[i]; return null; }
  function addon(id) { for (var i = 0; i < ADDONS.length; i++) if (ADDONS[i].id === id) return ADDONS[i]; return null; }

  function totals(b) {
    var p = pkg(b.pkg);
    var total = (p ? p.price : 0);
    (b.addons || []).forEach(function (a) { var x = addon(a); if (x) total += x.price; });
    var advance = Math.round(total * ADVANCE_RATE / 100) * 100;
    return { total: total, advance: advance, balance: total - advance };
  }

  /* Seeded demo rows, dated relative to today so the demo never looks stale. */
  function seeds() {
    var rows = [
      [3, 'Priya Raghavan', 'hd', 'Kilpauk', 'Early morning', true, 'received', ['mehendi']],
      [6, 'Divya Sundar', 'reception', 'Anna Nagar West', 'Evening', false, 'received', []],
      [11, 'Keerthana M.', 'airbrush', 'Vadapalani', 'Early morning', true, 'received', []],
      [14, 'Sahana Iyer', 'party', 'Studio, Anna Nagar', 'Afternoon', false, 'pending', []],
      [20, 'Nandhini Kumar', 'hd', 'Ambattur', 'Early morning', true, 'received', ['mehendi']],
      [27, 'Aishwarya V.', 'reception', 'T. Nagar', 'Evening', false, 'pending', []],
      [34, 'Meera Balaji', 'airbrush', 'Mogappair', 'Morning', true, 'received', []],
      [41, 'Janani S.', 'hd', 'Egmore', 'Early morning', false, 'received', []]
    ];
    return rows.map(function (r, i) {
      return {
        id: 'IB-' + (2041 + i), name: r[1], phone: '98400 0' + (1100 + i * 37), pkg: r[2], venue: r[3],
        time: r[4], trial: r[5], advance: r[6], addons: r[7], date: key(addDays(r[0])),
        payMethod: r[6] === 'received' ? (i % 2 ? 'Card' : 'UPI') : '', seeded: true
      };
    });
  }

  function read(k) { try { return JSON.parse(localStorage.getItem(k)) || []; } catch (e) { return []; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } }

  function localBookings() { return read(LS_BOOKINGS); }
  function saveBooking(b) { var all = localBookings(); all.push(b); write(LS_BOOKINGS, all); }
  function allBookings() {
    return seeds().concat(localBookings()).sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
  }
  function blocked() { return read(LS_BLOCKED); }
  function toggleBlocked(k) {
    var list = blocked(), i = list.indexOf(k);
    if (i >= 0) list.splice(i, 1); else list.push(k);
    write(LS_BLOCKED, list);
    return i < 0;
  }
  function resetDemo() { try { localStorage.removeItem(LS_BOOKINGS); localStorage.removeItem(LS_BLOCKED); } catch (e) {} }

  /* date key -> 'booked' | 'blocked' */
  function busyMap() {
    var m = {};
    allBookings().forEach(function (b) { m[b.date] = 'booked'; });
    blocked().forEach(function (k) { if (!m[k]) m[k] = 'blocked'; });
    return m;
  }

  /*
   * Month calendar. opts: { month: Date, selected: key, status: fn(key)->{state,label},
   *   onPick: fn(key), onMonth: fn(Date), minMonth: Date, label: string }
   * Renders a grid of buttons; arrow keys move between days.
   */
  function calendar(el, opts) {
    var m = new Date(opts.month.getFullYear(), opts.month.getMonth(), 1);
    var title = m.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
    var min = opts.minMonth ? new Date(opts.minMonth.getFullYear(), opts.minMonth.getMonth(), 1) : null;
    var canPrev = !min || m > min;
    var html = '<div class="cal-head"><button type="button" class="cal-nav" data-nav="-1" aria-label="Previous month"' +
      (canPrev ? '' : ' disabled') + '><span aria-hidden="true">&lsaquo;</span></button>' +
      '<p class="cal-title" aria-live="polite">' + title + '</p>' +
      '<button type="button" class="cal-nav" data-nav="1" aria-label="Next month"><span aria-hidden="true">&rsaquo;</span></button></div>' +
      '<div class="cal-grid" role="grid" aria-label="' + (opts.label || 'Calendar') + ', ' + title + '">' +
      '<div class="cal-row" role="row">';
    ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].forEach(function (d) {
      html += '<span class="cal-dow" role="columnheader" aria-label="' + d + '">' + d.charAt(0) + '</span>';
    });
    html += '</div><div class="cal-row" role="row">';
    var first = m.getDay(), days = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
    var cells = 0;
    for (var i = 0; i < first; i++) { html += '<span class="cal-empty" role="gridcell"></span>'; cells++; }
    for (var d = 1; d <= days; d++) {
      var k = key(new Date(m.getFullYear(), m.getMonth(), d));
      var st = opts.status(k) || {};
      var cls = 'cal-day' + (st.state ? ' is-' + st.state : '') + (k === opts.selected ? ' is-selected' : '') + (k === key(today()) ? ' is-today' : '');
      var aria = niceDate(k, { weekday: 'long', day: 'numeric', month: 'long' }) + (st.label ? ', ' + st.label : '');
      html += '<span role="gridcell"><button type="button" class="' + cls + '" data-key="' + k + '" aria-label="' + aria + '"' +
        (st.disabled ? ' aria-disabled="true"' : '') + (k === opts.selected ? ' aria-pressed="true"' : '') + '>' + d + '</button></span>';
      cells++;
      if (cells % 7 === 0 && d < days) html += '</div><div class="cal-row" role="row">';
    }
    html += '</div></div>';
    el.innerHTML = html;

    el.querySelectorAll('.cal-nav').forEach(function (b) {
      b.addEventListener('click', function () {
        opts.onMonth(new Date(m.getFullYear(), m.getMonth() + (+b.dataset.nav), 1));
      });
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
    PACKAGES: PACKAGES, ADDONS: ADDONS, ADVANCE_RATE: ADVANCE_RATE, TRIAL_FEE: TRIAL_FEE,
    key: key, fromKey: fromKey, today: today, addDays: addDays, rupee: rupee, niceDate: niceDate,
    pkg: pkg, addon: addon, totals: totals, allBookings: allBookings, localBookings: localBookings,
    saveBooking: saveBooking, blocked: blocked, toggleBlocked: toggleBlocked, busyMap: busyMap,
    resetDemo: resetDemo, calendar: calendar
  };
})();
