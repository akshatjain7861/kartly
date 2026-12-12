import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { addToCart } from '../store';
import { money, thumb, titleCase } from '../lib/api';
import Stars from './Stars';

export default function ProductCard({ product }) {
  const dispatch = useDispatch();
  const discount = product.compareAtPrice > product.price
    ? Math.round((1 - product.price / product.compareAtPrice) * 100)
    : 0;

  const add = (e) => {
    e.preventDefault();
    dispatch(addToCart({ product }));
    toast.success('Added to cart');
  };

  return (
    <Link to={`/product/${product.slug}`} className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/70 bg-white transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-slate-200/60">
      <div className="relative aspect-square overflow-hidden bg-slate-100">
        <img
          src={thumb(product)}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-contain p-4 mix-blend-multiply transition duration-500 group-hover:scale-105"
        />
        {discount > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-rose-500 px-2.5 py-1 text-xs font-bold text-white">-{discount}%</span>
        )}
        {product.stock === 0 ? (
          <span className="absolute inset-x-3 bottom-3 rounded-xl bg-white/90 py-2 text-center text-xs font-semibold text-slate-600">Out of stock</span>
        ) : (
          <button
            onClick={add}
            className="absolute bottom-3 right-3 flex h-10 w-10 translate-y-2 items-center justify-center rounded-full bg-ink text-white opacity-0 shadow-lg transition group-hover:translate-y-0 group-hover:opacity-100 max-md:translate-y-0 max-md:opacity-100"
            aria-label={`Add ${product.name} to cart`}
          >
            <Plus size={18} />
          </button>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{product.brand || titleCase(product.category)}</p>
        <h3 className="mt-1 line-clamp-2 text-sm font-semibold text-ink">{product.name}</h3>
        <div className="mt-2 flex items-center gap-1.5">
          <Stars value={product.rating} />
          <span className="text-xs text-slate-400">({product.numReviews})</span>
        </div>
        <div className="mt-auto flex items-baseline gap-2 pt-3">
          <span className="text-lg font-bold">{money(product.price)}</span>
          {discount > 0 && <span className="text-sm text-slate-400 line-through">{money(product.compareAtPrice)}</span>}
        </div>
      </div>
    </Link>
  );
}
