import { Router } from 'express';
import mongoose from 'mongoose';
import Order, { ORDER_STATUSES } from '../models/Order.js';
import Product from '../models/Product.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { asyncHandler, HttpError } from '../utils/http.js';
import { calcTotals } from '../utils/pricing.js';
import { stripeEnabled } from '../utils/stripe.js';

const router = Router();
router.use(protect);

const SHIPPING_FIELDS = ['fullName', 'phone', 'address', 'city', 'postalCode', 'country'];

// POST /api/orders  { items: [{ product, qty }], shipping, paymentMethod }
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { items, shipping = {}, paymentMethod } = req.body || {};
    if (!Array.isArray(items) || items.length === 0) throw new HttpError(400, 'Your cart is empty');
    if (!['cod', 'stripe'].includes(paymentMethod)) throw new HttpError(400, 'Choose a payment method');
    if (paymentMethod === 'stripe' && !stripeEnabled()) throw new HttpError(400, 'Card payments are not enabled');
    for (const f of SHIPPING_FIELDS) {
      if (!String(shipping[f] || '').trim()) throw new HttpError(400, `Shipping ${f} is required`);
    }

    // Merge duplicate lines and validate quantities
    const wanted = new Map();
    for (const line of items) {
      const id = String(line.product || '');
      const qty = parseInt(line.qty, 10);
      if (!mongoose.isValidObjectId(id) || !(qty > 0)) throw new HttpError(400, 'Invalid cart item');
      wanted.set(id, (wanted.get(id) || 0) + qty);
    }

    const products = await Product.find({ _id: { $in: [...wanted.keys()] } });
    if (products.length !== wanted.size) throw new HttpError(400, 'Some products are no longer available');

    // Reserve stock atomically; roll back on any failure
    const reserved = [];
    try {
      for (const p of products) {
        const qty = wanted.get(String(p._id));
        const updated = await Product.findOneAndUpdate(
          { _id: p._id, stock: { $gte: qty } },
          { $inc: { stock: -qty } }
        );
        if (!updated) throw new HttpError(409, `Only ${p.stock} left of "${p.name}"`);
        reserved.push([p._id, qty]);
      }
    } catch (err) {
      await Promise.all(reserved.map(([id, qty]) => Product.updateOne({ _id: id }, { $inc: { stock: qty } })));
      throw err;
    }

    const orderItems = products.map((p) => ({
      product: p._id,
      name: p.name,
      image: p.thumbnail || p.images[0] || '',
      price: p.price,
      qty: wanted.get(String(p._id)),
    }));

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      shipping: Object.fromEntries(SHIPPING_FIELDS.map((f) => [f, String(shipping[f]).trim()])),
      paymentMethod,
      ...calcTotals(orderItems),
    });

    res.status(201).json(order);
  })
);

router.get(
  '/mine',
  asyncHandler(async (req, res) => {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 }).lean();
    res.json(orders);
  })
);

// Admin: all orders, optional ?status=
router.get(
  '/',
  adminOnly,
  asyncHandler(async (req, res) => {
    const filter = ORDER_STATUSES.includes(req.query.status) ? { status: req.query.status } : {};
    const orders = await Order.find(filter).populate('user', 'name email').sort({ createdAt: -1 }).lean();
    res.json(orders);
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id).populate('user', 'name email').lean();
    if (!order) throw new HttpError(404, 'Order not found');
    const isOwner = String(order.user?._id) === String(req.user._id);
    if (!isOwner && req.user.role !== 'admin') throw new HttpError(404, 'Order not found');
    res.json(order);
  })
);

router.put(
  '/:id/status',
  adminOnly,
  asyncHandler(async (req, res) => {
    const { status } = req.body || {};
    if (!ORDER_STATUSES.includes(status)) throw new HttpError(400, 'Invalid status');
    const order = await Order.findById(req.params.id);
    if (!order) throw new HttpError(404, 'Order not found');

    // Return stock when an order is cancelled (once)
    if (status === 'cancelled' && order.status !== 'cancelled') {
      await Promise.all(order.items.map((i) => Product.updateOne({ _id: i.product }, { $inc: { stock: i.qty } })));
    }
    if (status === 'delivered' && order.paymentMethod === 'cod' && !order.isPaid) {
      order.isPaid = true;
      order.paidAt = new Date();
    }
    order.status = status;
    await order.save();
    res.json(order);
  })
);

export default router;
