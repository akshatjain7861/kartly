import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, RotateCcw, ShieldCheck, Truck } from 'lucide-react';
import { api, thumb, titleCase } from '../lib/api';
import ProductCard from '../components/ProductCard';
import { ProductSkeleton } from '../components/ui';

export default function Home() {
  const [featured, setFeatured] = useState(null);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api('/products?featured=true&limit=8&sort=rating'), api('/products/categories')])
      .then(([p, c]) => {
        setFeatured(p.items);
        setCategories(c);
      })
      .catch((e) => setError(e.message));
  }, []);

  const heroImages = (featured || []).slice(0, 3).map(thumb);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-50 via-white to-sky-50">
        <div className="container-x grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-semibold text-brand-700 shadow-sm ring-1 ring-brand-100">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-600" /> New season, new deals
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Everything you love,
              <span className="block bg-gradient-to-r from-brand-600 to-sky-500 bg-clip-text text-transparent">delivered fast.</span>
            </h1>
            <p className="mt-5 max-w-lg text-lg text-slate-600">
              Shop the latest phones, laptops, watches and lifestyle picks from top brands, with free shipping on orders over $100.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/shop" className="btn-primary px-6 py-3 text-base">
                Shop now <ArrowRight size={18} />
              </Link>
              <Link to="/shop?sort=rating" className="btn-ghost px-6 py-3 text-base">Top rated</Link>
            </div>
          </div>
          <div className="relative hidden h-[420px] lg:block">
            {heroImages.map((src, i) => (
              <div
                key={src}
                className={`absolute overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-slate-200 ${
                  ['left-0 top-8 h-72 w-60 -rotate-6', 'left-44 top-0 z-10 h-80 w-64', 'right-0 top-16 h-72 w-60 rotate-6'][i]
                }`}
              >
                <img src={src} alt="" className="h-full w-full object-contain p-6" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Perks */}
      <section className="container-x -mt-6 grid gap-4 sm:grid-cols-3">
        {[
          [Truck, 'Free shipping', 'On every order over $100'],
          [ShieldCheck, 'Secure checkout', 'Encrypted, protected payments'],
          [RotateCcw, 'Easy returns', '30 days, no questions asked'],
        ].map(([Icon, title, text]) => (
          <div key={title} className="card relative flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><Icon size={22} /></div>
            <div>
              <p className="text-sm font-semibold">{title}</p>
              <p className="text-xs text-slate-500">{text}</p>
            </div>
          </div>
        ))}
      </section>

      {error && <p className="container-x mt-10 text-center text-rose-600">Could not load the store: {error}</p>}

      {/* Categories */}
      {categories.length > 0 && (
        <section className="container-x mt-16">
          <div className="mb-6 flex items-end justify-between">
            <h2 className="text-2xl font-bold tracking-tight">Shop by category</h2>
            <Link to="/shop" className="text-sm font-semibold text-brand-600 hover:text-brand-700">View all</Link>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {categories.slice(0, 10).map((c) => (
              <Link key={c.name} to={`/shop?category=${c.name}`} className="group flex flex-col items-center gap-2 rounded-2xl border border-slate-200/70 bg-white p-3 text-center transition sm:flex-row sm:gap-3 sm:text-left hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lg hover:shadow-slate-200/60">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                  <img src={c.image} alt="" loading="lazy" className="h-full w-full object-contain p-1.5 mix-blend-multiply transition duration-500 group-hover:scale-110" />
                </div>
                <div className="w-full min-w-0">
                  <p className="text-sm font-semibold sm:truncate">{titleCase(c.name)}</p>
                  <p className="text-xs text-slate-500">{c.count} items</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured */}
      <section className="container-x mt-16">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Featured products</h2>
            <p className="text-sm text-slate-500">Our customers' highest rated picks</p>
          </div>
          <Link to="/shop" className="text-sm font-semibold text-brand-600 hover:text-brand-700">See more</Link>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {featured ? featured.map((p) => <ProductCard key={p._id} product={p} />) : Array.from({ length: 8 }, (_, i) => <ProductSkeleton key={i} />)}
        </div>
      </section>

      {/* Banner */}
      <section className="container-x mt-16">
        <div className="relative overflow-hidden rounded-3xl bg-ink px-8 py-12 text-white sm:px-12">
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-brand-600/40 blur-3xl" />
          <div className="relative max-w-xl">
            <h2 className="text-3xl font-bold tracking-tight">Upgrade your setup</h2>
            <p className="mt-3 text-slate-300">Laptops, tablets and accessories with up to 20% off this week.</p>
            <Link to="/shop?category=laptops" className="btn mt-6 bg-white text-ink hover:bg-slate-100">
              Browse laptops <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
