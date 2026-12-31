(function () {
  function $(i) { return document.getElementById(i); }
  var form = $('retract-form'), conf = $('retract-confirm'), ok = $('retract-ok'), d;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    d = { nom: form.nom.value.trim(), commande: form.commande.value.trim(), email: form.email.value.trim(), site: form.site.value };
    $('retract-texte').textContent = 'Je soussigné(e) ' + d.nom + ' vous notifie ma rétractation du contrat portant sur la commande ' + d.commande + '. Accusé de réception à envoyer à : ' + d.email + '.';
    form.hidden = true; conf.hidden = false; $('retract-erreur').hidden = true; ok.focus();
  });
  $('retract-non').addEventListener('click', function () { conf.hidden = true; form.hidden = false; });
  ok.addEventListener('click', function () {
    ok.disabled = true; ok.textContent = 'Envoi…';
    fetch('/.netlify/functions/retractation', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) })
      .then(function (r) { if (!r.ok) throw new Error(); return r.json(); })
      .then(function (r) {
        conf.hidden = true; $('retract-fini').hidden = false;
        $('retract-fini').textContent = 'Votre rétractation a bien été envoyée' + (r.date ? ' le ' + r.date : '') + '. Un accusé de réception vient de partir à ' + d.email + '.';
      })
      .catch(function () {
        $('retract-mail').href = 'mailto:contact@tuboclair.com?subject=' + encodeURIComponent('Rétractation, commande ' + d.commande) + '&body=' + encodeURIComponent($('retract-texte').textContent);
        $('retract-erreur').hidden = false;
      })
      .finally(function () { ok.disabled = false; ok.textContent = 'Confirmer la rétractation'; });
  });
})();
