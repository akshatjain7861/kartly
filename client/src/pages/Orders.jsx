import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ChevronRight, Package } from 'lucide-react';
import { api, money } from '../lib/api';
import { EmptyState, PageLoader, PaidBadge, StatusBadge } from '../components/ui';

export default function Orders() {
  const token = useSelector((s) => s.auth.token);
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/orders/mine', { token }).then(setOrders).catch((e) => setError(e.message));
  }, [token]);

  if (error) return <p className="container-x py-16 text-center text-rose-600">{error}</p>;
  if (!orders) return <PageLoader />;

  return (
    <div className="container-x py-10">
      <h1 className="mb-8 text-3xl font-bold tracking-tight">My orders</h1>
      {orders.length === 0 ? (
        <EmptyState icon={Package} title="No orders yet" text="When you place an order it will show up here." action={<Link to="/shop" className="btn-primary">Start shopping</Link>} />
      ) : (
        <ul className="space-y-4">
          {orders.map((o) => (
            <li key={o._id}>
              <Link to={`/orders/${o._id}`} className="card flex flex-wrap items-center gap-4 p-5 transition hover:shadow-md">
                <div className="flex -space-x-3">
                  {o.items.slice(0, 3).map((i) => (
                    <img key={i.product} src={i.image} alt="" className="h-12 w-12 rounded-xl border-2 border-white bg-slate-100 object-cover" />
                  ))}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">Order #{o._id.slice(-6).toUpperCase()}</p>
                  <p className="text-sm text-slate-500">
                    {new Date(o.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })} · {o.items.reduce((n, i) => n + i.qty, 0)} items
                  </p>
                </div>
                <div className="flex items-center gap-2"><StatusBadge status={o.status} /><PaidBadge isPaid={o.isPaid} /></div>
                <span className="w-24 text-right font-bold">{money(o.totalPrice)}</span>
                <ChevronRight size={18} className="text-slate-400" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
