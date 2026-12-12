import { money } from '../lib/api';

export default function OrderSummary({ items, totals, children }) {
  return (
    <div className="card p-6">
      <h2 className="mb-4 text-lg font-bold">Order summary</h2>
      {items && (
        <ul className="mb-4 max-h-72 space-y-3 overflow-y-auto">
          {items.map((i) => (
            <li key={i._id || i.product} className="flex items-center gap-3">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                <img src={i.image} alt="" className="h-full w-full object-cover" />
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-ink text-[10px] font-bold text-white">{i.qty}</span>
              </div>
              <p className="line-clamp-2 flex-1 text-sm">{i.name}</p>
              <span className="text-sm font-semibold">{money(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>
      )}
      <dl className="space-y-2 border-t border-slate-100 pt-4 text-sm">
        <div className="flex justify-between"><dt className="text-slate-500">Subtotal</dt><dd>{money(totals.itemsPrice)}</dd></div>
        <div className="flex justify-between"><dt className="text-slate-500">Shipping</dt><dd>{totals.shippingPrice === 0 ? <span className="font-medium text-emerald-600">Free</span> : money(totals.shippingPrice)}</dd></div>
        <div className="flex justify-between"><dt className="text-slate-500">Tax (5%)</dt><dd>{money(totals.taxPrice)}</dd></div>
        <div className="flex justify-between border-t border-slate-100 pt-3 text-base font-bold"><dt>Total</dt><dd>{money(totals.totalPrice)}</dd></div>
      </dl>
      {children}
    </div>
  );
}
