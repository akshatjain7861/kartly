import { Router } from 'express';
import Order from '../models/Order.js';
import { protect } from '../middleware/auth.js';
import { asyncHandler, HttpError } from '../utils/http.js';
import { getStripe } from '../utils/stripe.js';

const router = Router();
router.use(protect);

async function ownOrder(req) {
  const order = await Order.findById(req.body?.orderId);
  if (!order || String(order.user) !== String(req.user._id)) throw new HttpError(404, 'Order not found');
  return order;
}

const toCents = (n) => Math.round(n * 100);

// Creates a Stripe Checkout session (test mode) for an unpaid card order
router.post(
  '/stripe/session',
  asyncHandler(async (req, res) => {
    const stripe = getStripe();
    if (!stripe) throw new HttpError(400, 'Card payments are not enabled');
    const order = await ownOrder(req);
    if (order.isPaid) throw new HttpError(400, 'Order is already paid');

    const clientUrl = (process.env.CLIENT_URL || '').split(',')[0].trim().replace(/\/+$/, '');
    const lineItems = order.items.map((i) => ({
      quantity: i.qty,
      price_data: {
        currency: 'usd',
        unit_amount: toCents(i.price),
        product_data: { name: i.name, ...(i.image.startsWith('https://') ? { images: [i.image] } : {}) },
      },
    }));
    const extras = [
      ['Shipping', order.shippingPrice],
      ['Tax', order.taxPrice],
    ].filter(([, amount]) => amount > 0);
    for (const [name, amount] of extras) {
      lineItems.push({ quantity: 1, price_data: { currency: 'usd', unit_amount: toCents(amount), product_data: { name } } });
    }

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: lineItems,
      customer_email: req.user.email,
      metadata: { orderId: String(order._id) },
      success_url: `${clientUrl}/orders/${order._id}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${clientUrl}/orders/${order._id}?cancelled=1`,
    });

    order.stripeSessionId = session.id;
    await order.save();
    res.json({ url: session.url });
  })
);

// Called when Stripe redirects back; verifies the payment with Stripe itself
router.post(
  '/stripe/confirm',
  asyncHandler(async (req, res) => {
    const stripe = getStripe();
    if (!stripe) throw new HttpError(400, 'Card payments are not enabled');
    const order = await ownOrder(req);
    if (order.isPaid) return res.json(order);
    if (!order.stripeSessionId) throw new HttpError(400, 'No payment started for this order');

    const session = await stripe.checkout.sessions.retrieve(order.stripeSessionId);
    if (session.payment_status === 'paid') {
      order.isPaid = true;
      order.paidAt = new Date();
      if (order.status === 'pending') order.status = 'processing';
      await order.save();
    }
    res.json(order);
  })
);

export default router;
