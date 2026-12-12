import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { CreditCard, Lock, Truck } from 'lucide-react';
import toast from 'react-hot-toast';
import { api, estimateTotals } from '../lib/api';
import { clearCart } from '../store';
import OrderSummary from '../components/OrderSummary';
import { EmptyState } from '../components/ui';

const FIELDS = [
  ['fullName', 'Full name', 'sm:col-span-2'],
  ['phone', 'Phone', ''],
  ['country', 'Country', ''],
  ['address', 'Street address', 'sm:col-span-2'],
  ['city', 'City', ''],
  ['postalCode', 'Postal code', ''],
];

export default function Checkout() {
  const items = useSelector((s) => s.cart.items);
  const { user, token } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [shipping, setShipping] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('kartly_shipping')) || { fullName: user?.name || '' };
    } catch {
      return { fullName: user?.name || '' };
    }
  });
  const [method, setMethod] = useState('cod');
  const [stripeEnabled, setStripeEnabled] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api('/config').then((c) => {
      setStripeEnabled(c.stripeEnabled);
      if (c.stripeEnabled) setMethod('stripe');
    }).catch(() => {});
  }, []);

  if (items.length === 0) {
    return <div className="container-x py-16"><EmptyState title="Nothing to check out" text="Your cart is empty." action={<Link to="/shop" className="btn-primary">Go to shop</Link>} /></div>;
  }

  const placeOrder = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      try { localStorage.setItem('kartly_shipping', JSON.stringify(shipping)); } catch { /* ignore */ }
      const order = await api('/orders', {
        method: 'POST',
        token,
        body: { items: items.map((i) => ({ product: i._id, qty: i.qty })), shipping, paymentMethod: method },
      });
      dispatch(clearCart());
      if (method === 'stripe') {
        const { url } = await api('/payments/stripe/session', { method: 'POST', token, body: { orderId: order._id } });
        window.location.assign(url);
        return;
      }
      toast.success('Order placed!');
      navigate(`/orders/${order._id}?placed=1`);
    } catch (err) {
      toast.error(err.message);
      setSubmitting(false);
    }
  };

  const PaymentOption = ({ value, icon: Icon, title, text }) => (
    <label className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${method === value ? 'border-brand-600 bg-brand-50/50 ring-4 ring-brand-100' : 'border-slate-200 hover:border-slate-300'}`}>
      <input type="radio" name="payment" value={value} checked={method === value} onChange={() => setMethod(value)} className="mt-1 accent-brand-600" />
      <Icon size={20} className="mt-0.5 text-brand-600" />
      <div><p className="text-sm font-semibold">{title}</p><p className="text-xs text-slate-500">{text}</p></div>
    </label>
  );

  return (
    <div className="container-x py-10">
      <h1 className="mb-8 text-3xl font-bold tracking-tight">Checkout</h1>
      <form onSubmit={placeOrder} className="grid gap-8 lg:grid-cols-[1fr_400px]">
        <div className="space-y-6">
          <section className="card p-6">
            <h2 className="mb-5 text-lg font-bold">Shipping address</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {FIELDS.map(([key, label, span]) => (
                <div key={key} className={span}>
                  <label htmlFor={key} className="label">{label}</label>
                  <input id={key} required value={shipping[key] || ''} onChange={(e) => setShipping({ ...shipping, [key]: e.target.value })} className="input" autoComplete={key === 'fullName' ? 'name' : key === 'phone' ? 'tel' : key === 'postalCode' ? 'postal-code' : key === 'address' ? 'street-address' : key === 'city' ? 'address-level2' : 'country-name'} />
                </div>
              ))}
            </div>
          </section>
          <section className="card p-6">
            <h2 className="mb-5 text-lg font-bold">Payment</h2>
            <div className="space-y-3">
              {stripeEnabled && <PaymentOption value="stripe" icon={CreditCard} title="Card (Stripe test mode)" text="You'll be redirected to Stripe's secure checkout. Use test card 4242 4242 4242 4242." />}
              <PaymentOption value="cod" icon={Truck} title="Cash on delivery" text="Pay when your order arrives." />
            </div>
          </section>
        </div>
        <div className="lg:sticky lg:top-24 lg:self-start">
          <OrderSummary items={items} totals={estimateTotals(items)}>
            <button disabled={submitting} className="btn-primary mt-6 w-full py-3">
              <Lock size={16} /> {submitting ? 'Placing order…' : method === 'stripe' ? 'Continue to payment' : 'Place order'}
            </button>
          </OrderSummary>
        </div>
      </form>
    </div>
  );
}
