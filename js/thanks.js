// After any form is sent: remember the request in this browser tab only, then open /thank-you/.
(function () {
  var KINDS = {
    'Walkthrough request': 'walkthrough', 'Value report request': 'home-value',
    'Buyer game plan request': 'game-plan', 'Listing alerts request': 'listing-alerts'
  };
  window.egrThanks = function (data) {
    try { sessionStorage.setItem('egr-request', JSON.stringify(data)); sessionStorage.setItem('egr-lead', data.type); } catch (e) {}
    location.href = '/thank-you/#' + (KINDS[data.type] || 'request');
  };

  var box = document.getElementById('ty');
  if (!box) return;
  var d = {}; try { d = JSON.parse(sessionStorage.getItem('egr-request') || '{}'); } catch (e) {}
  var kind = location.hash.slice(1);
  if (KINDS[d.type] !== kind) d = {};   // only show details that belong to this form

  function notes(labels) {
    var out = {}, last = '';
    String(d.notes || '').split(' | ').forEach(function (part) {
      var hit = labels.filter(function (l) { return part.indexOf(l + ': ') === 0; })[0];
      if (hit && !(hit in out)) { out[hit] = part.slice(hit.length + 2); last = hit; }
      else if (last) out[last] += ' | ' + part;
    });
    return labels.filter(function (l) { return out[l]; }).map(function (l) { return [l, out[l]]; });
  }
  var cond = { ready: 'Move-in ready', touch: 'Needs touch-ups', work: 'Needs real work' }[d.condition];
  var occ = { lived: "You'll be living there", partly: "You'll be partly moved out", vacant: 'The home will be empty' }[d.occupancy];
  var first = String(d.name || '').trim().split(/\s+/)[0];
  var P = {
    'walkthrough': { h: 'Your walkthrough request is in', title: 'What you requested',
      rows: [['Home', d.address], ['Condition', cond], ["While it's for sale", occ],
             ['Services', d.type ? ['Base service'].concat(String(d['package'] || '').split(' | ').filter(Boolean)).join('\n') : ''], ['Estimated fee', d.rate]],
      next: ["I'll contact you soon to set a time for your free walkthrough.", "At the walkthrough, we'll go over pricing and change any service that doesn't fit.", "If you'd like to move forward, I'll put the plan and final terms in writing."],
      fine: "The fee is an estimate. Final terms are set in a written listing agreement. Commissions are negotiable. Buyer's agent pay, if any, is separate.", link: ['Back to home', '/'] },
    'home-value': { h: 'Your home value report is in the works', title: 'What you requested',
      rows: [['Report for', d.address], ['Condition', cond], ['About your home', d.details]],
      next: ["I'll look at recent sales near you and the homes you'd compete with.", "I'll email your report, usually within a day or two.", "Read it whenever you like. There's no pressure to sell."], link: ['Back to home', '/'] },
    'game-plan': { h: 'Your buyer game plan is in the works', title: 'What you told me',
      rows: notes(['Moving from', 'Timeline', 'Area', 'Price range', 'Lender', 'Home to sell', 'Home to film', 'Notes']),
      next: ["I'll put together a plan based on your answers.", "I'll reach out within a day to share it.", "We'll adjust it together, then start on alerts or tours when you're ready."], link: ['Try the closing costs calculator', '/buying/closing-costs/'] },
    'listing-alerts': { h: 'Your listing alerts request is in', title: 'Your search',
      rows: notes(['Areas', 'Min price', 'Max price', 'Beds', 'Baths', 'Home types', 'Must-haves']),
      next: ["I'll set up your search with these details.", "I'll send your first matches soon.", "After that, you'll hear about new homes and price drops as they happen."], link: ['Back to buying', '/buying/'] }
  }[kind];
  if (!P) return;   // opened directly: the page's own text stays
  document.title = P.h + ' | Cole Tanner';
  document.getElementById('ty-h').textContent = P.h;
  document.getElementById('ty-p').textContent = 'Thank you' + (first ? ', ' + first : '') + '. ' +
    (d.email ? 'A confirmation email is headed to ' + d.email + '.' : "I'll be in touch.");
  function el(t, x) { var e = document.createElement(t); if (x) e.textContent = x; return e; }
  box.textContent = '';
  var rows = P.rows.concat([['Name', d.name], ['Phone', d.phone], ['Email', d.email]]).filter(function (r) { return r[1]; });
  if (rows.length) {
    box.appendChild(el('h2', P.title));
    var dl = el('dl'); rows.forEach(function (r) { var w = el('div'); w.appendChild(el('dt', r[0])); w.appendChild(el('dd', r[1])); dl.appendChild(w); });
    box.appendChild(dl);
  }
  box.appendChild(el('h2', 'What happens next'));
  var ol = el('ol'); P.next.forEach(function (x) { ol.appendChild(el('li', x)); }); box.appendChild(ol);
  var p = el('p', 'See a mistake, or want to talk sooner? Call or text '), a = el('a', '801-919-7574'); a.href = 'tel:8019197574';
  p.appendChild(a); p.appendChild(document.createTextNode('.')); box.appendChild(p);
  var b = el('a', P.link[0]); b.className = 'pill'; b.href = P.link[1]; box.appendChild(b);
  if (P.fine) { var f = el('p', P.fine); f.className = 'f-hint'; box.appendChild(f); }
})();
