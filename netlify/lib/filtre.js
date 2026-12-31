// Article proposé après l'achat du déboucheur (filtre inox pour bonde).
// Tant que DIMENSIONS ou CONTENU est vide, l'offre reste invisible et ne peut pas être payée.
// À remplir uniquement avec les informations vérifiées auprès du fournisseur.
const DIMENSIONS = ''; // ex. '8 cm de diamètre'
const CONTENU = '';    // ex. '1 filtre' ou '2 filtres'
const PRIX_CENTIMES = 1490;
const DELAI_MS = 2 * 3600 * 1000; // l'offre est valable 2 h après la commande

// L'offre concerne une commande de déboucheur payée, récente et livrée en France.
function eligible(s) {
  const adresse = s.shipping_details && s.shipping_details.address;
  return Boolean(DIMENSIONS && CONTENU
    && s.payment_status === 'paid'
    && !(s.metadata && s.metadata.type === 'filtre')
    && adresse && adresse.country === 'FR'
    && Date.now() - s.created * 1000 < DELAI_MS);
}

module.exports = { DIMENSIONS, CONTENU, PRIX_CENTIMES, eligible };
