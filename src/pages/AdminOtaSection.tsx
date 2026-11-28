import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Globe2, RefreshCw, Search, Send } from 'lucide-react';
import { useHms } from '../context/HmsContext';
import type { Booking, OtaIntegration } from '../types/hms';
import { addDaysISO, formatINR, getTodayISO } from '../utils/dateUtils';

interface AdminOtaSectionProps {
  integrations: OtaIntegration[];
  bookings: Booking[];
}

export const AdminOtaSection: React.FC<AdminOtaSectionProps> = ({
  integrations,
  bookings,
}) => {
  const { simulateOtaImport, simulateOtaSync } = useHms();

  const [platform, setPlatform] = useState<'MakeMyTrip' | 'Goibibo' | 'Booking.com' | 'Agoda'>(
    'MakeMyTrip'
  );
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [roomCategory, setRoomCategory] = useState<'Standard' | 'Deluxe'>('Standard');
  const [checkInDate, setCheckInDate] = useState(getTodayISO());
  const [checkOutDate, setCheckOutDate] = useState(addDaysISO(getTodayISO(), 2));
  const [externalReference, setExternalReference] = useState('');
  const [syncResponse, setSyncResponse] = useState('');
  const [search, setSearch] = useState('');
  const [sourceFilter, setSourceFilter] = useState('All');
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (sourceFilter !== 'All' && b.source !== sourceFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const hay = `${b.bookingCode} ${b.externalReference || ''} ${b.guest.fullName} ${b.roomNumber} ${b.source}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [bookings, sourceFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filteredBookings.length / pageSize));
  const pagedBookings = filteredBookings.slice((page - 1) * pageSize, page * pageSize);

  const handleImport = (e: React.FormEvent) => {
    e.preventDefault();
    setSyncResponse('');
    try {
      const booking = simulateOtaImport({
        platform,
        externalReference,
        guestName,
        guestPhone,
        roomCategory,
        checkInDate,
        checkOutDate,
      });
      setSyncResponse(
        `Demo OTA reservation imported from ${platform} (${booking.bookingCode}, Room ${booking.roomNumber}).`
      );
      setGuestName('');
      setGuestPhone('');
      setExternalReference('');
    } catch (err) {
      setSyncResponse(err instanceof Error ? err.message : 'OTA demo import failed.');
    }
  };

  const handleSyncPreview = (bookingId: string) => {
    const msg = simulateOtaSync(bookingId, 'modify');
    setSyncResponse(msg);
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {integrations.map((ota) => (
          <div key={ota.platform} className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 font-display text-xl text-[#18362e]">
                <Globe2 className="h-4 w-4 text-[#b58b4c]" />
                {ota.platform}
              </span>
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-900">
                Integration-Ready UI
              </span>
            </div>
            <p className="mt-2 text-xs text-stone-500">{ota.displayName}</p>
            <p className="mt-3 text-[11px] font-semibold text-stone-700">
              Property Slot: {ota.propertyId || 'Unlinked'}
            </p>
            {ota.lastError && (
              <p className="mt-1.5 rounded-lg bg-amber-50 p-2 text-[11px] leading-4 text-amber-900">
                <AlertTriangle className="mr-1 inline h-3.5 w-3.5" />
                {ota.lastError}
              </p>
            )}
          </div>
        ))}
      </div>

      <form
        onSubmit={handleImport}
        className="rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs"
      >
        <div className="border-b border-[#f0eae0] pb-3">
          <h3 className="font-display text-2xl text-[#18362e]">
            Demo OTA Reservation Importer (Integration-Ready UI)
          </h3>
          <p className="text-xs text-stone-500">
            Simulate an incoming reservation from MakeMyTrip, Goibibo, Booking.com, or Agoda with automatic double-booking prevention.
          </p>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <select
            value={platform}
            onChange={(e) => setPlatform(e.target.value as typeof platform)}
            className="h-10 rounded-lg border border-stone-300 px-3 text-xs font-bold"
          >
            <option value="MakeMyTrip">MakeMyTrip</option>
            <option value="Goibibo">Goibibo</option>
            <option value="Booking.com">Booking.com</option>
            <option value="Agoda">Agoda</option>
          </select>
          <input
            placeholder="External Ref (e.g. MMT-9981)"
            value={externalReference}
            onChange={(e) => setExternalReference(e.target.value)}
            className="h-10 rounded-lg border border-stone-300 px-3 text-xs"
          />
          <input
            required
            placeholder="Guest Name *"
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
            className="h-10 rounded-lg border border-stone-300 px-3 text-xs"
          />
          <input
            required
            placeholder="Phone *"
            value={guestPhone}
            onChange={(e) => setGuestPhone(e.target.value)}
            className="h-10 rounded-lg border border-stone-300 px-3 text-xs"
          />
          <select
            value={roomCategory}
            onChange={(e) => setRoomCategory(e.target.value as 'Standard' | 'Deluxe')}
            className="h-10 rounded-lg border border-stone-300 px-3 text-xs font-semibold"
          >
            <option value="Standard">Standard Room</option>
            <option value="Deluxe">Deluxe Room</option>
          </select>
          <button
            type="submit"
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-[#183a31] px-4 text-xs font-bold text-white hover:bg-[#245247]"
          >
            <Send className="h-3.5 w-3.5" /> Import Demo
          </button>
        </div>

        <div className="mt-3 grid max-w-md grid-cols-2 gap-3">
          <label className="text-[11px] font-semibold text-stone-600">
            Check-in
            <input
              type="date"
              value={checkInDate}
              onChange={(e) => setCheckInDate(e.target.value)}
              className="mt-1 h-9 w-full rounded-lg border border-stone-300 px-2.5 text-xs"
            />
          </label>
          <label className="text-[11px] font-semibold text-stone-600">
            Check-out
            <input
              type="date"
              value={checkOutDate}
              onChange={(e) => setCheckOutDate(e.target.value)}
              className="mt-1 h-9 w-full rounded-lg border border-stone-300 px-2.5 text-xs"
            />
          </label>
        </div>

        {syncResponse && (
          <p role="status" className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-950">
            {syncResponse}
          </p>
        )}
      </form>

      <section className="rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
          <h3 className="font-display text-2xl text-[#18362e]">
            Multi-Platform Booking Register
          </h3>
          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search ID, ref, guest…"
                className="h-9 rounded-lg border border-stone-300 pl-8 pr-3 text-xs"
              />
            </div>
            <select
              value={sourceFilter}
              onChange={(e) => {
                setSourceFilter(e.target.value);
                setPage(1);
              }}
              className="h-9 rounded-lg border border-stone-300 px-3 text-xs font-semibold"
            >
              <option value="All">All Channels</option>
              <option value="Direct">Direct Website</option>
              <option value="Walk-in">Walk-in</option>
              <option value="MakeMyTrip">MakeMyTrip</option>
              <option value="Goibibo">Goibibo</option>
              <option value="Booking.com">Booking.com</option>
              <option value="Agoda">Agoda</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-stone-200 bg-[#faf7f1] text-[10px] font-bold uppercase tracking-wider text-stone-500">
                <th className="p-3">Booking ID</th>
                <th className="p-3">Ext. Ref</th>
                <th className="p-3">Guest</th>
                <th className="p-3">Source</th>
                <th className="p-3">Room</th>
                <th className="p-3">Dates</th>
                <th className="p-3">Amount</th>
                <th className="p-3">Status</th>
                <th className="p-3">Sync Status</th>
                <th className="p-3 text-right">Sync Preview</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {pagedBookings.map((b) => (
                <tr key={b.id} className="hover:bg-[#faf8f4]">
                  <td className="p-3 font-bold text-[#18362e]">{b.bookingCode}</td>
                  <td className="p-3 font-mono text-[11px] text-stone-500">
                    {b.externalReference || '—'}
                  </td>
                  <td className="p-3">
                    <p className="font-semibold text-[#18362e]">{b.guest.fullName}</p>
                    <p className="text-[10px] text-stone-500">{b.guestsCount} guests</p>
                  </td>
                  <td className="p-3 font-semibold">{b.source}</td>
                  <td className="p-3">
                    <span className="font-bold">{b.roomNumber}</span> ({b.roomCategory})
                  </td>
                  <td className="p-3">
                    {b.checkInDate} → {b.checkOutDate}
                  </td>
                  <td className="p-3">
                    <p className="font-bold">{formatINR(b.totalAmount || b.nightlyRateSnapshot)}</p>
                    <p className="text-[10px] text-stone-500">{b.paymentStatus || 'Pending'}</p>
                  </td>
                  <td className="p-3 font-bold">{b.status}</td>
                  <td className="p-3">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        b.otaSyncStatus === 'synced'
                          ? 'bg-emerald-100 text-emerald-900'
                          : 'bg-amber-100 text-amber-900'
                      }`}
                      title={b.otaSyncMessage || ''}
                    >
                      {b.otaSyncStatus === 'synced' && <CheckCircle2 className="h-3 w-3" />}
                      {b.otaSyncStatus || 'local_only'}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    {['MakeMyTrip', 'Goibibo', 'Booking.com', 'Agoda'].includes(b.source) ? (
                      <button
                        type="button"
                        onClick={() => handleSyncPreview(b.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-stone-300 px-2.5 py-1 text-[11px] font-bold hover:bg-stone-100"
                      >
                        <RefreshCw className="h-3 w-3" /> Test Sync
                      </button>
                    ) : (
                      <span className="text-[10px] text-stone-400">Local</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="mt-4 flex items-center justify-between text-xs text-stone-600">
            <span>
              Page {page} of {totalPages}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-lg border border-stone-300 px-3 py-1 disabled:opacity-40"
              >
                Prev
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border border-stone-300 px-3 py-1 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
