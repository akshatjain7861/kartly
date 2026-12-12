import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { CheckCircle2, CreditCard } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../lib/api';
import OrderSummary from '../components/OrderSummary';
import { PageLoader, PaidBadge, StatusBadge } from '../components/ui';

const STEPS = ['pending', 'processing', 'shipped', 'delivered'];

export default function OrderDetail() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const token = useSelector((s) => s.auth.token);
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        // Returning from Stripe: ask the server to verify the payment first
        if (params.get('session_id')) {
          const paid = await api('/payments/stripe/confirm', { method: 'POST', token, body: { orderId: id } });
          if (paid.isPaid) toast.success('Payment received!');
        }
        setOrder(await api(`/orders/${id}`, { token }));
      } catch (e) {
        setError(e.message);
      }
    };
    load();
  }, [id, params, token]);

  const payNow = async () => {
    setPaying(true);
    try {
      const { url } = await api('/payments/stripe/session', { method: 'POST', token, body: { orderId: id } });
      window.location.assign(url);
    } catch (e) {
      toast.error(e.message);
      setPaying(false);
    }
  };

  if (error) return <p className="container-x py-16 text-center text-rose-600">{error}</p>;
  if (!order) return <PageLoader />;

  const stepIndex = STEPS.indexOf(order.status);
  const justPlaced = params.get('placed') || (params.get('session_id') && order.isPaid);

  return (
    <div className="container-x py-10">
      {justPlaced && (
        <div className="mb-8 flex items-center gap-4 rounded-2xl bg-emerald-50 p-5 text-emerald-800 ring-1 ring-emerald-200">
          <CheckCircle2 size={28} />
          <div>
            <p className="font-semibold">Thank you! Your order has been placed.</p>
            <p className="text-sm">We'll update the status here as it moves along.</p>
          </div>
        </div>
      )}

      <div className="mb-8 flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-bold tracking-tight">Order #{order._id.slice(-6).toUpperCase()}</h1>
        <StatusBadge status={order.status} />
        <PaidBadge isPaid={order.isPaid} />
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
        <div className="space-y-6">
          {order.status !== 'cancelled' && (
            <section className="card p-6">
              <h2 className="mb-6 text-lg font-bold">Progress</h2>
              <ol className="grid grid-cols-4">
                {STEPS.map((s, i) => (
                  <li key={s} className="relative flex flex-col items-center text-center">
                    {i > 0 && <span className={`absolute right-1/2 top-4 h-0.5 w-full ${i <= stepIndex ? 'bg-brand-600' : 'bg-slate-200'}`} />}
                    <span className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${i <= stepIndex ? 'bg-brand-600 text-white' : 'bg-slate-200 text-slate-500'}`}>{i + 1}</span>
                    <span className={`mt-2 text-xs font-medium capitalize ${i <= stepIndex ? 'text-ink' : 'text-slate-400'}`}>{s}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}
          <section className="card grid gap-6 p-6 sm:grid-cols-2">
            <div>
              <h3 className="mb-2 text-sm font-semibold text-slate-500">Shipping to</h3>
              <p className="font-medium">{order.shipping.fullName}</p>
              <p className="text-sm text-slate-600">{order.shipping.address}<br />{order.shipping.city} {order.shipping.postalCode}<br />{order.shipping.country}</p>
              <p className="mt-1 text-sm text-slate-600">{order.shipping.phone}</p>
            </div>
            <div>
              <h3 className="mb-2 text-sm font-semibold text-slate-500">Payment</h3>
              <p className="font-medium">{order.paymentMethod === 'stripe' ? 'Card (Stripe)' : 'Cash on delivery'}</p>
              <p className="text-sm text-slate-600">{order.isPaid ? `Paid on ${new Date(order.paidAt).toLocaleDateString()}` : 'Not paid yet'}</p>
              {order.paymentMethod === 'stripe' && !order.isPaid && order.status !== 'cancelled' && (
                <button onClick={payNow} disabled={paying} className="btn-primary mt-3"><CreditCard size={16} /> {paying ? 'Redirecting…' : 'Pay now'}</button>
              )}
            </div>
          </section>
        </div>
        <div>
          <OrderSummary items={order.items} totals={order}>
            <Link to="/orders" className="btn-ghost mt-6 w-full">Back to my orders</Link>
          </OrderSummary>
        </div>
      </div>
    </div>
  );
}
