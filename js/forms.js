// Sends any <form data-egr-form data-type="..."> to the Google Sheet script.
(function () {
  function send(data, ok, bad) {
    var url = window.EGR_SCRIPT_URL;
    if (!url) { bad('This form isn\'t connected yet. Please call or text <a href="tel:8019197574">801-919-7574</a>.'); return; }
    var body = new URLSearchParams(window.egrSource ? egrSource(data) : data), sent = false;
    if (window.egrDesk) egrDesk(body);
    try { sent = navigator.sendBeacon && navigator.sendBeacon(url, body); } catch (e) {}
    if (sent) { ok(); return; }
    fetch(url, { method: 'POST', mode: 'no-cors', body: body }).then(ok).catch(function () {
      bad('Something went wrong. Please call or text <a href="tel:8019197574">801-919-7574</a>.');
    });
  }
  document.querySelectorAll('form[data-egr-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var err = form.querySelector('.f-err'); err.textContent = '';
      var f = new FormData(form);
      if (!(f.get('name') || '').trim()) { err.textContent = 'Please add your name.'; return; }
      if (!(f.get('phone') || '').trim() && !(f.get('email') || '').trim()) { err.textContent = 'Please add a phone number or email.'; return; }
      var notes = [];
      form.querySelectorAll('[data-note]').forEach(function (el) {
        var label = el.getAttribute('data-note'), val;
        if (el.matches('fieldset')) {
          val = Array.prototype.slice.call(el.querySelectorAll('input:checked')).map(function (i) { return i.value; }).join(', ');
        } else { val = el.value; }
        if (val && val.trim()) notes.push(label + ': ' + val.trim());
      });
      var data = { type: form.getAttribute('data-type'), name: f.get('name'), phone: f.get('phone') || '', email: f.get('email') || '',
             address: f.get('area') || '', notes: notes.join(' | ') };
      // The Google script reads answers by label, so answers it doesn't know travel inside Notes
      var out = {}, k, home = [], rest = [], typed = '';
      for (k in data) out[k] = data[k];
      notes.forEach(function (n) {
        if (/^(Home to sell|Moving from|Home to film): /.test(n)) home.push(n);
        else if (n.indexOf('Notes: ') === 0) typed = n.slice(7);
        else rest.push(n);
      });
      // Value reports: the lead email shows the address and condition but not Notes, so details about the home go there
      if (data.type === 'Value report request') {
        var about = [], other = [];
        rest.forEach(function (n) {
          if (n.indexOf('Address: ') === 0) { out.address = data.address = n.slice(9); other.push(n); }
          else if (/^(Floor plan|Finished basement|Upgrades|Other upgrades): /.test(n)) about.push(n);
          else other.push(n);
        });
        out.condition = data.details = about.join('\n');
        out.notes = other.join(' | ');
      }
      if (home.length) out.notes = rest.concat('Notes: ' + home.join(' | ') + (typed ? ' | ' + typed : '')).join(' | ');
      send(out, function () { window.egrThanks(data); },
        function (m) { err.innerHTML = m; });
    });
  });
})();
