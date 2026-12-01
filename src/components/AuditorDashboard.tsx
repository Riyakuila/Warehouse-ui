import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '../api';
import type { AuditorDashboardData } from '../types';

export function AuditorDashboard() {
  const [data, setData] = useState<AuditorDashboardData | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    api
      .getAuditorDashboard()
      .then((res) => {
        if (!ignore) setData(res);
      })
      .catch((err) => {
        if (!ignore) setError(err instanceof Error ? err.message : 'Failed to load dashboard');
      });
    return () => {
      ignore = true;
    };
  }, []);

  if (error) {
    return <div className="p-4 rounded-xl bg-red-500/15 text-red-300">{error}</div>;
  }

  if (!data) {
    return <p className="text-slate-400">Loading auditor dashboard...</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Auditor Dashboard</h2>
        <p className="text-sm text-slate-400">
          Current warehouse capacity and 7-day occupancy history (today reflects live state).
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <p className="text-sm text-slate-400">Occupied Locations</p>
          <p className="text-3xl font-bold text-red-400 mt-1">
            {data.summary.occupied_count} / {data.summary.total_storage}
          </p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <p className="text-sm text-slate-400">Free Locations</p>
          <p className="text-3xl font-bold text-emerald-400 mt-1">
            {data.summary.free_count} / {data.summary.total_storage}
          </p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <p className="text-sm text-slate-400">Utilization</p>
          <p className="text-3xl font-bold text-amber-400 mt-1">
            {data.summary.occupancy_percentage}%
          </p>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
        <h3 className="text-lg font-semibold mb-4">7-Day Occupancy vs. Free Capacity</h3>
        <div className="w-full h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.history}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
              <YAxis domain={[0, 24]} stroke="#94a3b8" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#334155',
                  color: '#f8fafc',
                }}
              />
              <Legend />
              <Bar dataKey="occupied_count" name="Occupied" fill="#ef4444" radius={[4, 4, 0, 0]} />
              <Bar dataKey="free_count" name="Free" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 overflow-x-auto">
        <h3 className="text-lg font-semibold mb-4">Stored Pallets ({data.pallets.length})</h3>
        {data.pallets.length === 0 ? (
          <p className="text-sm text-slate-400">No pallets currently in storage.</p>
        ) : (
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-2 pr-4">Location</th>
                <th className="py-2 pr-4">Pallet #</th>
                <th className="py-2 pr-4">Barcode</th>
                <th className="py-2 pr-4">Item</th>
                <th className="py-2 pr-4">Qty</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {data.pallets.map((p) => (
                <tr key={p.id}>
                  <td className="py-2.5 pr-4 font-bold text-amber-400">{p.location_code}</td>
                  <td className="py-2.5 pr-4 font-medium">{p.pallet_number}</td>
                  <td className="py-2.5 pr-4 font-mono text-slate-300">{p.barcode}</td>
                  <td className="py-2.5 pr-4">{p.item_name}</td>
                  <td className="py-2.5 pr-4">{p.quantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}