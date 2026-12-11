/* Owner's view: booking list, totals, calendar with blocking. */
(function () {
  'use strict';
  var I = window.Ilavam;
  var $ = function (s) { return document.querySelector(s); };
  var filter = 'all';
  var month = I.today();

  $('#owner-date').textContent = I.today().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function upcoming() {
    var t = I.key(I.today());
    return I.allBookings().filter(function (b) { return b.date >= t; });
  }

  function renderStats(rows) {
    var adv = 0, bal = 0, pend = 0;
    rows.forEach(function (b) {
      var t = I.totals(b);
      if (b.advance === 'received') { adv += t.advance; bal += t.balance; } else { pend++; bal += t.total; }
    });
    $('#st-count').textContent = rows.length;
    $('#st-adv').textContent = I.rupee(adv);
    $('#st-bal').textContent = I.rupee(bal);
    $('#st-pend').textContent = pend;
  }

  function renderList(rows) {
    var list = rows.filter(function (b) { return filter === 'all' || b.advance !== 'received'; });
    // Newest demo bookings first, then by date
    list.sort(function (a, b) { return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0) || (a.date < b.date ? -1 : 1); });
    if (!list.length) { $('#bk-list').innerHTML = '<li class="bk-empty">Nothing here.</li>'; return; }
    $('#bk-list').innerHTML = list.map(function (b) {
      var p = I.pkg(b.pkg), t = I.totals(b), got = b.advance === 'received';
      var extras = (b.addons || []).map(function (a) { return I.addon(a).name; });
      if (b.trial) extras.push('Trial booked');
      return '<li class="bk' + (b.isNew ? ' is-new' : '') + '">' +
        '<div class="bk-date"><span class="bk-d">' + I.fromKey(b.date).getDate() + '</span><span class="bk-m">' +
        I.fromKey(b.date).toLocaleDateString('en-IN', { month: 'short' }) + '</span></div>' +
        '<div class="bk-main">' +
        '<p class="bk-name">' + esc(b.name) + (b.isNew ? ' <span class="tag tag-new">New, from your site</span>' : '') + '</p>' +
        '<p class="bk-pkg">' + esc(p ? p.name : b.pkg) + ' &middot; ' + esc(b.time) + '</p>' +
        '<p class="bk-meta">' + esc(b.venue) + (extras.length ? ' &middot; ' + esc(extras.join(', ')) : '') + '</p>' +
        '<p class="bk-meta">' + esc(b.id) + ' &middot; ' + esc(b.phone) + '</p>' +
        '</div>' +
        '<div class="bk-money">' +
        '<span class="tag ' + (got ? 'tag-ok' : 'tag-wait') + '">' + (got ? 'Advance received' : 'Awaiting advance') + '</span>' +
        '<p class="bk-amt">' + (got ? I.rupee(t.advance) + ' via ' + esc(b.payMethod || 'UPI') : I.rupee(t.advance) + ' due') + '</p>' +
        '<p class="bk-bal">Balance ' + I.rupee(got ? t.balance : t.total) + ' on the day</p>' +
        '</div></li>';
    }).join('');
  }

  function renderCal() {
    var map = I.busyMap(), t = I.key(I.today());
    var byDate = {};
    I.allBookings().forEach(function (b) { byDate[b.date] = b; });
    I.calendar($('#owner-cal'), {
      month: month, minMonth: I.today(), label: 'Booked dates',
      status: function (k) {
        if (k < t) return { state: 'past', disabled: true, label: 'past' };
        if (map[k] === 'booked') return { state: 'booked', disabled: true, label: 'booked by ' + byDate[k].name };
        if (map[k] === 'blocked') return { state: 'blocked', label: 'blocked by you, tap to open' };
        return { state: 'open', label: 'open, tap to block' };
      },
      onPick: function (k) {
        var nowBlocked = I.toggleBlocked(k);
        $('#cal-status').textContent = I.niceDate(k, { weekday: 'long', day: 'numeric', month: 'long' }) +
          (nowBlocked ? ' blocked. Customers can no longer pick it.' : ' is open again for customers.');
        renderCal();
        var el = document.querySelector('#owner-cal [data-key="' + k + '"]'); if (el) el.focus();
      },
      onMonth: function (m) { month = m; renderCal(); }
    });
  }

  function render() {
    var rows = upcoming();
    renderStats(rows);
    renderList(rows);
    renderCal();
  }

  document.querySelectorAll('.seg button').forEach(function (b) {
    b.addEventListener('click', function () {
      filter = b.dataset.f;
      document.querySelectorAll('.seg button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      renderList(upcoming());
    });
  });

  $('#reset').addEventListener('click', function () {
    I.resetDemo();
    $('#cal-status').textContent = 'Demo bookings and blocked dates cleared.';
    render();
  });

  window.addEventListener('storage', render);
  render();
})();
