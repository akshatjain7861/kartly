import { Minus, Plus } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { setQty } from '../store';

export default function QtyStepper({ id, qty, max, small = false, onChange }) {
  const dispatch = useDispatch();
  const update = (n) => (onChange ? onChange(n) : dispatch(setQty({ id, qty: n })));
  const size = small ? 'h-8 w-8' : 'h-11 w-11';

  return (
    <div className="inline-flex items-center rounded-full border border-slate-200 bg-white">
      <button type="button" onClick={() => update(Math.max(1, qty - 1))} disabled={qty <= 1} className={`${size} flex items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 disabled:opacity-40`} aria-label="Decrease quantity">
        <Minus size={small ? 14 : 16} />
      </button>
      <span className={`${small ? 'w-6 text-sm' : 'w-8'} text-center font-semibold`}>{qty}</span>
      <button type="button" onClick={() => update(Math.min(max, qty + 1))} disabled={qty >= max} className={`${size} flex items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 disabled:opacity-40`} aria-label="Increase quantity">
        <Plus size={small ? 14 : 16} />
      </button>
    </div>
  );
}
