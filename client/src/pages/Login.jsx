import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import { api } from '../lib/api';
import { setCredentials } from '../store';
import AuthShell from './AuthShell';

// Admin credentials are deliberately not shown publicly (set ADMIN_PASSWORD on the server).
const DEMOS = [['Use demo customer account', 'demo@kartly.dev', 'Demo@12345']];

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get('next') || '/';

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await api('/auth/login', { method: 'POST', body: form });
      dispatch(setCredentials(data));
      toast.success(`Welcome back, ${data.user.name.split(' ')[0]}!`);
      navigate(next.startsWith('/') ? next : '/', { replace: true });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to track orders and check out faster"
      footer={<>New to Kartly? <Link to={`/register?next=${encodeURIComponent(next)}`} className="font-semibold text-brand-600">Create an account</Link></>}
    >
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" type="email" required autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input" />
        </div>
        <div>
          <label htmlFor="password" className="label">Password</label>
          <input id="password" type="password" required autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="input" />
        </div>
        <button disabled={loading} className="btn-primary w-full py-3">{loading ? 'Signing in…' : 'Sign in'}</button>
      </form>
      <div className="mt-6 border-t border-slate-100 pt-5">
        <p className="mb-3 text-center text-xs font-medium uppercase tracking-wide text-slate-400">Try a demo account</p>
        <div className="grid gap-2">
          {DEMOS.map(([label, email, password]) => (
            <button key={email} type="button" onClick={() => setForm({ email, password })} className="btn-ghost px-3 text-xs">{label}</button>
          ))}
        </div>
      </div>
    </AuthShell>
  );
}
