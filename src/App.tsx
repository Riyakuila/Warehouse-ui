import { useEffect, useState } from 'react';
import { BarChart3, Bot, LogOut, Users, Warehouse } from 'lucide-react';
import { api, getToken, setToken } from './api';
import { AdminUsers } from './components/AdminUsers';
import { AuditorDashboard } from './components/AuditorDashboard';
import { LoginPage } from './components/LoginPage';
import { ShuttlePage } from './components/ShuttlePage';
import { WarehouseMap } from './components/WarehouseMap';
import type { User } from './types';

type Tab = 'map' | 'shuttle' | 'auditor' | 'admin';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(() => Boolean(getToken()));
  const [activeTab, setActiveTab] = useState<Tab>('map');

  useEffect(() => {
    if (!getToken()) return;
    let ignore = false;
    api
      .me()
      .then((u) => {
        if (!ignore) setUser(u);
      })
      .catch(() => {
        if (!ignore) setToken(null);
      })
      .finally(() => {
        if (!ignore) setCheckingAuth(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  function handleLogout() {
    setToken(null);
    setUser(null);
    setActiveTab('map');
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-300 flex items-center justify-center">
        Loading...
      </div>
    );
  }

  if (!user) {
    return <LoginPage onLogin={(u) => setUser(u)} />;
  }

  const canAudit = user.role === 'AUDITOR' || user.role === 'ADMIN';
  const isAdmin = user.role === 'ADMIN';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Warehouse className="w-6 h-6 text-amber-400" />
            <span className="font-bold tracking-tight">WMS Control</span>
          </div>

          <nav className="flex flex-wrap items-center gap-1.5 text-sm">
            <button
              type="button"
              onClick={() => setActiveTab('map')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${
                activeTab === 'map'
                  ? 'bg-amber-500 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
               Floor Map
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('shuttle')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${
                activeTab === 'shuttle'
                  ? 'bg-amber-500 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Bot className="w-4 h-4" /> Shuttle
            </button>

            {canAudit && (
              <button
                type="button"
                onClick={() => setActiveTab('auditor')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${
                  activeTab === 'auditor'
                    ? 'bg-amber-500 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <BarChart3 className="w-4 h-4" /> Auditor
              </button>
            )}

            {isAdmin && (
              <button
                type="button"
                onClick={() => setActiveTab('admin')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${
                  activeTab === 'admin'
                    ? 'bg-amber-500 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <Users className="w-4 h-4" /> Users
              </button>
            )}
          </nav>

          <div className="flex items-center gap-3 text-sm">
            <span className="text-slate-300">
              {user.username}{' '}
              <span className="px-2 py-0.5 rounded bg-slate-800 text-amber-400 text-xs font-semibold">
                {user.role}
              </span>
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl w-full mx-auto px-4 py-6 flex-1">
        {activeTab === 'map' && <WarehouseMap user={user} />}
        {activeTab === 'shuttle' && <ShuttlePage />}
        {activeTab === 'auditor' && canAudit && <AuditorDashboard />}
        {activeTab === 'admin' && isAdmin && <AdminUsers currentUser={user} />}
      </main>
    </div>
  );
}