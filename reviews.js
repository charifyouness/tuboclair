// ===== Tuboclair — avis dynamiques (Supabase) =====
// ⚠️ RENSEIGNE tes 2 identifiants Supabase (dashboard → Project Settings → API) :
const SUPABASE_URL = 'https://ijeuhkmhtidpsigwgkji.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_kguCwL2lqjEC_P6c-4bLtA_pvMDIAhW';

(function () {
  var configured = window.supabase && SUPABASE_URL.indexOf('TON-PROJET') === -1;
  var list = document.getElementById('reviews-list');
  var sumStars = document.getElementById('reviews-summary-stars');
  var sumText = document.getElementById('reviews-summary-text');
  var recap = document.getElementById('review-recap');
  var form = document.getElementById('review-form');

  // Étoiles pleines/vides
  function stars(n) { n = Math.max(0, Math.min(5, Math.round(n))); return '★'.repeat(n) + '☆'.repeat(5 - n); }
  function esc(s) { return (s || '').replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function card(r) {
    var photo = r.photo_url ? '<img class="review-photo" src="' + esc(r.photo_url) + '" alt="Photo client" loading="lazy" />' : '';
    var who = esc(r.prenom) + (r.ville ? ', ' + esc(r.ville) : '');
    return '<article class="review-card"><div class="review-stars" aria-hidden="true">' + stars(r.note) + '</div>'
      + '<p>« ' + esc(r.avis) + ' »</p>' + photo
      + '<footer><cite>— ' + who + '</cite></footer></article>';
  }

  // Pas encore configuré : on évite tout état "cassé" (pas de "Chargement…" bloqué)
  if (!configured) {
    if (sumText) sumText.textContent = 'Avis clients';
    if (list && !list.children.length) list.innerHTML = '<p class="reviews-note">Les avis clients s\'afficheront ici.</p>';
    return;
  }

  var sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

  // --- Affichage de la liste + moyenne (page avis) ---
  async function loadReviews() {
    var res = await sb.from('avis').select('*').order('created_at', { ascending: false }).limit(300);
    if (res.error) return;
    var data = res.data || [];
    if (list) list.innerHTML = data.length ? data.map(card).join('') : '<p class="reviews-note">Soyez le premier à laisser un avis.</p>';
    if (sumText) {
      if (data.length) {
        var avg = data.reduce(function (s, r) { return s + r.note; }, 0) / data.length;
        if (sumStars) sumStars.textContent = stars(avg);
        sumText.textContent = avg.toFixed(1).replace('.', ',') + '/5 · ' + data.length + ' avis';
      } else { sumText.textContent = 'Aucun avis pour le moment'; }
    }
  }
  if (list) loadReviews();

  // --- Récap noté (fiche produit) ---
  if (recap) {
    (async function () {
      var res = await sb.from('avis').select('note');
      if (res.error || !res.data || !res.data.length) { recap.hidden = true; return; }
      var d = res.data, avg = d.reduce(function (s, r) { return s + r.note; }, 0) / d.length;
      var st = recap.querySelector('.recap-stars'), tx = recap.querySelector('.recap-text');
      if (st) st.textContent = stars(avg);
      if (tx) tx.textContent = avg.toFixed(1).replace('.', ',') + '/5 (' + d.length + (d.length > 1 ? ' avis clients' : ' avis client') + ')';
      recap.hidden = false;
    })();
  }

  // --- Formulaire : publie immédiatement dans Supabase ---
  if (form) {
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      var hp = form.querySelector('[name=bot-field]');
      if (hp && hp.value) return; // piège anti-bot
      var ok = document.getElementById('review-success');
      var err = document.getElementById('review-error');
      if (ok) ok.hidden = true; if (err) err.hidden = true;
      var btn = form.querySelector('button[type=submit]'); var label = btn.textContent;
      btn.disabled = true; btn.textContent = 'Publication…';
      try {
        var prenom = form.prenom.value.trim();
        var ville = form.ville.value.trim();
        var numero = form.numero_commande.value.trim();
        var noteEl = form.querySelector('[name=note]:checked');
        var note = noteEl ? parseInt(noteEl.value, 10) : 0;
        var avis = form.avis.value.trim();
        if (!prenom || !numero || !note || avis.length < 3) throw new Error('champs');

        var photo_url = null;
        var file = form.photo && form.photo.files[0];
        if (file) {
          if (file.size > 6 * 1024 * 1024) throw new Error('photo trop lourde'); // 6 Mo max
          var path = Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '-' + file.name.replace(/[^\w.\-]/g, '_');
          var up = await sb.storage.from('avis-photos').upload(path, file, { upsert: false });
          if (!up.error) photo_url = sb.storage.from('avis-photos').getPublicUrl(path).data.publicUrl;
        }

        var ins = await sb.from('avis').insert({ prenom: prenom, ville: ville, note: note, avis: avis, numero_commande: numero, photo_url: photo_url });
        if (ins.error) throw ins.error;

        // Affichage immédiat en tête de liste
        if (list) {
          var note0 = list.querySelector('.reviews-note'); if (note0) note0.remove();
          list.insertAdjacentHTML('afterbegin', card({ prenom: prenom, ville: ville, note: note, avis: avis, photo_url: photo_url }));
        }
        form.reset();
        var pn = document.getElementById('photo-name'); if (pn) pn.textContent = 'Aucun fichier choisi';
        if (ok) ok.hidden = false;
        loadReviews(); // recalcule la moyenne
      } catch (e2) {
        if (err) err.hidden = false;
      } finally {
        btn.disabled = false; btn.textContent = label;
      }
    });
  }
})();
