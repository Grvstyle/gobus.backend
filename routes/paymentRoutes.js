const express = require('express');
const router = express.Router();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY); // Default test key

router.post('/create-payment-intent', async (req, res) => {
    try {
        const { amount } = req.body;

        const paymentIntent = await stripe.paymentIntents.create({
            amount: amount * 100, // Amount in cents
            currency: 'inr',
            automatic_payment_methods: {
                enabled: true,
            },
        });

        res.send({
            clientSecret: paymentIntent.client_secret,
        });
    } catch (error) {
        console.error('Stripe Error:', error.message);
        // Fallback to Mock Payment if keys are invalid/expired
        if (error.type === 'StripeAuthenticationError' || error.message.includes('API Key')) {
            return res.json({ mock: true });
        }
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
