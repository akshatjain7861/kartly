import { Router } from 'express';
import Product from '../models/Product.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { asyncHandler, HttpError } from '../utils/http.js';
import { slugify } from '../utils/slugify.js';

const router = Router();

const SORTS = {
  newest: { createdAt: -1 },
  'price-asc': { price: 1 },
  'price-desc': { price: -1 },
  rating: { rating: -1, numReviews: -1 },
};

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/products?q=&category=&minPrice=&maxPrice=&sort=&page=&limit=&featured=
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { q, category, minPrice, maxPrice, sort = 'newest', featured } = req.query;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(48, Math.max(1, parseInt(req.query.limit, 10) || 12));

    const filter = {};
    if (q) {
      const rx = new RegExp(escapeRegex(String(q).trim()), 'i');
      filter.$or = [{ name: rx }, { brand: rx }, { category: rx }];
    }
    if (category) filter.category = String(category).toLowerCase();
    if (featured === 'true') filter.featured = true;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    const [items, total] = await Promise.all([
      Product.find(filter)
        .sort(SORTS[sort] || SORTS.newest)
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Product.countDocuments(filter),
    ]);

    res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
  })
);

router.get(
  '/categories',
  asyncHandler(async (_req, res) => {
    const rows = await Product.aggregate([
      { $sort: { rating: -1 } },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          image: { $first: { $cond: [{ $gt: ['$thumbnail', ''] }, '$thumbnail', { $arrayElemAt: ['$images', 0] }] } },
        },
      },
      { $sort: { count: -1, _id: 1 } },
    ]);
    res.json(rows.map((r) => ({ name: r._id, count: r.count, image: r.image })));
  })
);

router.get(
  '/:idOrSlug',
  asyncHandler(async (req, res) => {
    const { idOrSlug } = req.params;
    const query = /^[a-f\d]{24}$/i.test(idOrSlug) ? { _id: idOrSlug } : { slug: idOrSlug };
    const product = await Product.findOne(query).lean();
    if (!product) throw new HttpError(404, 'Product not found');

    const related = await Product.find({ category: product.category, _id: { $ne: product._id } })
      .limit(4)
      .lean();
    res.json({ product, related });
  })
);

const EDITABLE = ['name', 'description', 'brand', 'category', 'price', 'compareAtPrice', 'images', 'thumbnail', 'stock', 'featured'];

function pickEditable(body = {}) {
  const data = {};
  for (const key of EDITABLE) if (body[key] !== undefined) data[key] = body[key];
  if (typeof data.images === 'string') data.images = data.images.split(/\s*[\n,]\s*/).filter(Boolean);
  // Image list edited in the admin: keep the card thumbnail in sync with the first image
  if (data.images && data.thumbnail === undefined) data.thumbnail = '';
  return data;
}

async function uniqueSlug(name, excludeId) {
  const base = slugify(name) || 'product';
  let slug = base;
  for (let i = 2; await Product.exists({ slug, _id: { $ne: excludeId } }); i += 1) slug = `${base}-${i}`;
  return slug;
}

router.post(
  '/',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const data = pickEditable(req.body);
    if (!data.name) throw new HttpError(400, 'Name is required');
    data.slug = await uniqueSlug(data.name);
    const product = await Product.create(data);
    res.status(201).json(product);
  })
);

router.put(
  '/:id',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const product = await Product.findById(req.params.id);
    if (!product) throw new HttpError(404, 'Product not found');
    const data = pickEditable(req.body);
    if (data.name && data.name !== product.name) data.slug = await uniqueSlug(data.name, product._id);
    product.set(data);
    await product.save();
    res.json(product);
  })
);

router.delete(
  '/:id',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) throw new HttpError(404, 'Product not found');
    res.json({ message: 'Product deleted' });
  })
);

export default router;
