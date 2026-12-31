// Confirme la commande seulement si Stripe dit qu'elle est payée.
(function () {
  function $(i) { return document.getElementById(i); }
  var params = new URLSearchParams(location.search), id = params.get('session_id');
  function message(t, p) { $('merci-titre').textContent = t; $('merci-texte').textContent = p; }

  // Filtre proposé après l'achat : jamais débité sans un paiement validé par le client.
  var STRIPE_PK = 'pk_live_2WVJY0icQqDWew7VWsrXeq2d'; // clé publiable, la même que dans checkout.html
  function dire(t) { $('filtre').hidden = false; $('filtre-offre').hidden = true; $('filtre-message').textContent = t; $('filtre-message').hidden = false; }
  function retourFiltre(f) {
    $('filtre-titre').textContent = 'Votre filtre inox';
    fetch('/.netlify/functions/order-status?session_id=' + encodeURIComponent(f)).then(function (r) {
      if (!r.ok) throw new Error(); return r.json();
    }).then(function (o) {
      dire(o.paye && o.complement ? 'Paiement reçu. Votre filtre est ajouté, commande ' + o.commande + '.' : "Le paiement du filtre n'est pas confirmé. Votre première commande reste bien enregistrée.");
    }).catch(function () { dire("Nous n'arrivons pas à vérifier le paiement du filtre. Votre première commande reste bien enregistrée."); });
  }
  function chargerStripe() {
    return new Promise(function (ok, non) {
      if (window.Stripe) return ok();
      var s = document.createElement('script'); s.src = 'https://js.stripe.com/v3/'; s.onload = ok; s.onerror = non; document.head.appendChild(s);
    });
  }
  function proposer(f) {
    var prix = f.prix.toFixed(2).replace('.', ',') + '\u00a0€', vu = 'tubo_filtre_non_' + id;
    try { if (sessionStorage.getItem(vu)) return; } catch (e) {}
    $('filtre-detail').textContent = f.contenu + ', ' + f.dimensions + '.';
    $('filtre-prix').textContent = prix;
    $('filtre-oui').textContent = 'Ajouter le filtre pour ' + prix;
    $('filtre').hidden = false;
    $('filtre-non').addEventListener('click', function () {
      try { sessionStorage.setItem(vu, '1'); } catch (e) {}
      $('filtre').hidden = true;
    });
    $('filtre-oui').addEventListener('click', function () {
      $('filtre-oui').disabled = true;
      chargerStripe().then(function () {
        return fetch('/.netlify/functions/create-filtre', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ session_id: id }) });
      }).then(function (r) {
        if (!r.ok) throw new Error(); return r.json();
      }).then(function (d) {
        return Stripe(STRIPE_PK).initEmbeddedCheckout({ clientSecret: d.clientSecret });
      }).then(function (c) {
        $('filtre-oui').hidden = true;
        $('filtre-non').addEventListener('click', function () { c.destroy(); });
        c.mount('#filtre-paiement');
      }).catch(function () { dire("Cette offre n'est pas disponible pour le moment. Rien n'a été débité, et votre première commande reste bien enregistrée."); });
    });
  }

  if (!id) { message('Aucune commande à afficher', 'Si vous venez de payer, vérifiez vos e-mails ou écrivez-nous.'); return; }
  fetch('/.netlify/functions/order-status?session_id=' + encodeURIComponent(id)).then(function (r) {
    if (!r.ok) throw new Error(); return r.json();
  }).then(function (o) {
    if (!o.paye) { message('Paiement non confirmé', "Votre paiement n'est pas encore validé. Si vous avez été débité, écrivez-nous et nous vérifierons."); return; }
    message('Merci, votre commande est confirmée !', 'Votre paiement est bien reçu.');
    $('merci-badge').hidden = false; $('merci-suite').hidden = false;
    if (o.commande) { $('merci-num').textContent = o.commande; $('merci-ref').hidden = false; }
    if (window.tuboAchat && !o.complement) window.tuboAchat(o);
    var filtre = params.get('filtre');
    if (filtre) retourFiltre(filtre); else if (o.offre) proposer(o.offre);
  }).catch(function () {
    message('Merci !', "Nous n'arrivons pas à afficher votre commande pour l'instant. Si votre paiement est passé, elle est bien enregistrée. Écrivez-nous en cas de doute.");
  });
})();
