import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ShoppingBag, Trash2 } from 'lucide-react';
import { removeFromCart } from '../store';
import { estimateTotals, money } from '../lib/api';
import QtyStepper from '../components/QtyStepper';
import OrderSummary from '../components/OrderSummary';
import { EmptyState } from '../components/ui';

export default function CartPage() {
  const items = useSelector((s) => s.cart.items);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="container-x py-16">
        <EmptyState icon={ShoppingBag} title="Your cart is empty" text="Looks like you haven't added anything yet." action={<Link to="/shop" className="btn-primary">Start shopping</Link>} />
      </div>
    );
  }

  return (
    <div className="container-x py-10">
      <h1 className="mb-8 text-3xl font-bold tracking-tight">Shopping cart</h1>
      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <ul className="card divide-y divide-slate-100">
          {items.map((i) => (
            <li key={i._id} className="flex gap-4 p-5">
              <Link to={`/product/${i.slug}`} className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                <img src={i.image} alt={i.name} className="h-full w-full object-cover" />
              </Link>
              <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
                <div className="flex-1">
                  <Link to={`/product/${i.slug}`} className="font-semibold hover:text-brand-600">{i.name}</Link>
                  <p className="text-sm text-slate-500">{money(i.price)} each</p>
                </div>
                <QtyStepper id={i._id} qty={i.qty} max={i.stock} small />
                <span className="w-24 font-bold sm:text-right">{money(i.price * i.qty)}</span>
                <button onClick={() => dispatch(removeFromCart(i._id))} className="text-slate-400 hover:text-rose-600 sm:ml-2" aria-label="Remove">
                  <Trash2 size={18} />
                </button>
              </div>
            </li>
          ))}
        </ul>
        <div className="lg:sticky lg:top-24 lg:self-start">
          <OrderSummary totals={estimateTotals(items)}>
            <button onClick={() => navigate('/checkout')} className="btn-primary mt-6 w-full py-3">Proceed to checkout</button>
            <Link to="/shop" className="mt-3 block text-center text-sm font-medium text-slate-500 hover:text-ink">Continue shopping</Link>
          </OrderSummary>
        </div>
      </div>
    </div>
  );
}
