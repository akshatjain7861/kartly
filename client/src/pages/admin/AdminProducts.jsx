import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Pencil, Plus, Search, Star, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { api, money, thumb, titleCase } from '../../lib/api';
import { PageLoader } from '../../components/ui';

export default function AdminProducts() {
  const token = useSelector((s) => s.auth.token);
  const [data, setData] = useState(null);
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [confirmId, setConfirmId] = useState(null);

  const load = useCallback(() => {
    const qs = new URLSearchParams({ limit: '15', page: String(page), ...(q ? { q } : {}) });
    api(`/products?${qs}`).then(setData).catch((e) => toast.error(e.message));
  }, [page, q]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  const remove = async (id) => {
    try {
      await api(`/products/${id}`, { method: 'DELETE', token });
      toast.success('Product deleted');
      setConfirmId(null);
      load();
    } catch (e) {
      toast.error(e.message);
    }
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Products</h1>
          <p className="text-sm text-slate-500">{data ? `${data.total} products` : 'Loading…'}</p>
        </div>
        <Link to="/admin/products/new" className="btn-primary"><Plus size={16} /> Add product</Link>
      </div>

      <div className="relative mb-4 max-w-sm">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search products" className="input pl-10" />
      </div>

      {!data ? <PageLoader /> : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr><th className="px-5 py-3">Product</th><th className="px-5 py-3">Category</th><th className="px-5 py-3">Price</th><th className="px-5 py-3">Stock</th><th className="px-5 py-3 text-right">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.items.map((p) => (
                <tr key={p._id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <img src={thumb(p)} alt="" loading="lazy" className="h-11 w-11 rounded-lg bg-slate-100 object-contain p-0.5" />
                      <div className="min-w-0">
                        <p className="line-clamp-1 font-medium">{p.name}</p>
                        <p className="flex items-center gap-1 text-xs text-slate-400">{p.brand}{p.featured && <><Star size={11} className="fill-amber-400 text-amber-400" /> Featured</>}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-slate-600">{titleCase(p.category)}</td>
                  <td className="px-5 py-3 font-semibold">{money(p.price)}</td>
                  <td className="px-5 py-3"><span className={p.stock <= 5 ? 'font-semibold text-amber-600' : ''}>{p.stock}</span></td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-1">
                      {confirmId === p._id ? (
                        <>
                          <button onClick={() => remove(p._id)} className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700">Delete</button>
                          <button onClick={() => setConfirmId(null)} className="rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100">Cancel</button>
                        </>
                      ) : (
                        <>
                          <Link to={`/admin/products/${p._id}/edit`} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-ink" aria-label="Edit"><Pencil size={16} /></Link>
                          <button onClick={() => setConfirmId(p._id)} className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600" aria-label="Delete"><Trash2 size={16} /></button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {data.pages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-sm">
              <span className="text-slate-500">Page {data.page} of {data.pages}</span>
              <div className="flex gap-2">
                <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="btn-ghost px-3 py-1.5">Previous</button>
                <button disabled={page >= data.pages} onClick={() => setPage(page + 1)} className="btn-ghost px-3 py-1.5">Next</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
