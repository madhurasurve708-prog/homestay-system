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
import { formatINR } from '../utils/dateUtils';
import type { AdminChartsData, AdminKpis } from './AdminOverviewSection';

interface AdminAnalyticsSectionProps {
  kpis: AdminKpis;
  charts: AdminChartsData;
}

export const AdminAnalyticsSection: React.FC<AdminAnalyticsSectionProps> = ({ kpis, charts }) => (
  <div className="space-y-6">
    <div className="rounded-3xl border border-[#d5ad67]/30 bg-[#102820] px-6 py-5 text-white">
      <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#e2c283]">
        Hospitality Business Intelligence
      </p>
      <h2 className="mt-1 font-display text-3xl">Analytics &amp; Channel Performance</h2>
      <p className="mt-1 text-xs text-white/75">
        Total settled revenue: <strong>{formatINR(kpis.totalRevenue)}</strong> · Pending folio
        balance: <strong>{formatINR(kpis.pendingPayments)}</strong>
      </p>
    </div>

    <div className="grid gap-6 lg:grid-cols-2">
      <section className="rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs">
        <h3 className="font-display text-2xl text-[#102820]">Revenue Overview (Room vs Food)</h3>
        <div className="mt-4 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={charts.dailyRevenue}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eee8dd" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v) => formatINR(Number(v ?? 0))} />
              <Legend />
              <Bar dataKey="roomRevenue" name="Room Revenue (₹)" fill="#183a31" radius={[6, 6, 0, 0]} />
              <Bar dataKey="foodRevenue" name="Restaurant Revenue (₹)" fill="#c79a55" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs">
        <h3 className="font-display text-2xl text-[#102820]">Monthly Revenue Growth</h3>
        <div className="mt-4 h-72 w-full">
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
                fillOpacity={0.22}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs">
        <h3 className="font-display text-2xl text-[#102820]">Restaurant Sales by Category</h3>
        <div className="mt-4 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={charts.restaurantSales}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eee8dd" />
              <XAxis dataKey="category" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v) => formatINR(Number(v ?? 0))} />
              <Bar dataKey="sales" name="Sales (₹)" fill="#2e6f56" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <div className="grid gap-6 sm:grid-cols-2">
        <section className="rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs">
          <h3 className="font-display text-xl text-[#102820]">Room Occupancy</h3>
          <div className="mt-4 h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={charts.occupancy} dataKey="value" nameKey="name" innerRadius={42} outerRadius={74} paddingAngle={3}>
                  {charts.occupancy.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs">
          <h3 className="font-display text-xl text-[#102820]">Payment Status Breakdown</h3>
          <div className="mt-4 h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={charts.paymentStatuses} dataKey="value" nameKey="name" innerRadius={42} outerRadius={74} paddingAngle={3}>
                  {charts.paymentStatuses.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  </div>
);

