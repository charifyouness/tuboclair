// ===== Tuboclair — mesure des pubs (Meta + Google) =====
// Tant que ces identifiants sont vides, rien ne se charge et aucun bandeau ne s'affiche.
var TUBO_SUIVI = {
  META_PIXEL_ID: '',        // ex. '123456789012345'
  GOOGLE_ADS_ID: 'AW-18444682861',        // ex. 'AW-123456789'
  GOOGLE_ADS_ACHAT: 'AW-18444682861/vzxtCN2eq9kdEO2MjttE'      // ex. 'AW-123456789/AbCdEfGh' (conversion « Achat »)
};

(function () {
  var C = TUBO_SUIVI, KEY = 'tubo_cookies', SIX_MOIS = 182 * 864e5;
  var actif = !!(C.META_PIXEL_ID || C.GOOGLE_ADS_ID), charge = false, attente = [];

  function lire() { try { var v = JSON.parse(localStorage.getItem(KEY)); return v && Date.now() - v.t < SIX_MOIS ? v.c : null; } catch (e) { return null; } }
  function ecrire(c) { try { localStorage.setItem(KEY, JSON.stringify({ c: c, t: Date.now() })); } catch (e) {} }
  function script(src) { var s = document.createElement('script'); s.async = true; s.src = src; document.head.appendChild(s); }

  function envoyer(e) {
    if (C.META_PIXEL_ID) fbq('track', e.meta, e.data || {}, e.id ? { eventID: e.id } : {});
    if (C.GOOGLE_ADS_ID && e.google) gtag('event', e.google, e.gdata || {});
  }
  function charger() {
    if (charge) return; charge = true;
    if (C.META_PIXEL_ID) {
      var n = window.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      window._fbq = n; n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
      script('https://connect.facebook.net/en_US/fbevents.js');
      fbq('init', C.META_PIXEL_ID); fbq('track', 'PageView');
    }
    if (C.GOOGLE_ADS_ID) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { dataLayer.push(arguments); };
      gtag('consent', 'default', { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted', analytics_storage: 'granted' });
      gtag('js', new Date()); gtag('config', C.GOOGLE_ADS_ID);
      script('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(C.GOOGLE_ADS_ID));
    }
    attente.splice(0).forEach(envoyer);
  }
  function suivre(e) { if (!actif) return; if (charge) envoyer(e); else if (lire() !== 'non') attente.push(e); }

  // Achat : appelé par merci.js après vérification du paiement, une seule fois par commande.
  window.tuboAchat = function (o) {
    var k = 'tubo_achat_' + o.commande;
    try { if (localStorage.getItem(k)) return; localStorage.setItem(k, '1'); } catch (e) {}
    suivre({ meta: 'Purchase', id: o.commande, data: { value: o.montant, currency: o.devise, content_type: 'product', content_ids: ['tuboclair-76'] },
      google: C.GOOGLE_ADS_ACHAT ? 'conversion' : null, gdata: { send_to: C.GOOGLE_ADS_ACHAT, value: o.montant, currency: o.devise, transaction_id: o.commande } });
  };

  function bandeau() {
    if (document.querySelector('.cookie-bar')) return;
    var b = document.createElement('div');
    b.className = 'cookie-bar'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'Choix des cookies');
    b.innerHTML = '<p>Avec votre accord, nous utilisons des cookies ' + (C.META_PIXEL_ID && C.GOOGLE_ADS_ID ? 'Meta et Google' : C.META_PIXEL_ID ? 'Meta' : 'Google') + ' pour mesurer nos publicités. Refuser ne change rien à votre commande. <a class="inline-link" href="legal.html#cookies">En savoir plus</a></p>'
      + '<div class="cookie-actions"><button type="button" class="btn btn-ghost" data-c="non">Refuser</button><button type="button" class="btn btn-ghost" data-c="oui">Accepter</button></div>';
    b.addEventListener('click', function (e) {
      var c = e.target.getAttribute('data-c'); if (!c) return;
      var avant = charge; ecrire(c); b.remove();
      if (c === 'oui') charger(); else { attente = []; if (avant) location.reload(); }
    });
    document.body.appendChild(b);
  }

  if (!actif) return;
  var gerer = document.getElementById('cookies-gerer');
  if (gerer) { gerer.hidden = false; gerer.addEventListener('click', bandeau); }
  var choix = lire();
  if (choix === 'oui') charger(); else if (choix === null) bandeau();

  var p = location.pathname.replace(/\.html$/, ''), PU = window.TUBO_PRIX || 49.9;
  var prod = { content_type: 'product', content_ids: ['tuboclair-76'], value: PU, currency: 'EUR' };
  if (p === '/' || p === '/index') suivre({ meta: 'ViewContent', data: prod, google: 'view_item', gdata: { value: PU, currency: 'EUR' } });
  if (p === '/checkout') {
    var q = Math.min(Math.max(parseInt(new URLSearchParams(location.search).get('qty'), 10) || 1, 1), 5), v = Math.round(PU * 100 * q) / 100;
    suivre({ meta: 'InitiateCheckout', data: Object.assign({}, prod, { value: v, num_items: q }), google: 'begin_checkout', gdata: { value: v, currency: 'EUR' } });
  }
})();
