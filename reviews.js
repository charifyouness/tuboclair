// ===== Tuboclair — affichage des avis =====
// Les avis viennent de avis.json. N'y mettre QUE de vrais avis reçus. Exemple d'une entrée :
// { "prenom": "…", "ville": "…", "note": 4, "avis": "…", "date": "2027-01-20", "offert": false, "photo": "img/avis/….jpg" }
// "offert": true si la personne a reçu le produit gratuitement : la mention s'affiche automatiquement.
(function () {
  var home = document.getElementById('home-reviews');
  var list = document.getElementById('reviews-list');
  var recap = document.getElementById('review-recap');
  if (!home && !list && !recap) return;

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function stars(n) { n = Math.max(0, Math.min(5, Math.round(n))); return '★'.repeat(n) + '☆'.repeat(5 - n); }
  function card(r) {
    var a = el('article', 'review-card');
    var s = el('div', 'review-stars', stars(r.note)); s.setAttribute('role', 'img'); s.setAttribute('aria-label', r.note + ' sur 5');
    a.appendChild(s);
    if (r.offert) a.appendChild(el('span', 'offered', 'Produit offert'));
    a.appendChild(el('p', '', '« ' + r.avis + ' »'));
    if (r.photo) { var i = el('img', 'review-photo'); i.src = r.photo; i.alt = 'Photo envoyée par ' + r.prenom; i.loading = 'lazy'; a.appendChild(i); }
    var d = r.date ? ' · ' + new Date(r.date).toLocaleDateString('fr-FR') : '';
    a.appendChild(el('cite', '', '— ' + r.prenom + (r.ville ? ', ' + r.ville : '') + d));
    return a;
  }

  fetch('avis.json').then(function (r) { return r.ok ? r.json() : []; }).then(function (avis) {
    if (!avis.length) return; // rien à montrer : aucune étoile, aucun faux emplacement
    avis.sort(function (a, b) { return (b.date || '').localeCompare(a.date || ''); });
    var avg = avis.reduce(function (s, r) { return s + r.note; }, 0) / avis.length;
    var txt = avg.toFixed(1).replace('.', ',') + '/5 · ' + avis.length + ' avis';
    if (list) {
      avis.forEach(function (r) { list.appendChild(card(r)); });
      var st = document.getElementById('reviews-summary-stars');
      st.textContent = stars(avg); st.hidden = false;
      document.getElementById('reviews-summary-text').textContent = txt;
    }
    if (home) { avis.slice(0, 3).forEach(function (r) { home.appendChild(card(r)); }); document.getElementById('avis').hidden = false; }
    if (recap) { recap.querySelector('.recap-stars').textContent = stars(avg); recap.querySelector('.recap-text').textContent = txt; recap.hidden = false; }
  }).catch(function () {});
})();
