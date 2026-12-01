import { useEffect, useState, useCallback } from 'react';
import {
  ArrowLeftRight,
  CheckCircle2,
  Package,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { api } from '../api';
import type { StorageLocation, User } from '../types';

interface Props {
  user: User;
}

export function WarehouseMap({ user }: Props) {
  const [locations, setLocations] = useState<StorageLocation[]>([]);
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Load modal state
  const [showLoadModal, setShowLoadModal] = useState(false);
  const [palletNumber, setPalletNumber] = useState('');
  const [barcode, setBarcode] = useState('');
  const [itemName, setItemName] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [destination, setDestination] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const canOperate = user.role === 'TECHNICIAN' || user.role === 'ADMIN';

  const fetchMap = useCallback(async () => {
    try {
      const data = await api.getMap();
      setLocations(data.locations);
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to load warehouse map',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial fetch + 3-second polling for cross-session sync
  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const data = await api.getMap();
        if (!ignore) setLocations(data.locations);
      } catch (err) {
        if (!ignore) {
          setBanner({
            type: 'error',
            text: err instanceof Error ? err.message : 'Failed to load warehouse map',
          });
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    load();
    const interval = setInterval(load, 3000);
    return () => {
      ignore = true;
      clearInterval(interval);
    };
  }, []);

  const selectedLocation = locations.find((l) => l.code === selectedCode) || null;
  const freeLocations = locations.filter((l) => l.status === 'FREE');

  function openLoadModal(prefillCode?: string) {
    setBanner(null);
    setPalletNumber('');
    setBarcode('');
    setItemName('');
    setQuantity('1');
    setDestination(prefillCode || freeLocations[0]?.code || '');
    setShowLoadModal(true);
  }

  async function handleLoadSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setBanner(null);
    try {
      const res = await api.loadPallet({
        pallet_number: palletNumber,
        barcode,
        item_name: itemName,
        quantity: Number(quantity),
        location_code: destination,
      });
      setShowLoadModal(false);
      setSelectedCode(destination);
      setBanner({ type: 'success', text: res.message });
      await fetchMap();
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to load pallet',
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleUnload(code: string) {
    setSubmitting(true);
    setBanner(null);
    try {
      const res = await api.unloadPallet(code);
      setBanner({ type: 'success', text: res.message });
      await fetchMap();
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to unload pallet',
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Warehouse Floor Map (5×5)</h2>
          <p className="text-sm text-slate-400">
            Live status updates every 3 seconds. Select a cell to inspect or operate.
          </p>
        </div>

        {canOperate && (
          <button
            type="button"
            onClick={() => openLoadModal()}
            disabled={freeLocations.length === 0}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold transition disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            Load Pallet
          </button>
        )}
      </div>

      {banner && (
        <div
          role="status"
          className={`p-3 rounded-lg border text-sm flex items-center justify-between ${
            banner.type === 'success'
              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
              : 'bg-red-500/15 border-red-500/40 text-red-300'
          }`}
        >
          <span>{banner.text}</span>
          <button type="button" onClick={() => setBanner(null)} aria-label="Dismiss">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm bg-slate-900 border border-slate-800 rounded-xl p-3">
        <span className="font-semibold text-slate-300">Legend:</span>
        <span className="inline-flex items-center gap-1.5 text-emerald-300">
          <span className="w-3 h-3 rounded bg-emerald-500" /> FREE (Available)
        </span>
        <span className="inline-flex items-center gap-1.5 text-red-300">
          <span className="w-3 h-3 rounded bg-red-500" /> OCCUPIED (1 Pallet)
        </span>
        <span className="inline-flex items-center gap-1.5 text-sky-300">
          <span className="w-3 h-3 rounded bg-sky-500" /> TRANSFER (A1 Entry/Exit)
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-4">
          {loading ? (
            <p className="text-slate-400 py-12 text-center">Loading warehouse map...</p>
          ) : (
            <div className="grid grid-cols-5 gap-2 sm:gap-3">
              {locations.map((loc) => {
                const isSelected = loc.code === selectedCode;
                let style =
                  'bg-emerald-950/60 border-emerald-600/60 text-emerald-200 hover:bg-emerald-900/60';
                if (loc.status === 'OCCUPIED') {
                  style =
                    'bg-red-950/60 border-red-600/60 text-red-200 hover:bg-red-900/60';
                } else if (loc.status === 'TRANSFER') {
                  style =
                    'bg-sky-950/70 border-sky-500/70 text-sky-200 hover:bg-sky-900/60';
                }

                return (
                  <button
                    key={loc.code}
                    type="button"
                    data-testid={`cell-${loc.code}`}
                    onClick={() => setSelectedCode(loc.code)}
                    className={`p-2 sm:p-3 rounded-xl border-2 text-left transition flex flex-col justify-between min-h-[78px] sm:min-h-[92px] ${style} ${
                      isSelected ? 'ring-2 ring-amber-400 ring-offset-2 ring-offset-slate-950' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="font-bold text-sm sm:text-base">{loc.code}</span>
                      {loc.status === 'TRANSFER' && <ArrowLeftRight className="w-4 h-4" />}
                      {loc.status === 'FREE' && <CheckCircle2 className="w-4 h-4" />}
                      {loc.status === 'OCCUPIED' && <Package className="w-4 h-4" />}
                    </div>

                    <div className="mt-1">
                      <span className="block text-[10px] sm:text-xs font-semibold uppercase tracking-wider">
                        {loc.status}
                      </span>
                      {loc.pallet && (
                        <span className="block text-[10px] sm:text-xs truncate opacity-90">
                          {loc.pallet.pallet_number}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
          {!selectedLocation ? (
            <div className="text-slate-400 text-sm py-8 text-center">
              Select any location on the 5×5 grid to view details.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-lg font-bold">Location {selectedLocation.code}</h3>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                    selectedLocation.status === 'OCCUPIED'
                      ? 'bg-red-500/20 text-red-300'
                      : selectedLocation.status === 'TRANSFER'
                      ? 'bg-sky-500/20 text-sky-300'
                      : 'bg-emerald-500/20 text-emerald-300'
                  }`}
                >
                  {selectedLocation.status}
                </span>
              </div>

              {selectedLocation.status === 'TRANSFER' && (
                <p className="text-sm text-slate-300">
                  <strong>A1</strong> is the transient transfer point where pallets enter and leave
                  the warehouse via the shuttle. Storage is not permitted here.
                </p>
              )}

              {selectedLocation.status === 'FREE' && (
                <div className="space-y-3">
                  <p className="text-sm text-slate-300">
                    This storage location is currently empty and ready for a pallet.
                  </p>
                  {canOperate && (
                    <button
                      type="button"
                      onClick={() => openLoadModal(selectedLocation.code)}
                      className="w-full py-2 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm"
                    >
                      Load Pallet into {selectedLocation.code}
                    </button>
                  )}
                </div>
              )}

              {selectedLocation.status === 'OCCUPIED' && selectedLocation.pallet && (
                <div className="space-y-3 text-sm">
                  <dl className="space-y-2">
                    <div className="flex justify-between">
                      <dt className="text-slate-400">Pallet Number</dt>
                      <dd className="font-semibold">{selectedLocation.pallet.pallet_number}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-slate-400">Barcode</dt>
                      <dd className="font-mono">{selectedLocation.pallet.barcode}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-slate-400">Item / Product</dt>
                      <dd className="font-medium text-right">{selectedLocation.pallet.item_name}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-slate-400">Quantity</dt>
                      <dd className="font-semibold">{selectedLocation.pallet.quantity}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-slate-400">Loaded By</dt>
                      <dd>{selectedLocation.pallet.loaded_by_username || '—'}</dd>
                    </div>
                  </dl>

                  {canOperate && (
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleUnload(selectedLocation.code)}
                      className="w-full mt-4 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-red-600 hover:bg-red-500 text-white font-semibold transition disabled:opacity-50"
                    >
                      <Trash2 className="w-4 h-4" />
                      {submitting ? 'Unloading...' : `Unload from ${selectedLocation.code}`}
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {showLoadModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="load-modal-title"
            className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-2xl p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 id="load-modal-title" className="text-lg font-bold">
                Load Pallet (via A1)
              </h3>
              <button
                type="button"
                onClick={() => setShowLoadModal(false)}
                aria-label="Close modal"
                className="text-slate-400 hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleLoadSubmit} className="space-y-3">
              <div>
                <label htmlFor="pallet_number" className="block text-sm text-slate-300 mb-1">
                  Pallet Number
                </label>
                <input
                  id="pallet_number"
                  required
                  value={palletNumber}
                  onChange={(e) => setPalletNumber(e.target.value)}
                  placeholder="e.g., PLT-2001"
                  className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-100"
                />
              </div>

              <div>
                <label htmlFor="barcode" className="block text-sm text-slate-300 mb-1">
                  Barcode
                </label>
                <input
                  id="barcode"
                  required
                  value={barcode}
                  onChange={(e) => setBarcode(e.target.value)}
                  placeholder="e.g., BC-884422"
                  className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-100"
                />
              </div>

              <div>
                <label htmlFor="item_name" className="block text-sm text-slate-300 mb-1">
                  Item / Product Name
                </label>
                <input
                  id="item_name"
                  required
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  placeholder="e.g., Servo Motors"
                  className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="quantity" className="block text-sm text-slate-300 mb-1">
                    Quantity
                  </label>
                  <input
                    id="quantity"
                    type="number"
                    min={1}
                    required
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-100"
                  />
                </div>

                <div>
                  <label htmlFor="destination" className="block text-sm text-slate-300 mb-1">
                    Destination
                  </label>
                  <select
                    id="destination"
                    required
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-100"
                  >
                    {freeLocations.map((loc) => (
                      <option key={loc.code} value={loc.code}>
                        {loc.code}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowLoadModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm disabled:opacity-50"
                >
                  {submitting ? 'Loading...' : 'Confirm Load'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}