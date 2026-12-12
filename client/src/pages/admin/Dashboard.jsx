import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { AlertTriangle, DollarSign, Package, ShoppingCart, Users } from 'lucide-react';
import { api, money, thumb } from '../../lib/api';
import { PageLoader, StatusBadge } from '../../components/ui';

function StatCard({ icon: Icon, label, value, tone }) {
  return (
    <div className="card p-5">
      <div className={`mb-4 flex h-10 w-10 items-center justify-center rounded-xl ${tone}`}><Icon size={20} /></div>
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-bold tracking-tight">{value}</p>
    </div>
  );
}

function SalesChart({ data }) {
  const max = Math.max(1, ...data.map((d) => d.revenue));
  return (
    <div className="flex h-56 gap-3">
      {data.map((d) => {
        const day = new Date(`${d.date}T00:00:00Z`).toLocaleDateString(undefined, { weekday: 'short', timeZone: 'UTC' });
        return (
          <div key={d.date} className="group flex h-full flex-1 flex-col items-center gap-2">
            <div className="relative flex w-full flex-1 items-end">
              <div
                className="w-full rounded-t-lg bg-brand-500 transition group-hover:bg-brand-600"
                style={{ height: `${Math.max(2, (d.revenue / max) * 100)}%` }}
                title={`${money(d.revenue)} · ${d.orders} orders`}
              />
              <span className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-ink px-2 py-1 text-[11px] text-white opacity-0 group-hover:opacity-100">
                {money(d.revenue)}
              </span>
            </div>
            <span className="text-xs text-slate-500">{day}</span>
          </div>
        );
      })}
    </div>
  );
}

export default function Dashboard() {
  const token = useSelector((s) => s.auth.token);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/admin/stats', { token }).then(setStats).catch((e) => setError(e.message));
  }, [token]);

  if (error) return <p className="text-rose-600">{error}</p>;
  if (!stats) return <PageLoader />;

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
      <p className="mb-6 text-sm text-slate-500">Store performance at a glance</p>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={DollarSign} label="Revenue" value={money(stats.revenue)} tone="bg-emerald-50 text-emerald-600" />
        <StatCard icon={ShoppingCart} label="Orders" value={stats.orders} tone="bg-brand-50 text-brand-600" />
        <StatCard icon={Package} label="Products" value={stats.products} tone="bg-sky-50 text-sky-600" />
        <StatCard icon={Users} label="Customers" value={stats.customers} tone="bg-amber-50 text-amber-600" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <section className="card p-6 xl:col-span-2">
          <h2 className="mb-6 font-semibold">Revenue, last 7 days</h2>
          <SalesChart data={stats.salesByDay} />
        </section>
        <section className="card p-6">
          <h2 className="mb-4 flex items-center gap-2 font-semibold"><AlertTriangle size={16} className="text-amber-500" /> Low stock</h2>
          {stats.lowStock.length === 0 ? (
            <p className="text-sm text-slate-500">All products are well stocked.</p>
          ) : (
            <ul className="space-y-3">
              {stats.lowStock.map((p) => (
                <li key={p._id} className="flex items-center gap-3">
                  <img src={thumb(p)} alt="" className="h-10 w-10 rounded-lg bg-slate-100 object-contain p-0.5" />
                  <Link to={`/admin/products/${p._id}/edit`} className="line-clamp-1 flex-1 text-sm hover:text-brand-600">{p.name}</Link>
                  <span className={`text-sm font-bold ${p.stock === 0 ? 'text-rose-600' : 'text-amber-600'}`}>{p.stock}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="card mt-6 overflow-hidden">
        <div className="flex items-center justify-between p-6 pb-4">
          <h2 className="font-semibold">Recent orders</h2>
          <Link to="/admin/orders" className="text-sm font-semibold text-brand-600">View all</Link>
        </div>
        {stats.recentOrders.length === 0 ? (
          <p className="px-6 pb-6 text-sm text-slate-500">No orders yet. Place one from the store to see it here.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                <tr><th className="px-6 py-3">Order</th><th className="px-6 py-3">Customer</th><th className="px-6 py-3">Date</th><th className="px-6 py-3">Status</th><th className="px-6 py-3 text-right">Total</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stats.recentOrders.map((o) => (
                  <tr key={o._id}>
                    <td className="px-6 py-3 font-medium">#{o._id.slice(-6).toUpperCase()}</td>
                    <td className="px-6 py-3">{o.user?.name || '—'}</td>
                    <td className="px-6 py-3 text-slate-500">{new Date(o.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-3"><StatusBadge status={o.status} /></td>
                    <td className="px-6 py-3 text-right font-semibold">{money(o.totalPrice)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
