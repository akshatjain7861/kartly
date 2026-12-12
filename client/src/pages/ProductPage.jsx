import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Check, ChevronRight, RotateCcw, ShieldCheck, ShoppingBag, Truck } from 'lucide-react';
import toast from 'react-hot-toast';
import { api, money, titleCase } from '../lib/api';
import { addToCart } from '../store';
import Stars from '../components/Stars';
import QtyStepper from '../components/QtyStepper';
import ProductCard from '../components/ProductCard';
import { PageLoader, Spinner } from '../components/ui';

export default function ProductPage() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [active, setActive] = useState(0);
  const [loaded, setLoaded] = useState({});
  const [qty, setQty] = useState(1);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    setData(null);
    setError('');
    setActive(0);
    setLoaded({});
    setQty(1);
    api(`/products/${slug}`).then(setData).catch((e) => setError(e.message));
  }, [slug]);

  if (error) return <div className="container-x py-20 text-center"><p className="text-lg font-semibold">{error}</p><Link to="/shop" className="btn-primary mt-6">Back to shop</Link></div>;
  if (!data) return <PageLoader />;

  const { product, related } = data;
  const discount = product.compareAtPrice > product.price ? Math.round((1 - product.price / product.compareAtPrice) * 100) : 0;
  const inStock = product.stock > 0;

  const add = (buyNow = false) => {
    dispatch(addToCart({ product, qty }));
    if (buyNow) navigate('/checkout');
    else toast.success(`${qty} × ${product.name} added`);
  };

  return (
    <div className="container-x py-8">
      <nav className="mb-6 flex items-center gap-1 text-sm text-slate-500">
        <Link to="/" className="hover:text-ink">Home</Link><ChevronRight size={14} />
        <Link to={`/shop?category=${product.category}`} className="hover:text-ink">{titleCase(product.category)}</Link><ChevronRight size={14} />
        <span className="truncate text-ink">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <div className="relative aspect-square overflow-hidden rounded-3xl border border-slate-200/70 bg-white">
            {/* Small thumbnail shows instantly while the full-size image loads */}
            {active === 0 && product.thumbnail && !loaded[0] && (
              <img src={product.thumbnail} alt="" className="absolute inset-0 h-full w-full object-contain p-6" />
            )}
            <img
              key={product.images[active]}
              src={product.images[active]}
              alt={product.name}
              onLoad={() => setLoaded((l) => ({ ...l, [active]: true }))}
              className={`relative h-full w-full object-contain p-6 transition-opacity duration-300 ${loaded[active] ? 'opacity-100' : 'opacity-0'}`}
            />
            {!loaded[active] && !(active === 0 && product.thumbnail) && (
              <div className="absolute inset-0 flex items-center justify-center"><Spinner /></div>
            )}
          </div>
          {product.images.length > 1 && (
            <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
              {product.images.map((src, i) => (
                <button key={src} onClick={() => setActive(i)} className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 bg-white ${i === active ? 'border-brand-600' : 'border-transparent ring-1 ring-slate-200'}`}>
                  <img src={src} alt="" className="h-full w-full object-contain p-1" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">{product.brand || titleCase(product.category)}</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{product.name}</h1>
          <div className="mt-3 flex items-center gap-2">
            <Stars value={product.rating} size={16} />
            <span className="text-sm text-slate-500">{product.rating.toFixed(1)} · {product.numReviews} reviews</span>
          </div>

          <div className="mt-6 flex items-baseline gap-3">
            <span className="text-3xl font-extrabold">{money(product.price)}</span>
            {discount > 0 && (
              <>
                <span className="text-lg text-slate-400 line-through">{money(product.compareAtPrice)}</span>
                <span className="rounded-full bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-600">Save {discount}%</span>
              </>
            )}
          </div>

          <p className="mt-6 leading-relaxed text-slate-600">{product.description}</p>

          <p className={`mt-6 flex items-center gap-2 text-sm font-medium ${inStock ? 'text-emerald-600' : 'text-rose-600'}`}>
            {inStock ? <><Check size={16} /> In stock{product.stock <= 5 && ` — only ${product.stock} left`}</> : 'Out of stock'}
          </p>

          {inStock && (
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <QtyStepper qty={qty} max={product.stock} onChange={setQty} />
              <button onClick={() => add(false)} className="btn-dark flex-1 py-3"><ShoppingBag size={18} /> Add to cart</button>
              <button onClick={() => add(true)} className="btn-primary flex-1 py-3">Buy now</button>
            </div>
          )}

          <div className="mt-8 grid gap-3 rounded-2xl bg-slate-100/70 p-5 text-sm sm:grid-cols-3">
            <div className="flex items-center gap-2"><Truck size={18} className="text-brand-600" /> Free over $100</div>
            <div className="flex items-center gap-2"><RotateCcw size={18} className="text-brand-600" /> 30-day returns</div>
            <div className="flex items-center gap-2"><ShieldCheck size={18} className="text-brand-600" /> Secure payment</div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="mb-6 text-2xl font-bold tracking-tight">You may also like</h2>
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {related.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
