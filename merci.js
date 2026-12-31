// Confirme la commande seulement si Stripe dit qu'elle est payée.
(function () {
  function $(i) { return document.getElementById(i); }
  var id = new URLSearchParams(location.search).get('session_id');
  function message(t, p) { $('merci-titre').textContent = t; $('merci-texte').textContent = p; }
  if (!id) { message('Aucune commande à afficher', 'Si vous venez de payer, vérifiez vos e-mails ou écrivez-nous.'); return; }
  fetch('/.netlify/functions/order-status?session_id=' + encodeURIComponent(id)).then(function (r) {
    if (!r.ok) throw new Error(); return r.json();
  }).then(function (o) {
    if (!o.paye) { message('Paiement non confirmé', "Votre paiement n'est pas encore validé. Si vous avez été débité, écrivez-nous et nous vérifierons."); return; }
    message('Merci, votre commande est confirmée !', 'Votre paiement est bien reçu.');
    $('merci-badge').hidden = false; $('merci-suite').hidden = false;
    if (o.commande) { $('merci-num').textContent = o.commande; $('merci-ref').hidden = false; }
    if (window.tuboAchat) window.tuboAchat(o);
  }).catch(function () {
    message('Merci !', "Nous n'arrivons pas à afficher votre commande pour l'instant. Si votre paiement est passé, elle est bien enregistrée. Écrivez-nous en cas de doute.");
  });
})();
