import { Router } from 'express';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { asyncHandler } from '../utils/http.js';

const router = Router();
router.use(protect, adminOnly);

router.get(
  '/stats',
  asyncHandler(async (_req, res) => {
    // Work in UTC so the day buckets match MongoDB's $dateToString (UTC) on any server timezone
    const since = new Date();
    since.setUTCHours(0, 0, 0, 0);
    since.setUTCDate(since.getUTCDate() - 6);

    const [revenueAgg, orders, products, customers, lowStock, recentOrders, daily, byStatus] = await Promise.all([
      Order.aggregate([{ $match: { status: { $ne: 'cancelled' } } }, { $group: { _id: null, total: { $sum: '$totalPrice' } } }]),
      Order.countDocuments(),
      Product.countDocuments(),
      User.countDocuments({ role: 'customer' }),
      Product.find({ stock: { $lte: 5 } }).select('name stock images thumbnail').sort({ stock: 1 }).limit(5).lean(),
      Order.find().populate('user', 'name').sort({ createdAt: -1 }).limit(6).lean(),
      Order.aggregate([
        { $match: { createdAt: { $gte: since }, status: { $ne: 'cancelled' } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            revenue: { $sum: '$totalPrice' },
            orders: { $sum: 1 },
          },
        },
      ]),
      Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    ]);

    // Fill in days without orders so the chart has 7 bars
    const salesByDay = [];
    for (let d = new Date(since); salesByDay.length < 7; d.setUTCDate(d.getUTCDate() + 1)) {
      const key = d.toISOString().slice(0, 10);
      const row = daily.find((r) => r._id === key);
      salesByDay.push({ date: key, revenue: Math.round((row?.revenue || 0) * 100) / 100, orders: row?.orders || 0 });
    }

    res.json({
      revenue: Math.round((revenueAgg[0]?.total || 0) * 100) / 100,
      orders,
      products,
      customers,
      lowStock,
      recentOrders,
      salesByDay,
      byStatus: Object.fromEntries(byStatus.map((s) => [s._id, s.count])),
    });
  })
);

export default router;
