'use client';

import { useEffect, useState } from 'react';
import ClientTable from '@/components/ClientTable';
import DateInput from '@/components/DateInput';
import { IClient } from '@/types';
import { getTodayIST, getMonthStartIST } from '@/lib/dateUtils';

export default function ClosedRecordsPage() {
  const [clients, setClients] = useState<IClient[]>([]);
  const [search, setSearch] = useState('');
  const [from, setFrom] = useState(getMonthStartIST());
  const [to, setTo] = useState(getTodayIST());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Only the newest request may fill the list. Typing while the first
    // (all-loans) load was still running let that slower response arrive
    // last and replace the search results. Typing is also debounced so each
    // keystroke does not start its own request.
    const controller = new AbortController();
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (from) params.set('from', from);
    if (to) params.set('to', to);
    const t = setTimeout(() => {
      fetch(`/api/clients-closed?${params}`, { signal: controller.signal })
        .then((r) => r.json())
        .then((data) => { setClients(Array.isArray(data) ? data : []); setLoading(false); })
        .catch((err) => { if (err?.name !== 'AbortError') setLoading(false); });
    }, search ? 300 : 0);
    return () => { clearTimeout(t); controller.abort(); };
  }, [search, from, to]);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-5">Closed Records</h1>

      <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 mb-5">
        <input
          type="text"
          placeholder="SEARCH BY GL NUMBER, NAME, CONTACT OR SERIAL NO."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 min-w-0 border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 placeholder:text-gray-400"
        />
        <div className="flex gap-3 shrink-0">
          <DateInput
            id="closed-from-date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="!min-w-32"
          />
          <DateInput
            id="closed-to-date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="!min-w-32"
          />
        </div>
        {(search || from || to) && (
          <button
            onClick={() => { setSearch(''); setFrom(''); setTo(''); }}
            className="text-sm text-gray-500 hover:text-gray-700 underline self-center shrink-0"
          >
            Clear
          </button>
        )}
      </div>

      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : (
        <ClientTable clients={clients} showClosedDate showPawnDate />
      )}
    </div>
  );
}
