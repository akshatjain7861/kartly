import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';
import orderRoutes from './routes/orders.js';
import paymentRoutes from './routes/payments.js';
import adminRoutes from './routes/admin.js';
import { errorHandler, notFound } from './utils/http.js';
import { stripeEnabled } from './utils/stripe.js';

export function createApp() {
  const app = express();
  const allowed = (process.env.CLIENT_URL || 'http://localhost:5173').split(',')
    .map((s) => s.trim().replace(/\/+$/, '')) // "https://site.app/" must match the Origin "https://site.app"
    .filter(Boolean);

  app.set('trust proxy', 1); // behind Render's proxy, for correct rate limiting
  app.use(helmet());
  app.use(
    cors({
      origin: (origin, cb) => cb(null, !origin || allowed.includes(origin)),
    })
  );
  app.use(express.json({ limit: '200kb' }));

  app.get('/api/health', (_req, res) => res.json({ ok: true }));
  app.get('/api/config', (_req, res) => res.json({ stripeEnabled: stripeEnabled(), currency: 'USD' }));

  app.use('/api/auth', authRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/orders', orderRoutes);
  app.use('/api/payments', paymentRoutes);
  app.use('/api/admin', adminRoutes);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
