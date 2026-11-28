import React from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  BedDouble,
  CalendarCheck2,
  CalendarClock,
  CheckCircle2,
  DoorClosed,
  DoorOpen,
  IndianRupee,
  LogOut,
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
  onNavigateTab: (tab: string) => void;
  onViewBookingDetails: (bookingId: string) => void;
}

export const AdminOverviewSection: React.FC<AdminOverviewSectionProps> = ({
  kpis,
  charts,
  rooms,
  bookings,
  foodOrders,
  checkoutHistory,
  payments,
  auditLogs,
  onNavigateTab,
  onViewBookingDetails,
}) => {
  const kpiCards = [
    { label: 'Total Rooms', value: kpis.totalRooms, icon: BedDouble, accent: 'text-[#183a31]', bg: 'bg-[#eff3ee]' },
    { label: 'Available Rooms', value: kpis.availableRooms, icon: DoorOpen, accent: 'text-emerald-700', bg: 'bg-emerald-50' },
    { label: 'Occupied Rooms', value: kpis.occupiedRooms, icon: DoorClosed, accent: 'text-sky-700', bg: 'bg-sky-50' },
    { label: 'Rooms Under Cleaning', value: kpis.maintenanceRooms, icon: Wrench, accent: 'text-stone-700', bg: 'bg-stone-100' },
    { label: "Today's Check-ins", value: kpis.todaysCheckIns, icon: CheckCircle2, accent: 'text-teal-700', bg: 'bg-teal-50' },
    { label: "Today's Check-outs", value: kpis.todaysCheckOuts, icon: CalendarCheck2, accent: 'text-amber-700', bg: 'bg-amber-50' },
    { label: 'Total Bookings', value: kpis.totalBookings, icon: CalendarClock, accent: 'text-[#9b763f]', bg: 'bg-[#faf4e8]' },
    { label: 'Restaurant Orders', value: kpis.restaurantOrders, icon: UtensilsCrossed, accent: 'text-[#9b763f]', bg: 'bg-[#faf4e8]' },
    { label: 'Pending Payments', value: formatINR(kpis.pendingPayments), icon: TrendingUp, accent: 'text-rose-700', bg: 'bg-rose-50' },
    { label: "Today's Revenue", value: formatINR(kpis.todaysRevenue), icon: IndianRupee, accent: 'text-emerald-800', bg: 'bg-emerald-50' },
  ];

  const recentCheckIns = bookings
    .filter((b) => b.status === 'Checked-in')
    .slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Executive Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#d5ad67]/30 bg-gradient-to-r from-[#102820] via-[#15352a] to-[#183a31] px-6 py-6 text-white shadow-lg">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#e2c283]">
            Sun Shine Home Stay · Malvan Executive Overview
          </p>
          <h2 className="mt-1.5 font-display text-2xl sm:text-3xl">
            Operations, Occupancy &amp; Revenue Telemetry
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigateTab('analytics')}
            className="rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold text-white transition hover:bg-white/20"
          >
            Deep Analytics →
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('bookings')}
            className="rounded-xl bg-[#c79a55] px-4 py-2 text-xs font-bold text-[#102820] transition hover:bg-[#d8b775]"
          >
            Open Booking Register
          </button>
        </div>
      </div>

      {/* 10 Executive KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
        {kpiCards.map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-[#e6dfd2] bg-white p-4 shadow-xs transition hover:border-[#cbb78c]"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-semibold text-stone-500">{card.label}</p>
              <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${card.bg} ${card.accent}`}>
                <card.icon className="h-4 w-4" />
              </span>
            </div>
            <p className={`mt-2.5 font-display text-2xl font-bold ${card.accent}`}>{card.value}</p>
          </div>
        ))}
      </div>

      {/* Recharts Analytics Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs">
          <h3 className="font-display text-xl text-[#102820]">Revenue Overview</h3>
          <p className="text-xs text-stone-500">Daily room tariff &amp; kitchen collections</p>
          <div className="mt-4 h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.dailyRevenue}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eee8dd" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => formatINR(Number(v ?? 0))} />
                <Legend />
                <Bar dataKey="roomRevenue" name="Room (₹)" fill="#183a31" radius={[6, 6, 0, 0]} />
                <Bar dataKey="foodRevenue" name="Food (₹)" fill="#c79a55" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs">
          <h3 className="font-display text-xl text-[#102820]">Monthly Revenue</h3>
          <p className="text-xs text-stone-500">5-month revenue trajectory across channels</p>
          <div className="mt-4 h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts.monthlyRevenue}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eee8dd" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => formatINR(Number(v ?? 0))} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue (₹)"
                  stroke="#183a31"
                  fill="#183a31"
                  fillOpacity={0.18}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs">
          <h3 className="font-display text-xl text-[#102820]">Booking Sources</h3>
          <p className="text-xs text-stone-500">Direct, Walk-in &amp; OTA reservations</p>
          <div className="mt-4 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.otaSources} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#eee8dd" />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="source" width={92} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="bookings" name="Bookings" fill="#c79a55" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <div className="grid gap-6 sm:grid-cols-2">
          <section className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs">
            <h3 className="font-display text-xl text-[#102820]">Room Occupancy</h3>
            <div className="mt-3 h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={charts.occupancy} dataKey="value" nameKey="name" innerRadius={36} outerRadius={64} paddingAngle={3}>
                    {charts.occupancy.map((entry) => (
                      <Cell key={entry.name} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs">
            <h3 className="font-display text-xl text-[#102820]">Payment Status</h3>
            <div className="mt-3 h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={charts.paymentStatuses} dataKey="value" nameKey="name" innerRadius={36} outerRadius={64} paddingAngle={3}>
                    {charts.paymentStatuses.map((entry) => (
                      <Cell key={entry.name} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>
      </div>

      {/* Live 9-Room Status Snapshot */}
      <section className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f0eae0] pb-3">
          <h3 className="font-display text-2xl text-[#102820]">9-Room Live Status Grid</h3>
          <button
            type="button"
            onClick={() => onNavigateTab('rooms')}
            className="text-xs font-bold text-[#9b763f] hover:underline"
          >
            Manage Rooms →
          </button>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-9">
          {rooms.map((room) => (
            <button
              key={room.id}
              type="button"
              onClick={() => onNavigateTab('rooms')}
              className={`rounded-xl border p-3 text-left transition hover:shadow-xs ${
                room.status === 'Available'
                  ? 'border-emerald-200 bg-emerald-50/70'
                  : room.status === 'Occupied'
                    ? 'border-sky-200 bg-sky-50/70'
                    : room.status === 'Booked'
                      ? 'border-amber-200 bg-amber-50/70'
                      : 'border-stone-300 bg-stone-100'
              }`}
            >
              <p className="text-sm font-black text-[#102820]">#{room.roomNumber}</p>
              <p className="truncate text-[10px] font-semibold text-stone-500">
                {room.categoryGroup || (room.roomNumber.startsWith('B') ? 'Deluxe' : 'Standard')}
              </p>
              <span className="mt-1.5 inline-block text-[10px] font-bold text-[#183a31]">
                {room.status === 'Maintenance' ? 'Cleaning' : room.status}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 6 Recent Activity Cards */}
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {/* Recent Bookings */}
        <section className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-[#f0eae0] pb-3">
            <h3 className="font-display text-xl text-[#102820]">Recent Bookings</h3>
            <button
              type="button"
              onClick={() => onNavigateTab('bookings')}
              className="text-xs font-bold text-[#9b763f] hover:underline"
            >
              View All →
            </button>
          </div>
          <div className="mt-3 divide-y divide-stone-100">
            {bookings.slice(0, 4).map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => onViewBookingDetails(b.id)}
                className="flex w-full items-center justify-between gap-2 py-2.5 text-left text-xs hover:bg-[#fbfaf7]"
              >
                <div>
                  <p className="font-bold text-[#102820]">{b.guest.fullName}</p>
                  <p className="text-[11px] text-stone-500">
                    #{b.roomNumber} · {formatShortDate(b.checkInDate)} · {b.source}
                  </p>
                </div>
                <span className="rounded-full bg-[#f4efe4] px-2.5 py-0.5 text-[10px] font-bold text-[#8a652e]">
                  {b.status}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Latest Restaurant Orders */}
        <section className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-[#f0eae0] pb-3">
            <h3 className="font-display text-xl text-[#102820]">Latest Food Orders</h3>
            <button
              type="button"
              onClick={() => onNavigateTab('restaurantOrders')}
              className="text-xs font-bold text-[#9b763f] hover:underline"
            >
              View All →
            </button>
          </div>
          <div className="mt-3 divide-y divide-stone-100">
            {foodOrders.slice(0, 4).map((o) => (
              <div key={o.id} className="flex items-center justify-between gap-2 py-2.5 text-xs">
                <div>
                  <p className="font-bold text-[#102820]">
                    {o.orderCode} · {o.customerName}
                  </p>
                  <p className="text-[11px] text-stone-500">
                    {o.orderType} · {formatINR(o.totalAmount)}
                  </p>
                </div>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-900">
                  {o.status}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Recent Check-ins */}
        <section className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-[#f0eae0] pb-3">
            <h3 className="font-display text-xl text-[#102820]">Recent Check-ins</h3>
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
              <div key={b.id} className="flex items-center justify-between gap-2 py-2.5 text-xs">
                <div>
                  <p className="font-bold text-[#102820]">{b.guest.fullName}</p>
                  <p className="text-[11px] text-stone-500">
                    Room #{b.roomNumber} · Out {formatShortDate(b.checkOutDate)}
                  </p>
                </div>
                <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[10px] font-bold text-sky-900">
                  Checked-in
                </span>
              </div>
            ))}
            {recentCheckIns.length === 0 && (
              <p className="py-6 text-center text-xs text-stone-400">No guests currently checked in.</p>
            )}
          </div>
        </section>

        {/* Recent Check-outs */}
        <section className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-[#f0eae0] pb-3">
            <h3 className="flex items-center gap-1.5 font-display text-xl text-[#102820]">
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
            {checkoutHistory.slice(0, 4).map((rec) => (
              <div key={rec.id} className="flex items-center justify-between gap-2 py-2.5 text-xs">
                <div>
                  <p className="font-bold text-[#102820]">{rec.guestName}</p>
                  <p className="text-[11px] text-stone-500">
                    #{rec.roomNumber} · {rec.invoiceNumber}
                  </p>
                </div>
                <span className="font-bold text-emerald-800">{formatINR(rec.totalBill)}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Recent Payments */}
        <section className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-[#f0eae0] pb-3">
            <h3 className="flex items-center gap-1.5 font-display text-xl text-[#102820]">
              <Wallet className="h-4 w-4 text-emerald-700" /> Recent Payments
            </h3>
            <button
              type="button"
              onClick={() => onNavigateTab('billing')}
              className="text-xs font-bold text-[#9b763f] hover:underline"
            >
              Billing →
            </button>
          </div>
          <div className="mt-3 divide-y divide-stone-100">
            {payments.slice(0, 4).map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-2 py-2.5 text-xs">
                <div>
                  <p className="font-bold text-[#102820]">
                    {p.paymentCode} · {p.method}
                  </p>
                  <p className="text-[11px] text-stone-500">By {p.collectedBy}</p>
                </div>
                <span className="font-bold text-emerald-800">{formatINR(p.amount)}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Staff Activity */}
        <section className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-[#f0eae0] pb-3">
            <h3 className="flex items-center gap-1.5 font-display text-xl text-[#102820]">
              <Activity className="h-4 w-4 text-[#9b763f]" /> Staff Activity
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
            {auditLogs.slice(0, 4).map((log) => (
              <div key={log.id} className="py-2.5 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="font-bold text-[#102820]">{log.action}</span>
                  <span className="text-[10px] text-stone-400">{log.actorUsername}</span>
                </div>
                <p className="mt-0.5 truncate text-[11px] text-stone-500">{log.details}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
