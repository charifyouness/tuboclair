// Netlify Function : crée une session Stripe Checkout INTÉGRÉE (embedded).
// Le paiement reste sur ton site (pas de redirection vers checkout.stripe.com).
// Variable d'environnement requise : STRIPE_SECRET_KEY (sk_test_… puis sk_live_…)

const Stripe = require('stripe');
const { randomInt } = require('crypto');
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// Numéro de commande lisible, sans caractères ambigus (0/O, 1/I).
function numeroCommande() {
  const c = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  return 'TC-' + Array.from({ length: 7 }, () => c[randomInt(c.length)]).join('');
}

// Offre de lancement : 49,90 € jusqu'au 28 février 2027 inclus (heure de Paris), puis 69,90 €.
// Mêmes valeurs à garder dans prix.js, qui gère l'affichage.
function prixCentimes() {
  return Date.now() < Date.parse('2027-03-01T00:00:00+01:00') ? 4990 : 6990;
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  try {
    const body = JSON.parse(event.body || '{}');
    let quantity = parseInt(body.quantity, 10) || 1;
    quantity = Math.min(Math.max(quantity, 1), 5);

    const origin =
      event.headers.origin ||
      (event.headers.host ? `https://${event.headers.host}` : '');

    const commande = numeroCommande();

    const session = await stripe.checkout.sessions.create({
      ui_mode: 'embedded', // <-- checkout intégré, reste sur ton domaine
      mode: 'payment',
      client_reference_id: commande,
      metadata: { commande },
      payment_intent_data: {
        description: `Tuboclair, commande ${commande}`, // visible sur le reçu Stripe
        metadata: { commande },
      },
      custom_text: {
        submit: { message: 'En payant, vous acceptez nos [conditions générales de vente](https://tuboclair.com/legal#cgv).' },
      },
      line_items: [
        {
          price_data: {
            currency: 'eur',
            product_data: {
              name: 'Déboucheur à tambour 7,6 m',
              description: 'Déboucheur à tambour + câble acier 7,6 m + gaine de protection + gants',
            },
            unit_amount: prixCentimes(),
          },
          quantity,
        },
      ],
      shipping_address_collection: { allowed_countries: ['FR', 'BE', 'LU', 'MC', 'CH'] },
      // Les moyens de paiement affichés sont ceux ACTIVÉS dans ton Dashboard Stripe
      // (Réglages → Moyens de paiement). Désactive Klarna/Bancontact/EPS/Link, garde
      // Carte (+ Apple/Google Pay) et active PayPal. Pas besoin de toucher au code.
      return_url: `${origin}/merci.html?session_id={CHECKOUT_SESSION_ID}`,
      locale: 'fr',
    });

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ clientSecret: session.client_secret }),
    };
  } catch (err) {
    console.error('Stripe error:', err);
    return { statusCode: 500, body: JSON.stringify({ error: 'paiement indisponible' }) };
  }
};
