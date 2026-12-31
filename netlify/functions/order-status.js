// Dit à la page merci si la commande est payée. Ne renvoie aucune donnée personnelle.
const Stripe = require('stripe');
const F = require('../lib/filtre');
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const reponse = (statusCode, data) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  body: JSON.stringify(data),
});

exports.handler = async (event) => {
  const id = (event.queryStringParameters || {}).session_id || '';
  if (!/^cs_(test|live)_[A-Za-z0-9]{10,200}$/.test(id)) return reponse(400, { error: 'session invalide' });
  try {
    const s = await stripe.checkout.sessions.retrieve(id);
    const paye = s.payment_status === 'paid';
    return reponse(200, paye
      ? { paye, commande: s.client_reference_id || s.id.slice(-10), montant: s.amount_total / 100, devise: s.currency.toUpperCase(),
          complement: Boolean(s.metadata && s.metadata.type === 'filtre'),
          offre: F.eligible(s) ? { dimensions: F.DIMENSIONS, contenu: F.CONTENU, prix: F.PRIX_CENTIMES / 100 } : null }
      : { paye });
  } catch (err) {
    console.error('order-status:', err.message);
    return reponse(502, { error: 'indisponible' });
  }
};
