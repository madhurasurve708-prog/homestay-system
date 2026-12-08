import React, { useMemo } from 'react';
import {
  Activity,
  BedDouble,
  CalendarClock,
  CheckCircle2,
  DoorClosed,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { BookingStatusBadge, RoomStatusBadge } from '../components/StatusBadge';
import { tRoomCategory } from '../i18n/labelHelpers';
import { useTranslation } from '../i18n/LanguageContext';
import type {
  AuditLogItem,
  Bill,
  Booking,
  CheckoutRecord,
  Room,
} from '../types/hms';
import { calculateBillTotals } from '../utils/billingUtils';
import { formatFullDate, formatINR, getTodayISO } from '../utils/dateUtils';

interface CheckInOutPageProps {
  rooms: Room[];
  bookings: Booking[];
  bills: Bill[];
  checkoutHistory: CheckoutRecord[];
  auditLogs: AuditLogItem[];
}

export const CheckInOutPage: React.FC<CheckInOutPageProps> = ({
  rooms,
  bookings,
  bills,
  checkoutHistory,
  auditLogs,
}) => {
  const { language, t } = useTranslation();
  const today = getTodayISO();

  const todaysArrivals = useMemo(
    () =>
      bookings.filter(
        (b) =>
          (b.status === 'Pending' || b.status === 'Accepted' || b.status === 'Confirmed') &&
          b.checkInDate <= today
      ),
    [bookings, today]
  );

  const activeStays = useMemo(
    () => bookings.filter((b) => b.status === 'Checked-in'),
    [bookings]
  );

  const todaysDepartures = useMemo(
    () => bookings.filter((b) => b.status === 'Checked-in' && b.checkOutDate === today),
    [bookings, today]
  );

  const staffCheckLogs = useMemo(
    () =>
      auditLogs.filter(
        (log) =>
          log.actorRole === 'checkout' ||
          log.action.includes('CHECK') ||
          log.entityType === 'checkout'
      ),
    [auditLogs]
  );

  return (
    <div className="space-y-6">
      {/* Role Clarification Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#d5ad67]/40 bg-[#102820] px-6 py-5 text-white">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#e2c283]">
            {t('admin.nav.checkin')}
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl">{t('checkin.bannerTitle')}</h2>
        </div>
        <div className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-[#efdbad]">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span>{t('checkin.bannerMsg')}</span>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs">
          <p className="flex items-center gap-2 text-xs font-bold uppercase text-stone-500">
            <CalendarClock className="h-4 w-4 text-amber-700" /> {t('admin.overview.todaysCheckIns')}
          </p>
          <p className="mt-2 font-display text-3xl font-bold text-[#102820]">
            {todaysArrivals.length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs">
          <p className="flex items-center gap-2 text-xs font-bold uppercase text-stone-500">
            <DoorClosed className="h-4 w-4 text-sky-700" /> {t('admin.overview.currentlyStaying')}
          </p>
          <p className="mt-2 font-display text-3xl font-bold text-sky-900">{activeStays.length}</p>
        </div>
        <div className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs">
          <p className="flex items-center gap-2 text-xs font-bold uppercase text-stone-500">
            <LogOut className="h-4 w-4 text-[#9b763f]" /> {t('admin.overview.expectedDepartures')}
          </p>
          <p className="mt-2 font-display text-3xl font-bold text-[#8a652e]">
            {todaysDepartures.length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs">
          <p className="flex items-center gap-2 text-xs font-bold uppercase text-stone-500">
            <CheckCircle2 className="h-4 w-4 text-emerald-700" /> {t('checkout.kpis.completedCheckouts')}
          </p>
          <p className="mt-2 font-display text-3xl font-bold text-emerald-800">
            {checkoutHistory.length}
          </p>
        </div>
      </div>

      {/* Room Occupancy Strip */}
      <section className="rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs">
        <h3 className="flex items-center gap-2 font-display text-2xl text-[#102820]">
          <BedDouble className="h-5 w-5 text-[#9b763f]" /> {t('admin.overview.liveRoomStatus')}
        </h3>
        <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-9">
          {rooms.map((room) => (
            <div
              key={room.id}
              className="rounded-xl border border-stone-200 bg-[#fbfaf7] p-3 text-center"
            >
              <p className="text-sm font-black text-[#102820]">#{room.roomNumber}</p>
              <p className="text-[10px] text-stone-500">{tRoomCategory(room.roomType, language)}</p>
              <div className="mt-2">
                <RoomStatusBadge status={room.status} compact />
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Arrivals Monitor */}
        <section className="rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs">
          <h3 className="font-display text-2xl text-[#102820]">
            {t('checkin.expectedArrivals')} ({todaysArrivals.length})
          </h3>
          <div className="mt-4 space-y-3">
            {todaysArrivals.map((b) => (
              <div
                key={b.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-200 bg-[#fbfaf7] p-4 text-xs"
              >
                <div>
                  <p className="font-bold text-[#102820]">
                    {b.guest.fullName} · #{b.roomNumber}
                  </p>
                  <p className="text-stone-500">
                    {b.bookingCode} · {formatFullDate(b.checkInDate, language)} · {b.source}
                  </p>
                </div>
                <BookingStatusBadge status={b.status} />
              </div>
            ))}
            {todaysArrivals.length === 0 && (
              <p className="rounded-xl bg-stone-50 p-6 text-center text-xs text-stone-500">
                {t('checkin.noArrivals')}
              </p>
            )}
          </div>
        </section>

        {/* Active Guests Monitor */}
        <section className="rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs">
          <h3 className="font-display text-2xl text-[#102820]">
            {t('checkin.stayingGuests')} ({activeStays.length})
          </h3>
          <div className="mt-4 space-y-3">
            {activeStays.map((b) => {
              const bill = bills.find((bl) => bl.bookingId === b.id);
              const due = bill ? calculateBillTotals(bill).balanceDue : 0;
              return (
                <div
                  key={b.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-200 bg-[#fbfaf7] p-4 text-xs"
                >
                  <div>
                    <p className="font-bold text-[#102820]">
                      #{b.roomNumber} · {b.guest.fullName}
                    </p>
                    <p className="text-stone-500">
                      {t('requests.checkOut')}: {formatFullDate(b.checkOutDate, language)} · ID:{' '}
                      {b.guest.idType ? `${b.guest.idType} *${b.guest.idLastFour}` : '—'}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-[#8a652e]">
                      {t('common.balanceDue')}: {formatINR(due)}
                    </span>
                  </div>
                </div>
              );
            })}
            {activeStays.length === 0 && (
              <p className="rounded-xl bg-stone-50 p-6 text-center text-xs text-stone-500">
                {t('checkin.noStays')}
              </p>
            )}
          </div>
        </section>

        {/* Completed Check-outs */}
        <section className="rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs">
          <h3 className="font-display text-2xl text-[#102820]">
            {t('admin.overview.recentCheckOuts')} ({checkoutHistory.length})
          </h3>
          <div className="mt-4 space-y-2.5 text-xs">
            {checkoutHistory.slice(0, 6).map((rec) => (
              <div
                key={rec.id}
                className="flex items-center justify-between rounded-xl border border-stone-200 bg-[#fbfaf7] p-3.5"
              >
                <div>
                  <p className="font-bold text-[#102820]">
                    {rec.guestName} · Room #{rec.roomNumber}
                  </p>
                  <p className="text-stone-500">
                    {rec.invoiceNumber} · Completed by {rec.completedBy}
                  </p>
                </div>
                <span className="font-bold text-emerald-800">{formatINR(rec.totalBill)}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Checkout Staff Activity */}
        <section className="rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs">
          <h3 className="flex items-center gap-2 font-display text-2xl text-[#102820]">
            <Activity className="h-5 w-5 text-[#9b763f]" /> {t('admin.overview.staffActivityLog')}
          </h3>
          <div className="mt-4 max-h-72 space-y-2.5 overflow-y-auto text-xs">
            {staffCheckLogs.map((log) => (
              <div key={log.id} className="rounded-xl border border-stone-200 bg-[#fbfaf7] p-3">
                <div className="flex justify-between gap-2">
                  <span className="font-bold text-[#102820]">
                    {log.action} ({log.actorUsername})
                  </span>
                  <span className="text-[10px] text-stone-400">
                    {new Date(log.createdAt).toLocaleString('en-IN')}
                  </span>
                </div>
                <p className="mt-1 text-stone-600">{log.details}</p>
              </div>
            ))}
            {staffCheckLogs.length === 0 && (
              <p className="text-center text-stone-500">No check-in/out staff logs recorded yet.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
