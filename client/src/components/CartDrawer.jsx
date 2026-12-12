import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ShoppingBag, Trash2, X } from 'lucide-react';
import { removeFromCart, setCartOpen } from '../store';
import { estimateTotals, FREE_SHIPPING_OVER, money } from '../lib/api';
import QtyStepper from './QtyStepper';

export default function CartDrawer() {
  const { items, open } = useSelector((s) => s.cart);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { itemsPrice } = estimateTotals(items);
  const remaining = Math.max(0, FREE_SHIPPING_OVER - itemsPrice);
  const close = () => dispatch(setCartOpen(false));

  return (
    <div className={`fixed inset-0 z-50 ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
      <div onClick={close} className={`absolute inset-0 bg-ink/40 transition-opacity ${open ? 'opacity-100' : 'opacity-0'}`} />
      <aside
        className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white shadow-2xl transition-transform duration-300 ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <h2 className="text-lg font-bold">Your cart</h2>
          <button onClick={close} className="rounded-full p-2 hover:bg-slate-100" aria-label="Close cart">
            <X size={20} />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-brand-600">
              <ShoppingBag size={28} />
            </div>
            <p className="font-semibold">Your cart is empty</p>
            <p className="text-sm text-slate-500">Find something you love in the shop.</p>
            <button onClick={() => { close(); navigate('/shop'); }} className="btn-primary">Start shopping</button>
          </div>
        ) : (
          <>
            <div className="px-6 pt-4">
              <div className="rounded-xl bg-brand-50 p-3 text-xs text-brand-700">
                {remaining > 0 ? <>Add <b>{money(remaining)}</b> more for free shipping</> : <b>You've unlocked free shipping 🎉</b>}
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-brand-100">
                  <div className="h-full rounded-full bg-brand-600 transition-all" style={{ width: `${Math.min(100, (itemsPrice / FREE_SHIPPING_OVER) * 100)}%` }} />
                </div>
              </div>
            </div>
            <ul className="flex-1 divide-y divide-slate-100 overflow-y-auto px-6">
              {items.map((i) => (
                <li key={i._id} className="flex gap-4 py-4">
                  <Link to={`/product/${i.slug}`} onClick={close} className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                    <img src={i.image} alt={i.name} className="h-full w-full object-cover" />
                  </Link>
                  <div className="flex flex-1 flex-col">
                    <div className="flex justify-between gap-2">
                      <Link to={`/product/${i.slug}`} onClick={close} className="line-clamp-2 text-sm font-semibold hover:text-brand-600">{i.name}</Link>
                      <button onClick={() => dispatch(removeFromCart(i._id))} className="text-slate-400 hover:text-rose-600" aria-label="Remove">
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <div className="mt-auto flex items-center justify-between">
                      <QtyStepper id={i._id} qty={i.qty} max={i.stock} small />
                      <span className="text-sm font-bold">{money(i.price * i.qty)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="border-t border-slate-100 p-6">
              <div className="mb-4 flex justify-between text-base font-bold">
                <span>Subtotal</span>
                <span>{money(itemsPrice)}</span>
              </div>
              <button onClick={() => { close(); navigate('/checkout'); }} className="btn-primary w-full py-3">Checkout</button>
              <button onClick={() => { close(); navigate('/cart'); }} className="btn-ghost mt-2 w-full">View cart</button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
