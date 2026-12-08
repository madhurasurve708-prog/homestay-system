import React, { useMemo } from 'react';
import { ArrowRight, PieChart } from 'lucide-react';
import { DemoNoticeBanner } from '../components/DemoNoticeBanner';
import { useTranslation } from '../i18n/LanguageContext';
import type { Bill, Booking, BookingSource, Room } from '../types/hms';
import { calculateBillTotals } from '../utils/billingUtils';
import {
  formatINR,
  getTodayISO,
} from '../utils/dateUtils';

interface ReportsPageProps {
  rooms: Room[];
  bookings: Booking[];
  bills: Bill[];
  onOpenBillingForBooking: (bookingId: string) => void;
}

export const ReportsPage: React.FC<ReportsPageProps> = ({
  rooms,
  bookings,
  bills,
  onOpenBillingForBooking,
}) => {
  const { language, t } = useTranslation();
  const today = getTodayISO();

  // Pending payments from actual bills
  const pendingBills = useMemo(() => {
    return bills
      .map((bill) => ({ bill, totals: calculateBillTotals(bill) }))
      .filter(({ totals }) => totals.balanceDue > 0);
  }, [bills]);

  const totalPendingAmount = useMemo(
    () => pendingBills.reduce((sum, x) => sum + x.totals.balanceDue, 0),
    [pendingBills]
  );

  const todaysActualRevenue = useMemo(() => {
    return bills
      .filter((b) => b.billDate === today)
      .reduce((sum, b) => sum + calculateBillTotals(b).grandTotal, 0);
  }, [bills, today]);

  const totalSettledRevenue = useMemo(() => {
    return bills.reduce((sum, b) => sum + Math.max(0, b.amountPaid), 0);
  }, [bills]);

  // Actual booking source breakdown
  const sourceStats = useMemo(() => {
    const active = bookings.filter((b) => b.status !== 'Cancelled');
    const sources: BookingSource[] = [
      'Direct',
      'Walk-in',
      'MakeMyTrip',
      'Goibibo',
      'Agoda',
      'Booking.com',
    ];
    const sourceDisplayNames: Record<BookingSource, string> = {
      Direct: 'sources.direct',
      'Walk-in': 'sources.walkIn',
      MakeMyTrip: 'sources.makeMyTrip',
      Goibibo: 'sources.goibibo',
      Agoda: 'sources.agoda',
      'Booking.com': 'sources.bookingCom',
    };
    const colors: Record<BookingSource, string> = {
      Direct: '#0f292e',
      'Walk-in': '#c27d38',
      MakeMyTrip: '#e11d48',
      Goibibo: '#4f46e5',
      Agoda: '#7c3aed',
      'Booking.com': '#2563eb',
    };
    const total = Math.max(1, active.length);
    return sources.map((src) => {
      const count = active.filter((b) => b.source === src).length;
      return {
        sourceKey: sourceDisplayNames[src],
        count,
        pct: active.length > 0 ? Math.round((count / total) * 100) : 0,
        color: colors[src],
      };
    });
  }, [bookings]);

  // Occupancy breakdown strictly for the 9 rooms
  const occupancyBreakdown = useMemo(() => {
    const total = 9;
    const occupied = rooms.filter((r) => r.status === 'Occupied').length;
    const booked = rooms.filter((r) => r.status === 'Booked').length;
    const available = rooms.filter((r) => r.status === 'Available').length;
    const maintenance = rooms.filter((r) => r.status === 'Maintenance').length;
    return {
      total,
      occupied,
      booked,
      available,
      maintenance,
      pct: Math.round((occupied / total) * 100),
    };
  }, [rooms]);

  return (
    <div className="space-y-6">
      <DemoNoticeBanner
        title={t('reports.bannerTitle')}
        message={t('reports.bannerMsg')}
      />

      {/* Top 4 Key Numbers */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border-2 border-stone-200 bg-white p-5 shadow-xs">
          <p className="text-xs sm:text-sm font-bold text-stone-600">{t('reports.todayBills')}</p>
          <p className="mt-2 text-2xl sm:text-3xl font-black text-stone-900">
            {formatINR(todaysActualRevenue)}
          </p>
          <p className="mt-1 text-xs text-stone-500">
            {language === 'mr' ? 'आजच्या बिलांवरून गणना' : "Calculated from today's bills"}
          </p>
        </div>

        <div className="rounded-2xl border-2 border-stone-200 bg-white p-5 shadow-xs">
          <p className="text-xs sm:text-sm font-bold text-stone-600">{t('reports.totalRevenue')}</p>
          <p className="mt-2 text-2xl sm:text-3xl font-black text-emerald-800">
            {formatINR(totalSettledRevenue)}
          </p>
          <p className="mt-1 text-xs text-stone-500">
            {language === 'mr' ? 'एकूण जमा झालेले पेमेंट' : 'Total guest payments collected'}
          </p>
        </div>

        <div className="rounded-2xl border-2 border-stone-200 bg-white p-5 shadow-xs">
          <p className="text-xs sm:text-sm font-bold text-stone-600">{t('reports.pendingReceivables')}</p>
          <p className="mt-2 text-2xl sm:text-3xl font-black text-amber-800">
            {formatINR(totalPendingAmount)}
          </p>
          <p className="mt-1 text-xs text-stone-500">
            {language === 'mr'
              ? `${pendingBills.length} बिले येणे बाकी`
              : `${pendingBills.length} guest bills with balance due`}
          </p>
        </div>

        <div className="rounded-2xl border-2 border-stone-200 bg-white p-5 shadow-xs">
          <p className="text-xs sm:text-sm font-bold text-stone-600">{t('reports.occupancyRate')}</p>
          <p className="mt-2 text-2xl sm:text-3xl font-black text-[#0f292e]">
            {occupancyBreakdown.pct}%
          </p>
          <p className="mt-1 text-xs text-stone-500">
            {occupancyBreakdown.occupied} {t('reports.occupancyDesc')}
          </p>
        </div>
      </div>

      {/* Grid: Booking Sources & Pending Folios */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Booking Source Breakdown */}
        <section className="rounded-2xl border-2 border-stone-200 bg-white p-6 shadow-xs lg:col-span-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-stone-200 pb-3">
            <PieChart className="h-5 w-5 text-[#0f292e]" />
            <h3 className="font-display text-lg font-bold text-stone-900">
              {t('reports.sourceBreakdown')}
            </h3>
          </div>

          {bookings.length === 0 ? (
            <div className="py-8 text-center text-sm font-medium text-stone-500">
              {t('reports.noDataYet')}
            </div>
          ) : (
            <div className="space-y-3">
              {sourceStats.map((item) => (
                <div key={item.sourceKey} className="space-y-1">
                  <div className="flex justify-between text-xs sm:text-sm">
                    <span className="font-bold text-stone-800">{t(item.sourceKey)}</span>
                    <span className="font-bold text-stone-600">
                      {item.count} ({item.pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-stone-100">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${item.pct}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Right: Unsettled Bills Follow-Up */}
        <section className="rounded-2xl border-2 border-stone-200 bg-white p-6 shadow-xs lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between border-b border-stone-200 pb-3">
            <h3 className="font-display text-lg font-bold text-stone-900">
              {t('reports.pendingFolios')}
            </h3>
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900">
              {pendingBills.length}
            </span>
          </div>

          {pendingBills.length === 0 ? (
            <div className="py-8 text-center text-sm font-medium text-stone-500">
              {t('reports.noPendingFolios')}
            </div>
          ) : (
            <div className="space-y-3 max-h-[400px] overflow-y-auto">
              {pendingBills.map(({ bill, totals }) => (
                <div
                  key={bill.id}
                  className="flex items-center justify-between rounded-xl border border-stone-200 bg-stone-50 p-3.5"
                >
                  <div>
                    <p className="text-sm font-bold text-stone-900">
                      Room #{bill.roomNumber} — {bill.guestName}
                    </p>
                    <p className="text-xs text-stone-500 mt-0.5">
                      Bill #{bill.invoiceNumber} • Total: {formatINR(totals.grandTotal)}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-xs text-stone-500">{t('common.balanceDue')}</p>
                      <p className="text-sm font-black text-amber-900">
                        {formatINR(totals.balanceDue)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenBillingForBooking(bill.bookingId)}
                      className="rounded-lg bg-[#0f292e] p-2 text-white hover:bg-[#173a41] cursor-pointer"
                      title="Open Bill"
                    >
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
