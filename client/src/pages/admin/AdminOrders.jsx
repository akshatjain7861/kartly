import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { ChevronDown, ShoppingCart } from 'lucide-react';
import toast from 'react-hot-toast';
import { api, money } from '../../lib/api';
import { EmptyState, PageLoader, PaidBadge, StatusBadge } from '../../components/ui';

const STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

export default function AdminOrders() {
  const token = useSelector((s) => s.auth.token);
  const [orders, setOrders] = useState(null);
  const [filter, setFilter] = useState('');
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    setOrders(null);
    api(`/orders${filter ? `?status=${filter}` : ''}`, { token }).then(setOrders).catch((e) => toast.error(e.message));
  }, [filter, token]);

  const updateStatus = async (id, status) => {
    if (status === 'cancelled' && !window.confirm('Cancel this order and return its items to stock?')) return;
    try {
      const updated = await api(`/orders/${id}/status`, { method: 'PUT', token, body: { status } });
      setOrders((list) => list.map((o) => (o._id === id ? { ...o, ...updated, user: o.user } : o)));
      toast.success(`Order marked ${status}`);
    } catch (e) {
      toast.error(e.message);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight">Orders</h1>
      <p className="mb-6 text-sm text-slate-500">Update status as orders move through fulfilment</p>

      <div className="mb-4 flex flex-wrap gap-2">
        {['', ...STATUSES].map((s) => (
          <button key={s || 'all'} onClick={() => setFilter(s)} className={`rounded-full px-4 py-1.5 text-sm font-medium capitalize ${filter === s ? 'bg-ink text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'}`}>
            {s || 'All'}
          </button>
        ))}
      </div>

      {!orders ? <PageLoader /> : orders.length === 0 ? (
        <EmptyState icon={ShoppingCart} title="No orders" text="Orders placed in the store will appear here." />
      ) : (
        <div className="card divide-y divide-slate-100">
          {orders.map((o) => (
            <div key={o._id}>
              <div className="flex flex-wrap items-center gap-4 p-5">
                <button onClick={() => setExpanded(expanded === o._id ? null : o._id)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                  <ChevronDown size={16} className={`shrink-0 text-slate-400 transition ${expanded === o._id ? 'rotate-180' : ''}`} />
                  <div className="min-w-0">
                    <p className="font-semibold">#{o._id.slice(-6).toUpperCase()} · {o.user?.name || 'Deleted user'}</p>
                    <p className="text-xs text-slate-500">{new Date(o.createdAt).toLocaleString()} · {o.paymentMethod === 'stripe' ? 'Card' : 'COD'}</p>
                  </div>
                </button>
                <PaidBadge isPaid={o.isPaid} />
                <StatusBadge status={o.status} />
                <select value={o.status} onChange={(e) => updateStatus(o._id, e.target.value)} disabled={o.status === 'cancelled'} className="input w-auto py-1.5 text-xs capitalize">
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <span className="w-24 text-right font-bold">{money(o.totalPrice)}</span>
              </div>
              {expanded === o._id && (
                <div className="grid gap-6 bg-slate-50/70 px-5 py-5 sm:grid-cols-2">
                  <ul className="space-y-2">
                    {o.items.map((i) => (
                      <li key={i.product} className="flex items-center gap-3 text-sm">
                        <img src={i.image} alt="" className="h-10 w-10 rounded-lg bg-white object-cover" />
                        <span className="flex-1">{i.name}</span>
                        <span className="text-slate-500">{i.qty} × {money(i.price)}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="text-sm">
                    <p className="font-semibold">{o.shipping.fullName}</p>
                    <p className="text-slate-600">{o.shipping.address}, {o.shipping.city} {o.shipping.postalCode}, {o.shipping.country}</p>
                    <p className="text-slate-600">{o.shipping.phone} · {o.user?.email}</p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
