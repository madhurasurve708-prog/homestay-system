import React, { useMemo, useState } from 'react';
import { CalendarPlus, Search, SlidersHorizontal, Users } from 'lucide-react';
import { PropertyPhoto } from '../components/PropertyPhoto';
import { RoomStatusBadge } from '../components/StatusBadge';
import { useTranslation } from '../i18n/LanguageContext';
import type { Booking, Room, RoomStatus } from '../types/hms';
import { formatShortDate } from '../utils/dateUtils';

interface RoomsPageProps {
  rooms: Room[];
  bookings: Booking[];
  customPhotoOverrides: Record<string, string>;
  onUpdateStatus: (roomNumber: string, status: RoomStatus) => void;
  onUpdateRate: (roomNumber: string, rate: number) => void;
  onOpenNewBooking: (roomNumber: string) => void;
  onConfigureAllocation?: (standardCount: number, deluxeCount: number) => Promise<void>;
}

export const RoomsPage: React.FC<RoomsPageProps> = ({
  rooms,
  bookings,
  customPhotoOverrides,
  onUpdateStatus,
  onUpdateRate,
  onOpenNewBooking,
  onConfigureAllocation,
}) => {
  const { t } = useTranslation();
  const [categoryFilter, setCategoryFilter] = useState<'All' | 'Standard' | 'Deluxe'>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | RoomStatus>('All');
  const [search, setSearch] = useState('');

  const initialStandard = rooms.filter(
    (r) => (r.categoryGroup || (r.roomNumber.startsWith('B') ? 'Deluxe' : 'Standard')) === 'Standard'
  ).length;
  const [standardCount, setStandardCount] = useState(initialStandard || 5);
  const [allocBusy, setAllocBusy] = useState(false);
  const [allocMessage, setAllocMessage] = useState('');

  const filteredRooms = useMemo(() => {
    return rooms.filter((r) => {
      const group = r.categoryGroup || (r.roomNumber.startsWith('B') ? 'Deluxe' : 'Standard');
      if (categoryFilter === 'Standard' && group !== 'Standard') return false;
      if (categoryFilter === 'Deluxe' && group !== 'Deluxe') return false;
      if (statusFilter !== 'All' && r.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        if (
          !r.roomNumber.toLowerCase().includes(q) &&
          !r.name.toLowerCase().includes(q) &&
          !r.category.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [rooms, categoryFilter, statusFilter, search]);

  const counts = useMemo(
    () => ({
      total: rooms.length,
      standard: rooms.filter(
        (r) => (r.categoryGroup || (r.roomNumber.startsWith('B') ? 'Deluxe' : 'Standard')) === 'Standard'
      ).length,
      deluxe: rooms.filter(
        (r) => (r.categoryGroup || (r.roomNumber.startsWith('B') ? 'Deluxe' : 'Standard')) === 'Deluxe'
      ).length,
    }),
    [rooms]
  );

  const saveAllocation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onConfigureAllocation) return;
    setAllocBusy(true);
    setAllocMessage('');
    try {
      await onConfigureAllocation(standardCount, 9 - standardCount);
      setAllocMessage(`Updated 9 rooms: ${standardCount} Standard and ${9 - standardCount} Deluxe.`);
    } catch (err) {
      setAllocMessage(err instanceof Error ? err.message : 'Failed to update allocation.');
    } finally {
      setAllocBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 9-Room Category Allocation Control */}
      {onConfigureAllocation && (
        <form
          onSubmit={saveAllocation}
          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e3dacb] bg-white p-5 shadow-xs"
        >
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#f3efe6] text-[#9b763f]">
              <SlidersHorizontal className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-display text-xl text-[#18362e]">
                9-Room Category Allocation
              </h3>
              <p className="text-xs text-stone-500">
                Configure how many of the 9 physical rooms belong to Standard vs Deluxe.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
            <label className="flex items-center gap-2">
              Standard Rooms:
              <input
                type="number"
                min={0}
                max={9}
                value={standardCount}
                onChange={(e) => setStandardCount(Math.max(0, Math.min(9, Number(e.target.value))))}
                className="h-9 w-16 rounded-lg border border-stone-300 px-2 text-center"
              />
            </label>
            <span className="rounded-lg bg-[#f4efe4] px-3 py-2 text-[#18362e]">
              Deluxe Rooms: {9 - standardCount}
            </span>
            <button
              type="submit"
              disabled={allocBusy}
              className="rounded-xl bg-[#183a31] px-4 py-2 text-white hover:bg-[#245247]"
            >
              {allocBusy ? 'Saving…' : 'Apply Allocation'}
            </button>
          </div>
          {allocMessage && (
            <p className="w-full text-xs font-semibold text-emerald-800">{allocMessage}</p>
          )}
        </form>
      )}

      {/* Filter Bar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-xs sm:p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-xl border border-stone-200 bg-stone-50 p-1">
            {[
              { id: 'All', label: `All (${counts.total})` },
              { id: 'Standard', label: `Standard (${counts.standard})` },
              { id: 'Deluxe', label: `Deluxe (${counts.deluxe})` },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setCategoryFilter(item.id as 'All' | 'Standard' | 'Deluxe')}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  categoryFilter === item.id
                    ? 'bg-[#183a31] text-white'
                    : 'text-stone-700 hover:text-stone-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="hidden rounded-xl border border-stone-200 bg-stone-50 p-1 sm:inline-flex">
            {(['All', 'Available', 'Occupied', 'Maintenance'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  statusFilter === st ? 'bg-[#b58b4c] text-white' : 'text-stone-600'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('rooms.searchPlaceholder')}
            className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2 pl-10 pr-3 text-xs text-stone-900 focus:border-[#183a31] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* 9 Room Cards */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {filteredRooms.map((room) => {
          const activeBooking = bookings.find(
            (b) =>
              b.roomNumber === room.roomNumber &&
              (b.status === 'Checked-in' ||
                b.status === 'Confirmed' ||
                b.status === 'Accepted' ||
                b.status === 'Pending')
          );

          return (
            <article
              key={room.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:shadow-md"
            >
              <div className="relative">
                <PropertyPhoto
                  photoId={room.photoId}
                  customOverrides={customPhotoOverrides}
                  aspectClass="aspect-[16/10]"
                  slotTitle={`Room ${room.roomNumber} (${room.category})`}
                />
                <div className="absolute left-3.5 top-3.5 flex items-center gap-2">
                  <span className="rounded-xl bg-stone-950/90 px-3 py-1 text-xs font-black text-white">
                    {room.roomNumber}
                  </span>
                  <span
                    className={`rounded-xl px-2.5 py-1 text-xs font-bold ${
                      (room.categoryGroup || (room.roomNumber.startsWith('B') ? 'Deluxe' : 'Standard')) === 'Deluxe'
                        ? 'bg-[#b58b4c] text-white'
                        : 'bg-white/95 text-[#183a31]'
                    }`}
                  >
                    {room.category}
                  </span>
                </div>
                <div className="absolute right-3.5 top-3.5">
                  <RoomStatusBadge status={room.status} />
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between space-y-4 p-5">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="font-display text-xl font-bold text-stone-900">{room.name}</h4>
                      <p className="mt-1 flex items-center gap-1 text-xs text-stone-600">
                        <Users className="h-4 w-4 text-stone-500" />
                        <span>
                          Capacity: <strong>{room.capacity}</strong> (Max {room.maxCapacity})
                        </span>
                      </p>
                    </div>

                    <div className="rounded-xl border border-stone-200 bg-stone-50 p-2 text-right">
                      <p className="text-[10px] font-bold text-stone-500">Rate / Night</p>
                      <div className="flex items-center justify-end gap-1">
                        <span className="text-xs font-bold text-stone-600">₹</span>
                        <input
                          type="number"
                          min={0}
                          step={100}
                          value={room.sampleRatePerNight}
                          onChange={(e) => onUpdateRate(room.roomNumber, Number(e.target.value))}
                          className="w-20 rounded-md border border-stone-300 bg-white px-2 py-0.5 text-right text-xs font-bold text-stone-900"
                        />
                      </div>
                    </div>
                  </div>

                  {activeBooking && (
                    <div className="mt-3 rounded-xl border border-sky-200 bg-sky-50/70 p-3 text-xs text-sky-950">
                      <p className="font-bold">Guest: {activeBooking.guest.fullName}</p>
                      <p className="mt-0.5 text-sky-900">
                        {formatShortDate(activeBooking.checkInDate)} → {formatShortDate(activeBooking.checkOutDate)}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-2 border-t border-stone-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <select
                    value={room.status}
                    onChange={(e) => onUpdateStatus(room.roomNumber, e.target.value as RoomStatus)}
                    className="rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-bold text-stone-900"
                  >
                    <option value="Available">Available</option>
                    <option value="Occupied">Occupied</option>
                    <option value="Booked">Booked</option>
                    <option value="Maintenance">Maintenance</option>
                  </select>

                  <button
                    type="button"
                    disabled={room.status === 'Maintenance'}
                    onClick={() => onOpenNewBooking(room.roomNumber)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#183a31] px-4 py-2 text-xs font-bold text-white hover:bg-[#245247] disabled:opacity-45"
                  >
                    <CalendarPlus className="h-4 w-4 text-amber-300" />
                    Book Room
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
