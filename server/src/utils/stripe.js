import Stripe from 'stripe';

let client;

export const stripeEnabled = () => Boolean(process.env.STRIPE_SECRET_KEY);

export function getStripe() {
  if (!stripeEnabled()) return null;
  if (!client) client = new Stripe(process.env.STRIPE_SECRET_KEY);
  return client;
}
