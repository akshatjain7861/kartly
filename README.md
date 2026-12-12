# Kartly: MERN E-commerce Store

A full-stack e-commerce store built with **MongoDB, Express, React and Node.js**: product catalogue with search and filters, cart, JWT authentication, checkout with Stripe (test mode) or cash on delivery, order tracking and an admin dashboard.

**Live demo:** https://kartly-umber.vercel.app · **API:** https://kartly-api.onrender.com/api/health

> The API runs on Render's free tier, so the first load after a quiet period can take up to a minute while it wakes up.

| Demo account | Email | Password |
|---|---|---|
| Customer | demo@kartly.dev | Demo@12345 |
| Admin | admin@kartly.dev | value of `ADMIN_PASSWORD` |

## Screenshots

| Home | Shop | Product |
|---|---|---|
| ![Home](screenshots/01-home.png) | ![Shop](screenshots/02-shop.png) | ![Product](screenshots/03-product.png) |

## Features

**Store**
- Home page with hero, categories and featured products
- Shop page: text search, category and price filters, sorting, pagination
- Product page with image gallery, stock status and related products
- Slide-out cart and cart page, saved in the browser, with a free-shipping progress bar
- Checkout with saved shipping address; Stripe Checkout (test mode) or cash on delivery
- Order history and order detail with a status timeline

**Admin** (`/admin`)
- Dashboard: revenue, orders, products, customers, 7-day revenue chart, low-stock alerts, recent orders
- Products: search, create, edit (multiple images, featured flag), delete
- Orders: filter by status, view items and address, update status (cancelling returns stock)

**API and security**
- REST API with Express and Mongoose
- JWT auth with bcrypt-hashed passwords and role-based admin routes
- Prices, totals and stock are calculated on the server; stock is reserved atomically when an order is placed
- Stripe payments are confirmed with Stripe on the server, never trusted from the browser
- Helmet, CORS allow-list and rate-limited login/register

## Tech stack

| Layer | Tech |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS v4, Redux Toolkit, React Router, lucide-react |
| Backend | Node.js, Express, Mongoose, JWT, bcryptjs, Stripe |
| Database | MongoDB Atlas |
| Hosting | Vercel (client), Render (API) |

## Project structure

```
kartly/
├── client/          React app (Vite)
│   └── src/
│       ├── components/   Layout, cart drawer, product card, UI pieces
│       ├── pages/        Store pages and pages/admin
│       ├── store/        Redux slices (auth, cart)
│       └── lib/api.js    fetch wrapper and helpers
├── server/          Express API
│   └── src/
│       ├── models/       User, Product, Order
│       ├── routes/       auth, products, orders, payments, admin
│       ├── middleware/   JWT auth and admin guard
│       └── seed/         demo data loader
└── render.yaml      Render deployment blueprint
```

## Run locally

Requirements: Node.js 20+ and a MongoDB connection string (a free MongoDB Atlas cluster works).

```bash
# 1. API
cd server
cp .env.example .env      # then set MONGO_URI and JWT_SECRET
npm install
npm run dev               # http://localhost:5000, seeds demo data on first run

# 2. Client (new terminal)
cd client
npm install
npm run dev               # http://localhost:5173 (proxies /api to :5000)
```

`npm run seed` in `server/` resets the products and users and reloads the demo data. The demo catalogue comes from the public [DummyJSON](https://dummyjson.com) API.

## API overview

| Method | Route | Access |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | Public |
| GET | `/api/auth/me` | User |
| GET | `/api/products?q=&category=&minPrice=&maxPrice=&sort=&page=` | Public |
| GET | `/api/products/categories`, `/api/products/:idOrSlug` | Public |
| POST/PUT/DELETE | `/api/products/:id` | Admin |
| POST | `/api/orders` | User |
| GET | `/api/orders/mine`, `/api/orders/:id` | User (own orders) |
| GET | `/api/orders` · PUT `/api/orders/:id/status` | Admin |
| POST | `/api/payments/stripe/session`, `/api/payments/stripe/confirm` | User |
| GET | `/api/admin/stats` | Admin |

## Deploy

1. **Database:** create a free cluster on MongoDB Atlas, add a database user, allow network access from `0.0.0.0/0`, and copy the connection string.
2. **API on Render:** New → Blueprint → select this repo (uses `render.yaml`). Set `MONGO_URI`, `CLIENT_URL` (your Vercel URL), `ADMIN_PASSWORD` and optionally `STRIPE_SECRET_KEY` (`sk_test_…`).
3. **Client on Vercel:** import the repo, set **Root Directory** to `client`, and add `VITE_API_URL` = your Render URL (e.g. `https://kartly-api.onrender.com`).
4. Put the Vercel URL in Render's `CLIENT_URL` and redeploy the API.

Render's free tier sleeps after inactivity, so the first request can take up to a minute.
