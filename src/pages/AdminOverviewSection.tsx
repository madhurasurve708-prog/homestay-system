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
import type {
  AuditLogItem,
  Booking,
  CheckoutRecord,
  FoodOrder,
  PaymentRecord,
  Room,
} from '../types/hms';
import { formatINR, formatShortDate } from '../utils/dateUtils';
import { IncomingBookingRequests } from '../components/IncomingBookingRequests';
import type { PropertySettings } from '../types/hms';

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

const today = new Date().toLocaleDateString('en-IN', {
  weekday: 'long',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
});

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
  onViewAll,
  onViewBookingDetails,
}) => {
  const recentCheckIns = bookings.filter((b) => b.status === 'Checked-in').slice(0, 5);
  const expectedArrivals = bookings.filter((b) => b.status === 'Confirmed' || b.status === 'Accepted').slice(0, 4);
  const activeFoodOrders = foodOrders.filter((o) => !['Completed', 'Cancelled'].includes(o.status)).slice(0, 4);
  const recentPayments = payments.slice(0, 4);

  // Top 6 hotel summary KPIs
  const summaryKpis = [
    { label: 'Total Rooms', value: kpis.totalRooms, icon: BedDouble, accent: 'text-[#183a31]', bg: 'bg-[#eff3ee]', border: 'border-[#c5d8c2]' },
    { label: 'Available', value: kpis.availableRooms, icon: DoorOpen, accent: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-200' },
    { label: 'Occupied', value: kpis.occupiedRooms, icon: DoorClosed, accent: 'text-sky-700', bg: 'bg-sky-50', border: 'border-sky-200' },
    { label: "Today's Check-ins", value: kpis.todaysCheckIns, icon: CheckCircle2, accent: 'text-teal-700', bg: 'bg-teal-50', border: 'border-teal-200' },
    { label: "Today's Check-outs", value: kpis.todaysCheckOuts, icon: CalendarCheck2, accent: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-200' },
    { label: 'Pending Payments', value: formatINR(kpis.pendingPayments), icon: TrendingUp, accent: 'text-rose-700', bg: 'bg-rose-50', border: 'border-rose-200' },
  ];

  // Operations strip
  const opsStrip = [
    { label: 'Expected Arrivals', value: expectedArrivals.length, icon: LogIn, color: 'text-emerald-700', bg: 'bg-emerald-50' },
    { label: 'Expected Departures', value: kpis.todaysCheckOuts, icon: LogOut, color: 'text-amber-700', bg: 'bg-amber-50' },
    { label: 'Currently Staying', value: kpis.occupiedRooms, icon: BedDouble, color: 'text-sky-700', bg: 'bg-sky-50' },
    { label: 'Rooms Cleaning', value: kpis.maintenanceRooms, icon: Wrench, color: 'text-stone-600', bg: 'bg-stone-100' },
    { label: "Today's Revenue", value: formatINR(kpis.todaysRevenue), icon: IndianRupee, color: 'text-[#183a31]', bg: 'bg-[#eff3ee]' },
    { label: 'Restaurant Orders', value: kpis.activeFoodOrders, icon: UtensilsCrossed, color: 'text-[#9b763f]', bg: 'bg-[#faf4e8]' },
  ];

  return (
    <div className="space-y-5">
      {/* Welcome Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#d5ad67]/30 bg-gradient-to-r from-[#102820] via-[#15352a] to-[#183a31] px-6 py-5 text-white shadow-md">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#e2c283]" />
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#e2c283]">
              {settings.propertyName} · Admin Dashboard
            </p>
          </div>
          <h2 className="mt-1 font-display text-2xl font-bold sm:text-3xl">
            Good day, Administrator
          </h2>
          <p className="mt-0.5 text-[12px] text-white/60">{today}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigateTab('analytics')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold text-white transition hover:bg-white/20"
          >
            <ArrowUpRight className="h-3.5 w-3.5" /> Deep Analytics
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('bookings')}
            className="rounded-xl bg-[#c79a55] px-4 py-2 text-xs font-bold text-[#102820] transition hover:bg-[#d8b775]"
          >
            Booking Register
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
              <p className="text-[11px] font-semibold text-stone-500 leading-tight">{card.label}</p>
              <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${card.bg} ${card.accent}`}>
                <card.icon className="h-4 w-4" />
              </span>
            </div>
            <p className={`mt-2.5 font-display text-2xl font-black ${card.accent}`}>{card.value}</p>
          </div>
        ))}
      </div>

      {/* Incoming Booking Requests */}
      <IncomingBookingRequests
        bookings={bookings}
        settings={settings}
        compact
        onViewAll={onViewAll}
      />

      {/* Today's Operations Strip */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-[#102820]">Today's Hotel Operations</h3>
          <button
            type="button"
            onClick={() => onNavigateTab('checkin')}
            className="text-xs font-bold text-[#9b763f] hover:underline"
          >
            Check-in Monitor →
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {opsStrip.map((item) => (
            <div
              key={item.label}
              className="flex items-center gap-3 rounded-xl border border-[#e6dfd2] bg-white p-3.5 shadow-xs"
            >
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${item.bg} ${item.color}`}>
                <item.icon className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold text-stone-500 leading-tight">{item.label}</p>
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
              <LogIn className="h-4 w-4 text-emerald-600" /> Recent Check-ins
            </h3>
            <button
              type="button"
              onClick={() => onNavigateTab('checkin')}
              className="text-xs font-bold text-[#9b763f] hover:underline"
            >
              Monitor →
            </button>
          </div>
          <div className="mt-3 divide-y divide-stone-100">
            {recentCheckIns.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => onViewBookingDetails(b.id)}
                className="flex w-full items-center justify-between gap-2 py-2.5 text-left text-xs hover:bg-[#fbfaf7] transition-colors"
              >
                <div>
                  <p className="font-bold text-[#102820]">{b.guest.fullName}</p>
                  <p className="text-[11px] text-stone-500">
                    Room #{b.roomNumber} · {b.source} · Out {formatShortDate(b.checkOutDate)}
                  </p>
                </div>
                <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-[10px] font-bold text-teal-800">
                  Staying
                </span>
              </button>
            ))}
            {recentCheckIns.length === 0 && (
              <p className="py-6 text-center text-xs text-stone-400">No guests currently checked in.</p>
            )}
          </div>
        </section>

        {/* Restaurant Activity */}
        <section className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-[#f0eae0] pb-3">
            <h3 className="flex items-center gap-2 font-display text-lg font-bold text-[#102820]">
              <UtensilsCrossed className="h-4 w-4 text-[#9b763f]" /> Restaurant Activity
            </h3>
            <button
              type="button"
              onClick={() => onNavigateTab('restaurantOrders')}
              className="text-xs font-bold text-[#9b763f] hover:underline"
            >
              View All →
            </button>
          </div>
          {/* Quick stats row */}
          <div className="mt-3 grid grid-cols-3 gap-2 border-b border-stone-100 pb-3">
            {[
              { label: 'Active', value: kpis.activeFoodOrders, color: 'text-amber-800' },
              { label: 'Total', value: kpis.restaurantOrders, color: 'text-[#102820]' },
              { label: 'Completed', value: kpis.restaurantOrders - kpis.activeFoodOrders, color: 'text-emerald-800' },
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
                  <p className="font-bold text-[#102820]">{o.orderCode} · {o.customerName}</p>
                  <p className="text-[11px] text-stone-500">{o.orderType} · {formatINR(o.totalAmount)}</p>
                </div>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-900">
                  {o.status}
                </span>
              </div>
            ))}
            {activeFoodOrders.length === 0 && (
              <p className="py-5 text-center text-xs text-stone-400">No active food orders.</p>
            )}
          </div>
        </section>

        {/* Financial Activity */}
        <section className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-[#f0eae0] pb-3">
            <h3 className="flex items-center gap-2 font-display text-lg font-bold text-[#102820]">
              <Wallet className="h-4 w-4 text-emerald-700" /> Financial Activity
            </h3>
            <button
              type="button"
              onClick={() => onNavigateTab('billing')}
              className="text-xs font-bold text-[#9b763f] hover:underline"
            >
              Billing →
            </button>
          </div>
          {/* Revenue summary */}
          <div className="mt-3 grid grid-cols-2 gap-2 border-b border-stone-100 pb-3">
            <div className="rounded-xl bg-emerald-50 px-3 py-2">
              <p className="text-[10px] font-semibold text-emerald-700">Today's Revenue</p>
              <p className="font-display text-lg font-black text-emerald-800">{formatINR(kpis.todaysRevenue)}</p>
            </div>
            <div className="rounded-xl bg-rose-50 px-3 py-2">
              <p className="text-[10px] font-semibold text-rose-700">Pending Balance</p>
              <p className="font-display text-lg font-black text-rose-800">{formatINR(kpis.pendingPayments)}</p>
            </div>
          </div>
          <div className="mt-3 divide-y divide-stone-100">
            {recentPayments.map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-2 py-2 text-xs">
                <div>
                  <p className="font-bold text-[#102820]">{p.paymentCode} · {p.method}</p>
                  <p className="text-[11px] text-stone-500">By {p.collectedBy}</p>
                </div>
                <span className="font-bold text-emerald-800">{formatINR(p.amount)}</span>
              </div>
            ))}
            {recentPayments.length === 0 && (
              <p className="py-5 text-center text-xs text-stone-400">No recent payments.</p>
            )}
          </div>
        </section>
      </div>

      {/* Expected Arrivals + Recent Checkouts row */}
      <div className="grid gap-5 md:grid-cols-2">
        {/* Expected Arrivals */}
        <section className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-[#f0eae0] pb-3">
            <h3 className="flex items-center gap-2 font-display text-lg font-bold text-[#102820]">
              <Clock3 className="h-4 w-4 text-amber-600" /> Expected Arrivals
            </h3>
            <button
              type="button"
              onClick={() => onNavigateTab('bookings')}
              className="text-xs font-bold text-[#9b763f] hover:underline"
            >
              Booking Register →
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
                    #{b.roomNumber} · {b.source} · In {formatShortDate(b.checkInDate)}
                  </p>
                </div>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">
                  {b.status}
                </span>
              </button>
            ))}
            {expectedArrivals.length === 0 && (
              <p className="py-6 text-center text-xs text-stone-400">No pending arrivals.</p>
            )}
          </div>
        </section>

        {/* Recent Check-outs */}
        <section className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-[#f0eae0] pb-3">
            <h3 className="flex items-center gap-2 font-display text-lg font-bold text-[#102820]">
              <LogOut className="h-4 w-4 text-[#9b763f]" /> Recent Check-outs
            </h3>
            <button
              type="button"
              onClick={() => onNavigateTab('checkin')}
              className="text-xs font-bold text-[#9b763f] hover:underline"
            >
              Monitor →
            </button>
          </div>
          <div className="mt-3 divide-y divide-stone-100">
            {checkoutHistory.slice(0, 5).map((rec) => (
              <div key={rec.id} className="flex items-center justify-between gap-2 py-2.5 text-xs">
                <div>
                  <p className="font-bold text-[#102820]">{rec.guestName}</p>
                  <p className="text-[11px] text-stone-500">#{rec.roomNumber} · {rec.invoiceNumber}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-emerald-800">{formatINR(rec.totalBill)}</p>
                  <p className="text-[10px] text-stone-400">{rec.paymentStatus}</p>
                </div>
              </div>
            ))}
            {checkoutHistory.length === 0 && (
              <p className="py-6 text-center text-xs text-stone-400">No completed checkouts yet.</p>
            )}
          </div>
        </section>
      </div>

      {/* 9-Room Live Status Grid */}
      <section className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f0eae0] pb-3">
          <h3 className="font-display text-lg font-bold text-[#102820]">9-Room Live Status</h3>
          <button
            type="button"
            onClick={() => onNavigateTab('rooms')}
            className="text-xs font-bold text-[#9b763f] hover:underline"
          >
            Manage Rooms →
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
                {room.categoryGroup || (room.roomNumber.startsWith('B') ? 'Deluxe' : 'Standard')}
              </p>
              <span className={`mt-1 inline-block text-[10px] font-bold ${
                room.status === 'Available' ? 'text-emerald-700'
                : room.status === 'Occupied' ? 'text-sky-700'
                : room.status === 'Booked' ? 'text-amber-700'
                : 'text-stone-500'
              }`}>
                {room.status === 'Maintenance' ? 'Cleaning' : room.status}
              </span>
            </button>
          ))}
        </div>
        {/* Legend */}
        <div className="mt-3 flex flex-wrap gap-4 border-t border-stone-100 pt-3">
          {[
            { label: 'Available', color: 'bg-emerald-500' },
            { label: 'Occupied', color: 'bg-sky-500' },
            { label: 'Booked', color: 'bg-amber-500' },
            { label: 'Cleaning', color: 'bg-stone-400' },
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
            <Activity className="h-4 w-4 text-[#9b763f]" /> Staff Activity Log
          </h3>
          <button
            type="button"
            onClick={() => onNavigateTab('staff')}
            className="text-xs font-bold text-[#9b763f] hover:underline"
          >
            All Logs →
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
                {new Date(log.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Total Bookings + Total Revenue cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'Total Bookings', value: kpis.totalBookings, icon: CalendarClock, accent: 'text-[#9b763f]', bg: 'bg-[#faf4e8]' },
          { label: 'Total Revenue', value: formatINR(kpis.totalRevenue), icon: IndianRupee, accent: 'text-emerald-800', bg: 'bg-emerald-50' },
          { label: 'Restaurant Orders', value: kpis.restaurantOrders, icon: UtensilsCrossed, accent: 'text-[#9b763f]', bg: 'bg-[#faf4e8]' },
          { label: 'Rooms Under Cleaning', value: kpis.maintenanceRooms, icon: Wrench, accent: 'text-stone-700', bg: 'bg-stone-100' },
        ].map((card) => (
          <div key={card.label} className="rounded-2xl border border-[#e6dfd2] bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-semibold text-stone-500">{card.label}</p>
              <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${card.bg} ${card.accent}`}>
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
