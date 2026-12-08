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
import { useTranslation } from '../i18n/LanguageContext';
import { formatINR } from '../utils/dateUtils';
import type { AdminChartsData, AdminKpis } from './AdminOverviewSection';

interface AdminAnalyticsSectionProps {
  kpis: AdminKpis;
  charts: AdminChartsData;
}

export const AdminAnalyticsSection: React.FC<AdminAnalyticsSectionProps> = ({ kpis, charts }) => {
  const { t } = useTranslation();
  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-[#d5ad67]/30 bg-[#102820] px-6 py-5 text-white">
        <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#e2c283]">
          {t('admin.analytics.eyebrow')}
        </p>
        <h2 className="mt-1 font-display text-2xl sm:text-3xl">{t('admin.analytics.title')}</h2>
        <p className="mt-1 text-xs text-white/75">
          {t('admin.analytics.summaryLine', {
            rev: formatINR(kpis.totalRevenue),
            bal: formatINR(kpis.pendingPayments),
          })}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs">
          <h3 className="font-display text-2xl text-[#102820]">{t('admin.analytics.revOverview')}</h3>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.dailyRevenue}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eee8dd" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => formatINR(Number(v ?? 0))} />
                <Legend />
                <Bar
                  dataKey="roomRevenue"
                  name={t('admin.analytics.roomRevenue')}
                  fill="#183a31"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="foodRevenue"
                  name={t('admin.analytics.foodRevenue')}
                  fill="#c79a55"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs">
          <h3 className="font-display text-2xl text-[#102820]">
            {t('admin.analytics.monthlyGrowth')}
          </h3>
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
                  name={t('admin.analytics.revenue')}
                  stroke="#183a31"
                  fill="#183a31"
                  fillOpacity={0.22}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs">
          <h3 className="font-display text-2xl text-[#102820]">
            {t('admin.analytics.restaurantSales')}
          </h3>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.restaurantSales}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eee8dd" />
                <XAxis dataKey="category" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => formatINR(Number(v ?? 0))} />
                <Bar
                  dataKey="sales"
                  name={t('admin.analytics.sales')}
                  fill="#2e6f56"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <div className="grid gap-6 sm:grid-cols-2">
          <section className="rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs">
            <h3 className="font-display text-xl text-[#102820]">
              {t('admin.analytics.roomOccupancy')}
            </h3>
            <div className="mt-4 h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={charts.occupancy}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={42}
                    outerRadius={74}
                    paddingAngle={3}
                  >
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
            <h3 className="font-display text-xl text-[#102820]">
              {t('admin.analytics.paymentStatus')}
            </h3>
            <div className="mt-4 h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={charts.paymentStatuses}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={42}
                    outerRadius={74}
                    paddingAngle={3}
                  >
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
};
