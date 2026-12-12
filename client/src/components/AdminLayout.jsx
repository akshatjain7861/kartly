import { NavLink, Outlet, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ArrowLeft, LayoutDashboard, Package, ShoppingCart } from 'lucide-react';
import Logo from './Logo';

const links = [
  ['/admin', 'Dashboard', LayoutDashboard, true],
  ['/admin/products', 'Products', Package, false],
  ['/admin/orders', 'Orders', ShoppingCart, false],
];

export default function AdminLayout() {
  const user = useSelector((s) => s.auth.user);

  return (
    <div className="min-h-screen lg:flex">
      <aside className="border-b border-slate-200 bg-white lg:fixed lg:inset-y-0 lg:w-64 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between px-6 py-5">
          <Logo to="/admin" />
          <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-bold uppercase text-brand-700">Admin</span>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:pb-0">
          {links.map(([to, label, Icon, end]) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-medium transition ${isActive ? 'bg-ink text-white' : 'text-slate-600 hover:bg-slate-100'}`
              }
            >
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="hidden border-t border-slate-100 p-4 lg:absolute lg:inset-x-0 lg:bottom-0 lg:block">
          <p className="truncate text-sm font-semibold">{user?.name}</p>
          <p className="truncate text-xs text-slate-500">{user?.email}</p>
          <Link to="/" className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 hover:text-brand-700">
            <ArrowLeft size={14} /> Back to store
          </Link>
        </div>
      </aside>
      <main className="flex-1 p-4 sm:p-8 lg:ml-64">
        <Outlet />
      </main>
    </div>
  );
}
