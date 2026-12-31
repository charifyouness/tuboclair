// Second paiement, facultatif, proposé sur la page merci. Le client valide lui-même
// ce paiement dans le formulaire Stripe : aucune carte enregistrée, aucun débit automatique.
const Stripe = require('stripe');
const F = require('../lib/filtre');
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const reponse = (statusCode, data) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  body: JSON.stringify(data),
});

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return reponse(405, { error: 'méthode' });
  let id;
  try { id = String(JSON.parse(event.body || '{}').session_id || ''); } catch { return reponse(400, { error: 'format' }); }
  if (!/^cs_(test|live)_[A-Za-z0-9]{10,200}$/.test(id)) return reponse(400, { error: 'session invalide' });

  try {
    const achat = await stripe.checkout.sessions.retrieve(id);
    if (!F.eligible(achat)) return reponse(409, { error: 'offre indisponible' });

    const commande = `${achat.client_reference_id}-F`;
    const metadata = { commande, type: 'filtre', commande_principale: achat.client_reference_id };
    const { name, address } = achat.shipping_details;

    const cree = await stripe.checkout.sessions.create({
      ui_mode: 'embedded',
      mode: 'payment',
      client_reference_id: commande,
      metadata,
      customer_email: achat.customer_details.email,
      payment_intent_data: {
        description: `Tuboclair, filtre inox, commande ${commande}`,
        metadata,
        // Même adresse que la première commande : rien à ressaisir.
        shipping: { name, address },
      },
      custom_text: {
        submit: { message: 'En payant, vous acceptez nos [conditions générales de vente](https://tuboclair.com/legal#cgv).' },
      },
      line_items: [{
        price_data: {
          currency: 'eur',
          product_data: { name: 'Filtre inox anti-cheveux', description: `${F.CONTENU}, ${F.DIMENSIONS}` },
          unit_amount: F.PRIX_CENTIMES,
        },
        quantity: 1,
      }],
      return_url: `${process.env.URL || 'https://tuboclair.com'}/merci.html?session_id=${id}&filtre={CHECKOUT_SESSION_ID}`,
      locale: 'fr',
    }, { idempotencyKey: `filtre-${id}` }); // un seul filtre par commande, même en cas de double clic

    // Un appel répété renvoie la première réponse : relire l'état réel.
    const s = await stripe.checkout.sessions.retrieve(cree.id);
    if (s.status !== 'open') return reponse(409, { error: 'déjà traité' });
    return reponse(200, { clientSecret: cree.client_secret });
  } catch (err) {
    console.error('create-filtre:', err.message);
    return reponse(502, { error: 'indisponible' });
  }
};
