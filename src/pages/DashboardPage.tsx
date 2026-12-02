import { Navigate, Route, Routes } from 'react-router-dom';
import { Loader2, ShieldAlert } from 'lucide-react';
import Sidebar from '../components/admin/Sidebar';
import { useAuth } from '../context/AuthContext';
import OverviewPage from '../components/admin/pages/OverviewPage';
import ReservationsPage from '../components/admin/pages/ReservationsPage';
import TablesPage from '../components/admin/pages/TablesPage';
import MenuPage from '../components/admin/pages/MenuPage';
import HoursPage from '../components/admin/pages/HoursPage';
import BlockedDatesPage from '../components/admin/pages/BlockedDatesPage';
import SettingsPage from '../components/admin/pages/SettingsPage';

export default function DashboardPage() {
  const { session, isAdmin, loading, checkingAdmin, signOut } = useAuth();

  if (loading || (session && checkingAdmin)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream-50">
        <div className="flex items-center gap-3 text-sm uppercase tracking-[0.28em] text-ink-400">
          <Loader2 className="h-4 w-4 animate-spin" />
          Verifying access…
        </div>
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/admin/login" replace />;
  }

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream-50 p-6">
        <div className="w-full max-w-md rounded-3xl border border-ink-900/8 bg-cream-50 p-8 text-center shadow-panel">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-burgundy-500/10 text-burgundy-700">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h2 className="mt-6 font-display text-2xl text-ink-900">
            Not authorized
          </h2>
          <p className="mt-2 text-sm text-ink-400">
            You are signed in, but you are not authorized as an admin.
          </p>
          <button
            type="button"
            onClick={signOut}
            className="btn-ghost mt-6"
          >
            Sign out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-cream-100/50">
      <Sidebar />
      <div className="flex-1 px-6 py-10 md:px-10">
        <Routes>
          <Route index element={<OverviewPage />} />
          <Route path="reservations" element={<ReservationsPage />} />
          <Route path="tables" element={<TablesPage />} />
          <Route path="menu" element={<MenuPage />} />
          <Route path="hours" element={<HoursPage />} />
          <Route path="blocked" element={<BlockedDatesPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </div>
    </div>
  );
}
