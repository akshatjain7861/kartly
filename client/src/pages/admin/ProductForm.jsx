import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../../lib/api';
import { PageLoader } from '../../components/ui';

const EMPTY = { name: '', brand: '', category: '', price: '', compareAtPrice: '', stock: '', images: '', description: '', featured: false };

export default function ProductForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const token = useSelector((s) => s.auth.token);
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    api('/products/categories').then((c) => setCategories(c.map((x) => x.name))).catch(() => {});
    if (!editing) return;
    api(`/products/${id}`)
      .then(({ product: p }) => {
        setForm({ ...EMPTY, ...p, compareAtPrice: p.compareAtPrice ?? '', images: p.images.join('\n') });
        setLoading(false);
      })
      .catch((e) => toast.error(e.message));
  }, [editing, id]);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const body = {
      name: form.name,
      brand: form.brand,
      category: form.category,
      description: form.description,
      price: Number(form.price),
      compareAtPrice: form.compareAtPrice === '' ? undefined : Number(form.compareAtPrice),
      stock: Number(form.stock),
      images: form.images,
      featured: form.featured,
    };
    try {
      await api(editing ? `/products/${id}` : '/products', { method: editing ? 'PUT' : 'POST', token, body });
      toast.success(editing ? 'Product updated' : 'Product created');
      navigate('/admin/products');
    } catch (err) {
      toast.error(err.message);
      setSaving(false);
    }
  };

  if (loading) return <PageLoader />;
  const previews = form.images.split(/\s*[\n,]\s*/).filter(Boolean);

  return (
    <div className="max-w-4xl">
      <Link to="/admin/products" className="mb-4 inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-ink"><ArrowLeft size={14} /> Products</Link>
      <h1 className="mb-6 text-2xl font-bold tracking-tight">{editing ? 'Edit product' : 'New product'}</h1>

      <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <div className="card space-y-4 p-6">
          <div><label className="label" htmlFor="name">Name</label><input id="name" required value={form.name} onChange={set('name')} className="input" /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label" htmlFor="brand">Brand</label><input id="brand" value={form.brand} onChange={set('brand')} className="input" /></div>
            <div>
              <label className="label" htmlFor="category">Category</label>
              <input id="category" required list="categories" value={form.category} onChange={set('category')} className="input" placeholder="e.g. laptops" />
              <datalist id="categories">{categories.map((c) => <option key={c} value={c} />)}</datalist>
            </div>
          </div>
          <div><label className="label" htmlFor="description">Description</label><textarea id="description" required rows={5} value={form.description} onChange={set('description')} className="input" /></div>
          <div>
            <label className="label" htmlFor="images">Image URLs (one per line)</label>
            <textarea id="images" rows={3} value={form.images} onChange={set('images')} className="input font-mono text-xs" placeholder="https://…" />
            {previews.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {previews.map((src) => <img key={src} src={src} alt="" className="h-16 w-16 rounded-lg bg-slate-100 object-cover ring-1 ring-slate-200" />)}
              </div>
            )}
          </div>
        </div>
        <div className="space-y-6">
          <div className="card space-y-4 p-6">
            <div><label className="label" htmlFor="price">Price (USD)</label><input id="price" type="number" step="0.01" min="0" required value={form.price} onChange={set('price')} className="input" /></div>
            <div><label className="label" htmlFor="compare">Compare-at price</label><input id="compare" type="number" step="0.01" min="0" value={form.compareAtPrice} onChange={set('compareAtPrice')} className="input" placeholder="Optional" /></div>
            <div><label className="label" htmlFor="stock">Stock</label><input id="stock" type="number" min="0" required value={form.stock} onChange={set('stock')} className="input" /></div>
            <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" checked={form.featured} onChange={set('featured')} className="h-4 w-4 accent-brand-600" /> Featured on home page</label>
          </div>
          <button disabled={saving} className="btn-primary w-full py-3">{saving ? 'Saving…' : editing ? 'Save changes' : 'Create product'}</button>
        </div>
      </form>
    </div>
  );
}
