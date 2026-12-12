import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, SearchX, SlidersHorizontal, X } from 'lucide-react';
import { api, titleCase } from '../lib/api';
import ProductCard from '../components/ProductCard';
import { EmptyState, ProductSkeleton } from '../components/ui';

const SORTS = [
  ['newest', 'Newest'],
  ['rating', 'Top rated'],
  ['price-asc', 'Price: low to high'],
  ['price-desc', 'Price: high to low'],
];

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState(null);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [price, setPrice] = useState({ min: params.get('minPrice') || '', max: params.get('maxPrice') || '' });

  const q = params.get('q') || '';
  const category = params.get('category') || '';
  const sort = params.get('sort') || 'newest';
  const page = Number(params.get('page') || 1);

  useEffect(() => {
    api('/products/categories').then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    setData(null);
    setError('');
    const qs = new URLSearchParams(params);
    qs.set('limit', '12');
    api(`/products?${qs}`).then(setData).catch((e) => setError(e.message));
  }, [params]);

  const update = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!('page' in changes)) next.delete('page');
    setParams(next);
  };

  const applyPrice = (e) => {
    e.preventDefault();
    update({ minPrice: price.min, maxPrice: price.max });
    setFiltersOpen(false);
  };

  const Filters = (
    <div className="space-y-8">
      <div>
        <h3 className="mb-3 text-sm font-semibold">Category</h3>
        <ul className="space-y-1">
          <li>
            <button onClick={() => update({ category: '' })} className={`w-full rounded-lg px-3 py-2 text-left text-sm ${!category ? 'bg-brand-50 font-semibold text-brand-700' : 'text-slate-600 hover:bg-slate-100'}`}>
              All products
            </button>
          </li>
          {categories.map((c) => (
            <li key={c.name}>
              <button
                onClick={() => { update({ category: c.name }); setFiltersOpen(false); }}
                className={`flex w-full justify-between rounded-lg px-3 py-2 text-left text-sm ${category === c.name ? 'bg-brand-50 font-semibold text-brand-700' : 'text-slate-600 hover:bg-slate-100'}`}
              >
                {titleCase(c.name)} <span className="text-xs text-slate-400">{c.count}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <form onSubmit={applyPrice}>
        <h3 className="mb-3 text-sm font-semibold">Price (USD)</h3>
        <div className="flex items-center gap-2">
          <input type="number" min="0" placeholder="Min" value={price.min} onChange={(e) => setPrice({ ...price, min: e.target.value })} className="input px-3" />
          <span className="text-slate-400">–</span>
          <input type="number" min="0" placeholder="Max" value={price.max} onChange={(e) => setPrice({ ...price, max: e.target.value })} className="input px-3" />
        </div>
        <button className="btn-dark mt-3 w-full">Apply</button>
      </form>
    </div>
  );

  const activeChips = [
    q && ['q', `"${q}"`],
    category && ['category', titleCase(category)],
    (params.get('minPrice') || params.get('maxPrice')) && ['price', `$${params.get('minPrice') || 0} – $${params.get('maxPrice') || '∞'}`],
  ].filter(Boolean);

  return (
    <div className="container-x py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">{category ? titleCase(category) : q ? 'Search results' : 'All products'}</h1>
        <p className="mt-1 text-sm text-slate-500">{data ? `${data.total} products` : 'Loading…'}</p>
      </div>

      <div className="flex gap-10">
        <aside className="hidden w-60 shrink-0 lg:block">{Filters}</aside>

        <div className="min-w-0 flex-1">
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <button onClick={() => setFiltersOpen(true)} className="btn-ghost lg:hidden"><SlidersHorizontal size={16} /> Filters</button>
            {activeChips.map(([key, label]) => (
              <button
                key={key}
                onClick={() => {
                  if (key === 'price') { setPrice({ min: '', max: '' }); update({ minPrice: '', maxPrice: '' }); }
                  else update({ [key]: '' });
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-slate-200/70 px-3 py-1.5 text-xs font-medium hover:bg-slate-200"
              >
                {label} <X size={12} />
              </button>
            ))}
            <select value={sort} onChange={(e) => update({ sort: e.target.value })} className="input ml-auto w-auto py-2 pr-8">
              {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>

          {error && <p className="text-rose-600">{error}</p>}

          {data && data.items.length === 0 ? (
            <EmptyState icon={SearchX} title="No products found" text="Try a different search or clear the filters." action={<button onClick={() => setParams({})} className="btn-primary">Clear filters</button>} />
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:gap-6 xl:grid-cols-3">
              {data ? data.items.map((p) => <ProductCard key={p._id} product={p} />) : Array.from({ length: 6 }, (_, i) => <ProductSkeleton key={i} />)}
            </div>
          )}

          {data && data.pages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-2">
              <button disabled={page <= 1} onClick={() => update({ page: String(page - 1) })} className="btn-ghost px-3"><ChevronLeft size={16} /></button>
              {Array.from({ length: data.pages }, (_, i) => i + 1).map((n) => (
                <button key={n} onClick={() => update({ page: String(n) })} className={`h-10 w-10 rounded-xl text-sm font-semibold ${n === page ? 'bg-ink text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'}`}>
                  {n}
                </button>
              ))}
              <button disabled={page >= data.pages} onClick={() => update({ page: String(page + 1) })} className="btn-ghost px-3"><ChevronRight size={16} /></button>
            </div>
          )}
        </div>
      </div>

      {filtersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setFiltersOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-80 max-w-[85%] overflow-y-auto bg-white p-6">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-bold">Filters</h2>
              <button onClick={() => setFiltersOpen(false)} aria-label="Close filters"><X size={20} /></button>
            </div>
            {Filters}
          </div>
        </div>
      )}
    </div>
  );
}
