// ==================== BACKEND STRIPE (server.js) ====================
require('dotenv').config();
const express = require('express');
const Stripe = require('stripe');
const cors = require('cors');
const bodyParser = require('body-parser');
const app = express();

// Configuration Stripe avec ta clé secrète (cachée sur Render)
const stripe = Stripe(process.env.STRIPE_SECRET);

// Middleware
app.use(cors());
app.use(bodyParser.json());

// --- ROUTE : créer un paiement ---
app.post('/api/create-payment-intent', async (req, res) => {
  try {
    const { items } = req.body;
    if (!items || !Array.isArray(items)) {
      return res.status(400).json({ error: 'Panier invalide' });
    }

    // Calcul du montant total
    let amount = 0;
    const PRODUCTS = [
      { id: 'p1', price_cents: 1999 },
      { id: 'p2', price_cents: 1499 },
      { id: 'p3', price_cents: 5599 },
      { id: 'p4', price_cents: 1299 },
      { id: 'p5', price_cents: 999 },
    ];

    for (const it of items) {
      const p = PRODUCTS.find(x => x.id === it.id);
      if (p) amount += p.price_cents * (it.qty || 1);
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency: 'eur',
      metadata: { cart: JSON.stringify(items) }
    });

    res.json({ clientSecret: paymentIntent.client_secret });
  } catch (err) {
    console.error('Erreur Stripe:', err);
    res.status(500).json({ error: err.message });
  }
});

// --- ROUTE TEST ---
app.get('/', (req, res) => {
  res.send('✅ Serveur Stripe fonctionne correctement.');
});

// --- LANCEMENT DU SERVEUR ---
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Serveur Stripe actif sur le port ${PORT}`));





