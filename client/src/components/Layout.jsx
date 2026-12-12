import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { LayoutDashboard, LogOut, Menu, Package, Search, ShoppingBag, User, X } from 'lucide-react';
import { logout, setCartOpen } from '../store';
import CartDrawer from './CartDrawer';
import Logo from './Logo';

const navClass = ({ isActive }) =>
  `text-sm font-medium transition ${isActive ? 'text-brand-600' : 'text-slate-600 hover:text-ink'}`;

function UserMenu({ user }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-sm font-bold text-brand-700"
        aria-label="Account menu"
      >
        {user.name.charAt(0).toUpperCase()}
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-2 w-56 overflow-hidden rounded-2xl border border-slate-200 bg-white py-2 shadow-xl">
          <div className="border-b border-slate-100 px-4 pb-2">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="truncate text-xs text-slate-500">{user.email}</p>
          </div>
          {user.role === 'admin' && (
            <Link to="/admin" onClick={() => setOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-slate-50">
              <LayoutDashboard size={16} /> Admin dashboard
            </Link>
          )}
          <Link to="/orders" onClick={() => setOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-slate-50">
            <Package size={16} /> My orders
          </Link>
          <button
            onClick={() => {
              dispatch(logout());
              setOpen(false);
              navigate('/');
            }}
            className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-rose-600 hover:bg-rose-50"
          >
            <LogOut size={16} /> Log out
          </button>
        </div>
      )}
    </div>
  );
}

export default function Layout() {
  const user = useSelector((s) => s.auth.user);
  const count = useSelector((s) => s.cart.items.reduce((n, i) => n + i.qty, 0));
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);

  const submitSearch = (e) => {
    e.preventDefault();
    setMobileOpen(false);
    navigate(`/shop${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <div className="bg-ink py-2 text-center text-xs font-medium text-white">
        Free shipping on orders over $100 · 30-day easy returns
      </div>
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur-lg">
        <div className="container-x flex h-16 items-center gap-6">
          <button className="md:hidden" onClick={() => setMobileOpen((o) => !o)} aria-label="Menu">
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
          <Logo />
          <nav className="hidden items-center gap-6 md:flex">
            <NavLink to="/" end className={navClass}>Home</NavLink>
            <NavLink to="/shop" className={navClass}>Shop</NavLink>
            {user && <NavLink to="/orders" className={navClass}>Orders</NavLink>}
          </nav>
          <form onSubmit={submitSearch} className="ml-auto hidden max-w-sm flex-1 md:block">
            <div className="relative">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products, brands…" className="input rounded-full bg-slate-50 pl-10" />
            </div>
          </form>
          <div className="ml-auto flex items-center gap-3 md:ml-0">
            <button
              onClick={() => dispatch(setCartOpen(true))}
              className="relative flex h-10 w-10 items-center justify-center rounded-full hover:bg-slate-100"
              aria-label="Open cart"
            >
              <ShoppingBag size={20} />
              {count > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1 text-[11px] font-bold text-white">
                  {count}
                </span>
              )}
            </button>
            {user ? (
              <UserMenu user={user} />
            ) : (
              <Link to="/login" className="btn-dark rounded-full px-4 py-2">
                <User size={16} /> Sign in
              </Link>
            )}
          </div>
        </div>
        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
            <form onSubmit={submitSearch} className="mb-3">
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products…" className="input" />
            </form>
            <div className="flex flex-col gap-3">
              <NavLink to="/" end className={navClass} onClick={() => setMobileOpen(false)}>Home</NavLink>
              <NavLink to="/shop" className={navClass} onClick={() => setMobileOpen(false)}>Shop</NavLink>
              {user && <NavLink to="/orders" className={navClass} onClick={() => setMobileOpen(false)}>Orders</NavLink>}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="mt-20 border-t border-slate-200 bg-white">
        <div className="container-x grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo />
            <p className="mt-3 max-w-xs text-sm text-slate-500">
              Curated electronics, fashion and lifestyle essentials, delivered fast.
            </p>
          </div>
          <div>
            <h4 className="mb-3 text-sm font-semibold">Shop</h4>
            <ul className="space-y-2 text-sm text-slate-500">
              <li><Link to="/shop?category=smartphones" className="hover:text-ink">Smartphones</Link></li>
              <li><Link to="/shop?category=laptops" className="hover:text-ink">Laptops</Link></li>
              <li><Link to="/shop?category=mens-watches" className="hover:text-ink">Watches</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="mb-3 text-sm font-semibold">Account</h4>
            <ul className="space-y-2 text-sm text-slate-500">
              <li><Link to="/orders" className="hover:text-ink">My orders</Link></li>
              <li><Link to="/cart" className="hover:text-ink">Cart</Link></li>
              <li><Link to="/login" className="hover:text-ink">Sign in</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="mb-3 text-sm font-semibold">About this project</h4>
            <p className="text-sm text-slate-500">
              A demo store built with MongoDB, Express, React and Node.js. No real orders are fulfilled.
            </p>
          </div>
        </div>
        <div className="border-t border-slate-100 py-5 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} Kartly. Demo project.
        </div>
      </footer>

      <CartDrawer />
    </div>
  );
}
