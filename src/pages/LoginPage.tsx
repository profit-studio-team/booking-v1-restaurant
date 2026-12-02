import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight, Lock, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const LOGIN_BG =
  'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1600&q=80';

export default function LoginPage() {
  const { signIn, session, isAdmin, loading, checkingAdmin } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !checkingAdmin && session && isAdmin) {
      navigate('/admin', { replace: true });
    }
  }, [loading, checkingAdmin, session, isAdmin, navigate]);

  if (!loading && session && isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const { error } = await signIn(email, password);
    setSubmitting(false);
    if (error) setError(error);
  };

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      {/* Visual side */}
      <div className="relative hidden overflow-hidden bg-ink-950 text-cream-50 lg:block">
        <img
          src={LOGIN_BG}
          alt="Elegant table setting at night"
          className="h-full w-full object-cover opacity-65"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-ink-950/85 via-ink-950/55 to-ink-950/30" />
        <div className="pointer-events-none absolute -top-32 left-1/3 h-[400px] w-[400px] rounded-full bg-gold-500/20 blur-3xl" />

        <div className="absolute inset-0 flex flex-col justify-between p-12">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-gold-300/40 bg-gradient-to-br from-gold-200/20 to-gold-500/10">
              <span className="font-display text-xl italic text-gold-200">M</span>
            </div>
            <div>
              <div className="font-display text-xl tracking-tight">Maison Noir</div>
              <div className="mt-0.5 text-[9px] font-medium uppercase tracking-[0.32em] text-gold-300/80">
                Staff Portal
              </div>
            </div>
          </Link>

          <div>
            <div className="eyebrow text-gold-200">
              <span className="h-px w-8 bg-gold-300" />
              For staff only
            </div>
            <h1 className="display mt-6 max-w-lg text-5xl leading-tight md:text-6xl">
              Manage tonight's <span className="italic text-gold-200">service</span>
            </h1>
            <p className="mt-5 max-w-md text-sm text-cream-100/80">
              Reservations, tables, menu, and hours — all in one elegant
              dashboard.
            </p>
          </div>
        </div>
      </div>

      {/* Form side */}
      <div className="relative flex items-center justify-center bg-cream-50 p-6 md:p-12">
        <div className="w-full max-w-md">
          <div className="lg:hidden">
            <Link to="/" className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-gold-500/40 bg-gradient-to-br from-gold-100 to-gold-300/40">
                <span className="font-display text-xl italic text-gold-700">M</span>
              </div>
              <span className="font-display text-xl text-ink-900">Maison Noir</span>
            </Link>
          </div>

          <div className="mt-10 lg:mt-0">
            <div className="eyebrow text-gold-700">
              <span className="h-px w-8 bg-gold-500" />
              Staff Sign-in
            </div>
            <h2 className="display mt-5 text-4xl text-ink-900 md:text-5xl">
              Welcome back
            </h2>
            <p className="mt-3 text-sm text-ink-400">
              Sign in to access the dashboard. Only authorized accounts can
              continue.
            </p>
          </div>

          <form onSubmit={submit} className="mt-10 space-y-5">
            <div>
              <label htmlFor="login-email" className="label">Email</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-300" />
                <input
                  id="login-email"
                  type="email"
                  required
                  className="field pl-10"
                  placeholder="you@maisonnoir.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label htmlFor="login-password" className="label">Password</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-300" />
                <input
                  id="login-password"
                  type="password"
                  required
                  className="field pl-10"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            {error && (
              <div role="alert" className="rounded-xl border border-burgundy-500/30 bg-burgundy-500/5 px-4 py-3 text-sm text-burgundy-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full disabled:opacity-50"
            >
              {submitting ? 'Signing in…' : 'Sign in'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-8 flex items-center gap-3 rounded-xl border border-ink-900/8 bg-cream-100/50 px-4 py-3 text-xs text-ink-400">
            <ShieldCheck className="h-4 w-4 text-gold-600" />
            Sessions are encrypted with Supabase Auth. Admin access is verified
            against the admin_users table.
          </div>

          <div className="mt-6 text-center text-xs text-ink-400">
            <Link to="/" className="hover:text-ink-700">
              ← Back to the public site
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
