// Rétractation en ligne : prévient la boutique et envoie l'accusé de réception au client.
// Variables Netlify : RESEND_API_KEY (obligatoire), EMAIL_FROM (facultatif).
const CONTACT = 'contact@tuboclair.com';
const FROM = process.env.EMAIL_FROM || `Tuboclair <${CONTACT}>`;

const reponse = (statusCode, data) => ({ statusCode, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
// Une seule ligne, courte, sans lien : la fonction ne doit pas servir à envoyer du spam.
const ligne = (v, max) => String(v || '').replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/https?:\/\/\S*|www\.\S*/gi, '').trim().slice(0, max);

async function envoyer(to, subject, text) {
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: FROM, to: [to], reply_to: CONTACT, subject, text }),
  });
  if (!r.ok) throw new Error(`Resend ${r.status}`);
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return reponse(405, { error: 'méthode' });
  if (!process.env.RESEND_API_KEY) return reponse(503, { error: 'non configuré' });
  let b;
  try { b = JSON.parse(event.body || '{}'); } catch { return reponse(400, { error: 'format' }); }
  if (b.site) return reponse(200, { ok: true }); // piège à robots
  const nom = ligne(b.nom, 80), commande = ligne(b.commande, 60), email = String(b.email || '').trim();
  if (!nom || !commande || email.length > 200 || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email)) return reponse(400, { error: 'champs' });

  const date = new Date().toLocaleString('fr-FR', { timeZone: 'Europe/Paris', dateStyle: 'long', timeStyle: 'medium' });
  const declaration = `Je soussigné(e) ${nom} vous notifie ma rétractation du contrat portant sur la commande ${commande}.\n\nDéclaration envoyée le ${date} (heure de Paris).\nE-mail : ${email}`;
  try {
    await envoyer(CONTACT, `Rétractation, commande ${commande}`, declaration);
    await envoyer(email, 'Accusé de réception de votre rétractation', `Bonjour,\n\nNous avons bien reçu votre déclaration de rétractation :\n\n${declaration}\n\nNous vous répondrons pour organiser le retour gratuit du produit.\n\nTuboclair\n${CONTACT}`);
    return reponse(200, { ok: true, date });
  } catch (err) {
    console.error('retractation:', err.message);
    return reponse(502, { error: 'envoi' });
  }
};
