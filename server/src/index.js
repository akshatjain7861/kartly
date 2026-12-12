import 'dotenv/config';
import { createApp } from './app.js';
import { connectDB } from './config/db.js';
import { seedDatabase } from './seed/seed.js';
import Product from './models/Product.js';

if (!process.env.JWT_SECRET) {
  if (process.env.NODE_ENV === 'production') throw new Error('JWT_SECRET is required');
  process.env.JWT_SECRET = 'dev-only-secret-change-me';
  console.warn('JWT_SECRET not set, using a development secret');
}

const port = process.env.PORT || 5000;

const inMemory = await connectDB();
if (inMemory || (await Product.estimatedDocumentCount()) === 0) {
  await seedDatabase();
}

createApp().listen(port, () => console.log(`API running on http://localhost:${port}`));
