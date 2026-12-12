// npm run seed  — resets products and users in MONGO_URI and loads demo data
import 'dotenv/config';
import { connectDB, disconnectDB } from '../config/db.js';
import { seedDatabase } from './seed.js';

if (!process.env.MONGO_URI) {
  console.error('Set MONGO_URI in server/.env before seeding a real database.');
  process.exit(1);
}

await connectDB();
await seedDatabase({ reset: true });
await disconnectDB();
