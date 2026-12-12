import Product from '../models/Product.js';
import User from '../models/User.js';
import Order from '../models/Order.js';
import { slugify } from '../utils/slugify.js';
import { fallbackProducts } from './fallbackProducts.js';

// Demo catalogue comes from the public DummyJSON API (free mock product data).
const SOURCE = 'https://dummyjson.com/products?limit=0';
const CATEGORIES = new Set([
  'smartphones',
  'laptops',
  'tablets',
  'mobile-accessories',
  'mens-watches',
  'womens-bags',
  'sunglasses',
  'fragrances',
  'mens-shoes',
  'home-decoration',
]);

const round2 = (n) => Math.round(n * 100) / 100;

async function fetchWithRetry(url, attempts = 3) {
  for (let i = 1; ; i += 1) {
    try {
      return await fetch(url, { signal: AbortSignal.timeout(30000) });
    } catch (err) {
      if (i >= attempts) throw err;
      console.warn(`Catalogue download failed (${err.message}), retrying…`);
    }
  }
}

async function loadCatalogue() {
  try {
    const res = await fetchWithRetry(SOURCE);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const { products } = await res.json();
    const picked = products.filter((p) => CATEGORIES.has(p.category));
    if (picked.length < 10) throw new Error('too few products');

    const topRated = new Set(
      [...picked].sort((a, b) => b.rating - a.rating).slice(0, 8).map((p) => p.id)
    );
    return picked.map((p) => ({
      name: p.title,
      description: p.description,
      brand: p.brand || '',
      category: p.category,
      price: p.price,
      compareAtPrice: p.discountPercentage > 5 ? round2(p.price / (1 - p.discountPercentage / 100)) : undefined,
      images: p.images?.length ? p.images : [p.thumbnail],
      thumbnail: p.thumbnail || '',
      stock: Math.max(3, p.stock),
      rating: round2(p.rating),
      numReviews: p.reviews?.length || 0,
      featured: topRated.has(p.id),
    }));
  } catch (err) {
    console.warn(`Could not load demo catalogue (${err.message}), using built-in products`);
    return fallbackProducts;
  }
}

export async function seedDatabase({ reset = false } = {}) {
  if (reset) await Promise.all([Product.deleteMany({}), User.deleteMany({}), Order.deleteMany({})]);

  const catalogue = await loadCatalogue();
  const seen = new Set();
  const docs = catalogue.map((p) => {
    let slug = slugify(p.name);
    while (seen.has(slug)) slug += '-x';
    seen.add(slug);
    return { ...p, slug };
  });
  await Product.deleteMany({});
  await Product.insertMany(docs);

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@kartly.dev';
  if (!(await User.exists({ email: adminEmail }))) {
    await User.create({
      name: 'Kartly Admin',
      email: adminEmail,
      password: process.env.ADMIN_PASSWORD || 'Admin@12345',
      role: 'admin',
    });
  }
  if (!(await User.exists({ email: 'demo@kartly.dev' }))) {
    await User.create({ name: 'Demo Customer', email: 'demo@kartly.dev', password: 'Demo@12345' });
  }

  console.log(`Seeded ${docs.length} products, admin ${adminEmail}, customer demo@kartly.dev`);
}
