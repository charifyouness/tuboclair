// Prix de l'outil. Offre de lancement jusqu'au 28 février 2027 inclus (heure de Paris), puis 69,90 €.
// Mêmes valeurs à garder dans netlify/functions/create-checkout.js, qui fixe le prix réellement payé.
(function () {
  var lancement = Date.now() < Date.parse('2027-03-01T00:00:00+01:00');
  window.TUBO_PRIX = lancement ? 49.90 : 69.90;
  if (lancement) return;
  document.addEventListener('DOMContentLoaded', function () {
    var t = '69,90\u00a0€';
    document.querySelectorAll('[data-lancement]').forEach(function (e) { e.remove(); });
    document.querySelectorAll('[data-prix]').forEach(function (e) { e.textContent = t; });
    var ld = document.querySelector('script[type="application/ld+json"]');
    if (ld) { ld.textContent = ld.textContent.replace('"49.90"', '"69.90"').replace(',"priceValidUntil":"2027-02-28"', ''); }
  });
})();
