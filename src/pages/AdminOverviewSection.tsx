import React from 'react';
import {
  Activity,
  ArrowUpRight,
  BedDouble,
  CalendarCheck2,
  CalendarClock,
  CheckCircle2,
  Clock3,
  DoorClosed,
  DoorOpen,
  IndianRupee,
  LogIn,
  LogOut,
  Sparkles,
  TrendingUp,
  UtensilsCrossed,
  Wallet,
  Wrench,
} from 'lucide-react';
import { IncomingBookingRequests } from '../components/IncomingBookingRequests';
import {
  tBookingStatus,
  tOrderStatus,
  tOrderType,
  tPaymentMethod,
  tPaymentStatus,
  tRoomCategory,
  tRoomStatus,
  tSource,
} from '../i18n/labelHelpers';
import { useTranslation } from '../i18n/LanguageContext';
import type {
  AuditLogItem,
  Booking,
  CheckoutRecord,
  FoodOrder,
  PaymentRecord,
  PropertySettings,
  Room,
} from '../types/hms';
import { formatINR, formatShortDate } from '../utils/dateUtils';

export interface AdminKpis {
  totalRooms: number;
  availableRooms: number;
  occupiedRooms: number;
  bookedRooms: number;
  maintenanceRooms: number;
  todaysBookings: number;
  totalBookings: number;
  todaysCheckIns: number;
  todaysCheckOuts: number;
  todaysRevenue: number;
  totalRevenue: number;
  pendingPayments: number;
  restaurantOrders: number;
  activeFoodOrders: number;
}

export interface AdminChartsData {
  dailyRevenue: { date: string; roomRevenue: number; foodRevenue: number }[];
  monthlyRevenue: { month: string; revenue: number; bookings: number }[];
  occupancy: { name: string; value: number; fill: string }[];
  otaSources: { source: string; bookings: number }[];
  restaurantSales: { category: string; sales: number }[];
  paymentStatuses: { name: string; value: number; fill: string }[];
}

interface AdminOverviewSectionProps {
  kpis: AdminKpis;
  charts: AdminChartsData;
  rooms: Room[];
  bookings: Booking[];
  foodOrders: FoodOrder[];
  checkoutHistory: CheckoutRecord[];
  payments: PaymentRecord[];
  auditLogs: AuditLogItem[];
  settings: PropertySettings;
  onNavigateTab: (tab: string) => void;
  onViewAll: () => void;
  onViewBookingDetails: (bookingId: string) => void;
}

