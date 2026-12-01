import { useEffect, useState } from 'react';
import { BatteryCharging, Bot } from 'lucide-react';
import { api } from '../api';
import type { Shuttle } from '../types';

export function ShuttlePage() {
  const [shuttle, setShuttle] = useState<Shuttle | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    api
      .getShuttle()
      .then((data) => {
        if (!ignore) setShuttle(data);
      })
      .catch((err) => {
        if (!ignore) setError(err instanceof Error ? err.message : 'Failed to load shuttle');
      });
    return () => {
      ignore = true;
    };
  }, []);

  if (error) {
    return <div className="p-4 rounded-xl bg-red-500/15 text-red-300">{error}</div>;
  }

  if (!shuttle) {
    return <p className="text-slate-400">Loading shuttle status...</p>;
  }

  return (
    <div className="space-y-6 max-w-xl">
      <div>
        <h2 className="text-2xl font-bold">Shuttle Status</h2>
        <p className="text-sm text-slate-400">Live telemetry stored in the warehouse database.</p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-sky-500/15 text-sky-400">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-400">Shuttle ID</p>
              <p className="text-xl font-bold">{shuttle.identifier}</p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300">
            {shuttle.status}
          </span>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="inline-flex items-center gap-1.5 text-slate-300">
              <BatteryCharging className="w-4 h-4 text-amber-400" />
              Battery Level
            </span>
            <span className="font-bold text-slate-100">{shuttle.battery_percentage}%</span>
          </div>
          <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all"
              style={{ width: `${shuttle.battery_percentage}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}