export const AdminOverviewSection: React.FC<AdminOverviewSectionProps> = ({
  kpis,
  rooms,
  bookings,
  foodOrders,
  checkoutHistory,
  payments,
  auditLogs,
  settings,
  onNavigateTab,
  onViewBookingDetails,
}) => {
  const { language, t } = useTranslation();

  const todayFormatted = new Date().toLocaleDateString(
    language === 'mr' ? 'mr-IN' : 'en-IN',
    {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }
  );

  const recentCheckIns = bookings.filter((b) => b.status === 'Checked-in').slice(0, 5);
  const expectedArrivals = bookings
    .filter((b) => b.status === 'Confirmed' || b.status === 'Accepted')
    .slice(0, 4);
  const activeFoodOrders = foodOrders
    .filter((o) => !['Completed', 'Cancelled'].includes(o.status))
    .slice(0, 4);
  const recentPayments = payments.slice(0, 4);

  const summaryKpis = [
    {
      label: t('admin.overview.totalRooms'),
      value: kpis.totalRooms,
      icon: BedDouble,
      accent: 'text-[#183a31]',
      bg: 'bg-[#eff3ee]',
      border: 'border-[#c5d8c2]',
    },
    {
      label: t('admin.overview.available'),
      value: kpis.availableRooms,
      icon: DoorOpen,
      accent: 'text-emerald-700',
      bg: 'bg-emerald-50',
      border: 'border-emerald-200',
    },
    {
      label: t('admin.overview.occupied'),
      value: kpis.occupiedRooms,
      icon: DoorClosed,
      accent: 'text-sky-700',
      bg: 'bg-sky-50',
      border: 'border-sky-200',
    },
    {
      label: t('admin.overview.todaysCheckIns'),
      value: kpis.todaysCheckIns,
      icon: CheckCircle2,
      accent: 'text-teal-700',
      bg: 'bg-teal-50',
      border: 'border-teal-200',
    },
    {
      label: t('admin.overview.todaysCheckOuts'),
      value: kpis.todaysCheckOuts,
      icon: CalendarCheck2,
      accent: 'text-amber-700',
      bg: 'bg-amber-50',
      border: 'border-amber-200',
    },
    {
      label: t('admin.overview.pendingPayments'),
      value: formatINR(kpis.pendingPayments),
      icon: TrendingUp,
      accent: 'text-rose-700',
      bg: 'bg-rose-50',
      border: 'border-rose-200',
    },
  ];

  const opsStrip = [
    {
      label: t('admin.overview.expectedArrivals'),
      value: expectedArrivals.length,
      icon: LogIn,
      color: 'text-emerald-700',
      bg: 'bg-emerald-50',
    },
    {
      label: t('admin.overview.expectedDepartures'),
      value: kpis.todaysCheckOuts,
      icon: LogOut,
      color: 'text-amber-700',
      bg: 'bg-amber-50',
    },
    {
      label: t('admin.overview.currentlyStaying'),
      value: kpis.occupiedRooms,
      icon: BedDouble,
      color: 'text-sky-700',
      bg: 'bg-sky-50',
    },
    {
      label: t('admin.overview.roomsCleaning'),
      value: kpis.maintenanceRooms,
      icon: Wrench,
      color: 'text-stone-600',
      bg: 'bg-stone-100',
    },
    {
      label: t('admin.overview.todaysRevenue'),
      value: formatINR(kpis.todaysRevenue),
      icon: IndianRupee,
      color: 'text-[#183a31]',
      bg: 'bg-[#eff3ee]',
    },
    {
      label: t('admin.overview.restaurantOrders'),
      value: kpis.activeFoodOrders,
      icon: UtensilsCrossed,
      color: 'text-[#9b763f]',
      bg: 'bg-[#faf4e8]',
    },
  ];

  return (
    <div className="space-y-5">
      {/* Welcome Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#d5ad67]/30 bg-gradient-to-r from-[#102820] via-[#15352a] to-[#183a31] px-5 py-5 text-white shadow-md sm:px-6">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#e2c283]" />
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#e2c283]">
              {t('common.hotelName')} · {t('admin.overview.bannerEyebrow')}
            </p>
          </div>
          <h2 className="mt-1 font-display text-2xl font-bold sm:text-3xl">
            {t('admin.overview.greeting')}
          </h2>
          <p className="mt-0.5 text-[12px] text-white/70">{todayFormatted}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigateTab('analytics')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold text-white transition hover:bg-white/20"
          >
            <ArrowUpRight className="h-3.5 w-3.5" /> {t('admin.overview.deepAnalytics')}
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('bookings')}
            className="rounded-xl bg-[#c79a55] px-4 py-2 text-xs font-bold text-[#102820] transition hover:bg-[#d8b775]"
          >
            {t('admin.overview.bookingRegister')}
          </button>
        </div>
      </div>

      {/* Hotel Summary — 6 KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {summaryKpis.map((card) => (
          <div
            key={card.label}
            className={`rounded-2xl border ${card.border} bg-white p-4 shadow-xs transition hover:shadow-sm`}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-semibold leading-tight text-stone-500">{card.label}</p>
              <span
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${card.bg} ${card.accent}`}
              >
                <card.icon className="h-4 w-4" />
              </span>
            </div>
            <p className={`mt-2.5 font-display text-2xl font-black ${card.accent}`}>{card.value}</p>
          </div>
        ))}
      </div>

      {/* Incoming Booking Requests (Inline View All expansion inside Overview) */}
      <IncomingBookingRequests bookings={bookings} settings={settings} compact />

      {/* Today's Operations Strip */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-[#102820]">
            {t('admin.overview.opsTitle')}
          </h3>
          <button
            type="button"
            onClick={() => onNavigateTab('checkin')}
            className="text-xs font-bold text-[#9b763f] hover:underline"
          >
            {t('admin.overview.checkinMonitor')}
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {opsStrip.map((item) => (
            <div
              key={item.label}
              className="flex items-center gap-3 rounded-xl border border-[#e6dfd2] bg-white p-3.5 shadow-xs"
            >
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${item.bg} ${item.color}`}
              >
                <item.icon className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold leading-tight text-stone-500">
                  {item.label}
                </p>
                <p className={`mt-0.5 text-lg font-black ${item.color}`}>{item.value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Activity grid: 3 columns */}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {/* Recent Check-ins */}
        <section className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-[#f0eae0] pb-3">
            <h3 className="flex items-center gap-2 font-display text-lg font-bold text-[#102820]">
              <LogIn className="h-4 w-4 text-emerald-600" /> {t('admin.overview.recentCheckIns')}
            </h3>
            <button
              type="button"
              onClick={() => onNavigateTab('checkin')}
              className="text-xs font-bold text-[#9b763f] hover:underline"
            >
              {t('admin.overview.monitor')}
            </button>
          </div>
          <div className="mt-3 divide-y divide-stone-100">
            {recentCheckIns.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => onViewBookingDetails(b.id)}
                className="flex w-full items-center justify-between gap-2 py-2.5 text-left text-xs transition-colors hover:bg-[#fbfaf7]"
              >
                <div>
                  <p className="font-bold text-[#102820]">{b.guest.fullName}</p>
                  <p className="text-[11px] text-stone-500">
                    #{b.roomNumber} · {tSource(b.source, language)} · {t('requests.checkOut')}{' '}
                    {formatShortDate(b.checkOutDate, language)}
                  </p>
                </div>
                <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-[10px] font-bold text-teal-800">
                  {t('admin.overview.staying')}
                </span>
              </button>
            ))}
            {recentCheckIns.length === 0 && (
              <p className="py-6 text-center text-xs text-stone-400">
                {t('admin.overview.noStaying')}
              </p>
            )}
          </div>
        </section>

        {/* Restaurant Activity */}
        <section className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-[#f0eae0] pb-3">
            <h3 className="flex items-center gap-2 font-display text-lg font-bold text-[#102820]">
              <UtensilsCrossed className="h-4 w-4 text-[#9b763f]" />{' '}
              {t('admin.overview.restaurantActivity')}
            </h3>
            <button
              type="button"
              onClick={() => onNavigateTab('restaurantOrders')}
              className="text-xs font-bold text-[#9b763f] hover:underline"
            >
              {t('admin.overview.viewAll')}
            </button>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 border-b border-stone-100 pb-3">
            {[
              {
                label: t('admin.overview.active'),
                value: kpis.activeFoodOrders,
                color: 'text-amber-800',
              },
              {
                label: t('admin.overview.total'),
                value: kpis.restaurantOrders,
                color: 'text-[#102820]',
              },
              {
                label: t('admin.overview.completed'),
                value: kpis.restaurantOrders - kpis.activeFoodOrders,
                color: 'text-emerald-800',
              },
            ].map((s) => (
              <div key={s.label} className="rounded-xl bg-[#faf8f3] px-3 py-2 text-center">
                <p className={`font-display text-xl font-black ${s.color}`}>{s.value}</p>
                <p className="text-[10px] font-semibold text-stone-500">{s.label}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 divide-y divide-stone-100">
            {activeFoodOrders.map((o) => (
              <div key={o.id} className="flex items-center justify-between gap-2 py-2 text-xs">
                <div>
                  <p className="font-bold text-[#102820]">
                    {o.orderCode} · {o.customerName}
                  </p>
                  <p className="text-[11px] text-stone-500">
                    {tOrderType(o.orderType, language)} · {formatINR(o.totalAmount)}
                  </p>
                </div>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-900">
                  {tOrderStatus(o.status, language)}
                </span>
              </div>
            ))}
            {activeFoodOrders.length === 0 && (
              <p className="py-5 text-center text-xs text-stone-400">
                {t('admin.overview.noActiveFood')}
              </p>
            )}
          </div>
        </section>

        {/* Financial Activity */}
        <section className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-[#f0eae0] pb-3">
            <h3 className="flex items-center gap-2 font-display text-lg font-bold text-[#102820]">
              <Wallet className="h-4 w-4 text-emerald-700" />{' '}
              {t('admin.overview.financialActivity')}
            </h3>
            <button
              type="button"
              onClick={() => onNavigateTab('billing')}
              className="text-xs font-bold text-[#9b763f] hover:underline"
            >
              {t('admin.overview.billingLink')}
            </button>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 border-b border-stone-100 pb-3">
            <div className="rounded-xl bg-emerald-50 px-3 py-2">
              <p className="text-[10px] font-semibold text-emerald-700">
                {t('admin.overview.todaysRevenue')}
              </p>
              <p className="font-display text-lg font-black text-emerald-800">
                {formatINR(kpis.todaysRevenue)}
              </p>
            </div>
            <div className="rounded-xl bg-rose-50 px-3 py-2">
              <p className="text-[10px] font-semibold text-rose-700">
                {t('admin.overview.pendingBalance')}
              </p>
              <p className="font-display text-lg font-black text-rose-800">
                {formatINR(kpis.pendingPayments)}
              </p>
            </div>
          </div>
          <div className="mt-3 divide-y divide-stone-100">
            {recentPayments.map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-2 py-2 text-xs">
                <div>
                  <p className="font-bold text-[#102820]">
                    {p.paymentCode} · {tPaymentMethod(p.method, language)}
                  </p>
                  <p className="text-[11px] text-stone-500">
                    {t('admin.overview.byCollector', { user: p.collectedBy })}
                  </p>
                </div>
                <span className="font-bold text-emerald-800">{formatINR(p.amount)}</span>
              </div>
            ))}
            {recentPayments.length === 0 && (
              <p className="py-5 text-center text-xs text-stone-400">
                {t('admin.overview.noPayments')}
              </p>
            )}
          </div>
        </section>
      </div>

      {/* Expected Arrivals + Recent Checkouts row */}
      <div className="grid gap-5 md:grid-cols-2">
        <section className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-[#f0eae0] pb-3">
            <h3 className="flex items-center gap-2 font-display text-lg font-bold text-[#102820]">
              <Clock3 className="h-4 w-4 text-amber-600" /> {t('admin.overview.expectedArrivals')}
            </h3>
            <button
              type="button"
              onClick={() => onNavigateTab('bookings')}
              className="text-xs font-bold text-[#9b763f] hover:underline"
            >
              {t('admin.overview.bookingRegister')} →
            </button>
          </div>
          <div className="mt-3 divide-y divide-stone-100">
            {expectedArrivals.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => onViewBookingDetails(b.id)}
                className="flex w-full items-center justify-between gap-2 py-2.5 text-left text-xs hover:bg-[#fbfaf7]"
              >
                <div>
                  <p className="font-bold text-[#102820]">{b.guest.fullName}</p>
                  <p className="text-[11px] text-stone-500">
                    #{b.roomNumber} · {tSource(b.source, language)} · {t('requests.checkIn')}{' '}
                    {formatShortDate(b.checkInDate, language)}
                  </p>
                </div>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">
                  {tBookingStatus(b.status, language)}
                </span>
              </button>
            ))}
            {expectedArrivals.length === 0 && (
              <p className="py-6 text-center text-xs text-stone-400">
                {t('admin.overview.noPendingArrivals')}
              </p>
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-[#f0eae0] pb-3">
            <h3 className="flex items-center gap-2 font-display text-lg font-bold text-[#102820]">
              <LogOut className="h-4 w-4 text-[#9b763f]" /> {t('admin.overview.recentCheckOuts')}
            </h3>
            <button
              type="button"
              onClick={() => onNavigateTab('checkin')}
              className="text-xs font-bold text-[#9b763f] hover:underline"
            >
              {t('admin.overview.monitor')}
            </button>
          </div>
          <div className="mt-3 divide-y divide-stone-100">
            {checkoutHistory.slice(0, 5).map((rec) => (
              <div key={rec.id} className="flex items-center justify-between gap-2 py-2.5 text-xs">
                <div>
                  <p className="font-bold text-[#102820]">{rec.guestName}</p>
                  <p className="text-[11px] text-stone-500">
                    #{rec.roomNumber} · {rec.invoiceNumber}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-emerald-800">{formatINR(rec.totalBill)}</p>
                  <p className="text-[10px] text-stone-400">
                    {tPaymentStatus(rec.paymentStatus, language)}
                  </p>
                </div>
              </div>
            ))}
            {checkoutHistory.length === 0 && (
              <p className="py-6 text-center text-xs text-stone-400">
                {t('admin.overview.noCompletedCheckouts')}
              </p>
            )}
          </div>
        </section>
      </div>

      {/* 9-Room Live Status Grid */}
      <section className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f0eae0] pb-3">
          <h3 className="font-display text-lg font-bold text-[#102820]">
            {t('admin.overview.liveRoomStatus')}
          </h3>
          <button
            type="button"
            onClick={() => onNavigateTab('rooms')}
            className="text-xs font-bold text-[#9b763f] hover:underline"
          >
            {t('admin.overview.manageRooms')}
          </button>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-9">
          {rooms.map((room) => (
            <button
              key={room.id}
              type="button"
              onClick={() => onNavigateTab('rooms')}
              className={`rounded-xl border p-3 text-left transition hover:shadow-sm ${
                room.status === 'Available'
                  ? 'border-emerald-200 bg-emerald-50/80'
                  : room.status === 'Occupied'
                    ? 'border-sky-200 bg-sky-50/80'
                    : room.status === 'Booked'
                      ? 'border-amber-200 bg-amber-50/80'
                      : 'border-stone-300 bg-stone-100'
              }`}
            >
              <p className="text-sm font-black text-[#102820]">#{room.roomNumber}</p>
              <p className="truncate text-[10px] font-semibold text-stone-500">
                {tRoomCategory(
                  room.categoryGroup || (room.roomNumber.startsWith('B') ? 'Deluxe' : 'Standard'),
                  language
                )}
              </p>
              <span
                className={`mt-1 inline-block text-[10px] font-bold ${
                  room.status === 'Available'
                    ? 'text-emerald-700'
                    : room.status === 'Occupied'
                      ? 'text-sky-700'
                      : room.status === 'Booked'
                        ? 'text-amber-700'
                        : 'text-stone-500'
                }`}
              >
                {tRoomStatus(room.status, language)}
              </span>
            </button>
          ))}
        </div>
        {/* Legend */}
        <div className="mt-3 flex flex-wrap gap-4 border-t border-stone-100 pt-3">
          {[
            { label: tRoomStatus('Available', language), color: 'bg-emerald-500' },
            { label: tRoomStatus('Occupied', language), color: 'bg-sky-500' },
            { label: tRoomStatus('Booked', language), color: 'bg-amber-500' },
            { label: t('admin.overview.cleaning'), color: 'bg-stone-400' },
          ].map((l) => (
            <div key={l.label} className="flex items-center gap-1.5">
              <span className={`h-2.5 w-2.5 rounded-full ${l.color}`} />
              <span className="text-[11px] text-stone-500">{l.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Staff Activity */}
      <section className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between border-b border-[#f0eae0] pb-3">
          <h3 className="flex items-center gap-2 font-display text-lg font-bold text-[#102820]">
            <Activity className="h-4 w-4 text-[#9b763f]" /> {t('admin.overview.staffActivityLog')}
          </h3>
          <button
            type="button"
            onClick={() => onNavigateTab('staff')}
            className="text-xs font-bold text-[#9b763f] hover:underline"
          >
            {t('admin.overview.allLogs')}
          </button>
        </div>
        <div className="mt-3 divide-y divide-stone-100">
          {auditLogs.slice(0, 6).map((log) => (
            <div key={log.id} className="flex items-start justify-between gap-3 py-2.5 text-xs">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-bold text-[#102820]">{log.action}</span>
                  <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-bold text-stone-600">
                    {log.actorUsername}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-[11px] text-stone-500">{log.details}</p>
              </div>
              <span className="shrink-0 text-[10px] text-stone-400">
                {new Date(log.createdAt).toLocaleTimeString(
                  language === 'mr' ? 'mr-IN' : 'en-IN',
                  { hour: '2-digit', minute: '2-digit' }
                )}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Total Bookings + Total Revenue cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          {
            label: t('admin.overview.totalBookings'),
            value: kpis.totalBookings,
            icon: CalendarClock,
            accent: 'text-[#9b763f]',
            bg: 'bg-[#faf4e8]',
          },
          {
            label: t('admin.overview.totalRevenue'),
            value: formatINR(kpis.totalRevenue),
            icon: IndianRupee,
            accent: 'text-emerald-800',
            bg: 'bg-emerald-50',
          },
          {
            label: t('admin.overview.restaurantOrders'),
            value: kpis.restaurantOrders,
            icon: UtensilsCrossed,
            accent: 'text-[#9b763f]',
            bg: 'bg-[#faf4e8]',
          },
          {
            label: t('admin.overview.roomsUnderCleaning'),
            value: kpis.maintenanceRooms,
            icon: Wrench,
            accent: 'text-stone-700',
            bg: 'bg-stone-100',
          },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-[#e6dfd2] bg-white p-4 shadow-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-semibold text-stone-500">{card.label}</p>
              <span
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${card.bg} ${card.accent}`}
              >
                <card.icon className="h-4 w-4" />
              </span>
            </div>
            <p className={`mt-2.5 font-display text-2xl font-black ${card.accent}`}>{card.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
